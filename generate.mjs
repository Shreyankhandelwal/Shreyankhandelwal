import {readFileSync, writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {skyline} from './skyline.mjs';

// Read exactly what a signed-out visitor can see. Never request private events.
async function calendar() {
  if (process.argv[2]) return readFileSync(process.argv[2], 'utf8');
  const response = await fetch('https://github.com/users/Shreyankhandelwal/contributions',
    {signal:AbortSignal.timeout(20000)});
  if (!response.ok) throw Error('Calendar HTTP '+response.status);
  return response.text();
}
const cells = new Map();
for (const [tag] of (await calendar()).matchAll(/<td\b[^>]*>/g)) {
  const date = tag.match(/data-date="(\d{4}-\d\d-\d\d)"/)?.[1];
  if (!date) continue;
  const x = Number(tag.match(/data-ix="(\d+)"/)?.[1]);
  const level = Number(tag.match(/data-level="([0-4])"/)?.[1]);
  const y = new Date(date).getUTCDay();
  assert(x>=0 && x<54 && Number.isInteger(level) && y>=0);
  cells.set(x*7+y,level);
}
assert(cells.size>=360 && cells.size<=378, 'Unexpected calendar, preserving last good image');
const levels=[...cells].sort(([a],[b])=>a-b).map(([,v])=>v).filter(Boolean);
const colors=['','#ff9774','#ffaf76','#ffd080','#fff2ad'];
// Distribute one lit window per active day across the apartment blocks.
// A coprime stride visits every window once before repeating.
let blocks='';
for(let b=0;b<16;b++){
  const y=65+(b*7)%5;
  blocks+=`<path fill="${['#1d1b39','#14152e','#221b3c'][b%3]}" d="M${18*b} ${y}h17v30h-17z"/>`;
}
for(let i=0;i<384;i++){
  const slot=i*137%384;
  const x=2+Math.floor(slot/24)*18+(slot%4)*4;
  const y=70+Math.floor((slot%24)/4)*4;
  blocks+=`<path fill="${colors[levels[i]] || '#33294c'}" d="M${x} ${y}h2v2h-2z"/>`;
}

function car(n) {
  const lamps=Array.from({length:8},(_,i)=>
    `<path fill="${(i+n)%3?'#ffe2a0':'#ffae77'}" d="M${3+i*6} 3h4v4h-4z"/>`).join('');
  return `<g transform="translate(${n*54} 0)">
    <path fill="#39305c" d="M0 2h52v9H0z"/>
    <path fill="#aa7396" d="M1 1h50v1H1zM9 0h9v1H9zM34 0h9v1h-9z"/>
    <path fill="#ee736d" d="M0 8h52v1H0z"/>
    <path fill="#121329" d="M4 11h8v1H4zM40 11h8v1h-8zM52 9h2v1h-2z"/>
    ${lamps}
    <path fill="#725080" d="M14 2h6v9h-6zM32 2h6v9h-6z"/>
    <path fill="#ffd496" d="M15 3h4v4h-4zM33 3h4v4h-4z"/>
    <path stroke="#43385e" stroke-width=".6" d="M17 3v8M35 3v8"/>
  </g>`;
}
function city(animated){
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1152" height="460" viewBox="0 0 1152 460">
<title>Shreyan · Last train home</title>
<desc>Sunset above a passing train. ${levels.length} apartment windows glow for ${levels.length} active GitHub days over the past year.</desc>
${animated?`<style>
@keyframes pass{from{transform:translateX(-220px)}to{transform:translateX(300px)}}
.train{animation:pass 17s linear -9s infinite}
@keyframes blink{50%{opacity:0}}
.cursor{animation:blink 1.4s steps(1) infinite}
</style>`:''}
<rect width="1152" height="460" fill="#101225"/>
${skyline()}
<g transform="scale(4)" shape-rendering="crispEdges">
${blocks}
<path fill="#29203f" d="M0 94H288V106H0z"/>
<g transform="translate(0 94)">
<g class="train" transform="translate(35 0)">
${[0,1,2,3].map(car).join('')}
<path fill="#ff656d" d="M0 6h2v2H0z"/>
<path fill="#ffffc5" d="M212 6h2v2h-2z"/>
</g></g>
<path fill="#715079" d="M0 106h288v1H0zM0 109h288v1H0z"/>
</g></svg>\n`;
}
writeFileSync('city.svg',city(true));
writeFileSync('sunset.svg',city(false));
console.log(levels.length,'lit windows');
