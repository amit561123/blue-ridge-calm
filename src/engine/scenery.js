// Canvas scenery engine: generative Blue Ridge ridgelines,
// drifting fog, slow camera drift, rain and birds overlays, scene crossfades and zoom.
// React owns the UI; this module owns the pixels.

export const ZOOM_MIN = 0.65;
export const ZOOM_MAX = 1.25;

// Each view: a place it is inspired by, season and time of day (they choose which birds sing), sky stops (top, middle, horizon), light source, ridge colours far -> near, fog tint,
// type:'photo' views show a real photograph (photo.base + '/proxymdres.jpg' or '/proxyhires.jpg') instead.
// Painted views also take optional features: grad (seasonal crest-to-base colours), snowCap, leaves (falling leaf count), clouds, rays, snow, fence (Parkway overlook), moon, sea-of-clouds fog.
export const SCENES = [
  {name:'Dawn',place:'Grandfather Mountain',season:'summer',time:'dawn',sky:['#7f97b8','#c9b6c8','#f6caa6'],sun:{x:.7,y:.44,c:'255,222,186',r:.24,disc:true},far:'#b9bfd2',near:'#1b2a3b',fog:'255,236,226',n:7},
  {name:'Spring',place:'Craggy Gardens',grad:['#f2c9d8','#b8db8c','#5f9a56','#2a4d3f'],season:'spring',time:'day',sky:['#5f95c9','#9cc4e4','#d9ebf3'],sun:{x:.2,y:.15,c:'255,253,240',r:.3},far:'#a3bcd0',near:'#2b4733',fog:'235,245,250',n:7,clouds:{n:6,c:'255,255,255',shade:'196,210,224'}},
  {name:'Sea of clouds',place:'Waterrock Knob',season:'summer',time:'dawn',sky:['#5c6f9c','#d4a7a8','#f9d3a6'],sun:{x:.5,y:.42,c:'255,226,190',r:.26,disc:true},far:'#9a9db6',near:'#1d2536',fog:'255,240,232',n:7,fogMul:1.9,fogH:1.8,fogN:4},
  {name:'Summer',place:'Skyline Drive, Shenandoah',grad:['#9ccf6b','#4f9447','#256138','#143325'],season:'summer',time:'day',sky:['#3f7fc0','#7fb3df','#cfe6f2'],sun:{x:.5,y:.1,c:'255,255,245',r:.32},far:'#8fb0c8',near:'#1c3620',fog:'230,240,248',n:8,fogMul:.7,clouds:{n:8,c:'255,255,255',shade:'190,204,222'}},
  {name:'Golden hour',place:'Max Patch',season:'summer',time:'dusk',sky:['#6c5f92','#ee9a77','#ffd28c'],sun:{x:.3,y:.5,c:'255,204,128',r:.3,disc:true},far:'#c99da1',near:'#241e32',fog:'255,214,192',n:8},
  {name:'Fall',place:'Linn Cove Viaduct',leaves:60,grad:['#f6b24a','#e06a2c','#a83a34','#4a2433'],season:'fall',time:'day',sky:['#5a8fc4','#94bde0','#e3eef2'],sun:{x:.78,y:.18,c:'255,248,230',r:.3},far:'#a7b4c8',near:'#3a2a24',fog:'245,240,235',n:8,clouds:{n:5,c:'255,255,255',shade:'205,212,225'}},
  {name:'Overlook at sunset',place:'Graveyard Fields Overlook',leaves:26,season:'fall',time:'dusk',sky:['#4a4f86','#e0846a','#ffcf7d'],sun:{x:.62,y:.5,c:'255,190,110',r:.32,disc:true},far:'#c28a8e',near:'#1e1a2a',fog:'255,205,180',n:7,rays:true,fence:true},
  {name:'Blue hour',place:'Mount Pisgah',season:'summer',time:'dusk',sky:['#16223f','#3b5382','#93a8c8'],sun:{x:.52,y:.6,c:'196,212,255',r:.22},far:'#6c82a6',near:'#0d1525',fog:'186,202,230',n:7,stars:true},
  {name:'Moonlit night',place:'Black Balsam Knob',season:'summer',time:'night',sky:['#070d1c','#132242','#2c4166'],sun:{x:.72,y:.2,c:'215,225,255',r:.18,moon:true},far:'#3d4f72',near:'#060a14',fog:'150,170,210',n:7,stars:true},
  {name:'Winter snow',place:'Mount Mitchell',grad:['#ffffff','#d3dee9','#8499b1','#33455c'],gradAmt:.85,season:'winter',time:'day',sky:['#8fa3b8','#bfccd8','#e6ebef'],sun:{x:.35,y:.25,c:'255,255,250',r:.3},far:'#b9c6d3',near:'#425466',fog:'240,245,250',n:7,snowCap:true,snow:520},
  {name:'Misty morning',place:'Doughton Park',season:'spring',time:'dawn',sky:['#8a9aa8','#b4c0c8','#dde3e4'],sun:{x:.4,y:.3,c:'250,250,245',r:.35},far:'#aab6c0',near:'#22313c',fog:'240,244,246',n:8},
  {name:'Storm clearing',place:'Roan Highlands',season:'summer',time:'day',sky:['#3e4c5e','#7d8c9b','#c9cfcf'],sun:{x:.6,y:.2,c:'255,248,225',r:.25},far:'#8794a2',near:'#1a242d',fog:'210,218,224',n:7,rays:true,clouds:{n:9,c:'150,160,172',shade:'78,88,102'}},
  // Photographs: public-domain images from the National Park Service's NPGallery, loaded from npgallery.nps.gov.
  {name:'Sunset over Mount Pisgah',type:'photo',place:'Mount Pisgah',season:'summer',time:'dusk',sky:['#5b6f8a','#8ea3b8','#c9d3dc'],sun:{x:.5,y:.3,c:'255,255,250',r:.3},far:'#7f90a3',near:'#1c2630',fog:'225,232,238',photo:{base:'https://npgallery.nps.gov/GetAsset/52020fbe8d8f4aa597fcbbc2efcde571',w:3000,h:2000,credit:'NPS/A. Armstrong',page:'https://npgallery.nps.gov/AssetDetail/52020fbe-8d8f-4aa5-97fc-bbc2efcde571'}},
  {name:'Graveyard Fields in fall',type:'photo',place:'Graveyard Fields',season:'fall',time:'day',sky:['#5b6f8a','#8ea3b8','#c9d3dc'],sun:{x:.5,y:.3,c:'255,255,250',r:.3},far:'#7f90a3',near:'#1c2630',fog:'225,232,238',photo:{base:'https://npgallery.nps.gov/BLRI/GetAsset/298fe500cea34426a2c4e5d010e50505',w:5059,h:1685,credit:'NPS/A. Armstrong',page:'https://npgallery.nps.gov/AssetDetail/298fe500-cea3-4426-a2c4-e5d010e50505'}},
  {name:'Parkway in summer',type:'photo',place:'Mount Pisgah area',season:'summer',time:'day',sky:['#5b6f8a','#8ea3b8','#c9d3dc'],sun:{x:.5,y:.3,c:'255,255,250',r:.3},far:'#7f90a3',near:'#1c2630',fog:'225,232,238',photo:{base:'https://npgallery.nps.gov/GetAsset/d2a4c80644c544e2a103d6473c1d7631',w:3680,h:2456,credit:'NPS/A. Armstrong',page:'https://npgallery.nps.gov/AssetDetail/d2a4c806-44c5-44e2-a103-d6473c1d7631'}},
  {name:'Parkway in fall',type:'photo',place:'Near Humpback Rocks, Virginia',season:'fall',time:'day',sky:['#5b6f8a','#8ea3b8','#c9d3dc'],sun:{x:.5,y:.3,c:'255,255,250',r:.3},far:'#7f90a3',near:'#1c2630',fog:'225,232,238',photo:{base:'https://npgallery.nps.gov/GetAsset/3a47f329-a568-4e84-89b0-34369917d75b',w:2000,h:1500,credit:'NPS/Victoria Stauffenberg',page:'https://npgallery.nps.gov/AssetDetail/3a47f329-a568-4e84-89b0-34369917d75b'}},
  {name:'Mount Craig and Balsam Cone',type:'photo',place:'Mount Mitchell area',season:'summer',time:'day',sky:['#5b6f8a','#8ea3b8','#c9d3dc'],sun:{x:.5,y:.3,c:'255,255,250',r:.3},far:'#7f90a3',near:'#1c2630',fog:'225,232,238',photo:{base:'https://npgallery.nps.gov/GetAsset/ad9ddf4886a84291a627afe663f80f19',w:3680,h:2456,credit:'NPS/A. Armstrong',page:'https://npgallery.nps.gov/AssetDetail/ad9ddf48-86a8-4291-a627-afe663f80f19'}},
  {name:'From Craggy Pinnacle',type:'photo',place:'Craggy Pinnacle',season:'summer',time:'day',sky:['#5b6f8a','#8ea3b8','#c9d3dc'],sun:{x:.5,y:.3,c:'255,255,250',r:.3},far:'#7f90a3',near:'#1c2630',fog:'225,232,238',photo:{base:'https://npgallery.nps.gov/GetAsset/ef42826a-5f2c-4725-a5ae-3e86b3b6fcd0',w:2592,h:1728,credit:'National Park Service',page:'https://npgallery.nps.gov/AssetDetail/ef42826a-5f2c-4725-a5ae-3e86b3b6fcd0'}},
  {name:'Graveyard Fields',type:'photo',place:'Graveyard Fields Overlook',season:'summer',time:'day',sky:['#5b6f8a','#8ea3b8','#c9d3dc'],sun:{x:.5,y:.3,c:'255,255,250',r:.3},far:'#7f90a3',near:'#1c2630',fog:'225,232,238',photo:{base:'https://npgallery.nps.gov/GetAsset/ec98371abd634409a1a36cc5bdbf2873',w:3680,h:2456,credit:'NPS/A. Armstrong',page:'https://npgallery.nps.gov/AssetDetail/ec98371a-bd63-4409-a1a3-6cc5bdbf2873'}},
  {name:'Mount Pisgah',type:'photo',place:'Mount Pisgah area',season:'summer',time:'day',sky:['#5b6f8a','#8ea3b8','#c9d3dc'],sun:{x:.5,y:.3,c:'255,255,250',r:.3},far:'#7f90a3',near:'#1c2630',fog:'225,232,238',photo:{base:'https://npgallery.nps.gov/BLRI/GetAsset/be212bdf71934f1b833f645756d44e74',w:2808,h:1872,credit:'NPS/A. Armstrong',page:'https://npgallery.nps.gov/AssetDetail/be212bdf-7193-4f1b-833f-645756d44e74'}},
  {name:'Looking Glass Rock in winter',type:'photo',place:'Looking Glass Rock',season:'winter',time:'day',snow:160,sky:['#5b6f8a','#8ea3b8','#c9d3dc'],sun:{x:.5,y:.3,c:'255,255,250',r:.3},far:'#7f90a3',near:'#1c2630',fog:'225,232,238',photo:{base:'https://npgallery.nps.gov/GetAsset/1050e71e676b463ebcd947e4777ec1de',w:3661,h:1362,credit:'NPS/A. Armstrong',page:'https://npgallery.nps.gov/AssetDetail/1050e71e-676b-463e-bcd9-47e4777ec1de'}},
];

