import * as THREE from 'three';
import { TOYS, type ToyId } from './plush-toys';
import type { TuneType } from './warehouse';

/** Padded toy bodies with a sewn face on each side. The hidden anchor is
 * used by the existing game sparkle/preview animation. */
export function toyModel(id: ToyId, mods: readonly TuneType[]) {
  const group = new THREE.Group();
  group.name = id;
  const fur = TOYS[id].color, cream = '#fff0cf', thread = '#4a303e';
  const wool = new THREE.SphereGeometry(1, 14, 10);
  function puff(x:number,y:number,z:number,w:number,h:number,d:number,color:string,rot=0) {
    const shape = new THREE.Mesh(wool, new THREE.MeshStandardMaterial({color, roughness:.98}));
    shape.position.set(x,y,z);
    shape.scale.set(w,h,d);
    shape.rotation.z = rot;
    group.add(shape);
    return shape;
  }
  const eye = (x:number,y:number,z:number) => {
    const sign = Math.sign(z);
    puff(x,y,z,.076,.084,.055,thread);
    puff(x+.012,y+.028,z+.041*sign,.021,.022,.022,cream);
    puff(x-.04,y-.134,z-.024*sign,.096,.043,.049,'#fb8f99');
  };
  if (id === 'bubbleWhale') {
    puff(0,.03,0,1.12,.59,.53,fur);
    puff(.05,-.24,0,.91,.39,.49,cream);
    puff(-1.03,.12,0,.46,.17,.22,'#439ba2',-.48);
    for(const s of [-1,1]) {
      puff(-1.27,.27,s*.18,.39,.13,.21,'#439ba2',s*.51);
      puff(-.29,-.19,s*.46,.35,.145,.13,'#399fae',.31);
      eye(.43,.09,s*.475);
    }
    puff(.85,-.021,0,.31,.144,.38,'#88dce1');
    puff(.35,.53,0,.19,.22,.18,'#bdfdfb');
    puff(.1,.62,.04,.091,.091,.091,'#ecffff');
  } else if (id === 'mendBunny') {
    puff(-.37,-.12,0,.78,.51,.46,fur);
    puff(-1.03,-.02,0,.3,.29,.29,cream);
    puff(.38,.02,0,.74,.57,.53,'#ffafbc');
    for(const s of [-1,1]) {
      puff(.18,.71,s*.21,.2,.53,.15,fur,.27);
      puff(.23,.72,s*.32,.101,.32,.054,cream,.27);
      puff(.51,-.103,s*.488,.22,.135,.063,cream);
      puff(.51,-.066,s*.55,.046,.034,.03,thread);
      eye(.25,.093,s*.515);
      eye(.759,.093,s*.45);
      puff(-.54,-.05,s*.434,.244,.24,.065,cream);
      puff(-.54,-.05,s*.5,.154,.048,.024,'#d45888');
      puff(-.54,-.05,s*.51,.048,.154,.024,'#d45888');
    }
  } else {
    puff(0,.02,0,1.32,.44,.43,'#8467ad');
    for(const s of [-1,1]) {
      for(const x of [.65,.87]) puff(x*s,.02,0,.097,.43-(x-.65)*.4,.38,'#e8bc72');
      puff(0,.02,.33*s,.48,.48,.14,fur);
      for(let k=0;k<5;k++) {
        const a=k*Math.PI*.4;
        puff(.45*Math.sin(a),.02+.45*Math.cos(a),.32*s,.22,.37,.136,fur,-a);
      }
      for(const x of [-.175,.175]) eye(x,.074,.46*s);
    }
  }
  for (let k=0;k<7;k++) {
    const x=(k-3)*.17;
    puff(x,-.19,-.41,.043,.025,.025,cream,.35);
    puff(x,-.19,.41,.043,.025,.025,cream,.35);
  }
  mods.forEach((mod,i)=>{
    const patch = new THREE.Group();
    patch.name = 'tuning:' + mod;
    const trim = puff(-.56+i*.25,-.335,.375,.09,.09,.065,['#f4ce60','#85daba','#c4a7f1'][i] ?? cream);
    patch.add(trim);
    group.add(patch);
  });
  const muzzle=new THREE.Object3D();
  muzzle.position.set(id==='starLoom'?1.34:1.14,0,0);
  group.add(muzzle);
  return {group, muzzle};
}
