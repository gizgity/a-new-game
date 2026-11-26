'use strict';

// Review artwork in projected ground coordinates. All times are seconds after commit.
const circle = 2 * Math.PI;
const saturate = n => Math.max(0, Math.min(1, n));
const out = n => 1 - (1 - saturate(n)) ** 3;
const fade = (t, from, to) => 1 - saturate((t - from) / (to - from));
const polar = (r, a) => [r * Math.cos(a), r * Math.sin(a)];
function hash(i, seed) {
  const h = Math.sin(i * 83.19 + seed * 219.17) * 41978.3254;
  return h - Math.floor(h);
}
const crops = {
  coal: [78,220,210,133], torch: [388,48,286,317], eruption: [704,16,373,348],
  smoke: [1130,28,270,327], wind0: [25,401,337,303], wind1: [394,398,316,307],
  wind2: [730,388,348,320], wind3: [1112,392,309,308], blade: [22,797,340,237],
  dart: [378,840,313,149], crest: [713,780,374,240], arc: [1098,824,343,173]
};
function stamp(ctx, name, x, y, w, h, alpha = 1, anchorY = .5) {
  if (alpha <= 0 || w <= 0 || h <= 0) return;
  ctx.save();
  ctx.globalAlpha *= saturate(alpha);
  ctx.drawImage(elements, ...crops[name], x - w / 2, y - h * anchorY, w, h);
  ctx.restore();
}
function path(ctx, pts, fill, stroke, width = 1, alpha = 1) {
  if (alpha <= 0) return;
  ctx.save();
  ctx.globalAlpha *= saturate(alpha);
  ctx.beginPath(); ctx.moveTo(...pts[0]);
  for (const p of pts.slice(1)) ctx.lineTo(...p);
  if (fill) { ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.lineJoin = 'bevel'; ctx.stroke(); }
  ctx.restore();
}
function rail(ctx, r, a, b, width, color, alpha) {
  ctx.save();
  ctx.beginPath(); ctx.arc(0, 0, r, a, b);
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.globalAlpha *= saturate(alpha); ctx.stroke();
  ctx.restore();
}
function boundary(ctx, r, sections, color, opacity, span = .47) {
  for (let i = 0; i < sections; i++) {
    const a = i * circle / sections;
    rail(ctx, r, a, a + span * circle / sections, 1.9, color, opacity);
  }
}
function diamond(ctx, x, y, r, color, alpha) {
  path(ctx, [[x-r,y],[x,y-r*.6],[x+r,y],[x,y+r*.6],[x-r,y]], null, color, 1.7, alpha);
}
// A few directed pieces with visible ballistic arcs instead of a uniform particle halo.
function fragments(ctx, t, count, reach, colors, seed, lifetime) {
  for (let i = 0; i < count; i++) {
    const age = (t - hash(i,seed+2)*.045) / (lifetime * (.70+.30*hash(i,seed+1)));
    if (age < 0 || age >= 1) continue;
    const a = hash(i,seed)*circle;
    const [x,y] = polar(reach * (.3+.69*hash(i,seed+3)) * out(age),a);
    const lift = Math.sin(age*Math.PI) * (12+31*hash(i,seed+5));
    const size = (2+3*hash(i,seed+7))*(1-age*.52);
    ctx.save(); ctx.translate(x,y-lift); ctx.rotate(a+age*(i%2?3:-2));
    path(ctx,[[-size*1.8,0],[0,-size*.65],[size,0],[-size*.2,size*.58]],colors[i%colors.length],null,1,fade(age,.5,1));
    ctx.restore();
  }
}
function slash(ctx,t) {
  const energy=fade(t,.085,.29);
  if (!energy) return;
  const progress=out(t/.145), tip=-1.31+2.62*progress;
  // The cutting edge sweeps once; the wake breaks up along its path.
  const start=Math.max(-1.31,tip-1.6);
  for(let i=0;i<2;i++) {
    const r=100-i*12, pts=[];
    for(let j=0;j<=18;j++)pts.push(polar(r,start+(tip-start)*j/18));
    for(let j=18;j>=0;j--)pts.push(polar(r-(5+i*3)*Math.sin(Math.PI*j/18),start+(tip-start)*j/18));
    path(ctx,pts,['#bcffe5','#48a68c','#233b48'][i],null,1,energy*(1-i*.18));
  }
  ctx.save();ctx.rotate(tip-.15);
  stamp(ctx,'blade',52,0,97,87,energy);
  path(ctx,[[16,3],[78,-5],[100,0],[62,1]],'#e5fff5',null,1,.82*fade(t,.06,.14));
  ctx.restore();
  for(let i=0;i<6;i++) {
    const a=-1.2+i*.45, age=t-.012*i;
    if(age<0)continue;
    const [x,y]=polar(82+i%3*7,a);
    path(ctx,[[x,y],[x-7*Math.cos(a+.8),y-12*Math.sin(a+.8)]],null,'#b2f6dc',1.7,fade(age,.04,.19));
  }
}
function contactCut(ctx,x,y,t,color) {
  if(t<0 || t>.15)return;
  const s=1+out(t/.08)*11,alpha=fade(t,.025,.15);
  ctx.save();ctx.translate(x,y);
  path(ctx,[[-s*.73,s],[0,-3],[s*.85,-s],[2,1]],'#efffec',null,1,alpha);
  path(ctx,[[0,0],[s*.68,-2],[s*1.6,1]],color,null,1,alpha);
  ctx.restore();
}
function needle(ctx,t) {
  const x=t*384;
  if(t<.085) {
    const w=32*fade(t,0,.085);
    path(ctx,[[14,-11],[24,-17],[24+w,-11],[20,-6]],'#baffde',null,1,fade(t,.02,.085));
  }
  // Mock contacts at 91 and 178. The second one consumes the remaining pierce.
  if(x<178)stamp(ctx,'dart',Math.max(22,x)-9,-10,Math.min(57,20+x*.65),20);
  for(const at of [91,178])contactCut(ctx,at,-10,t-at/384,'#6ef3cb');
}
function nova(ctx,t) {
  const ending=fade(t,.10,.37);
  boundary(ctx,102.4,9,'#a6ffd9',fade(t,.036,.15),.58);
  for(let i=0;i<7;i++) {
    const a=i*circle/7+.18;
    const r=73+out(t/.14)*25;
    const [x,y]=polar(r,a);
    ctx.save();ctx.translate(x,y);ctx.rotate(a+Math.PI/2);
    stamp(ctx,'crest',0,0,(42+hash(i,13)*19)*ending,17+21*Math.sin(saturate(t/.25)*Math.PI),ending);
    ctx.restore();
    if(t<.09)path(ctx,[polar(21+i%3*5,a),polar(55,a-.08),polar(62,a+.04),polar(94,a)],null,'#a9ffe1',1.6,fade(t,.03,.09));
  }
  fragments(ctx,t,15,86,['#86f3ce','#355c63','#e3fff2'],17,.35);
}
function beam(ctx,t,length) {
  if(t>=1)return;
  const pulse=t<.1?0:fade((t+.000001)%.1,.026,.086);
  const step=Math.floor(t*29), from=20, y=-10;
  const end=Math.max(from+1,length), points=[];
  for(let i=0;i<=9;i++) {
    const x=from+(end-from)*i/9;
    points.push([x,y+(i===0||i===9?0:(hash(i,step)-.5)*(10+9*pulse))]);
  }
  path(ctx,points,null,'#324f9b',6,.82);
  path(ctx,points,null,'#71c1ff',3.5,.95);
  path(ctx,points,null,'#f4fbff',1.2+1.15*pulse,.94);
  // The return stroke forks then reconnects within the channel width.
  for(const i of [2,5]){
    const a=points[i], b=points[i+2], sign=a[1]>y?-1:1;
    path(ctx,[a,[a[0]+8,y+sign*10],[a[0]+17,y+sign*7],b],null,'#b0baff',1.8,.63+.34*pulse);
  }
  if(pulse>.08) {
    ctx.save();ctx.translate((from+end)/2,y);ctx.scale(1,step%2?1:-1);
    stamp(ctx,'arc',0,0,end-from,16+6*pulse,pulse);
    ctx.restore();
    contactCut(ctx,end-2,y,(1-pulse)*.085,'#99cdff');
  }
}
function blast(ctx,t) {
  if(t<0 || t>=.64)return;
  // Fracture on contact, rising column, split crest, then loose cooling cinders.
  boundary(ctx,96,7,'#a0d9c4',fade(t,.029,.105)*.82,.40);
  const shock=out(t/.15), front=fade(t,.04,.16);
  for(let i=0;i<5;i++) {
    const a=i*circle/5+.27;
    rail(ctx,Math.max(3,90*shock),a,a+.52,3-front,'#cf8770',front*.72);
  }
  const lift=out(t/.13);
  stamp(ctx,'coal',0,1,49+lift*18,29+lift*12,fade(t,.033,.094),.91);
  if(t>.022 && t<.21) {
    const u=out((t-.022)/.095);
    stamp(ctx,'torch',-4*u,4,36+u*54,18+u*100,fade(t,.108,.21),.94);
  }
  if(t>.088 && t<.35){
    const u=out((t-.088)/.14);
    stamp(ctx,'eruption',-2-u*5,4,82+u*51,72+u*46,saturate((t-.088)/.052)*fade(t,.205,.35),.94);
  }
  if(t>.195){
    const u=out((t-.195)/.42);
    stamp(ctx,'smoke',-5-u*9,3-u*11,77+u*38,62+u*43,saturate((t-.195)/.08)*fade(t,.32,.61)*.82,.94);
  }
  fragments(ctx,t,22,93,['#ca513c','#ffaf5e','#753a3f','#ffe3a2'],41,.63);
}
function cyclone(ctx,t) {
  if(t<0 || t>=4.16)return;
  const life=fade(t,4,4.16), open=out(t/.20)*life;
  const pulse=t>=.5?fade((t+.00001)%.5,0,.16):0;
  if(t<4) {
    boundary(ctx,112,12,'#81ced2',.63,.32);
    for(let i=0;i<4;i++){
      const a=i*Math.PI*.5+.4;ctx.save();ctx.rotate(a);
      path(ctx,[[111,-5],[104,0],[111,5]],null,'#b5e8e0',1.7,.64);ctx.restore();
    }
  }
  for(let i=0;i<10;i++) {
    const a=t*2.8+i*2.4, r=85-i%4*12;
    rail(ctx,r,a,a+.14+.27*pulse,1+i%2,'#a4d1cd',open*(.31+.12*pulse));
  }
  const phase=t*6.4, idx=Math.floor(phase)%4, mix=saturate(((phase%1)-.76)/.24);
  const sway=Math.sin(t*5.4)*5*open;
  const w=(94+7*Math.sin(t*4.4)-9*pulse)*open, h=(101+9*pulse)*open;
  stamp(ctx,'wind'+idx,sway,2,w,h,.94*(1-mix),.96);
  if(mix)stamp(ctx,'wind'+((idx+1)%4),sway,2,w,h,.94*mix,.96);
  for(let i=0;i<6;i++){
    const angle=t*5.8+i*1.9,r=21+i*3.7;
    const x=Math.cos(angle)*r+sway,y=Math.sin(angle)*r*.33-13-i*10;
    path(ctx,[[x-3,y+1],[x,y-2],[x+5,y-1]],null,'#c4e4e1',1.3,open*(.31+.19*pulse));
  }
}
function ward(ctx,t) {
  if(t>=3)return;
  const open=out(t/.14), detach=saturate((t-2.8)/.2);
  for(let i=0;i<6;i++) {
    const a=i*circle/6-.34, r=31+19*(1-open)+15*detach;
    const [x,y]=polar(r,a);
    ctx.save();ctx.translate(x,y-10);ctx.rotate(a+Math.PI/2+(1-open)*.7+detach*.36);
    ctx.scale(1,Math.max(.12,1-detach));
    const alpha=(1-detach)*(.76+.22*fade(t,.16,.44)), plate=[[-14,4],[-12,-6],[-4,-9],[0,-14],[13,-5],[14,4],[0,10]];
    path(ctx,plate,'#183746','#70d9eb',1.9,alpha);
    path(ctx,[[-11,-7],[0,-12],[-1,1],[-14,4]],'#519eac',null,1,alpha);
    path(ctx,[[-11,-7],[0,-12],[11,-6]],null,'#d4fff2',2,alpha);
    path(ctx,[[0,-8],[4,-5],[1,0],[-2,-3]],'#9ed5cd',null,1,.9*alpha);
    path(ctx,[[-8,4],[-1,7],[8,3]],null,'#375c70',2.2,alpha);
    if(detach>0){
      path(ctx,[[-6,2],[0,-1],[-1,-6],[5,-9]],null,'#e4fff6',1.6,Math.sin(detach*Math.PI));
    }
    if(t<.34 && t>i*.017)path(ctx,[[-4,1],[0,-5],[6,-2]],null,'#f1fff2',2,fade(t-i*.017,.08,.23));
    ctx.restore();
  }
}
function turret(ctx,t) {
  const shot=t>=.5?((t+.000001)%.5):1, fall=1-out(t/.105);
  if(t<=5) {
    if(t<.19)diamond(ctx,0,0,10+21*out(t/.15),'#a0d9c7',fade(t,.055,.19));
    if(t>=.10 && t<.28){
      const u=out((t-.10)/.18);
      for(const a of [.22,2.55,4.64])rail(ctx,9+24*u,a,a+.77,2.4,'#8fa599',1-u);
    }
    ctx.save();ctx.translate(0,-fall*52);
    drawPose(ctx,'turret/0',-3*fade(shot,0,.09),-3,fade(t,4.97,5));
    ctx.restore();
  }
  if(t>.10 && t<.40)fragments(ctx,t-.10,10,38,['#5f7370','#bbd1b4','#393e47'],7,.30);
  if(t>=.5){
    const age=t>=5?t-5:shot;
    if(age<.095) {
      path(ctx,[[14,-9],[21,-15],[42,-9],[23,-6],[18,-3]],'#ffc982',null,1,fade(age,.02,.095));
    }
    if(age<108/350){
      const x=20+350*age;
      path(ctx,[[Math.max(16,x-31),-9],[x-5,-12.8],[x+3,-9],[x-5,-6.5]],'#e29a52',null,1,.96);
      path(ctx,[[x-11,-9],[x-3,-10.5],[x+3,-9],[x-5,-8]],'#fff0b6');
    }
    contactCut(ctx,128,-9,age-108/350,'#ffc474');
  }
}

