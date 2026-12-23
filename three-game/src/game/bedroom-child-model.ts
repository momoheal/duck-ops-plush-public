import { BufferAttribute, BufferGeometry } from 'three';
import { CHILD_MESH, QUILT_MESH, CHILD_BREATH, QUILT_BREATH } from './bedroom-child-buffer';

// Blender export coordinates: x, height, depth. Signed 8-bit unit
// normals, vertex-coloured cloth, and double-checked winding from the mesh.
function readSleeperMesh(encoded:string, weights:string):BufferGeometry {
  const bytes=Uint8Array.from(atob(encoded),b=>b.charCodeAt(0));
  const src=new DataView(bytes.buffer);
  const count=src.getUint32(0,true), indexCount=src.getUint32(4,true);
  if (bytes.byteLength !== 8+count*12+indexCount*2) throw new Error('Invalid sleeper mesh buffer');
  const vertices=new Float32Array(count*3), normals=new Float32Array(count*3);
  const colors=new Uint8Array(count*3),uvs=new Float32Array(count*2);
  const indices=new Uint16Array(indexCount);
  for(let i=0,p=8;i<count;i++,p+=12){
    for(let k=0;k<3;k++){
      vertices[i*3+k]=src.getInt16(p+2*k,true)/125;
      normals[i*3+k]=src.getInt8(p+6+k)/126;
      colors[i*3+k]=src.getUint8(p+9+k);
    }
    uvs[2*i]=vertices[i*3]/180;
    uvs[2*i+1]=vertices[3*i+2]/180+vertices[3*i+1]*.002;
  }
  for(let i=0,p=8+count*12;i<indexCount;i++,p+=2)indices[i]=src.getUint16(p,true);
  const g=new BufferGeometry();
  g.name='Blender / felt child';
  g.setAttribute('position',new BufferAttribute(vertices,3));
  g.setAttribute('normal',new BufferAttribute(normals,3));
  g.setAttribute('color',new BufferAttribute(colors,3,true));
  g.setAttribute('uv',new BufferAttribute(uvs,2));
  const breath=Uint8Array.from(atob(weights),b=>b.charCodeAt(0));
  if(breath.length!==count) throw new Error('Invalid sleeper breath weights');
  g.setAttribute('bedroomBreathWeight',new BufferAttribute(breath,1,true));
  g.setIndex(new BufferAttribute(indices,1));
  g.computeBoundingBox();
  g.computeBoundingSphere();
  if(g.boundingBox) g.boundingBox.max.y+=5.8;
  if(g.boundingSphere) g.boundingSphere.radius+=5.8;
  return g;
}
export function makeBedroomChild(){ return readSleeperMesh(CHILD_MESH, CHILD_BREATH); }
export function makeBedroomQuilt(){ return readSleeperMesh(QUILT_MESH, QUILT_BREATH); }
export function bedroomBreath(time:number){
  // Slow rise and longer settling. One shared amplitude for cloth and sleeper.
  const phase=((time/4.6)%1+1)%1;
  const ease=(u:number)=>(1-Math.cos(Math.PI*u))*.5;
  return 5.8*(phase<.42 ? ease(phase/.42) : 1-ease((phase-.42)/.58));
}

