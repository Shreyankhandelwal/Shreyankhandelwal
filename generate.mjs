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
const weeks = Math.floor(Math.max(...cells.keys())/7)+1;
const active = new Set([...cells.keys()].filter(id=>cells.get(id)));
const pickups = new Map();
const route = [-7,-14,-21,-28,-35].reverse();
// Find the nearest remaining day, keeping the head clear of the last four positions.
while (active.size) {
  const start=route.at(-1);
  const queue=[start], parent=new Map([[start,null]]);
  const blocked=new Set(route.slice(-4));
  let goal;
  for (const pos of queue) {
    if (active.has(pos)) { goal=pos; break; }
    const next=[pos+7,pos-7];
    if (pos%7!==6) next.push(pos+1);
    if (pos%7!==0) next.push(pos-1);
    for (const n of next) {
      if(n<0 || n>=7*weeks || blocked.has(n) || parent.has(n)) continue;
      parent.set(n,pos);
      queue.push(n);
    }
  }
  assert(goal!==undefined);
  const path=[];
  for(let n=goal;n!==start;n=parent.get(n)) path.push(n);
  route.push(...path.reverse());
  pickups.set(goal,route.length-5);
  active.delete(goal);
}
const steps=route.length-5;
const duration=Math.max(10,steps*0.118+3);
const percent=t=>(t*92/Math.max(1,steps)).toFixed(4)+'%';
const left=(1152-weeks*20+4)/2;
const point=id=>[left+Math.floor(id/7)*20,355+id%7*20];
const palette=['#242841','#125746','#16875c','#34bf7a','#74f6a9'];
const rect=(x,y,w,h,color,attr='')=>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${color}" ${attr}/>`;
let css='', board='', snake='', bar='';
for(let id=0;id<weeks*7;id++){
  const [x,y]=point(id);
  board+=rect(x,y,16,16,palette[0]);
}
let index=0, score='';
const total=pickups.size;
function counter(n,from,to) {
  const key='score'+n;
  css+=`@keyframes ${key}{0%{opacity:0}${from}{opacity:1}${to}{opacity:0}}
    .${key}{animation:${key} ${duration}s steps(1,end) infinite}\n`;
  return `<text x="1104" y="543" text-anchor="end" fill="#ffc17c" opacity="0" class="${key}">${n} / ${total}</text>`;
}
let start='0%';
for(const [id,t] of pickups) {
  const [x,y]=point(id),color=palette[cells.get(id)];
  css+=`@keyframes eat${index}{0%{opacity:1}${percent(t)},100%{opacity:0}}
    .day${index}{animation:eat${index} ${duration}s steps(1,end) infinite}
    @keyframes fill${index}{0%{opacity:0}${percent(t)},100%{opacity:1}}
    .fill${index}{animation:fill${index} ${duration}s steps(1,end) infinite}
  `;
  board+=rect(x,y,16,16,color,`class="day${index}"`);
  const width=850/pickups.size;
  bar+=rect(48+index*width,526,width+0.3,14,'#63e6a4',`opacity="0" class="fill${index}"`);
  score+=counter(index,start,percent(t));
  start=percent(t);
  index++;
}
score+=counter(total,start,'100%');
for(let segment=4;segment>=0 && steps;segment--) {
  const size=18-segment*2;
  const offset=(16-size)/2;
  let frames='';
  for(let t=0;t<=steps;t++){
    const i=t+4-segment;
    if(t>0 && t<steps && route[i+1]-route[i]===route[i]-route[i-1]) continue;
    const [x,y]=point(route[i]);
    frames+=`${percent(t)}{transform:translate(${x+offset}px,${y+offset}px)}`;
  }
  css+=`@keyframes move${segment}{${frames}100%{transform:translate(${point(route.at(-1-segment))[0]+offset}px,${point(route.at(-1-segment))[1]+offset}px)}}
  .s${segment}{animation:move${segment} ${duration}s linear infinite}\n`;
  snake+=`<g class="s${segment}">${rect(0,0,size,size,['#fff2bf','#ffcf75','#ffa46f','#f57880','#cc648f'][segment])}
    ${segment===0?'<path fill="#101225" d="M4 6h3v5H4zM11 6h3v5h-3z"/>':''}</g>`;
}
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1152" height="576" viewBox="0 0 1152 576">
<title>Shreyan · Contribution snake</title>
<desc>Sunset over the city. A snake eats the green squares from ${pickups.size} active days on my GitHub calendar. Each day fills one section of the meter.</desc>
<style>
@keyframes blink{50%{opacity:0}}
.cursor{animation:blink 1.4s steps(1) infinite}
${css}
</style>
<rect width="1152" height="576" fill="#101225"/>
${skyline()}
<g font-family="Consolas, 'Liberation Mono', monospace" font-size="28" font-weight="bold">
  <text x="48" y="325" fill="#fff1d8" letter-spacing="2">CONTRIBUTION SNAKE</text>
  <text x="1104" y="325" text-anchor="end" fill="#76e7ac">${pickups.size} ACTIVE DAYS</text>
  ${score}
</g>
${board}
<g class="game">${rect(48,526,850,14,'#242841')}</g>
<g class="game">${bar}${snake}</g>
</svg>\n`;
// Choose reduced motion in the README. Embedded SVGs can receive a
// different motion preference from the page that displays them.
writeFileSync('snake.svg',svg);
writeFileSync('still.svg',svg.replace(/<style>[\s\S]*?<\/style>/,
  '<style>.game{display:none}</style>'));
console.log({days:cells.size, pickups:pickups.size, steps, duration, bytes:svg.length});
