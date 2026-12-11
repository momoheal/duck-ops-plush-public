import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const { outputFiles } = await build({
  stdin: {
    resolveDir: root,
    sourcefile: 'water-profile-entry.ts',
    contents: `
      import { createTerrain, disposeTerrain } from './src/game/terrain3d';
      import { getRaidMap } from './src/game/map';
      import { exposedShore, waterOutlines } from './src/game/water-shore';

      let pixels;
      let groundOpening = false;
      // Record the raster from the production painter. The full game screenshots
      // separately exercise Canvas compositing and Three.js in the browser.
      class ProbeCanvas {
        width = 0;
        height = 0;
        getContext() {
          const noop = () => {};
          return {
            save:noop, restore:noop, scale:noop, translate:noop, rotate:noop,
            transform:noop, beginPath:noop, closePath:noop, lineTo:noop, moveTo:noop,
            arc:noop, ellipse:noop, rect:noop, clip:noop, stroke:noop, strokeRect:noop,
            setLineDash:noop, fillRect:noop, fillText:noop, drawImage:noop,
            quadraticCurveTo:noop, createRadialGradient:()=>({addColorStop:noop}),
            fill() { if (this.globalCompositeOperation === 'destination-out') groundOpening = true; },
            createImageData:(width,height)=>({width,height,data:new Uint8ClampedArray(width*height*4)}),
            putImageData:image=>{ pixels=image; },
          };
        }
      }
      globalThis.document={createElement:()=>new ProbeCanvas()};
      const map=getRaidMap('harbor').build();
      const berth=map.water.find(piece=>piece.w===520 && piece.h===192);
      if (!berth) throw Error('Missing the east harbor berth');
      const terrain=createTerrain({map,mapId:'harbor',training:false});
      const ground=terrain.getObjectByName('terrain-ground');
      const water=terrain.children.filter(node=>node.name==='water-surface');
      const berthSurface=water[map.water.indexOf(berth)];
      const wall=terrain.getObjectByName('water-inner-bank');
      const gravel=terrain.getObjectByName('water-shore-pebbles');

      // Scan from the southern shoreline toward the basin center. Average a
      // short tangent across the bar to suppress individual needles and grain.
      const scale=pixels.width/map.w;
      const x0=Math.round((berth.x-70)*scale);
      const x1=Math.round((berth.x+70)*scale);
      const rows=[];
      for (let y=Math.floor((berth.y+berth.h/2-4)*scale); y>=Math.ceil(berth.y*scale); y--) {
        let light=0;
        for (let x=x0; x<=x1; x++) {
          const i=(y*pixels.width+x)*4;
          light+=pixels.data[i]*.2126 + pixels.data[i+1]*.7152 + pixels.data[i+2]*.0722;
        }
        rows.push({y:(y+.5)/scale,light:light/(x1-x0+1)});
      }
      const peaks=[];
      for (let i=4; i<rows.length-3; i++) {
        const drop=(rows[i-2].light+rows[i-1].light-rows[i+1].light-rows[i+2].light)/2;
        if (drop<5) continue;
        const prev=peaks.at(-1);
        if (prev && i-prev.end<=3) {
          prev.end=i;
          if (drop>prev.drop) Object.assign(prev,{y:rows[i].y,drop});
        } else peaks.push({end:i,y:rows[i].y,drop});
      }
      const levels=wall.geometry.getAttribute('position').array.filter((_,i)=>i%3===1);
      const adjacent = exposedShore(waterOutlines([
        {x:20,y:30,r:0,w:20,h:20},{x:40,y:30,r:0,w:20,h:20},
      ]),100,100);
      const internalWall = adjacent.some(({a,b})=>a.x===30 && b.x===30);
      const matrices=gravel.instanceMatrix.array;
      let eastBerthPebbles=0;
      for (let i=0;i<gravel.count;i++) {
        const x=matrices[i*16+12], y=matrices[i*16+14];
        if (Math.abs(x-berth.x)<=berth.w/2+5 && Math.abs(y-berth.y)<=berth.h/2+5) eastBerthPebbles++;
      }
      const result={
        groundY:ground.position.y,
        waterMeshY:berthSurface.position.y,
        heightDifference:berthSurface.position.y-ground.position.y,
        groundOpening,
        waterMeshes:water.length,
        mapWaterPieces:map.water.length,
        innerBankY:[Math.min(...levels),Math.max(...levels)],
        bandJumps:peaks.length,
        jumps:peaks.map(({y,drop})=>({worldY:+y.toFixed(1),lumaDrop:+drop.toFixed(2)})),
        shorePebbles:gravel.count,
        eastBerthPebbles,
        adjacentWaterHasInternalWall:internalWall,
      };
      disposeTerrain(terrain);
      export { result };
    `,
  },
  bundle: true, write: false, platform: 'node', format: 'esm', logLevel: 'error',
});
const { result } = await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].text).toString('base64'));
assert.equal(result.groundY,0);
assert.ok(result.heightDifference >= -10 && result.heightDifference <= -6);
assert.equal(result.groundOpening,true);
assert.equal(result.waterMeshes,result.mapWaterPieces);
assert.deepEqual(result.innerBankY,[result.waterMeshY,result.groundY]);
assert.ok(result.bandJumps>=4,'Water texture needs four visible band jumps');
assert.ok(result.shorePebbles>0 && result.eastBerthPebbles>0);
assert.equal(result.adjacentWaterHasInternalWall,false);
console.log(JSON.stringify({...result,problems:[]},null,2));
