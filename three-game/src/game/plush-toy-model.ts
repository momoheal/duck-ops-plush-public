import * as THREE from 'three';
import { TOYS, type ToyId } from './plush-toys';
import type { TuneType } from './warehouse';

// Seven pairs per toy. Coordinates follow the textile panels, with depth
// sampled on the tessellated surface and a small inset for the thread.
// Recheck the profile when changing the body mesh (evidence/34/probe.mjs).
const seamProfiles: Partial<Record<ToyId, readonly (readonly [number,number,number])[]>> = {
  petalFan: [[-1,-0.02,0.24],[-0.86,-0.03,0.224],[-0.72,-0.04,0.237],[-0.58,-0.05,0.235],[-0.44,-0.06,0.215],[-0.3,-0.07,0.184],[-0.16,-0.08,0.109]],
  moonBeacon: [[-0.95,-0.11,0.189],[-0.81,-0.12,0.22],[-0.67,-0.13,0.24],[-0.53,-0.14,0.256],[-0.39,-0.14,0.256],[-0.25,-0.13,0.257],[-0.11,-0.12,0.248]],
  honeyHummer: [[-0.68,-0.13,0.278],[-0.53,-0.19,0.296],[-0.38,-0.23,0.312],[-0.23,-0.25,0.303],[-0.08,-0.25,0.303],[0.07,-0.23,0.288],[0.22,-0.19,0.271]],
  starLoom: [[-0.34,-0.16,0.4],[-0.24,-0.24,0.441],[-0.12,-0.29,0.426],[0,-0.31,0.421],[0.12,-0.29,0.426],[0.24,-0.24,0.441],[0.34,-0.16,0.4]],
  bubbleWhale: [[-0.65,0.21,0.392],[-0.51,0.28,0.39],[-0.37,0.33,0.397],[-0.23,0.36,0.414],[-0.09,0.37,0.415],[0.05,0.36,0.42],[0.19,0.33,0.433]],
  mendBunny: [[-0.55,-0.37,0.37],[-0.41,-0.4,0.366],[-0.27,-0.41,0.361],[-0.13,-0.4,0.338],[0.01,-0.37,0.314],[0.15,-0.34,0.354],[0.29,-0.31,0.414]],
};

/** Padded toy bodies with a sewn face on each side. The hidden anchor is
 * used by the existing game sparkle/preview animation. */
const toyMats = new Map<string, THREE.MeshStandardMaterial>();
function toyMat(color: string, glossy = false) {
  const key = glossy ? `${color}|bubble` : color;
  let mat = toyMats.get(key);
  if (!mat) {
    mat = glossy
      ? new THREE.MeshStandardMaterial({ color, roughness: .16, metalness: .04, transparent: true, opacity: .84 })
      : new THREE.MeshStandardMaterial({ color, roughness: .98 });
    toyMats.set(key, mat);
  }
  return mat;
}

