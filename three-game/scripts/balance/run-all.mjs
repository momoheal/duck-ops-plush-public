import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname,resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import assert from 'node:assert/strict';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'../..');
const evidence=resolve(root,'../docs/balance-pass-01');const harness=resolve(evidence,'harness');mkdirSync(harness,{recursive:true});
const load=p=>JSON.parse(readFileSync(p,'utf8').replace(/^\uFEFF/,''));
function nativeOutput(name){const path=resolve(harness,name);const rr=spawnSync(process.execPath,[resolve(root,'scripts/balance/run-native.mjs'),path],{cwd:root,encoding:'utf8',timeout:60000});if(rr.status!==0)throw Error(rr.stderr||rr.stdout||String(rr.error));return load(path);}
const before=load(resolve(harness,'baseline.json')); const after=nativeOutput('after.json');
assert.equal(before.pass,true);assert.equal(after.pass,true);assert.equal(after.reproduced,true);assert.deepEqual(before.seeds,after.seeds);assert.equal(before.samplesPerCase,after.samplesPerCase);assert.deepEqual(before.scenarios.map(s=>[s.mapId,s.difficulty]),after.scenarios.map(s=>[s.mapId,s.difficulty]));
assert.deepEqual(before.sourceConfig.maps.map(m=>m.id),after.sourceConfig.maps.map(m=>m.id));
const differences=after.scenarios.map(s=>{const prior=before.scenarios.find(p=>p.mapId===s.mapId&&p.difficulty===s.difficulty);return {mapId:s.mapId,difficulty:s.difficulty,stage:[prior.stage,s.stage],containerP50:Object.fromEntries(Object.keys(s.containers).map(k=>[k,[prior.containers[k].value.p50,s.containers[k].value.p50]])),bossP50:Object.fromEntries(Object.keys(s.bosses).map(k=>[k,[prior.bosses[k]?.value.p50,s.bosses[k].value.p50]])),waves:[prior.wave,s.wave]};});
const tests=[['invariants','scripts/balance/invariants.mjs'],['characterXP','scripts/probe-character-xp.mjs'],['raidSystems','scripts/probe-raid-systems.mjs'],['campaignRescue','scripts/probe-campaign-rescue.mjs'],['bossTempo','scripts/probe-boss-tempo.mjs'],['squadUnlock','scripts/probe-squad-unlock.mjs'],['gooseReward','scripts/probe-goose-signature.mjs']];
const results=[];
for(const [id,path] of tests){const start=Date.now(),rr=spawnSync(process.execPath,[resolve(root,path)],{cwd:root,encoding:'utf8',timeout:90000,maxBuffer:8*1024*1024});const log=resolve(harness,id+'.log');writeFileSync(log,(rr.stdout??'')+'\n'+(rr.stderr??'')+'\n'+(rr.error?String(rr.error):''),'utf8');results.push({id,path,exit:rr.status,pass:rr.status===0,elapsedMs:Date.now()-start,log:id+'.log',sha256:createHash('sha256').update(readFileSync(log)).digest('hex')});console.log(id,rr.status);}
const artifacts=['economy/baseline.json','economy/after.json','growth/baseline.json','growth/after.json','gear/gear-before.json','gear/gear-after.json','gear/gear-summary.json','difficulty/baseline.json','difficulty/after.json','difficulty/comparison.json','growth/growth-summary.json'];
const evidencePaths=artifacts.map(path=>{const actual=resolve(evidence,path);return existsSync(actual)?{path,bytes:readFileSync(actual).length,sha256:createHash('sha256').update(readFileSync(actual)).digest('hex')}: {path,missing:true};});
const report={pass:results.every(t=>t.pass),seeds:after.seeds,samplesPerCase:after.samplesPerCase,assertionCounts:[before.assertions,after.assertions],configSha:[before.configSha,after.configSha],bundleSha256:[before.bundleSha256,after.bundleSha256],baselineRelease:'233ab2be27b96c650bfd34cd7afd96f6718aed78974d39bd2cef16ef752c1aae',scopes:{native:after.ruleCoverage,regression:'Production-source headless probes with controlled/staged inputs, no GPU. Specialist independent policy data listed by hash; missing entries are shown, not considered passed.'},differences,results,specialistEvidence:evidencePaths};
writeFileSync(resolve(harness,'integrated.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({pass:report.pass,tests:results.length,native:after.assertions,missing:evidencePaths.filter(x=>x.missing).map(x=>x.path)}));if(!report.pass)process.exitCode=1;
