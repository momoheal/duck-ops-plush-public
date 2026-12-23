type Key = 'ironGuard' | 'teddyBear' | 'duckKing' | 'foundryBoss';
const TAU = Math.PI * 2;

/** Three hand-sewn counter tokens. The full-size ground outline stays outside this emblem. */
export function drawCounterToken(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, id: string, cue: string, locked: boolean) {
  const k: Key = id === 'ironGuard' || id === 'teddyBear' || id === 'foundryBoss' ? id : 'duckKing';
  const [edge, dark, light] = {
    ironGuard: ['#26384b','#4b6b78','#aec3cc'],
    teddyBear: ['#652e4c','#bf608e','#ffc5d9'],
    duckKing: ['#69364f','#be7951','#ffdb8b'],
    foundryBoss: ['#29483e','#4d775a','#c1ebac'],
  }[k];
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(r,r);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const path = (s: number, offset: number) => {
    ctx.beginPath();
    if(k === 'ironGuard'||k==='foundryBoss'){
      for(let i=0;i<8;i++){
        const a=(i+.5)*TAU/8;
        const x=Math.cos(a)*s, y=Math.sin(a)*s+offset;
        if(i===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
      }
    }else if(k === 'teddyBear'){
      ctx.moveTo(-.92*s,-.17*s+offset);
      ctx.bezierCurveTo(-1.10*s,-.96*s,-.42*s,-1.28*s,0,-.71*s+offset);
      ctx.bezierCurveTo(.42*s,-1.28*s,1.10*s,-.96*s,.92*s,-.17*s+offset);
      ctx.bezierCurveTo(.99*s,1.05*s,-.99*s,1.05*s,-.92*s,-.17*s+offset);
    }else{
      for(let i=0;i<80;i++){
        const a=i*TAU/80, rr=s*(.92+.08*Math.cos(10*a));
        const x=rr*Math.cos(a),y=rr*Math.sin(a)+offset;
        if(!i) ctx.moveTo(x,y); else ctx.lineTo(x,y);
      }
    }
    ctx.closePath();
  };
  path(1.09,.09);ctx.fillStyle=edge;ctx.fill();
  const grad=ctx.createLinearGradient(0,-1,0,.96);
  grad.addColorStop(0,light);grad.addColorStop(.44,dark);grad.addColorStop(1,edge);
  path(1,0);ctx.fillStyle=grad;ctx.fill();ctx.strokeStyle=cue;ctx.lineWidth=.09;ctx.stroke();
  path(.77,0);ctx.setLineDash([.12,.15]);ctx.strokeStyle=light;ctx.lineWidth=.045;ctx.stroke();ctx.setLineDash([]);
  ctx.fillStyle=locked?'#f3c5ff':light;
  ctx.strokeStyle=edge;ctx.lineWidth=.055;
  if(k==='ironGuard'){
    ctx.beginPath();ctx.moveTo(-.40,-.32);ctx.lineTo(.40,-.32);ctx.lineTo(.32,.24);
    ctx.quadraticCurveTo(.23,.43,0,.56);ctx.quadraticCurveTo(-.23,.43,-.32,.24);ctx.closePath();
    ctx.fill();ctx.stroke();
    ctx.beginPath();ctx.moveTo(-.17,.05);ctx.lineTo(-.03,.19);ctx.lineTo(.22,-.14);ctx.stroke();
  } else if(k==='teddyBear'){
    for(const [dx,dy] of [[-.31,-.20],[0,-.36],[.31,-.20]]){
      ctx.beginPath();ctx.ellipse(dx,dy,.12,.16,dx,0,TAU);ctx.fill();ctx.stroke();
    }
    ctx.beginPath();ctx.ellipse(0,.22,.34,.23,0,0,TAU);ctx.fill();ctx.stroke();
  } else if(k==='foundryBoss'){
    ctx.beginPath();ctx.arc(0,0,.42,0,TAU);ctx.fill();ctx.stroke();
    ctx.fillStyle=edge;
    for(const dx of [-.15,.15])for(const dy of [-.15,.15]){
      ctx.beginPath();ctx.arc(dx,dy,.075,0,TAU);ctx.fill();
    }
  }else{
    ctx.beginPath();ctx.moveTo(-.39,.36);ctx.lineTo(-.52,-.17);ctx.lineTo(-.19,.01);
    ctx.lineTo(0,-.39);ctx.lineTo(.19,.01);ctx.lineTo(.51,-.17);ctx.lineTo(.39,.36);
    ctx.closePath();ctx.fill();ctx.stroke();
    if(locked){ctx.beginPath();ctx.moveTo(-.62,.57);ctx.lineTo(.62,-.57);ctx.strokeStyle=cue;ctx.lineWidth=.145;ctx.stroke();}
  }
  ctx.restore();
}
