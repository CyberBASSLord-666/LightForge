'use strict';
// Offline trial. Freeze take selection and vary only releases of backing figures.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const E=require('../../web/engine/show-engine.js');
const P=require('../../web/engine/light-planner.js');
const Q=require('../../play/scnet-qa.js');
const byId=new Map(E.getCapabilities().outputs.filter(o=>o.available&&o.kind==='light').map(o=>[o.id,o.channels]));
const exterior=[...byId.values()].flat();
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));

function shape(show,music){
  const s=show.settings,provider=show.choreography.lighting.sourceAccents?.provider;
  const ctx=P.context(music);
  const step=show.stepMs/1000,recoveryFrames=4;
  if(provider===Q.PROVIDER&&music.nativeCues?.provider===provider&&music.energy?.length&&
      Number.isFinite(music.duration)&&music.duration<=600&&music.energyStep>0&&
      s.sourceAccents&&s.nativeAccents&&!s.vehicleTimingCalibration?.enabled&&
      !s.musicCues?.length&&!s.vocalRegions?.length&&!s.manualCues?.length&&!s.offsetMs&&step===.02){
    const loudness=t=>{
      let value=0;
      for(let i=-8;i<=8;i++)value+=ctx.energyAt(t+.05*i);
      return value/17;
    };
    const reference=[];
    for(let t=.4;t<music.duration-.4;t+=.25)if(ctx.active(t))reference.push(loudness(t));
    reference.sort((a,b)=>a-b);
    const lo=reference[Math.floor(reference.length*.2)],hi=reference[Math.floor(reference.length*.8)];
    if(reference.length>=24&&hi-lo>=.055){
      const backing=new Set(['detected high attack','detected mid attack','detected bass attack','offbeat detail','phrase motif','bar marker']);
      const groups=new Map();
      for(const c of show.lightEvents){
        const key=c.bilateralGroup||c;
        if(!groups.has(key))groups.set(key,[]);
        groups.get(key).push(c);
      }
      const plans=[];
      for(const group of groups.values()){
        const first=group[0],scene=show.sections[first.sectionIndex];
        if(!scene||scene.locked||scene.intensity<.12||
            (first.bilateralGroup&&group.length!==2))continue;
        const take=s.sectionOverrides?.[scene.index]?.take;
        if(s.sectionOverrides?.[scene.index]&&(!take||Object.keys(s.sectionOverrides[scene.index]).length!==1||
            take.sourceProvider!==provider||take.start!==scene.start||take.end!==scene.end))continue;
        if(!group.every(c=>c.a===first.a&&c.b===first.b&&c.sectionIndex===first.sectionIndex&&
          backing.has(c.kind)&&!c.role&&!c.manual&&!c.sourceAccent&&!c.mainAccent&&
          !c.fade&&!c.release&&!c.boundaryClip&&!c.semanticTargetAttack&&!c.semanticTargetId&&
          byId.has(c.id)&&/^(left|right)-(signature|front-turn|repeater|rear-turn|tail)$/.test(c.id)))continue;
        const {a,b}=first,t=a*step;
        if(!Number.isInteger(a)||!Number.isInteger(b)||a<0||b>=show.frameCount||b-a<5||b-a>16||t<scene.start||b*step>scene.end)continue;
        const channels=group.flatMap(c=>byId.get(c.id));
        if(new Set(channels).size!==group.length)continue;
        const matches=(lo,hi,value)=>{
          for(let f=lo;f<hi;f++)for(const ch of channels)if(show.frames[200*f+ch-1]!==value)return false;
          return true;
        };
        if(!matches(Math.max(0,a-1),a,0)||!matches(a,b,255)||!matches(b,Math.min(show.frameCount,b+recoveryFrames),0))continue;
        const power=clamp((loudness(t)-lo)/(hi-lo));
        if(power>.46&&power<.63)continue;
        const level=power<.5?(power-.46)/.46:(power-.63)/.37;
        const frames=Math.round((b-a)*(1+level*(level<0 ? .5 : .8)));
        let stop=a+clamp(frames,5,16);
        if(stop>b){
          stop=Math.min(stop,Math.floor(scene.end/step),show.frameCount-1);
          while(stop>b&&!matches(b,Math.min(show.frameCount,stop+recoveryFrames),0))stop--;
          if(stop<=b||!ctx.samePassage(t,stop*step)||ctx.phraseAt(t)!==ctx.phraseAt(stop*step))continue;
        }
        if(stop===b)continue;
        plans.push({b,stop,group,channels,power});
      }
      // Spend only lamp-frames saved from quieter passages.
      // Keep full dark frames dark, including before a drop.
      let shorter=0,longer=0,credit=0;
      for(const plan of plans.sort((x,y)=>(x.stop>x.b)-(y.stop>y.b)||y.power-x.power)){
        const {b,group,channels}=plan;
        let stop=plan.stop;
        if(stop>b){
          stop=Math.min(stop,b+Math.floor(credit/channels.length));
          for(let f=b;f<stop;f++){
            let active=false;
            for(const ch of exterior)if(show.frames[f*200+ch-1]>=128){active=true;break;}
            if(!active){stop=f;break;}
          }
        }
        if(stop===b)continue;
        credit+=(b-stop)*channels.length;
        for(let f=Math.min(b,stop);f<Math.max(b,stop);f++)
          for(const ch of channels)show.frames[200*f+ch-1]=stop>b?255:0;
        for(const c of group){
          c.b=stop;
          c.actualEnd=c.end=c.releaseStart=stop*step;
          if(stop>b)longer++;else shorter++;
        }
      }
      return {shorter,longer,saved:credit};
    }
  }
  return {shorter:0,longer:0,saved:0};
}

