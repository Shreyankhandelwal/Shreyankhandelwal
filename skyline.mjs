// Original 288 x 72 pixel skyline. Each color is a batch of pixel runs.
export function skyline() {
  const w = 288, h = 72;
  const pixels = Array.from({length:h}, () => Array(w));
  let seed = 1206;
  const rand = n => Math.floor((seed = seed * 16807 % 2147483647) / 2147483647 * n);
  function box(x,y,width,height,c) {
    for (let j=Math.max(y,0);j<Math.min(y+height,h);j++)
      pixels[j].fill(c,Math.max(0,x),Math.max(0,x+width));
  }
  const ink = '#101225';
  for (let i=0;i<110;i++) box(rand(w),rand(27),1,1,['#c3baf4','#8178be','#716cb0'][rand(3)]);
  for (let y=-13;y<=13;y++) {
    let r=Math.floor(Math.sqrt(182-y*y));
    box(209-r,36+y,2*r+1,1,y<1?'#fff3bd':'#ffdf9c');
  }
  for (let i=0;i<35;i++) {
    let x=rand(w), y=22+rand(23);
    if(x<150 && y<36) continue;
    let color=y<30?'#b270a6':y<37?'#ed8598':'#ffad86';
    box(x,y,5+rand(29),1,color);
    box(x+3,y-1,rand(10),1,color);
  }
  for (let layer=0;layer<3;layer++) {
    let c=['#975883','#543969','#292547'][layer];
    for(let x=0;x<w;) {
      let width=3+rand(6+layer*4);
      let y=48+layer*7-rand(9)+Math.floor(5*Math.cos((x-209)/24));
      if(rand(5)===0) box(x+1,y-4,1,5,c);
      box(x,y,width,72-y,c);
      box(x+1,y-rand(3),width-2,4,c);
      for(let j=y+2;j<68;j+=3)
        for(let k=x+1;k<x+width-1;k+=2)
          if(!rand(4)) box(k,j,1,1,['#ffb18b','#d48298','#ffa675'][layer]);
      x+=width;
    }
  }
  // Rooftops and utility lines
  box(0,67,288,5,ink);
  for(let x=0;x<288;x+=16) box(x,62+rand(6),16,8,ink);
  box(229,58,59,12,ink);
  for(let x=235;x<288;x+=6) box(x,61,3,2,rand(3)?'#443055':'#ffae73');
  for(let [x,y] of [[163,31],[261,9]]) {
    box(x,y,2,65,ink);
    for(let dy of [3,9]) {
      box(x-6,y+dy,14,1,ink);
      for(let dx of [-5,-3,4,6]) box(x+dx,y+dy-2,1,2,ink);
    }
    box(x-2,y+13,3,6,ink);
  }
  function wire(a,b,y,z,sag) {
    for(let x=a;x<=b;x++) {
      let t=(x-a)/(b-a);
      box(x,Math.round(y+(z-y)*t+4*sag*t*(1-t)),1,1,ink);
    }
  }
  for(let d of [0,6]) {
    wire(163,261,34+d,12+d,10+d/2);
    wire(261,287,12+d,4+d,2);
    wire(54,163,59+d,34+d,9);
  }
  // Cat watching the sunset
  box(239,51,7,7,ink); box(238,47,8,6,ink);
  box(238,45,2,3,ink); box(244,45,2,3,ink);
  box(245,56,6,2,ink); box(250,54,2,3,ink);
  box(239,50,1,1,'#ffdc89'); box(242,50,1,1,'#ffdc89');
  const letters = {
    S:[31,16,16,31,1,1,31], H:[17,17,17,31,17,17,17],
    R:[30,17,17,30,20,18,17], E:[31,16,16,30,16,16,31],
    Y:[17,17,10,4,4,4,4], A:[14,17,17,31,17,17,17],
    N:[17,25,25,21,19,19,17]
  };
  for(let shadow of [1,0]) [...'SHREYAN'].forEach((ch,i)=>{
    letters[ch].forEach((row,j)=>{
      for(let k=0;k<5;k++) if(row & (16 >> k))
        box(12+i*18+k*3,12+j*3+shadow,3,3,shadow?'#4c356a':'#fff6df');
    });
  });
  let paths = new Map();
  pixels.forEach((row,y)=>{
    for(let x=0;x<w;) {
      let end=x+1,c=row[x];
      while(end<w && row[end]===c) end++;
      if(c) paths.set(c,(paths.get(c)||'')+'M'+x+' '+y+'h'+(end-x)+'v1H'+x+'Z');
      x=end;
    }
  });
  return `<defs><linearGradient id="sky" x2="0" y2="1">
    <stop stop-color="#222254"/><stop offset=".28" stop-color="#7954a0"/>
    <stop offset=".52" stop-color="#f58789"/><stop offset=".69" stop-color="#ffbe79"/>
  </linearGradient></defs>
  <g transform="scale(4)" shape-rendering="crispEdges">
  <path fill="url(#sky)" d="M0 0H288V72H0Z"/>
  ${[...paths].map(([c,d])=>`<path fill="${c}" d="${d}"/>`).join('\n')}
  <path class="cursor" fill="#ffce80" d="M139 30h9v3h-9z"/>
  </g>`;
}