export function toyModel(id: ToyId, mods: readonly TuneType[]) {
  const group = new THREE.Group();
  group.name = id;
  const fur = TOYS[id].color, cream = '#fff0cf', thread = '#4a303e';
  const wool = new THREE.SphereGeometry(1, 14, 10);
  function puff(x:number,y:number,z:number,w:number,h:number,d:number,color:string,rot=0,glossy=false) {
    const shape = new THREE.Mesh(wool, toyMat(color, glossy));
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
    puff(.35,.53,0,.19,.22,.18,'#bdfdfb',0,true);
    puff(.1,.62,.04,.091,.091,.091,'#ecffff',0,true);
    puff(.48,.66,-.05,.068,.068,.068,'#e6ffff',0,true);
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
  } else if (id === 'petalFan') {
    puff(-.67,-.04,0,.64,.24,.25,'#915864',.09);
    puff(-.99,-.04,0,.23,.255,.255,cream);
    for (let i=-2;i<=2;i++) {
      const a = i*.53;
      puff(.26+Math.cos(a)*.42,.11+Math.sin(a)*.59,0,.42,.245,.37,i%2===0?'#ec819e':'#ffb8cb',a);
    }
    puff(.34,.09,0,.33,.36,.39,'#f8ca64');
    for (const s of [-1,1]) {
      for(let i=-1;i<=1;i++) puff(.34+i*.107,.12,s*.374,.025,.041,.025,'#a96758');
      eye(.64,.22,s*.286);
    }
  } else if (id === 'moonBeacon') {
    puff(-.37,-.06,0,.88,.31,.28,'#62669a');
    puff(-1.21,-.08,0,.13,.34,.33,'#e1b979');
    puff(.42,.08,0,.53,.51,.43,'#7781b9');
    puff(.60,.11,0,.45,.39,.35,'#a4cbf3');
    for (const s of [-1,1]) {
      for(let i=0;i<6;i++) {
        const a=(i/5)*Math.PI+Math.PI/2;
        puff(.52+Math.cos(a)*.205,.12+Math.sin(a)*.23,s*.351,.099,.075,.04,'#fff0a8',a);
      }
      puff(.73,.235,s*.323,.073,.078,.05,'#fff0a8');
      puff(.78,.162,s*.328,.029,.03,.025,'#e7f6ff');
    }
    puff(.30,.57,0,.25,.075,.21,'#645c87');
    puff(.11,.495,0,.059,.10,.17,'#645c87');
    puff(.49,.49,0,.059,.10,.17,'#645c87');
    puff(.99,.055,0,.145,.23,.24,cream);
  } else if (id === 'mintRay') {
    puff(-.74,.02,0,.55,.086,.096,'#318494',-.27);
    puff(.12,0,0,.92,.36,.51,fur);
    puff(.17,-.16,0,.82,.24,.48,cream);
    for(const s of [-1,1]){
      puff(-.13,.10,s*.54,.51,.135,.53,'#38989d',.18).rotation.x=-s*.38;
      puff(-.28,.31,s*.92,.28,.091,.21,fur,.25);
      puff(.83,.17,s*.23,.27,.08,.1,fur,.36);
      eye(.54,.085,s*.40);
      for(let i=0;i<3;i++)puff(-.35+i*.18,[.299,.323,.339][i],s*.15,.05,.036,.052,cream);
    }
  } else if (id === 'ribbonKoi') {
    puff(.12,0,0,.94,.425,.445,cream);
    puff(.54,.15,0,.48,.275,.36,fur);
    puff(-.22,.33,0,.34,.22,.12,'#b54d54',-.22);
    for(const s of [-1,1]){
      puff(-.90,.21*s,0,.42,.155,.14,fur,-s*.52);
      puff(-.10,.02,s*.407,.22,.25,.06,fur,.45);
      puff(-.38,-.12,s*.42,.25,.105,.092,'#efad4d',.5);
      eye(.58,.075,s*.36);
    }
    puff(.99,-.015,0,.12,.14,.205,'#f09772');
  } else if (id === 'honeyHummer') {
    puff(-.20,.02,0,.78,.42,.42,'#dfa13e');
    puff(.60,.03,0,.49,.37,.38,'#f6bf53');
    for(const x of [-.58,-.24,.11]) puff(x,.02,0,.094,.42-Math.abs(x+.21)*.23,.423-Math.abs(x+.21)*.24,'#755175');
    for(const s of [-1,1]) {
      puff(-.30,.35,s*.31,.46,.138,.22,'#ccefe9',.34);
      puff(-.68,.50,s*.23,.14,.12,.13,'#fff4dc');
      eye(.60,.107,s*.345);
    }
    puff(-.83,.09,0,.224,.16,.155,'#846597');
    puff(-.52,.52,0,.09,.22,.10,'#a37368');
    puff(-.52,.64,0,.19,.078,.10,'#d8a268');
    puff(.99,.02,0,.12,.148,.153,cream);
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
  const seam=seamProfiles[id];
  if(seam){
    for(let k=0;k<seam.length;k++){
      const [x,y,z]=seam[k];
      const a=seam[Math.max(0,k-1)], b=seam[Math.min(seam.length-1,k+1)];
      const angle=Math.atan2(b[1]-a[1],b[0]-a[0])+.25;
      for(const side of [-1,1])puff(x,y,side*z,.043,.025,.025,cream,angle);
    }
  }else for (let k=0;k<7;k++) {
    const x=(k-3)*.17;
    // Follow the ray's tapered belly instead of the straight seam on the other toys.
    // Koi stitches follow the actual cream ellipsoid at y=-.19.
    // Inset the thread centre slightly so the low-poly surface holds it.
    const z=id === 'mintRay' ? [.270,.360,.420,.460,.470,.460,.430][k]
      : id === 'ribbonKoi' ? .445*Math.sqrt(1-((x-.12)/.94)**2-(.19/.425)**2)-.008 : .41;
    puff(x,-.19,-z,.043,.025,.025,cream,.35);
    puff(x,-.19,z,.043,.025,.025,cream,.35);
  }
  mods.forEach((mod,i)=>{
    const patch = new THREE.Group();
    patch.name = 'tuning:' + mod;
    const trim = puff(-.56+i*.25,-.335,.375,.09,.09,.065,['#f4ce60','#85daba','#c4a7f1'][i] ?? cream);
    patch.add(trim);
    group.add(patch);
  });
  const muzzle=new THREE.Object3D();
  muzzle.position.set(id==='starLoom'?1.34:id==='petalFan'?1.14:id==='moonBeacon'?1.14:id==='honeyHummer'?1.13:1.14,0,0);
  group.add(muzzle);
  return {group, muzzle};
}
