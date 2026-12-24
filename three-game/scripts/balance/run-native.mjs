import { buildSync } from 'esbuild';
import { createRequire } from 'node:module';
import { writeFileSync, mkdirSync, readFileSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
const dir=dirname(fileURLToPath(import.meta.url)); const root=resolve(dir,'../..');
const req=createRequire(import.meta.url);
const out=resolve(process.argv[2]??resolve(root,'../docs/balance-pass-01/harness/current.json'));
const compiled=buildSync({entryPoints:[resolve(dir,'native.ts')],bundle:true,platform:'node',format:'cjs',write:false,logLevel:'silent'}).outputFiles[0].text;
const module={exports:{}};new Function('require','module','exports',compiled)(req,module,module.exports);
const result=module.exports.run();
// Capture exact bundle fingerprint. A reproducibility gate runs the same input twice.
const repeated=module.exports.run();if(JSON.stringify(result)!==JSON.stringify(repeated))throw Error('Non-deterministic native simulation');
result.reproduced=true;result.bundleSha256=createHash('sha256').update(compiled).digest('hex');
mkdirSync(dirname(out),{recursive:true});writeFileSync(out,JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify({pass:result.pass,assertions:result.assertions,scenarios:result.scenarios.length,seedCount:result.seeds.length,configSha:result.configSha,bundleSha256:result.bundleSha256,reproduced:result.reproduced,output:out}));
