/* Deterministic, confidence-aware musical event timeline. Never invents lyrics. */
(function(root){'use strict';
 const finite=x=>typeof x==='number'&&Number.isFinite(x);
 const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
 const round=x=>Math.round(x*1000000)/1000000;
 const sorted=(items,key='time')=>items.filter(Boolean).slice().sort((a,b)=>a[key]-b[key]||String(a.id||'').localeCompare(String(b.id||'')));
 const scalar=(value,fallback=0)=>clamp(finite(value)?value:fallback);
 const validSpan=(value,duration)=>value&&finite(value.start)&&finite(value.end)&&value.start>=0&&value.end>value.start&&value.end<=duration+1e-6;
 const validPoint=(value,duration)=>value&&finite(value.time)&&value.time>=0&&value.time<duration+1e-6;
 const typeWeight={section:.92,phrase:.68,downbeat:.72,beat:.38,impact:.70,onset:.28,vocal_phrase:.66,vocal_note:.55,vocal_accent:.76,bass_note:.58,bass_phrase:.64,percussion_kick:.72,percussion_snare:.68,percussion_clap:.66,percussion_hat:.38,percussion_crash:.72,percussion_tom:.60,percussion_fill:.70,kick_bass_coincidence:.84};
 const percussionKinds=new Set(['kick','snare','clap','hat','crash','tom','fill']);
 const percussionType=kind=>'percussion_'+kind;
 const MAX_KICK_BASS_OFFSET=.06,MIX_ESTIMATE_SOURCE='mix-feature-estimate',MIX_ESTIMATE_SALIENCE_CAP=.41;
 // Accompaniment contains more than one source. Keep automatic drums
 // below primary even where they coincide with a bass note from that mix.
 function cappedDrums(estimated,source){
  return estimated&&(source===MIX_ESTIMATE_SOURCE||source==='accompaniment-transients-v1');
 }
 function bassProvenance(music,item){
  const analysis=music?.bassAnalysis||{};
  // A vocal-separated accompaniment is still an instrument mixture. Isolation
  // is true only when a dedicated bass stem explicitly proves it.
  const instrumentSeparated=item?.instrumentSeparated===true||analysis.instrumentSeparated===true;
  const inputStem=item?.inputStem||analysis.inputStem||(analysis.source==='separated-accompaniment'?'accompaniment':null);
  const inputStemSeparated=item?.inputStemSeparated===true||analysis.inputStemSeparated===true||(analysis.source==='separated-accompaniment'&&analysis.sourceSeparated===true);
  return {instrumentSeparated,inputStem,inputStemSeparated};
 }
 function text(value){return typeof value==='string'&&value.trim()?value.trim():undefined;}
 function percussionProvenance(analysis,item){
  const inputStem=text(item?.inputStem)||text(analysis?.inputStem),inputStemSeparated=item?.inputStemSeparated===true||analysis?.inputStemSeparated===true;
  const provenance={sourceSeparated:item?.sourceSeparated===true||analysis?.sourceSeparated===true,inputStem,inputStemSeparated},source=text(item?.source)||text(analysis?.source),model=text(item?.model)||text(analysis?.model);
  if(source!==undefined)provenance.analysisSource=source;if(model!==undefined)provenance.model=model;return provenance;
 }
 function validPercussionEvent(value,duration){return validPoint(value,duration)&&percussionKinds.has(value.kind)&&(!Object.prototype.hasOwnProperty.call(value,'duration')||(finite(value.duration)&&value.duration>=0&&value.time+value.duration<=duration+1e-6));}
 function orderedPercussionEvents(analysis,duration){
  if(!analysis||typeof analysis!=='object'||!Array.isArray(analysis.events))return [];
  return analysis.events.filter(value=>validPercussionEvent(value,duration)).slice().sort((a,b)=>a.time-b.time||a.kind.localeCompare(b.kind)||(finite(a.duration)?a.duration:0)-(finite(b.duration)?b.duration:0)||scalar(a.confidence)-scalar(b.confidence)||scalar(a.strength)-scalar(b.strength)||String(a.id||'').localeCompare(String(b.id||'')));
 }
 function coincidentBass(kick,bassEvents){
  // Only notes whose lifetime could contain this hit can match. The prefix
  // maximum retains held notes beneath shorter, overlapping notes.
  let lo=0,hi=bassEvents.length;
  while(lo<hi){const mid=(lo+hi)>>>1;if(bassEvents[mid].endBefore<kick.time)lo=mid+1;else hi=mid;}
  const matching=[];
  for(let i=lo;i<bassEvents.length;i++){
   const value=bassEvents[i],note=value.event;
   if(kick.time<note.time-MAX_KICK_BASS_OFFSET)break;
   if(kick.time<=note.time+note.duration+MAX_KICK_BASS_OFFSET)matching.push(value);
  }
  matching.sort((a,b)=>Math.abs(kick.time-a.event.time)-Math.abs(kick.time-b.event.time)||a.event.time-b.event.time||a.event.id.localeCompare(b.event.id));return matching[0]||null;
 }
 function locate(spans,time){let low=0,high=spans.length-1;while(low<=high){const mid=(low+high)>>1,s=spans[mid];if(time<s.start)high=mid-1;else if(time>=s.end)low=mid+1;else return mid;}return -1;}
 function nearest(values,time){if(!values.length)return -1;let low=0,high=values.length-1;while(low<high){const mid=(low+high)>>1;if(values[mid]<time)low=mid+1;else high=mid;}const right=low,left=Math.max(0,right-1);return Math.abs(values[left]-time)<=Math.abs(values[right]-time)?left:right;}
 function tier(value){return value>=.90?'climax':value>=.76?'structural':value>=.60?'phrase':value>=.42?'primary':value>=.25?'secondary':'micro';}
 function build(music){
  const duration=finite(music?.duration)&&music.duration>0?music.duration:0;if(!duration)throw Error('Semantic timeline requires a positive duration.');
  const sections=sorted((music.sections||[]).filter(x=>validSpan(x,duration)),'start');
  const phrases=sorted((music.phrases||[]).filter(x=>validSpan(x,duration)),'start');
  const beats=Array.from(music.beats||[]).filter(t=>finite(t)&&t>=0&&t<duration).sort((a,b)=>a-b);
  const downbeats=new Set(Array.from(music.downbeats||[]).filter(t=>finite(t)&&t>=0&&t<duration).map(round));
  const details=new Map((music.beatDetails||[]).filter(x=>validPoint(x,duration)).map(x=>[round(x.time),x]));
  const events=[];let sequence=0;
  function add(type,time,durationValue,source,attributes={}){
   if(!finite(time)||time<0||time>duration||!finite(durationValue)||durationValue<0)return;
   const confidence=scalar(attributes.confidence,attributes.estimated===false?1:.5),intensity=scalar(attributes.strength,scalar(attributes.energy,.5)),salienceCap=finite(attributes.salienceCap)?clamp(attributes.salienceCap):null;
   const sectionIndex=locate(sections,Math.min(time,Math.max(0,duration-1e-7))),phraseIndex=locate(phrases,Math.min(time,Math.max(0,duration-1e-7)));
   const beatIndex=nearest(beats,time),beatTime=beatIndex<0?null:beats[beatIndex],beatDetail=beatTime===null?null:details.get(round(beatTime));
   const structural = type === 'section' ? 1 : (type === 'phrase' ? 0.72 : ((sectionIndex >= 0 && Math.abs(time-sections[sectionIndex].start) <= 0.08) ? 0.82 : 0.28));
   const rhythmic = (type === 'downbeat' || type === 'beat' || type === 'impact' || type === 'onset') ? 1 : ((beatTime !== null && Math.abs(beatTime-time) <= 0.07) ? 0.7 : 0.15);
   const base=typeWeight[type]??.3;
   const salience=Math.min(clamp(.34*base+.20*confidence+.17*intensity+.17*structural+.12*rhythmic),salienceCap===null?1:salienceCap);
   const event={id:'m'+String(sequence++).padStart(6,'0'),type,time:round(time),duration:round(Math.min(durationValue,Math.max(0,duration-time))),source,confidence,intensity,
    salience, tier:tier(salience),rhythm:{beatIndex:beatIndex<0?null:beatIndex,beatTime:beatTime===null?null:round(beatTime),barPosition:finite(beatDetail?.barPosition)?beatDetail.barPosition:null,localBpm:finite(beatDetail?.localBpm)?beatDetail.localBpm:null},
    structure:{sectionIndex:sectionIndex<0?null:sectionIndex,phraseIndex:phraseIndex<0?null:phraseIndex},relationships:{crossStemAgreement:0,coincidentEventIds:[]}};
   for(const key of ['kind','midi','frequency','articulation','recurrenceGroup','repetitionIndex','label','estimated','sourceSeparated','instrumentSeparated','inputStem','inputStemSeparated','manual','analysisSource','model','salienceCap'])if(attributes[key]!==undefined)event[key]=attributes[key];
   events.push(event);return event;
  }
  sections.forEach((s,i)=>add('section',s.start,s.end-s.start,'structure',{confidence:finite(s.confidence)?s.confidence:1,energy:s.energy,kind:s.label,recurrenceGroup:s.recurrenceGroup,repetitionIndex:s.repetitionIndex,estimated:s.estimated!==false}));
  phrases.forEach(p=>add('phrase',p.start,p.end-p.start,'structure',{confidence:p.confidence,energy:p.energy,kind:p.kind,recurrenceGroup:p.recurrenceGroup,repetitionIndex:p.repetitionIndex,estimated:p.estimated!==false}));
  beats.forEach(t=>{const d=details.get(round(t)),isDown=downbeats.has(round(t));add(isDown?'downbeat':'beat',t,0,'rhythm',{confidence:d?.confidence??music.beatConfidence,strength:isDown?1:.5,estimated:true});});
  for(const impact of music.impacts||[])if(validPoint(impact,duration))add('impact',impact.time,0,'mix',{confidence:impact.confidence,strength:impact.strength,kind:impact.kind,estimated:impact.estimated!==false});
  for(const onset of music.onsets||[])if(validPoint(onset,duration))add('onset',onset.time,0,'mix',{confidence:onset.confidence,strength:onset.strength,kind:onset.band,estimated:onset.estimated!==false});
  const vocals=music.vocals||{};
  for(const phrase of vocals.phrases||[])if(validSpan(phrase,duration))add('vocal_phrase',phrase.start,phrase.end-phrase.start,'vocals',{confidence:phrase.confidence,strength:phrase.strength,kind:phrase.kind,midi:phrase.midi,sourceSeparated:phrase.sourceSeparated===true||vocals.sourceSeparated===true,estimated:phrase.estimated!==false});
  for(const note of vocals.notes||[])if(validSpan(note,duration))add('vocal_note',note.start,note.end-note.start,'vocals',{confidence:note.confidence,strength:note.strength,kind:note.kind,midi:note.midi,sourceSeparated:note.sourceSeparated===true||vocals.sourceSeparated===true,estimated:note.estimated!==false});
  for(const accent of vocals.accents||[])if(validPoint(accent,duration))add('vocal_accent',accent.time,0,'vocals',{confidence:accent.confidence,strength:accent.strength,kind:accent.kind,articulation:accent.articulation,sourceSeparated:accent.sourceSeparated===true||vocals.sourceSeparated===true,estimated:accent.estimated!==false});
  const bassAnalysis=music.bassAnalysis||{},bassSummaryProvenance=bassProvenance(music),bassEvents=[];
  for(const note of music.bassNotes||[])if(validSpan(note,duration)){const provenance=bassProvenance(music,note),event=add('bass_note',note.start,note.end-note.start,'bass',{confidence:note.confidence,strength:note.strength,midi:note.midi,frequency:note.frequency,sourceSeparated:provenance.instrumentSeparated,instrumentSeparated:provenance.instrumentSeparated,inputStem:provenance.inputStem,inputStemSeparated:provenance.inputStemSeparated,estimated:note.estimated!==false});if(event)bassEvents.push({event,note});}
  for(const phrase of bassAnalysis.phrases||[])if(validSpan(phrase,duration)){const provenance=bassProvenance(music,phrase);add('bass_phrase',phrase.start,phrase.end-phrase.start,'bass',{confidence:phrase.confidence,strength:phrase.strength,midi:phrase.midi,frequency:phrase.frequency,sourceSeparated:provenance.instrumentSeparated,instrumentSeparated:provenance.instrumentSeparated,inputStem:provenance.inputStem,inputStemSeparated:provenance.inputStemSeparated,estimated:phrase.estimated!==false});}
  const percussionAnalysis=music.percussionAnalysis,percussionEvents=[],kickBassPairs=[];
  for(const hit of orderedPercussionEvents(percussionAnalysis,duration)){
   const provenance=percussionProvenance(percussionAnalysis,hit),estimated=hit.estimated!==false&&percussionAnalysis?.estimated!==false,cautiousMixEstimate=cappedDrums(estimated,provenance.analysisSource),event=add(percussionType(hit.kind),hit.time,finite(hit.duration)?hit.duration:0,'drums',{confidence:hit.confidence,strength:hit.strength,kind:hit.kind,estimated,manual:hit.manual===true?true:undefined,salienceCap:cautiousMixEstimate?MIX_ESTIMATE_SALIENCE_CAP:undefined,...provenance});
   if(event)percussionEvents.push({event,hit});
  }
  if(percussionEvents.length&&bassEvents.length){
   bassEvents.sort((a,b)=>a.event.time-b.event.time);
   let end=-Infinity;
   for(const value of bassEvents){
    const note=value.event;
    value.endBefore=end=Math.max(end,note.time+note.duration+MAX_KICK_BASS_OFFSET);
   }
  }
  for(const kick of percussionEvents){
   if(kick.hit.kind!=='kick')continue;const bass=coincidentBass(kick.event,bassEvents);if(!bass)continue;
   const cautiousMixEstimate=cappedDrums(kick.event.estimated===true,kick.event.analysisSource),event=add('kick_bass_coincidence',kick.event.time,0,'drums',{confidence:Math.min(kick.event.confidence,bass.event.confidence),strength:Math.max(kick.event.intensity,bass.event.intensity),kind:'kick+bass',estimated:kick.event.estimated!==false||bass.event.estimated!==false,manual:kick.event.manual===true&&bass.event.manual===true?true:undefined,salienceCap:cautiousMixEstimate?MIX_ESTIMATE_SALIENCE_CAP:undefined});
   if(!event)continue;
   const pair={kickEventId:kick.event.id,bassEventId:bass.event.id,timingOffsetMs:round((kick.event.time-bass.event.time)*1000)};
   event.relationships.kickBass=pair;event.relationships.coincidentEventIds=[kick.event.id,bass.event.id];
   for(const linked of [kick.event,bass.event]){const ids=linked.relationships.kickBassCoincidenceIds||[];ids.push(event.id);linked.relationships.kickBassCoincidenceIds=ids;linked.relationships.coincidentEventIds.push(event.id);}
   kick.event.relationships.coincidentEventIds.push(bass.event.id);bass.event.relationships.coincidentEventIds.push(kick.event.id);kickBassPairs.push(pair);
  }
  events.sort((a,b)=>a.time-b.time||b.salience-a.salience||a.type.localeCompare(b.type));
  const inferredBackingKit=percussionAnalysis?.source==='accompaniment-transients-v1';
  for(let i=0;i<events.length;i++){
   const current=events[i],explicitIds=Array.isArray(current.relationships.coincidentEventIds)?current.relationships.coincidentEventIds:[],related=[];for(let j=i-1;j>=0&&current.time-events[j].time<=.055;j--)related.push(events[j]);for(let j=i+1;j<events.length&&events[j].time-current.time<=.055;j++)related.push(events[j]);
   const stems=new Set(related.filter(x=>x.source!==current.source).map(x=>x.source));
   if(current.relationships.kickBass)stems.add('bass');else if(Array.isArray(current.relationships.kickBassCoincidenceIds)&&current.relationships.kickBassCoincidenceIds.length)stems.add(current.source==='bass'?'drums':'bass');stems.delete(current.source);
   // Keep timing links for inspection without counting multiple readings
   // of the very same accompaniment as independent agreement.
   if(inferredBackingKit){
    stems.delete('drums');
    if(current.source==='drums')stems.delete('bass');
   }
   current.relationships.crossStemAgreement=clamp(stems.size/3);current.relationships.coincidentEventIds=Array.from(new Set([...explicitIds,...related.filter(x=>x.source!==current.source).map(x=>x.id)])).filter(id=>id!==current.id).slice(0,8);
   current.salience=Math.min(clamp(current.salience+.12*current.relationships.crossStemAgreement),finite(current.salienceCap)?current.salienceCap:1);current.tier=tier(current.salience);
  }
  const countByTier={micro:0,secondary:0,primary:0,phrase:0,structural:0,climax:0};for(const event of events)countByTier[event.tier]++;
  const summary={eventCount:events.length,countByTier,hasSeparatedVocals:vocals.sourceSeparated===true,hasSeparatedBass:bassSummaryProvenance.instrumentSeparated,hasSeparatedAccompaniment:bassSummaryProvenance.inputStem==='accompaniment'&&bassSummaryProvenance.inputStemSeparated,lyricsAligned:music.roleAnalysis?.lyricsAligned===true};
  if(percussionAnalysis&&typeof percussionAnalysis==='object'){const provenance=percussionProvenance(percussionAnalysis,{}),percussionSummary={status:percussionEvents.length?'supplied':'no-valid-events',acceptedEventCount:percussionEvents.length,kickBassCoincidenceCount:kickBassPairs.length,source:provenance.analysisSource??null,model:provenance.model??null,sourceSeparated:provenance.sourceSeparated,inputStem:provenance.inputStem??null,inputStemSeparated:provenance.inputStemSeparated};if(percussionAnalysis.estimated===true)percussionSummary.estimated=true;summary.percussion=percussionSummary;}
  return {schemaVersion:2,clock:'original-decoded-audio',duration,events,summary};
 }
 function validate(timeline){const errors=[];if(!timeline||timeline.schemaVersion!==2||timeline.clock!=='original-decoded-audio'||!finite(timeline.duration)||timeline.duration<=0||!Array.isArray(timeline.events))errors.push('Invalid semantic timeline envelope.');
  const events=Array.isArray(timeline?.events)?timeline.events:[];let prior=-1,ids=new Set();for(const event of events){
   if(!event||typeof event!=='object'){errors.push('Invalid semantic event.');continue;}
   if(typeof event.id!=='string'||!event.id||ids.has(event.id))errors.push('Duplicate or missing event id.');ids.add(event.id);
   if(!finite(event.time)||event.time<0||event.time>timeline.duration||event.time<prior)errors.push('Invalid event order or time.');else prior=event.time;
   if(!finite(event.duration)||event.duration<0||!finite(event.time)||event.time+event.duration>timeline.duration+1e-6)errors.push('Invalid event duration.');
   if(!finite(event.salience)||event.salience<0||event.salience>1)errors.push('Invalid event salience.');
   if(Object.prototype.hasOwnProperty.call(event,'salienceCap')&&(!finite(event.salienceCap)||event.salienceCap<0||event.salienceCap>1||event.salience>event.salienceCap+1e-9))errors.push('Invalid event salience cap.');
  }return {valid:errors.length===0,errors};}
 const api={build,validate};root.LightForgeSemanticTimeline=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof self!=='undefined'?self:globalThis);
