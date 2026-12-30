type Shape='plushPanel'|'plushRound'|'smooth'|'block'|'drum';
type Part=(shape:Shape,dx:number,dy:number,z:number,w:number,h:number,d:number,c:string,roll?:number)=>void;
export const parkStorePalette=(name:string)=>{
  if(name==='糖果茶会厅')return {roof:'#d27f96',rib:'#a95c7d',ridge:'#ffefcd',wall:'#e5d6af'};
  if(name==='冰淇淋店')return {roof:'#e88aa6',rib:'#d26f93',ridge:'#fff0c3',wall:'#f7dabc'};
  if(name==='汉堡店')return {roof:'#d9864d',rib:'#bb6942',ridge:'#ffd486',wall:'#f5deaa'};
  if(name==='乐园售票处')return {roof:'#5d9db2',rib:'#4c829c',ridge:'#ffde91',wall:'#e6eed3'};
  return {roof:'#9e7db2',rib:'#8664a0',ridge:'#ffdaa4'};
};
export function parkBadge(p:Part,name:string,base:number,k=1){
  const stamp:Part=(s,x,y,z,w,h,d,c,r=0)=>p(s,x*k,y*k,base+z*k,w*k,h*k,d*k,c,r);
  const color=name==='冰淇淋店'?'#b76087':name==='汉堡店'?'#a75338':'#497c96';
  stamp('plushPanel',0,-2,3,70,12,39,color);
  stamp('plushPanel',0,-2,7,66,6,36,'#f4ca88');
  for(let i=-3;i<=3;i++)stamp('smooth',i*9,17,4,4.6,2.3,2.4,'#f8deaa');
  if(name==='糖果茶会厅'){
    // Stuffed tea cup with a closed ring handle, saucer and frosted cupcake.
    stamp('plushRound',-12,0,9,57,8,43,'#f5d4ac');
    stamp('plushRound',-12,0,23,42,30,34,'#85b4a8');
    stamp('plushRound',-12,0,36,43,7,35,'#fff0cc');
    stamp('plushRound',-12,0,39,34,3,27,'#ba7958');
    for(let i=0;i<9;i++){const a=i*Math.PI*2/9;stamp('plushRound',13+10*Math.cos(a),0,25+10*Math.sin(a),8,8,9,'#f5d4ac');}
    stamp('plushRound',36,0,10,29,11,25,'#d8b180');
    stamp('plushRound',36,0,22,31,14,27,'#f6e2b6');
    stamp('plushRound',36,0,32,29,13,25,'#eaa2ad');
    stamp('plushRound',36,0,42,10,10,10,'#b75272');
  }else if(name==='冰淇淋店'){
    stamp('smooth',0,0,10,30,28,24,'#c99262');
    for(const [x,z,c] of [[-10,23,'#f7b9c6'],[10,23,'#a8dcc5'],[0,34,'#fff2c0']] as const)
      stamp('plushRound',x,0,z,23,23,23,c);
    for(const x of [-7,0,7])stamp('block',x,11,9,2,13,1,'#eed2a0',x*.04);
  }else if(name==='汉堡店'){
    for(const [z,w,h,c] of [[5,45,9,'#dda05e'],[12,48,6,'#79af78'],[17,45,6,'#935646'],[22,47,3,'#f9d17c'],[29,47,16,'#efb674']] as const)
      stamp('plushRound',0,0,z,w,h,29,c);
    for(const [x,y] of [[-13,-3],[-5,5],[4,-5],[12,4],[1,4]])stamp('plushRound',x,y,36,3,1.4,2,'#fff2cd');
  }else if(name==='乐园售票处'){
    stamp('plushPanel',0,0,18,59,29,10,'#f7ce81',-.14);
    stamp('plushPanel',0,5,18,50,22,2,'#a1466e',-.14);
    for(let i=0;i<5;i++)stamp('plushRound',14+i*.1,6,9+i*4,2,2,1.5,'#ffe8b4');
    stamp('plushRound',-10,7,20,17,12,2,'#ffe8b4');
    stamp('plushRound',-2,7,18,8,4,2,'#efa44d');
  }
}
export function parkPlanter(p:Part,variant=0){
  const flowers=[
    ['#fffae6','#e8899a','#ffe09c','#f4c3d0','#fffae6','#f4b467'],
    ['#f2a5b3','#fff3d9','#f9b566','#fff6e3','#e98d9e','#ffd485'],
    ['#ffdc87','#ef9da9','#fff8dc','#f7c2ca','#f3d990','#fff6e4'],
  ][variant%3];
  p('plushPanel',0,0,5,76,10,40,'#d5a07c');
  p('plushPanel',0,0,10,66,6,31,'#815a4e');
  for(const side of [-1,1])for(let i=0;i<6;i++)
    p('plushRound',(i-2.5)*10,side*20,8,3.7,2.6,2.8,'#f8d6a8');
  for(let i=0;i<6;i++){
    const x=(i%3-1)*21,y=(i<3?-7:7),c=flowers[i];
    p('smooth',x,y,17,3,16,3,'#658969');
    p('plushRound',x-4,y,18,9,3,6,'#80b682');
    p('plushRound',x+4,y,18,9,3,6,'#82a766');
    for(let j=0;j<4;j++){const q=j*Math.PI/2;p('plushRound',x+4*Math.cos(q),y+4*Math.sin(q),26,7,4,7,c);}
    p('plushRound',x,y,27,5,4,5,'#f8d289');
  }
}
/** Park foliage uses stuffed geometry and hand-stitch marks, with no new texture or collision. */
export function parkGarden(p:Part,tree:boolean,seed:number){
  const verdant=[
    ['#376f52','#639653','#98b567','#b4c57b'],
    ['#43734f','#71964e','#a7bc66','#bcca81'],
    ['#347054','#53925d','#8bb878','#b1cf88'],
  ][seed%3];
  const [shade,leaves,sun,thread]=verdant;
  if(tree){
    p('plushRound',0,0,4,28,7,23,'#b48a63');
    p('smooth',0,0,24,12,42,11,'#8a6848',-.08);
    p('smooth',-8,-2,36,8,23,8,'#947352',-.57);
    p('smooth',9,-1,37,8,22,7,'#a37d53',.52);
    for(const [x,y,z,w,h,d,color] of [
      [0,1,48,48,34,37,shade],[-15,-5,55,30,28,29,leaves],
      [15,2,55,29,27,30,leaves],[0,-4,61,36,30,36,sun],
      [4,11,51,30,25,26,leaves],[-12,10,51,24,24,23,leaves],
    ] as const) p('plushRound',x,y,z,w,h,d,color);
    for(let j=0;j<6;j++){
      const a=.21+j*.47;
      p('plushRound',Math.cos(a)*21,3+Math.sin(a)*17,62-j*.35,4.6,2.3,2.5,thread,-.16);
    }
    return;
  }
  p('plushRound',0,0,4,40,7,27,shade);
  for(const [x,y,z,w,h,d,c] of [[-11,1,10,22,18,24,leaves],[9,-3,11,26,22,24,shade],[7,6,15,25,20,20,sun],[-5,-4,16,21,23,21,leaves]] as const)
    p('plushRound',x,y,z,w,h,d,c);
  for(let j=0;j<3;j++){
    const x=-11+10*j,z=22+j*1.8,y=(j%2?11:7);
    p('plushRound',x,y,z,6.4,4.4,6.4,j===1?'#ed9c9e':'#fff4d2');
    p('plushRound',x+.7,y+.9,z+2.1,2.9,1.7,3,'#f4c56e');
  }
}
/** Padded storefront valance: all detail is above the opening; no posts or collisions. */
export function parkAwning(p:Part,name:string,width:number,dir:number) {
  const palettes:Record<string,readonly [string,string,string,string]> = {
    '糖果茶会厅':['#a35b77','#db8ea4','#ffedc7','#82b4a6'],
    '冰淇淋店':['#8b4f71','#e68fad','#ffedc6','#80b2a6'],
    '汉堡店':['#854534','#d58b52','#ffdc9a','#739270'],
    '乐园售票处':['#365c70','#669db4','#ffe2a1','#df9692'],
  };
  const [shade,cloth,edge,accent]=palettes[name]??palettes['乐园售票处'];
  p('plushPanel',0,dir*5,46,width+8,12,26,shade);
  for(let i=0;i<7;i++) {
    const x=(i-3)*width/7;
    p('plushRound',x,dir*7,49,width/7+3,12,31,i%2?edge:cloth);
    p('plushRound',x,dir*20,44,width/7+1,13+(i%2),12,i%2?edge:cloth);
    p('smooth',x,dir*24,44,5,2.5,3,i%2?shade:edge);
  }
  for(const side of [-1,1]) {
    p('plushRound',side*(width*.5+2),dir*15,48,9,15,12,accent);
    p('drum',side*(width*.5+3),dir*16,52,5,5,5,edge);
  }
}