const lerp=(a,b,t)=>a+(b-a)*t;
const hex=h=>{const n=parseInt(h.slice(1),16);return[n>>16&255,n>>8&255,n&255]};
const mix=(a,b,t)=>{const A=hex(a),B=hex(b);return'#'+A.map((v,i)=>Math.round(lerp(v,B[i],t)).toString(16).padStart(2,'0')).join('')};
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c};
const M=.06; // parallax margin per side
const PHOTO_CACHE=new Map(); // photos load once and are shared between rebuilds

/**
 * @param {HTMLCanvasElement} canvas
 * @param {() => {rainOn:boolean, rainV:number, birdsOn:boolean}} getLive  current sound mix, read every frame
 * @param {{zoom?:number, scene?:number, onScene?:(i:number)=>void}} opts
 */
export function createScenery(canvas, getLive, opts = {}) {
  const cx=canvas.getContext('2d');
  const buf=document.createElement('canvas'),bx=buf.getContext('2d');
  const RM=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let rnd=Math.random;
  const rand=(a,b)=>a+rnd()*(b-a);
  let W=window.innerWidth,H=window.innerHeight,DPR=1;
  let T=0,last=performance.now(),paused=false,clock=0,curI=Math.min(SCENES.length-1,Math.max(0,opts.scene|0)),cur=null,fade=null,raf=0;
  let ZT=clampZoom(opts.zoom ?? .85),zv=ZT;
  const ROTATE=150,FADE=5;
  const cache={};

  /* seeded randomness so a scene looks the same after a zoom rebuild */
  const mulberry=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  const SEEDS=SCENES.map(()=>Math.random()*1e9|0);

  function ridgeLine(X,base,amp){
    const f=[rand(.6,1.3),rand(1.8,3.2),rand(5,8),rand(11,17)],p=f.map(()=>rand(0,6.28)),a=[1,.42,.16,.06],pts=[];
    for(let x=-X;x<=W+X+12;x+=6){const u=x/W;let y=0;for(let i=0;i<4;i++)y+=Math.sin(u*f[i]*6.28+p[i])*a[i];pts.push(base-y*amp)}
    return pts;
  }
  function ridges(g,s,n,from,to,top,span,o,seed){
    const {X,Y}=o;let last=0;
    for(let i=from;i<to;i++){
      rnd=mulberry(seed*31+i+1);
      const d=i/(n-1),base=H*(top+span*d),amp=H*(.025+.05*d),k=Math.pow(d,1.25),line=ridgeLine(X,base,amp);
      // anime-style ridge: one smooth vertical gradient, lit at the crest and deepening into the valley
      const col=mix(s.far,s.near,k),crest=Math.min(...line),gr=g.createLinearGradient(0,crest,0,base+H*.28);
      if(s.grad){ // seasonal palette, crest -> base, strongest on the nearer ridges
        const amt=Math.min(1,(s.gradAmt||.85)*Math.pow(d,.9)+.08);
        s.grad.forEach((c,j)=>gr.addColorStop(j/(s.grad.length-1),mix(col,c,amt*(j===s.grad.length-1?.8:1))));
      }else{
        gr.addColorStop(0,mix(col,'#ffffff',.1*(1-d)+.04));gr.addColorStop(.45,col);gr.addColorStop(1,mix(col,'#000000',.18*d));
      }
      g.fillStyle=gr;g.beginPath();g.moveTo(-X,H+Y);line.forEach((y,j)=>g.lineTo(-X+j*6,y));g.lineTo(W+X,H+Y);g.closePath();g.fill();
      if(s.snowCap&&d>.12){ // snow settles on the high points and fades softly downhill
        const sg=g.createLinearGradient(0,crest,0,base+amp*.6);sg.addColorStop(0,`rgba(250,252,255,${.35+.35*d})`);sg.addColorStop(1,'rgba(250,252,255,0)');
        g.fillStyle=sg;g.beginPath();g.moveTo(-X,line[0]);line.forEach((y,j)=>g.lineTo(-X+j*6,y));
        for(let j=line.length-1;j>=0;j--){const y=line[j],lift=Math.max(0,(base-y)/amp);g.lineTo(-X+j*6,y+2+d*4+lift*amp*.7)}
        g.closePath();g.fill();
      }
      if(d>.25){ // thin rim light along the crest
        g.strokeStyle=`rgba(${s.fog},${.1+.18*d})`;g.lineWidth=1+d*1.2;g.beginPath();line.forEach((y,j)=>j?g.lineTo(-X+j*6,y+.5):g.moveTo(-X,y+.5));g.stroke();
      }
      const hz=g.createLinearGradient(0,base-amp,0,base+H*.2);
      hz.addColorStop(0,`rgba(${s.fog},0)`);hz.addColorStop(1,`rgba(${s.fog},${.08+.22*(1-d)})`);
      g.save();g.globalCompositeOperation='source-atop';g.fillStyle=hz;g.fillRect(-X,base-amp*1.5,W+2*X,H+Y);g.restore();
      last=base;
    }
    return last;
  }
  function fogBand(y,count,hScale,s){
    const dir=rnd()<.5?-1:1,am=s.fogMul||1,hm=s.fogH||1; // each band rolls one way, like valley fog
    return Array.from({length:count+3+(s.fogN||0)},()=>({x:rand(-.3,1.1)*W,y:y+rand(-.035,.035)*H,w:rand(.45,.9)*W,h:rand(.07,.13)*H*hScale*hm,v:rand(14,34)*dir*(W/1200),a:Math.min(.9,rand(.22,.45)*am),ph:rand(0,6),bob:rand(.006,.016)*H,rate:rand(.05,.12)}));
  }
  function build(i,E){
    const s=SCENES[i],X=W*((E-1)/2+M+.03),Y=H*((E-1)/2+.03),ww=W+2*X,wh=H+2*Y,q=Math.min(1,Math.sqrt(3.6e6/(ww*wh)));
    const o={s,E,X,Y,ww,wh,groups:[],fogs:[]};
    const layer=()=>{const c=mk(ww*q,wh*q),g=c.getContext('2d');g.setTransform(q,0,0,q,X*q,Y*q);return[c,g]};
    try{
      rnd=mulberry(SEEDS[i]);o.t0=rand(0,50);
      o.stars=s.stars?Array.from({length:260},()=>[rand(-.4,1.4)*W,rand(-.4,.45)*H,rand(.08,.55)]):null;
      const fs=mk(256,256),fg=fs.getContext('2d'),fr=fg.createRadialGradient(128,128,0,128,128,128);
      fr.addColorStop(0,`rgba(${s.fog},.9)`);fr.addColorStop(.5,`rgba(${s.fog},.35)`);fr.addColorStop(1,`rgba(${s.fog},0)`);fg.fillStyle=fr;fg.fillRect(0,0,256,256);o.sprite=fs;

      if(s.type==='photo')o.photo=loadPhoto(s);
      else{
        const n=s.n,cuts=[[0,3,.15],[3,5,.45],[5,n,1]];
        cuts.forEach(([a,b,d],k)=>{const[c,g]=layer(),y=ridges(g,s,n,a,b,.44,.42,o,SEEDS[i]);o.groups.push({cv:c,d});rnd=mulberry(SEEDS[i]+77*k+5);o.fogs.push(fogBand(y+H*.02,k===2?4:6,k===2?.7:1,s))});
      }
      if(s.fence){ // Parkway overlook: grassy knoll and a split-rail fence in silhouette
        rnd=mulberry(SEEDS[i]+901);
        const[c,g]=layer(),dark=mix(s.near,'#000000',.35),top=x=>H*(.9-.035*Math.sin((x/W)*2.2+.6));
        g.fillStyle=dark;g.beginPath();g.moveTo(-X,H+Y);for(let x=-X;x<=W+X;x+=10)g.lineTo(x,top(x));g.lineTo(W+X,H+Y);g.closePath();g.fill();
        g.strokeStyle=dark;g.lineWidth=1.3;g.beginPath();
        for(let x=-X;x<W+X;x+=rand(2,5)){const y=top(x)+1,h=rand(4,14);g.moveTo(x,y);g.quadraticCurveTo(x+rand(-3,3),y-h*.6,x+rand(-4,4),y-h)}
        g.stroke();
        const ph=Math.min(H*.08,64),gap=Math.max(70,W*.075),postW=Math.max(4,W*.004),fy=x=>top(x)-2;
        let px=-X;const posts=[];while(px<W+X){posts.push(px);px+=gap*rand(.9,1.1)}
        g.fillStyle=dark;posts.forEach(x=>g.fillRect(x-postW/2,fy(x)-ph,postW,ph+4));
        g.strokeStyle=dark;g.lineWidth=Math.max(3,W*.0028);g.lineCap='round';
        for(const h of[.32,.72]){g.beginPath();posts.forEach((x,j)=>{const y=fy(x)-ph*h;if(!j){g.moveTo(x,y);return}const x0=posts[j-1];g.quadraticCurveTo((x0+x)/2,(fy(x0)+fy(x))/2-ph*h+3,x,y)});g.stroke()}
        o.groups.push({cv:c,d:1.25});
      }
      if(s.clouds){
        rnd=mulberry(SEEDS[i]+433);const C=s.clouds;
        o.clouds=Array.from({length:C.n},()=>{
          const cw=320,ch=150,cv=mk(cw,ch),g=cv.getContext('2d'),puffs=rand(7,11)|0;g.fillStyle=`rgb(${C.c})`;
          for(let k=0;k<puffs;k++){const t=k/(puffs-1),r=(22+38*Math.sin(Math.PI*t))*rand(.75,1.15);g.beginPath();g.arc(30+t*260,112-r*.55+rand(-6,6),r,0,7);g.fill()}
          g.fillRect(30,100,260,22);
          const sh=g.createLinearGradient(0,40,0,ch);sh.addColorStop(0,`rgba(${C.shade},0)`);sh.addColorStop(1,`rgba(${C.shade},.9)`);
          g.globalCompositeOperation='source-atop';g.fillStyle=sh;g.fillRect(0,0,cw,ch);
          const w=rand(.16,.32)*W;return{cv,x:rand(-.3,1.2)*W,y:rand(-.12,.28)*H,w,h:w*ch/cw,v:rand(4,11)*(W/1200),a:rand(.75,.95)};
        });
      }
      if(s.leaves){ // autumn leaves drifting down, tumbling as they fall; bigger ones read as closer
        const cols=['#e8a23a','#d9622b','#b8402f','#c98a2b','#8c3b2a','#f0c14b'],k=Math.min(1.4,Math.max(.7,W/1200));
        o.leaves=Array.from({length:s.leaves},()=>{const z=Math.pow(rand(0,1),1.6);return{x:rand(-.2,1.2)*W,y:rand(-.3,1.1)*H,z,size:(5+z*13)*k,vy:(22+z*40)*k,vx:rand(8,26)*k,sway:rand(18,40)*k,ph:rand(0,6.28),rot:rand(0,6.28),vr:rand(-1.6,1.6),fr:rand(1.5,3.5),c:cols[(rand(0,cols.length))|0]}});
      }
      if(s.snow)o.snow=Array.from({length:typeof s.snow==='number'?s.snow:320},()=>({x:rand(-.2,1.2)*W,y:rand(-.2,1.1)*H,r:rand(.8,2.6),v:rand(18,48),ph:rand(0,6)}));
      if(s.rays){ // soft light shafts, pre-rendered and blurred once
        const R=256,rc=mk(R*2,R*2),g=rc.getContext('2d');g.translate(R,R);g.filter='blur(5px)';g.globalCompositeOperation='lighter';
        for(let k=0;k<11;k++){const a=Math.PI*.5+(k-5)*.2+rand(-.06,.06),w=rand(.025,.06),gr2=g.createRadialGradient(0,0,R*.05,0,0,R);
          gr2.addColorStop(0,`rgba(${s.sun.c},0)`);gr2.addColorStop(.15,`rgba(${s.sun.c},.2)`);gr2.addColorStop(1,`rgba(${s.sun.c},0)`);g.fillStyle=gr2;
          g.beginPath();g.moveTo(0,0);g.lineTo(Math.cos(a-w)*R,Math.sin(a-w)*R);g.lineTo(Math.cos(a+w)*R,Math.sin(a+w)*R);g.closePath();g.fill()}
        o.rays=rc;
      }
    }finally{rnd=Math.random}
    return o;
  }

  /* ---------- per-frame drawing ---------- */
  /* ---------- photographs ---------- */
  function loadPhoto(s){
    const key=s.photo.base;
    if(PHOTO_CACHE.has(key))return PHOTO_CACHE.get(key);
    const big=Math.max(screen.width,screen.height)*(window.devicePixelRatio||1)>1700||s.photo.w/s.photo.h>2;
    const p={img:new Image(),ok:false,failed:false};
    p.img.decoding='async';
    p.img.onload=()=>{p.ok=true};p.img.onerror=()=>{p.failed=true};
    p.img.src=`${s.photo.base}/${big?'proxyhires':'proxymdres'}.jpg`;
    PHOTO_CACHE.set(key,p);
    return p;
  }
  function drawPhoto(g,o){
    const {X,Y}=o,RW=W+2*X,RH=H+2*Y,s=o.s,p=o.photo;
    const bg=g.createLinearGradient(0,-Y,0,H+Y);bg.addColorStop(0,s.sky[0]);bg.addColorStop(.6,s.sky[2]);bg.addColorStop(1,s.near);
    g.fillStyle=bg;g.fillRect(-X,-Y,RW,RH);
    if(p.ok){
      // slow pan and gentle zoom over the photo; panoramas glide side to side
      const iw=p.img.naturalWidth,ih=p.img.naturalHeight,pano=iw/ih>(RW/RH)*1.25;
      const z=Math.max(RW/iw,RH/ih)*(pano?1.03:1.1+(RM?0:.04*Math.sin(T*.01+o.t0)));
      const dw=iw*z,dh=ih*z,px=RM?.5:.5+.5*Math.sin(T*(pano?.012:.008)+o.t0),py=RM?.5:.5+.3*Math.sin(T*.006+o.t0*2);
      g.drawImage(p.img,-X-(dw-RW)*px,-Y-(dh-RH)*py,dw,dh);
    }else{
      g.fillStyle='rgba(255,255,255,.75)';g.font='15px "Nunito Sans", system-ui, sans-serif';g.textAlign='center';
      g.fillText(p.failed?'This photo could not load. Check your connection, or pick a painted view.':'Loading photo…',W/2,H*.72);
      g.textAlign='start';
    }
  }

  function drawSky(g,o,dt){
    const s=o.s,{X,Y}=o,u=s.sun;
    const gr=g.createLinearGradient(0,0,0,H*.8);gr.addColorStop(0,s.sky[0]);gr.addColorStop(.55,s.sky[1]);gr.addColorStop(1,s.sky[2]);
    g.fillStyle=gr;g.fillRect(-X,-Y,W+2*X,H+2*Y);
    if(o.stars){g.fillStyle='#fff';for(const[x,y,a]of o.stars){g.globalAlpha=a;g.fillRect(x,y,1.3,1.3)}g.globalAlpha=1}
    const sx=u.x*W,sy=u.y*H,sr=u.r*Math.max(W,H),rg=g.createRadialGradient(sx,sy,0,sx,sy,sr);
    rg.addColorStop(0,`rgba(${u.c},.85)`);rg.addColorStop(.14,`rgba(${u.c},.4)`);rg.addColorStop(1,`rgba(${u.c},0)`);g.fillStyle=rg;g.fillRect(sx-sr,sy-sr,sr*2,sr*2);
    if(u.disc){g.fillStyle=`rgba(${u.c},.85)`;g.beginPath();g.arc(sx,sy,Math.min(W,H)*.028,0,7);g.fill()}
    if(u.moon){const mr=Math.min(W,H)*.032;g.fillStyle=`rgb(${u.c})`;g.beginPath();g.arc(sx,sy,mr,0,7);g.fill();
      g.fillStyle='rgba(120,130,160,.18)';[[-.3,-.2,.28],[.25,.15,.2],[-.05,.35,.16]].forEach(([a,b,r])=>{g.beginPath();g.arc(sx+a*mr,sy+b*mr,r*mr,0,7);g.fill()})}
    if(o.rays){
      const L=Math.max(W,H)*1.4;g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.85+.15*Math.sin(T*.09);
      g.translate(sx,sy);g.rotate(Math.sin(T*.03)*.025);g.drawImage(o.rays,-L,-L,L*2,L*2);g.restore();
    }
    if(o.clouds){
      for(const c of o.clouds){c.x+=c.v*dt;if(c.x>W+X)c.x=-X-c.w;g.globalAlpha=c.a;g.drawImage(c.cv,c.x,c.y,c.w,c.h)}
      g.globalAlpha=1;
    }
  }
  function drawFog(g,o,band,dt,sh){
    const {X}=o;
    for(const f of band){
      f.x+=f.v*dt;if(f.x>W+X)f.x=-X-f.w;if(f.x<-X-f.w)f.x=W+X;
      const ph=T*f.rate+f.ph,w=f.w*(1+.12*Math.sin(ph*.7)),h=f.h*(1+.25*Math.sin(ph*1.3)),y=f.y+Math.sin(ph)*f.bob;
      g.globalAlpha=f.a*(.6+.4*Math.sin(ph*.9));g.drawImage(o.sprite,f.x+sh*.5-(w-f.w)/2,y-h/2,w,h);
    }
    g.globalAlpha=1;
  }
  function render(g,o,dt){
    if(o.photo)drawPhoto(g,o);else drawSky(g,o,dt);
    const drift=RM?0:Math.sin(T*.012+o.t0);
    o.groups.forEach((gp,k)=>{
      const sh=drift*M*W*gp.d*.9;g.drawImage(gp.cv,-o.X+sh,-o.Y,o.ww,o.wh);
      if(o.fogs[k])drawFog(g,o,o.fogs[k],dt,sh);
    });
    if(o.leaves){
      const {X,Y}=o;
      for(const l of o.leaves){
        l.y+=l.vy*dt;l.x+=(l.vx+Math.sin(T*.8+l.ph)*l.sway)*dt;l.rot+=l.vr*dt;
        if(l.y>H+Y*.5+20){l.y=-Y*.5-20;l.x=rand(-X,W+X*.6)}if(l.x>W+X+20)l.x=-X-20;
        const flip=Math.cos(T*l.fr+l.ph),sz=l.size;
        g.save();g.translate(l.x,l.y);g.rotate(l.rot);g.scale(1,Math.max(.15,Math.abs(flip)));
        g.globalAlpha=.55+.45*l.z;g.fillStyle=flip<0?mix(l.c,'#000000',.18):l.c;
        g.beginPath();g.moveTo(-sz,0);g.quadraticCurveTo(-sz*.1,-sz*.85,sz,0);g.quadraticCurveTo(-sz*.1,sz*.85,-sz,0);g.fill();
        g.strokeStyle=mix(l.c,'#000000',.35);g.lineWidth=Math.max(.6,sz*.08);g.beginPath();g.moveTo(-sz*1.25,0);g.lineTo(sz*.8,0);g.stroke();
        g.restore();
      }
      g.globalAlpha=1;
    }
    if(o.snow){
      const {X,Y}=o;g.fillStyle='rgba(255,255,255,.85)';g.beginPath();
      for(const f of o.snow){f.y+=f.v*dt;f.x+=Math.sin(T*.6+f.ph)*12*dt+6*dt;if(f.y>H+Y*.5){f.y=-Y*.5-5;f.x=rand(-X,W+X)}if(f.x>W+X)f.x=-X;
        g.moveTo(f.x+f.r,f.y);g.arc(f.x,f.y,f.r,0,7)}
      g.fill();
    }
  }
  function cam(g){
    const z=(RM?1:1.012+.012*Math.sin(T*.021))*zv,px=RM?0:Math.sin(T*.013)*W*.012,py=RM?0:Math.cos(T*.017)*H*.008;
    g.translate(W/2+px,H/2+py);g.scale(z,z);g.translate(-W/2,-H/2);
  }


  /* ---------- rain + birds overlays (screen space) ---------- */
  const rain=Array.from({length:520},()=>({x:Math.random(),y:Math.random(),l:rand(12,26),v:rand(.9,1.4)}));
  let rl=0,flock=[],nextFlock=4;
  function overlays(dt){
    const live=getLive();
    const target=live.rainOn?live.rainV/100:0;rl+=(target-rl)*Math.min(1,dt*.6);
    if(rl>.01){
      cx.fillStyle=`rgba(16,24,34,${.24*rl})`;cx.fillRect(0,0,W,H);
      const n=Math.floor(rain.length*rl);cx.strokeStyle='rgba(225,233,242,.32)';cx.lineWidth=1;cx.beginPath();
      for(let i=0;i<n;i++){const r=rain[i];r.y+=r.v*dt*1.6;r.x+=r.v*dt*.22;if(r.y>1.05){r.y=-.05;r.x=Math.random()}if(r.x>1.05)r.x-=1.1;
        const x=r.x*W,y=r.y*H;cx.moveTo(x,y);cx.lineTo(x-r.l*.14,y-r.l)}
      cx.stroke();
    }
    nextFlock-=dt;
    if(nextFlock<=0&&dt>0){nextFlock=rand(18,40);if(live.birdsOn&&!RM&&cur.s.time!=='night'){const dir=Math.random()<.5?1:-1,y=rand(.12,.32)*H,c=1+(rand(0,4)|0);for(let k=0;k<c;k++)flock.push({x:dir>0?-30-k*rand(20,45):W+30+k*rand(20,45),y:y+rand(-25,25),v:dir*rand(38,60),s:rand(4,7),ph:rand(0,6)})}}
    if(flock.length){
      cx.strokeStyle='rgba(20,26,36,.6)';cx.lineWidth=1.4;cx.beginPath();
      flock=flock.filter(b=>{b.x+=b.v*dt;b.y+=Math.sin(T*.8+b.ph)*dt*4;const f=Math.sin(T*7+b.ph)*b.s*.7;
        cx.moveTo(b.x-b.s,b.y-f);cx.quadraticCurveTo(b.x-b.s*.4,b.y-f*.3-1,b.x,b.y);cx.quadraticCurveTo(b.x+b.s*.4,b.y-f*.3-1,b.x+b.s,b.y-f);
        return b.x>-80&&b.x<W+80});
      cx.stroke();
    }
  }

  /* ---------- scene cache, zoom, resize ---------- */
  function clampZoom(z){return Math.min(ZOOM_MAX,Math.max(ZOOM_MIN,z))}
  const needE=()=>1/Math.min(zv,ZT)+.04;
  const get=(i,E)=>(cache[i]&&cache[i].E===E)?cache[i]:(cache[i]=build(i,E));
  function rebuild(E){for(const k in cache)delete cache[k];cur=get(curI,E);if(fade)fade.o=get(fade.i,E)}
  function prune(){for(const k in cache)if(+k!==curI&&!(fade&&+k===fade.i))delete cache[k]}
  function goTo(i){
    i=((i%SCENES.length)+SCENES.length)%SCENES.length;
    if(fade){curI=fade.i;cur=fade.o;fade=null;prune()} // finish any running crossfade instantly
    if(i===curI)return;
    fade={i,o:get(i,cur.E),p:0};clock=0;opts.onScene?.(i);
  }
  // "next" and the automatic rotation stay within the same kind of view: painted or photo
  const next=()=>{const from=fade?fade.i:curI,kind=SCENES[from].type==='photo';for(let k=1;k<=SCENES.length;k++){const j=(from+k)%SCENES.length;if((SCENES[j].type==='photo')===kind)return goTo(j)}};
  function size(){
    W=window.innerWidth;H=window.innerHeight;DPR=Math.min(window.devicePixelRatio||1,1.5);
    for(const c of[canvas,buf]){c.width=Math.round(W*DPR);c.height=Math.round(H*DPR)}
    rebuild(needE());
  }

  /* ---------- frame loop ---------- */
  let frameMs=1000/30,autoRotate=true,flashA=0; // 30 fps is plenty for slow scenery and saves battery
  function frame(now){
    raf=requestAnimationFrame(frame);
    if(now-last<frameMs-2)return;
    const raw=Math.min(.05,(now-last)/1000);last=now;const dt=paused?0:raw;
    zv+=(ZT-zv)*Math.min(1,raw*2.5);if(Math.abs(ZT-zv)<.001)zv=ZT;
    const need=needE();
    if(cur.E<need-1e-3||(zv===ZT&&cur.E>need+.1))rebuild(need);
    T+=dt;clock+=dt;if(autoRotate&&clock>ROTATE)next();
    cx.setTransform(DPR,0,0,DPR,0,0);cx.save();cam(cx);render(cx,cur,dt);cx.restore();
    if(fade){
      fade.p=Math.min(1,fade.p+dt/FADE);
      bx.setTransform(DPR,0,0,DPR,0,0);bx.save();cam(bx);render(bx,fade.o,dt);bx.restore();
      const e=fade.p*fade.p*(3-2*fade.p);cx.setTransform(1,0,0,1,0,0);cx.globalAlpha=e;cx.drawImage(buf,0,0);cx.globalAlpha=1;cx.setTransform(DPR,0,0,DPR,0,0);
      if(fade.p>=1){curI=fade.i;cur=fade.o;fade=null;prune()}
    }
    overlays(dt);
    if(flashA>.01){cx.setTransform(1,0,0,1,0,0);cx.fillStyle=`rgba(235,240,255,${flashA})`;cx.fillRect(0,0,canvas.width,canvas.height);flashA*=Math.pow(.02,raw);}
  }

  let rT=0;
  const onResize=()=>{clearTimeout(rT);rT=setTimeout(size,200)};
  window.addEventListener('resize',onResize);
  size();raf=requestAnimationFrame(frame);

  return {
    next,
    goTo,
    setZoom(z){ZT=clampZoom(z)},
    setPaused(p){paused=p},
    /** Sleep mode: redraw only a few times a second. */
    setLowPower(on){frameMs=on?250:1000/30},
    /** Live mode picks the view itself, so the automatic rotation stops. */
    setAutoRotate(on){autoRotate=on;clock=0},
    /** A lightning flash, used with distant thunder. */
    flash(strength=1){if(!RM)flashA=Math.min(.5,.18+.3*strength)},
    current:()=>curI,
    destroy(){cancelAnimationFrame(raf);clearTimeout(rT);window.removeEventListener('resize',onResize);for(const k in cache)delete cache[k]},
  };
}
