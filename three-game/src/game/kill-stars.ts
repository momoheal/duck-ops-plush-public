/** A visual reward, not a second score or a campaign currency. */
export function killStarCount(chain: number, boss = false) {
  return boss ? 5 : Math.max(1, Math.min(5, Math.trunc(chain) || 1));
}
const motion = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : undefined;
const clamp = (t: number) => Math.max(0, Math.min(1, t));
function stampStar(c: CanvasRenderingContext2D, x:number, y:number, r:number) {
  c.beginPath();
  for(let i=0;i<10;i++){
    const a=(i*.2-.5)*Math.PI, s=i%2===0?r:r*.48;
    const px=x+Math.cos(a)*s, py=y+Math.sin(a)*s;
    if(i===0)c.moveTo(px,py);else c.lineTo(px,py);
  }
  c.closePath();
}

export function drawKillStars(c: CanvasRenderingContext2D, x:number, y:number, spacing:number,
  count:number, age:number, boss = false, slots=5) {
  c.save();
  const total=Math.min(slots,5);
  const filled=Math.min(count,total);
  const r=spacing*.36, frame=spacing/24;
  const still=motion?.matches;
  c.lineJoin='round';c.lineCap='round';
  for(let i=0;i<total;i++){
    const sx=x+(i-(total-1)/2)*spacing;
    const fresh=i===filled-1 || boss;
    const delay=boss?i*.086:0;
    const p=still?1:clamp((age-delay)/.42);
    const locked=i<filled && (!fresh || age>=delay || still);
    const thump=locked&&fresh ? Math.sin(p*Math.PI)*(1-p)*.72 : 0;
    const rr=r*(1+thump);
    if(locked && fresh && p<1){
      c.beginPath();c.arc(sx,y,rr+frame*(1+p*9),0,2*Math.PI);
      c.strokeStyle='rgba(255,226,144,'+(.72*(1-p))+')';
      c.lineWidth=frame*1.4;c.stroke();
      c.fillStyle='rgba(255,236,177,'+(.84*(1-p))+')';
      for(let k=0;k<5;k++){
        const a=k*2*Math.PI/5-.7, d=rr+frame*(3+11*p);
        const dx=sx+Math.cos(a)*d,dy=y+Math.sin(a)*d;
        c.beginPath();c.arc(dx,dy,frame*(1.1+.35*(k%2)),0,2*Math.PI);c.fill();
      }
    }
    stampStar(c,sx,y,rr);
    c.strokeStyle=locked?'#a85c35':'#9d7467';
    c.lineWidth=frame*(locked?2:1.2);
    c.fillStyle=locked?(i===filled-1?'#ffe89d':'#f6ba5f'):'#503942';
    c.fill();c.stroke();
    if(locked){
      stampStar(c,sx,y,rr*.76);
      c.strokeStyle='#fff3bf';c.lineWidth=frame*.9;c.setLineDash([2.5*frame,2*frame]);c.stroke();c.setLineDash([]);
    }
  }
  c.restore();
}

export function killSettle(age:number,points:number) {
  const t=motion?.matches ? 1 : clamp(age/.26);
  return Math.round(points*(1-(1-t)**3));
}

type Reward = {rank: string; title: string; detail: string; points: number};
export function paintStarRibbon(c: CanvasRenderingContext2D, event:Reward, age:number,
  mid:number, y:number, maxWidth:number, u:number, bodyFont:string, numberFont:string, chain:number, en:boolean) {
  const boss=event.rank==='boss', normal=event.rank==='normal', source=event.rank==='source';
  const count=killStarCount(normal?1:source?Math.max(2,chain):chain,boss);
  const lifetime=boss?2.2:normal?1.28:1.75;
  const width=Math.min(maxWidth,(normal?178:boss?248:221)*u);
  if(width<60 || age<0 || age>=lifetime)return;
  const scale=Math.min(u,width/(normal?178:boss?223:202));
  const height=(normal?42:boss?58:51)*scale;
  const left=mid-width/2;
  const palette=boss?['#46283d','#30243b','#f7c277']:normal?['#483232','#302732','#daae77']:['#4b2d3e','#322938','#ffcf77'];
  const tag=boss?(en?'BOSS DOWN':'首领击败') : event.rank==='combo'
    ? (en?'CHAIN ×'+chain:'连杀 ×'+chain) : normal ? (en?'ELIMINATION':'击杀') :
      (en?(source?'MULTI-KILL':'VEHICLE DOWN'):event.title);
  c.save();
  const t=clamp(age/.14), exit=clamp((lifetime-age)/.22);
  c.globalAlpha*=exit*(motion?.matches?1:.65+.35*t);
  if(!motion?.matches)c.translate(0,-Math.pow(1-t,2)*4*scale);
  const g=c.createLinearGradient(left,y,left,y+height);
  g.addColorStop(0,palette[0]);g.addColorStop(1,palette[1]);
  c.beginPath();c.roundRect(left,y,width,height,10*scale);
  c.fillStyle=g;c.fill();c.strokeStyle=palette[2];c.lineWidth=1.1*scale;c.stroke();
  c.beginPath();c.roundRect(left+3*scale,y+3*scale,width-6*scale,height-6*scale,8*scale);
  c.strokeStyle='rgba(255,223,170,.39)';c.setLineDash([2.75*scale,3*scale]);c.lineWidth=.75*scale;c.stroke();c.setLineDash([]);
  c.textBaseline='middle';c.textAlign='left';
  c.font='800 '+((normal?10.4:12.2)*scale)+'px '+bodyFont;
  c.fillStyle='#fff0d5';
  c.fillText(tag,left+12*scale,y+height*.29,width*.55);
  c.font='900 '+((normal?12.5:15.3)*scale)+'px '+numberFont;
  c.textAlign='right';c.fillStyle='#ffda85';
  c.fillText('+'+killSettle(age,event.points),left+width-12*scale,y+height*.29,width*.40);
  drawKillStars(c,mid,y+height*.73,(normal?17:boss?23:20)*scale,count,age,boss);
  c.restore();
}
