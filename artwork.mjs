// Run node artwork.mjs to rebuild the profile images. No dependencies.
import {writeFileSync} from 'node:fs';
const ink='#0b1c21', mint='#68e4c0', gold='#ffbf73', paper='#f4f7ed', muted='#a2bdbb';
const mono="Consolas, 'Liberation Mono', monospace";
const sans="Arial, 'Liberation Sans', sans-serif";
function write(name,w,h,title,content) {
  writeFileSync(name+'.svg',`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
<title>${title}</title>
<rect width="100%" height="100%" rx="12" fill="${ink}"/>
${content.replace(/ +$/gm,'')}
</svg>\n`);
}
const label=(x,y,text,color=paper,size=24,font=mono,weight=400)=>
  `<text x="${x}" y="${y}" fill="${color}" font-family="${font}" font-size="${size}" font-weight="${weight}">${text}</text>`;
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('\n');
function board(motion){
  const traces=repeat(4,r=>`<g transform="rotate(${90*r})">
    ${repeat(13,i=>{
      const x=(i-6)*13, dx=(i<6?-1:1)*(18+Math.abs(i-6)*5);
      const y=-124-(6-Math.abs(i-6))*10;
      const d=`M${x} -98V${y}l${dx} ${-Math.abs(dx)}v-54`;
      return `<path d="${d}" stroke="${i%3===0?'#347e75':'#21504e'}" fill="none" stroke-width="2.5"/>
      <circle cx="${x+dx}" cy="${y-Math.abs(dx)-54}" r="4" fill="#285c59"/>
      ${motion && i%3===0?`<path d="${d}" fill="none" stroke="${i===6?gold:mint}" stroke-width="3" stroke-dasharray="16 320"><animate attributeName="stroke-dashoffset" from="20" to="-316" dur="${3+(i%4)*.6}s" begin="-${(r+i)*.45}s" repeatCount="indefinite"/></path>`:''}
      <rect x="${x-4}" y="-111" width="8" height="24" rx="2" fill="#c99d6b"/>
      <rect x="${x-4}" y="-109" width="8" height="9" fill="${gold}"/>`;
    })}
  </g>`);
  return `<defs><pattern id="dots" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.3" fill="#234346"/></pattern></defs>
  <rect width="100%" height="100%" fill="url(#dots)"/>
  <g transform="translate(842 184)">${traces}
  <rect x="-96" y="-96" width="192" height="192" rx="10" fill="#071417" stroke="#416467" stroke-width="3"/>
  <rect x="-84" y="-84" width="168" height="168" rx="4" fill="#10292c" stroke="#224448" stroke-width="2"/>
  <circle cx="-69" cy="-69" r="5" fill="${gold}"/>
  ${label(-60,-20,'RISC-V',mint,33,mono,700)}
  ${label(-60,16,'RV32I',paper,24)}
  ${repeat(16,i=>`<rect x="${i*7-60}" y="40" width="${i%3+2}" height="14" fill="#52807a"/>`)}
  </g>
  <path stroke="${gold}" stroke-width="5" fill="none" d="M50 47h16v16H50z"/>
  ${label(83,63,'ECE  /  MIT MANIPAL',gold,24,mono,700)}
  <g letter-spacing="-3">
  ${label(44,166,'Shreyan',paper,88,sans,700)}
  ${label(44,254,'Khandelwal',paper,88,sans,700)}
  </g>
  ${label(50,322,'Digital design  /  Computer architecture',mint,23)}
  `;
}
write('board',1080,368,'Shreyan Khandelwal · ECE at MIT Manipal',board(true));
write('board-static',1080,368,'Shreyan Khandelwal · ECE at MIT Manipal',board(false));

const languages=[
  ['Verilog · SystemVerilog','RTL and testbenches'],
  ['C · RISC-V assembly','Firmware and test programs'],
  ['Python','Architecture simulators']
];
const software=[
  ['Icarus Verilog · GTKWave','Simulation and waveforms'],
  ['pytest · Matplotlib','Tests and performance plots'],
  ['Git · VS Code · Make','Editing, builds and version control']
];
function column(x,y,title,color,rows,icon){
  return `<g transform="translate(${x} ${y})">
    <path d="${icon}" stroke="${color}" stroke-width="3" stroke-linejoin="round" fill="none"/>
    ${label(54,30,title,color,29,mono,700)}
    <path d="M0 56H451" stroke="#315154" stroke-width="2"/>
    ${rows.map(([name,use],i)=>label(0,108+i*92,name,paper,30,sans,700)+label(0,140+i*92,use,muted,24,sans)).join('\n')}
  </g>`;
}
for(const small of [false,true]){
  const a=column(42,34,'LANGUAGES',mint,languages,'M12 8L2 20l10 12M27 8l10 12-10 12M23 3l-7 34');
  const b=column(small?42:585,small?409:34,'SOFTWARE',gold,software,'M0 21h8l6-16 9 32 6-16h12');
  write(small?'stack-mobile':'stack',small?540:1080,small?774:404,'Languages and software',a+b);
}

for(const [name,d] of Object.entries({
  logic:'M4 13h4V6h8v12h8V6h8v7h4',
  core:'M10 10h20v20H10zM16 16h8v8h-8zM15 5v5m10-5v5M15 30v5m10-5v5M5 15h5m-5 10h5m20-10h5m-5 10h5',
  book:'M20 12Q12 7 5 10v20q7-3 15 2 8-5 15-2V10q-7-3-15 2v20'
})){
  write(name,40,40,name,`<path d="${d}" fill="none" stroke="${name==='core'?gold:mint}" stroke-width="2.5"/>`);
}
