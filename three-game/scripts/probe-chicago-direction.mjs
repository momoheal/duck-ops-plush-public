// node scripts/probe-chicago-direction.mjs
import {build} from 'esbuild';
const {outputFiles} = await build({stdin:{resolveDir:process.cwd(),contents:
"import assert from 'node:assert/strict';\n"+
"import {Object3D, Vector3, Box3} from 'three';\n"+
"import {buildGunModel} from './src/game/gun-models';\n"+
"import {gunGeometry,placeGunInstance} from './src/game/gun-instances';\n"+
"const gun=buildGunModel('chicago'); gun.group.updateMatrixWorld(true);\n"+
"const stock=gun.group.getObjectByName('chicago-stock-heel'), rim=gun.group.getObjectByName('chicago-muzzle-rim');\n"+
"assert.ok(stock && rim && gun.muzzle);\n"+
"const point=o=>o.getWorldPosition(new Vector3()); const heel=point(stock), tip=point(gun.muzzle);\n"+
"assert.ok(heel.x<0 && rim.position.x>0 && tip.x>rim.position.x);\n"+
"assert.ok(new Vector3(0,0,1).applyQuaternion(rim.quaternion).distanceTo(new Vector3(1,0,0))<1e-6);\n"+
"assert.ok(new Box3().setFromObject(stock,true).min.x<heel.x);\n"+
"let tests=0; const frame=new Object3D();\n"+
"for (const mods of [[],['mag'],['drum'],['scope','trigger']]) {\n"+
" const assembled=buildGunModel('chicago',mods); assembled.group.updateMatrixWorld(true);\n"+
" const seat=assembled.group.getObjectByName('thompson-drum-seat'), drum=assembled.group.getObjectByName('thompson-drum-body');\n"+
" assert.ok(seat && drum);\n"+
" const tabs=[]; const caps=[]; let count=0;\n"+
" assembled.group.traverse(n=>{if(n.name==='thompson-drum-front')tabs.push(n);if(n.name==='thompson-drum-rear')caps.push(n);if(n.name==='thompson-drum-body')count++;});\n"+
" assert.equal(count,1); assert.equal(tabs.length,2); assert.equal(caps.length,2);\n"+
" const axis=new Vector3(0,1,0).transformDirection(drum.matrixWorld);\n"+
" assert.ok(Math.abs(axis.z)>.999 && Math.abs(axis.x)<1e-6);\n"+
" const sides=tabs.map(n=>point(n).z).sort((a,b)=>a-b); assert.ok(sides[0]<-.20 && sides[1]>.20);\n"+
" const nose=point(drum).x; assert.ok(tabs.every(n=>new Box3().setFromObject(n).max.x>nose+.19));\n"+
" assert.ok(caps.every(n=>point(n).x<nose-.19));\n"+
" const seatBox=new Box3().setFromObject(seat), drumBox=new Box3().setFromObject(drum);\n"+
" assert.ok(seatBox.max.y>-.11 && seatBox.min.y<drumBox.max.y && Math.abs(point(drum).z)<1e-12);\n"+
" const batch=gunGeometry('chicago',mods); assert.ok(batch.muzzle.distanceTo(tip)<1e-6);\n"+
" for(let i=0;i<16;i++) for(const tilt of [-.37,0,.52]) {\n"+
"  const yaw=i*Math.PI/8, matrix=placeGunInstance(frame,12,-9,24,yaw,17,tilt);\n"+
"  const forward=new Vector3(Math.cos(yaw),0,Math.sin(yaw));\n"+
"  const barrel=new Vector3(1,0,0).transformDirection(matrix); barrel.y=0; barrel.normalize();\n"+
"  assert.ok(barrel.dot(forward)>1-1e-12);\n"+
"  assert.ok(batch.muzzle.clone().applyMatrix4(matrix).sub(heel.clone().applyMatrix4(matrix)).dot(forward)>20);\n"+
"  tests++;\n"+
" }\n"+
"}\n"+
"console.log({modelChecks:tests,angles:16,muzzleAtPositiveX:true,stockBehind:true,mergedMuzzleUnchanged:true, drumOrientationChecked:true});\n"
},bundle:true,write:false,format:'esm',platform:'node'});
await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].text).toString('base64'));