// Inspect the actual command table. Counting starts alone misses an onset
// traded for another one later or a change to an unrelated exterior lamp.
function verify(before,after,events){
  assert.equal(before.length,after.length);
  let saved=0;
  for(let i=0;i<before.length;i++){
    const old=before[i]>=128&&(i<200||before[i-200]<128);
    const next=after[i]>=128&&(i<200||after[i-200]<128);
    assert.equal(old,next,'Changed rising edge at byte '+i);
    if(before[i]===after[i])continue;
    assert(i%200<30&&[0,255].includes(before[i])&&[0,255].includes(after[i]));
    saved+=before[i]?1:-1;
  }
  for(let i=0;i<before.length;i+=200){
    if(!exterior.some(ch=>before[i+ch-1]>=128))assert(!exterior.some(ch=>after[i+ch-1]>=128));
  }
  for(const cue of events.filter(e=>e.sourceAccent)){
    for(const ch of byId.get(cue.id)){
      for(let i=Math.max(0,cue.a-1);i<=cue.b;i++){
        const index=i*200+ch-1;
        assert.equal(before[index],after[index],'Protected gesture changed');
      }
    }
  }
  assert(saved>=0);
  return saved;
}

function render(music,settings,expected){
  const show=E.generate(music,settings);
  assert(show.validation.valid);
  assert(Buffer.from(E.fseq(show)).equals(expected),'Frozen take did not reproduce');
  const before=Uint8Array.from(show.frames);
  const changes=shape(show,music);
  assert.equal(verify(before,show.frames,show.lightEvents),changes.saved);
  assert(E.validate(show,music).valid);
  return {changes,bytes:Buffer.from(E.fseq(show))};
}
if(require.main===module){
  const [input,reference,output]=process.argv.slice(2);
  if(!input||!reference||!output)throw Error('Expected local analysis JSON, frozen FSEQ, new FSEQ');
  const {music,settings}=JSON.parse(fs.readFileSync(input,'utf8'));
  const {changes,bytes}=render(music,settings,fs.readFileSync(reference));
  fs.writeFileSync(output,bytes,{flag:'wx'});
  console.log(JSON.stringify(changes));
}
module.exports={shape,verify,render};
