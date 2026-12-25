// Render the in-app launcher and an original vector poster. Local inputs only.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const {execFileSync} = require('node:child_process');
const {JSDOM} = require('jsdom');
const root = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');
const parse = name => new JSDOM(read(name), {contentType:'application/xml'}).window.document;
const SVG = 'http://www.w3.org/2000/svg';

function icon() {
  const src = parse('android/res/drawable/ic_launcher.xml').documentElement;
  if (src.nodeName !== 'vector' || !src.childElementCount) throw Error('Invalid launcher vector');
  const svg = src.ownerDocument.createElementNS(SVG, 'svg');
  svg.setAttribute('width', '512');
  svg.setAttribute('height', '512');
  svg.setAttribute('viewBox', ['0 0', src.getAttribute('android:viewportWidth'), src.getAttribute('android:viewportHeight')].join(' '));
  svg.setAttribute('fill', 'none');
  const attributes = {
    'android:pathData': 'd', 'android:fillColor': 'fill', 'android:strokeColor': 'stroke',
    'android:strokeWidth': 'stroke-width', 'android:strokeLineCap': 'stroke-linecap',
  };
  for (const part of src.children) {
    if (part.nodeName !== 'path') throw Error('Unsupported launcher geometry');
    const shape = src.ownerDocument.createElementNS(SVG, 'path');
    for (const {name, value} of part.attributes) {
      if (!attributes[name]) throw Error('Unsupported launcher attribute ' + name);
      shape.setAttribute(attributes[name], value);
    }
    svg.appendChild(shape);
  }
  return svg.outerHTML;
}

function feature() {
  const header = new JSDOM(read('web/index.html')).window.document;
  const marker = header.querySelector('.wordmark .brand-icon svg');
  if (!marker) throw Error('App wordmark missing');
  const art = parse('store/artwork/feature.svg');
  art.getElementById('brand').replaceChildren(...marker.children);
  return art.documentElement.outerHTML;
}

const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'lightforge-art-'));
try {
  // Pin the font to the copy bundled in this repository, even on hosts with
  // other versions of Inter installed. No writes to system configuration.
  const fonts = path.join(temp, 'fonts');
  fs.mkdirSync(fonts);
  execFileSync(process.env.FONTTOOLS_PYTHON || 'python3', ['-m', 'fontTools.ttLib.woff2', 'decompress', '-q', '-o', path.join(fonts, 'Inter.ttf'), path.join(root, 'web/fonts/InterVariable.woff2')]);
  const xmlPath = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;');
  const config = path.join(temp, 'fonts.conf');
  fs.writeFileSync(config, '<fontconfig><dir>' + xmlPath(fonts) + '</dir><cachedir>' + xmlPath(temp) + '</cachedir></fontconfig>');
  const env = {...process.env, FONTCONFIG_FILE:config, INKSCAPE_PROFILE_DIR:temp, OMP_NUM_THREADS:'1'};
  const match = execFileSync('fc-match', ['-f', '%{file}', 'Inter Variable:style=Bold'], {env,encoding:'utf8'});
  if (match !== path.join(fonts, 'Inter.ttf')) throw Error('Bundled Inter font unavailable');
  for (const [name, source, format] of [['icon',icon(),'RGBA_8'],['feature-graphic',feature(),'RGB_8']]) {
    const svg = path.join(temp, name + '.svg');
    const png = path.join(temp, name + '.png');
    fs.writeFileSync(svg, source);
    execFileSync('inkscape', [svg, '--export-area-page','--export-filename='+png,'--export-png-color-mode='+format],{env});
    fs.copyFileSync(png, path.join(root, 'store/en-US', name + '.png'));
  }
} finally {
  fs.rmSync(temp, {recursive:true, force:true});
}
