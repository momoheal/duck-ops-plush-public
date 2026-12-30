// Original procedural Foley, local sample pilot, and deterministic map/score soundscapes.
import stream from '../assets/sfx-pilot/mill-stream.wav?url';
import paddle from '../assets/sfx-pilot/mill-paddle.wav?url';
import chest from '../assets/sfx-pilot/chest-open-v2.mp3?url';
import pickup from '../assets/sfx-pilot/pickup-v2.mp3?url';
import land from '../assets/sfx-pilot/cat-land-v2.mp3?url';
import spring from '../assets/sfx-pilot/cat-spring.mp3?url';
import swipe from '../assets/sfx-pilot/cat-swipe.mp3?url';
import cookie from '../assets/sfx-pilot/cat-cookie.mp3?url';
import healCloth from '../assets/sfx-pilot/heal-cloth.mp3?url';
import roll from '../assets/sfx-pilot/roll-land.mp3?url';
import armorPad from '../assets/sfx-pilot/armor-pad.mp3?url';
import uiClick from '../assets/sfx-pilot/ui-click.mp3?url';
const PILOT = {stream, paddle, chest, pickup, land, spring, swipe, cookie, healCloth, roll, armorPad, uiClick};
import type { SceneSound } from './scene-audio';
import type { KillAudioCue } from './kill-audio';
import { FOLEY_RATE, MAP_SOUND, LANDMARK_SOUND, hasMapSound, renderMapSound, renderLandmarkSound, renderScoreSound, hasCoastalWater, type CoastalSoundMap, type CampaignSoundMap } from './soundscape';
import { QuackCast, type CastAudioHost, type CastVoice } from './quack-cast';

type ManagedVoice = {source:AudioBufferSourceNode; gain:GainNode; pan:StereoPannerNode|null};
type AmbientVoice = ManagedVoice & {map:CampaignSoundMap; target:number};

const GAPS: Record<string, number> = {
  eshot: 0.03, hit: 0.025, tick: 0.07, armor: 0.03, smg: 0.02, lmg: 0.02, rifle: 0.02, quack: 0.3, cluck: 0.18,
  peck: 0.05, bounce: 0.06, crit: 0.03, kill: 0.03, hurt: 0.06, explosion: 0.04, beep: 0.05, step: 0.08, ricochet: 0.068,
  rayFire:.045, rayLand:.065, rayLoad:.09, raySeat:.09, koiFire:.025, koiLand:.036, koiLoad:.09, koiSeat:.09,
  uiPause:.18, uiResume:.18, stepSand:.085, stepStone:.085, stepLeaf:.085, stepFelt:.085,
  'world-crank':.30,'world-rustle':.30,'world-ring':.30,'world-radio':.30,'world-listen':.30,
  'world-inspect':.30,'world-stamp':.30,'world-signal':.30,'world-warm':.30,'world-play':.30,'world-water':.30,
  catSwipe:.10, catSpring:.14, catLand:.15, catVolley:.21, catNotice:.36, catHurt:.12, catPhase:.45, catBoxWind:.20, catBoxSnap:.16, catToyWind:.20, catToySlide:.18, catTreatBell:.23, catNibble:.24,
};

// Balanced by event role; sample-based cat/interaction cues retain their accepted levels.
const CUE_MIX:Readonly<Record<string,number>>={
  pistol:.93,smg:.81,rifle:.92,lmg:.76,shotgun:.92,sniper:.90,eshot:.73,
  hit:1.11,crit:1.12,shield:.90,kill:.90,hurt:.91,explosion:.85,
  quack:.82,cluck:.86,honk:.76,peck:.90,catNotice:.94,catHurt:.94,catPhase:.94,
  reload:1.04,reloadEnd:1.07,swap:.94,empty:.94,throw:.90,bounce:.88,ricochet:.72,
  rayFire:1,rayLoad:1,raySeat:1,rayLand:1,koiFire:1,koiLoad:1,koiSeat:1,koiLand:1,
  open:1,tick:.85,r0:1,r1:1,r2:1,r3:1,r4:.96,r5:.93,extract:1,death:.94,deploy:1,alarm:.90,
  stun:.86,step:.92,stepWood:1,stepWool:1,stepDirt:1,stepSnow:1,stepOutpostWood:1,stepSolid:1,
  stepSand:1,stepStone:1,stepLeaf:1,stepFelt:1,dodgeConfirm:1.1,hurtVest:.98,
};

export class Sfx implements CastAudioHost {
  readonly cast = new QuackCast(this);
  ctx: AudioContext | null = null;
  master: GainNode | null = null;
  noiseBuf: AudioBuffer | null = null;
  muted = false;
  private volume = 1;
  get currentVolume() { return this.volume; }
  lx = 0;
  ly = 0;
  private last = new Map<string, number>();


  private pilotBuffers = new Map<string, AudioBuffer>();
  private pilotLoads = new Set<string>();
  private pilotLoop: {source: AudioBufferSourceNode; gain: GainNode; pan: StereoPannerNode | null} | null = null;
  private pilotLimited = new Set<string>();
  private pilotPaddle: AudioBufferSourceNode | null = null;
  private pilotContact: number | null = null;
  private ambientLoop: AmbientVoice|null=null;
  private coastalLoop: AmbientVoice|null=null;
  private coastalCache:{map:CoastalSoundMap; buffer:AudioBuffer}|null=null;
  private readonly ambientCache=new Map<CampaignSoundMap,AudioBuffer>();
  private readonly worldCache=new Map<string,AudioBuffer>();
  private readonly scoreCache=new Map<string,AudioBuffer>();
  private readonly fieldVoices=new Set<ManagedVoice>();
  private scoreVoice:ManagedVoice|null=null;
  private worldVoice:ManagedVoice|null=null;
  private sceneVoice:ManagedVoice|null=null;
  private sceneKey:string|null=null;
  private sceneNext=0;
  private scenePlays=0;
  private sceneCue:string|null=null;
  private sceneGain=0;
  private ambientStarts=0;
  private ambientStops=0;
  private worldPlays=0;
  private scorePlays=0;
  private lastWorldCue:string|null=null;
  private lastScoreCue:string|null=null;

  /** Preserve the existing samples, but give important feedback room in the mix. */
  get focusGain():number { return this.scoreVoice ? .68 : this.worldVoice ? .86 : 1; }

  /** Read-only runtime diagnostics for offline acceptance testing. No persistence. */
  get soundscapeStatus(){
    return {map:this.ambientLoop?.map??null,activeLoop:!!this.ambientLoop,loopStarts:this.ambientStarts,loopStops:this.ambientStops,
      targetGain:this.ambientLoop?.target??0,cacheSize:this.ambientCache.size,
      coastalMap:this.coastalLoop?.map??null,coastalActive:!!this.coastalLoop,coastalGain:this.coastalLoop?.target??0,
      millActive:!!this.pilotLoop,millPaddleActive:!!this.pilotPaddle,
      lastWorldCue:this.lastWorldCue,worldPlays:this.worldPlays,lastScoreCue:this.lastScoreCue,scorePlays:this.scorePlays,
      sceneKey:this.sceneKey,sceneCue:this.sceneCue,scenePlays:this.scenePlays,sceneActive:!!this.sceneVoice,sceneGain:this.sceneGain,
      fieldVoices:this.fieldVoices.size,scoreActive:!!this.scoreVoice,worldActive:!!this.worldVoice};
  }
  private buffer(pcm:Float32Array){
    const buf=this.ctx!.createBuffer(1,pcm.length,FOLEY_RATE);
    buf.getChannelData(0).set(pcm);return buf;
  }
  private heldVoice(buffer:AudioBuffer,volume:number,pan=0):ManagedVoice {
    const ctx=this.ctx!, source=ctx.createBufferSource(),gain=ctx.createGain();
    const stereo=pan!==0&&typeof ctx.createStereoPanner==='function'?ctx.createStereoPanner():null;
    source.buffer=buffer; gain.gain.value=volume;source.connect(gain);
    if(stereo){stereo.pan.value=pan;gain.connect(stereo);stereo.connect(this.master!);}
    else gain.connect(this.master!);
    return {source,gain,pan:stereo};
  }
  private closeVoice(v:ManagedVoice){
    try{v.source.disconnect();v.gain.disconnect();v.pan?.disconnect();}catch{/* already disconnected */}
    this.fieldVoices.delete(v);
    if(this.scoreVoice===v)this.scoreVoice=null;
    if(this.worldVoice===v)this.worldVoice=null;
    if(this.sceneVoice===v)this.sceneVoice=null;
  }
  private severVoice(v:ManagedVoice,fade=0){
    const ctx=this.ctx;
    if(fade&&ctx?.state==='running'){
      const t=ctx.currentTime;
      v.gain.gain.cancelScheduledValues(t);
      v.gain.gain.setValueAtTime(v.gain.gain.value,t);
      v.gain.gain.linearRampToValueAtTime(0,t+fade);
      try{v.source.stop(t+fade+.002);}catch{this.closeVoice(v);}
    }else{
      v.gain.gain.value=0;
      try{v.source.stop();}catch{/* ended */}
      this.closeVoice(v);
    }
  }
  createCastVoice(buffer: AudioBuffer, volume: number): CastVoice {
    return this.heldVoice(buffer, volume);
  }
  closeCastVoice(v: CastVoice) {
    this.closeVoice(v);
  }
  severCastVoice(v: CastVoice, fade = 0) {
    this.severVoice(v, fade);
  }
  private stopCoastalWater(){
    const voice=this.coastalLoop;
    if(!voice)return;
    this.coastalLoop=null;
    voice.gain.gain.cancelScheduledValues(this.ctx!.currentTime);
    this.severVoice(voice);
  }
  private updateCoastalWater(id:CampaignSoundMap, gain:number, mix:number){
    const ctx=this.ctx!;
    if(!hasCoastalWater(id)||!Number.isFinite(gain)||gain<=.01){this.stopCoastalWater();return;}
    const target=MAP_SOUND[id].gain*Math.min(1,gain)*mix;
    if(this.coastalLoop?.map!==id){
      this.stopCoastalWater();
      try{
        if(this.coastalCache?.map!==id)this.coastalCache={map:id,buffer:this.buffer(renderMapSound(id,true))};
        const voice=this.heldVoice(this.coastalCache.buffer,0);
        voice.source.loop=true;
        this.coastalLoop={...voice,map:id,target};
        voice.gain.gain.setTargetAtTime(target,ctx.currentTime,.10);
        voice.source.start();
      }catch{this.stopCoastalWater();}
    }else if(Math.abs(target-this.coastalLoop.target)>.001){
      this.coastalLoop.target=target;
      this.coastalLoop.gain.gain.setTargetAtTime(target,ctx.currentTime,.10);
    }
  }
  private stopSceneAudio(){
    const voice=this.sceneVoice;
    this.sceneVoice=null;this.sceneKey=null;this.sceneCue=null;this.sceneGain=0;this.sceneNext=0;
    if(voice)this.severVoice(voice);
  }
  /** Existing quiet Foley, one local source only, distance/pan and real room boundaries. */
  updateSceneAudio(id:string,near:{source:SceneSound;weight:number}|undefined,suppressed:boolean,x:number){
    const ctx=this.ctx;
    if(!ctx||!this.master||this.muted||this.volume<=0||ctx.state!=='running'||!hasMapSound(id)||this.ambientLoop?.map!==id||!near||suppressed){
      this.stopSceneAudio();return;
    }
    const {source,weight}=near, key=id+':'+source.id, now=ctx.currentTime;
    const target=source.gain*weight;
    if(this.sceneKey!==key){
      this.stopSceneAudio();this.sceneKey=key;this.sceneCue=source.cue;this.sceneNext=now+.45;
    }
    this.sceneGain=target;
    if(this.sceneVoice){
      this.sceneVoice.gain.gain.setTargetAtTime(target,now,.08);
      this.sceneVoice.pan?.pan.setTargetAtTime(Math.max(-.65,Math.min(.65,(source.x-x)/source.radius)),now,.10);
      return;
    }
    if(now<this.sceneNext||this.worldVoice||this.scoreVoice)return;
    this.sceneNext=now+source.interval;
    try{
      let buffer=this.worldCache.get(source.cue);
      if(!buffer){buffer=this.buffer(renderLandmarkSound(source.cue));this.worldCache.set(source.cue,buffer);}
      const voice=this.heldVoice(buffer,target,Math.max(-.65,Math.min(.65,(source.x-x)/source.radius)));
      voice.source.onended=()=>this.closeVoice(voice);
      this.sceneVoice=voice;this.fieldVoices.add(voice);voice.source.start();this.scenePlays++;
    }catch{this.stopSceneAudio();}
  }
  stopMapAudio(){
    this.cast.stop('bed');
    this.stopSceneAudio();
    this.stopCoastalWater();
    const voice=this.ambientLoop;
    if(!voice)return;
    this.ambientLoop=null;this.ambientStops++;
    voice.gain.gain.cancelScheduledValues(this.ctx!.currentTime);
    this.severVoice(voice);
  }
  stopFieldAudio(keepExit = false){
    this.cast.reset(keepExit);
    this.stopMapAudio();this.stopMillAudio();
    for(const v of [...this.fieldVoices])this.severVoice(v);
    this.scoreVoice=this.worldVoice=null;
  }
  /** Warm just the selected raid while its existing deployment frame is loading. Never play here. */
  prepareMapSoundscape(id:string):AudioBuffer|undefined {
    if(!this.ctx||this.muted||this.volume<=0||!hasMapSound(id))return;
    let buf=this.ambientCache.get(id);
    if(!buf){try{buf=this.buffer(renderMapSound(id));}catch{return;}}
    this.ambientCache.delete(id);this.ambientCache.set(id,buf);
    while(this.ambientCache.size>2)this.ambientCache.delete(this.ambientCache.keys().next().value!);
    return buf;
  }
  /** One real ambient source; cache only current/recent map. Sound-only, no simulation state. */
  updateMapSoundscape(id:string,underThreat=false,extracting=false,waterGain=0,indoor=false){
    const ctx=this.ctx;
    if(!ctx||!this.master||this.muted||this.volume<=0||ctx.state!=='running'||!hasMapSound(id)){
      this.stopMapAudio();return;
    }
    const mix=(underThreat?.52:extracting?.75:1)*this.focusGain;
    const target=MAP_SOUND[id].gain*mix*(indoor&&id!=='bedroom'?.45:1);
    if(this.ambientLoop?.map!==id){
      this.stopMapAudio();
      const buf=this.prepareMapSoundscape(id);
      if(!buf)return;
      try{
        const voice=this.heldVoice(buf,0);
        voice.source.loop=true;
        this.ambientLoop={...voice,map:id,target};
        voice.gain.gain.setTargetAtTime(target,ctx.currentTime,.12);
        voice.source.start();this.ambientStarts++;
      }catch{this.stopMapAudio();}
    }else if(Math.abs(target-this.ambientLoop.target)>.001){
      this.ambientLoop.target=target;
      this.ambientLoop.gain.gain.setTargetAtTime(target,ctx.currentTime,.15);
    }
    this.cast.layer(id,mix);
    if(this.ambientLoop)this.updateCoastalWater(id,waterGain,mix);
  }
  playWorldCue(id:string,kind:string,x:number,y:number,volume=.58){
    const ctx=this.ctx, special=LANDMARK_SOUND[id];
    if(!special){this.play('world-'+kind,x,y,volume);return;}
    if(!ctx||!this.master||this.muted||this.volume<=0||ctx.state!=='running')return;
    const now=ctx.currentTime, last=this.last.get('landmark');
    if(last!==undefined&&now-last<.24)return;
    const a=Math.max(0,1-Math.hypot(x-this.lx,y-this.ly)/1500);
    if(a<.04)return;
    const v=volume*(a*a*.85+a*.15)*.92;
    let buffer=this.worldCache.get(special);
    try {
      if(!buffer){buffer=this.buffer(renderLandmarkSound(special));this.worldCache.set(special,buffer);}
      if(this.worldVoice)this.severVoice(this.worldVoice,.018);
      if(this.sceneVoice)this.severVoice(this.sceneVoice,.018);
      const voice=this.heldVoice(buffer,v,Math.max(-.85,Math.min(.85,(x-this.lx)/800)));
      this.fieldVoices.add(voice);this.worldVoice=voice;
      voice.source.onended=()=>this.closeVoice(voice);
      voice.source.start(now+.004);
      this.last.set('landmark',now);this.lastWorldCue=special;this.worldPlays++;
    }catch{this.play('world-'+kind,x,y,volume);}
  }

  private loadPilot(name: keyof typeof PILOT) {
    const ctx = this.ctx;
    if (!ctx || this.pilotLoads.has(name)) return;
    this.pilotLoads.add(name);
    const url = PILOT[name];
    void (async () => {
      try {
        const bytes = url.startsWith('data:') && url.slice(0, url.indexOf(',')).endsWith(';base64')
          ? Uint8Array.from(atob(url.slice(url.indexOf(',') + 1)), c => c.charCodeAt(0)).buffer
          : await (await fetch(url)).arrayBuffer();
        this.pilotBuffers.set(name, await ctx.decodeAudioData(bytes));
      } catch { /* optional samples; procedural cues remain available */ }
    })();
  }

  private playPilot(name: keyof typeof PILOT, t: number, out: AudioNode, gain: number) {
    const buffer = this.pilotBuffers.get(name);
    if (!buffer || !this.ctx || (name === 'paddle' && this.pilotPaddle)) return false;
    const limited = name === 'armorPad' || name === 'uiClick';
    if (limited && this.pilotLimited.has(name)) { out.disconnect(); return true; }
    if (limited) this.pilotLimited.add(name);
    const source = this.ctx.createBufferSource(), level = this.ctx.createGain();
    source.buffer = buffer;
    level.gain.value = gain;
    source.connect(level); level.connect(out);
    source.onended = () => {
      source.disconnect(); level.disconnect(); out.disconnect();
      if (limited) this.pilotLimited.delete(name);
      if (this.pilotPaddle === source) this.pilotPaddle = null;
    };
    if (name === 'paddle') {
      this.pilotPaddle = source;
      // One impact at a time; the axle tail fades out before the next paddle.
      level.gain.setValueAtTime(gain, t);
      level.gain.setTargetAtTime(0, t + .28, .035);
      source.start(t, 0, Math.min(.45, buffer.duration));
    } else source.start(t);
    return true;
  }

  stopMillAudio() {
    this.pilotContact = null;
    if (this.pilotPaddle) {
      try { this.pilotPaddle.stop(); } catch { /* already ended */ }
      this.pilotPaddle = null;
    }
    const loop = this.pilotLoop;
    if (!loop) return;
    loop.gain.gain.cancelScheduledValues(this.ctx!.currentTime);
    loop.gain.gain.value = 0;
    this.pilotLoop = null;
    try{loop.source.stop();}catch{/* already stopped */}
    loop.source.disconnect(); loop.gain.disconnect(); loop.pan?.disconnect();
  }

  updateMillAudio(mapId:string, distance: number, sourceX: number, wheelAngle: number | null) {
    const ctx = this.ctx, master = this.master;
    if (mapId!=='spool' || !ctx || !master || this.muted || this.volume<=0 || ctx.state !== 'running' || !Number.isFinite(distance) || distance >= 215) {
      this.stopMillAudio(); return;
    }
    this.loadPilot('stream'); this.loadPilot('paddle');
    const volume = .64 * (1 - distance / 215) ** 1.55;
    const pan = Math.max(-.65, Math.min(.65, (sourceX - this.lx) / 240));
    const water = this.pilotBuffers.get('stream');
    if (water && !this.pilotLoop) {
      const source = ctx.createBufferSource(), gain = ctx.createGain();
      const stereo = typeof ctx.createStereoPanner === 'function' ? ctx.createStereoPanner() : null;
      gain.gain.value = 0;
      source.buffer = water; source.loop = true;
      source.connect(gain);
      if (stereo) { gain.connect(stereo); stereo.connect(master); }
      else gain.connect(master);
      this.pilotLoop = {source, gain, pan: stereo};
      source.start();
    }
    this.pilotLoop?.gain.gain.setTargetAtTime(volume, ctx.currentTime, .09);
    this.pilotLoop?.pan?.pan.setTargetAtTime(pan, ctx.currentTime, .06);
    const contact = wheelAngle === null ? null : Math.floor((wheelAngle + Math.PI / 2) / (Math.PI / 7));
    if (contact !== null && this.pilotContact !== null && contact > this.pilotContact &&
        Math.hypot(2520 - this.lx, 937 - this.ly) < 220 && !this.pilotPaddle && this.pilotBuffers.has('paddle')) {
      this.play('millPaddle', 2520, 937, .35);
    }
    this.pilotContact = contact;
  }

  unlock() {
    try {
      if (!this.ctx) {
        const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AC) return;
        const ctx = new AC();
        this.ctx = ctx;
        const comp = ctx.createDynamicsCompressor();
        comp.threshold.value = -16;
        comp.knee.value = 10;
        comp.ratio.value = 6;
        comp.attack.value = 0.003;
        comp.release.value = 0.2;
        const master = ctx.createGain();
        master.gain.value = this.muted ? 0 : 0.65 * this.volume;
        master.connect(comp);
        comp.connect(ctx.destination);
        this.master = master;
        const len = Math.floor(ctx.sampleRate * 1.0);
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
        this.noiseBuf = buf;
        for (const key of Object.keys(PILOT) as (keyof typeof PILOT)[]) if (key !== 'stream' && key !== 'paddle') this.loadPilot(key);
      }
      if (this.ctx.state === 'suspended') void this.ctx.resume();
    } catch {
      /* audio unsupported */
    }
  }

  setMuted(m: boolean) {
    this.muted = m;
    if (m) this.stopFieldAudio();
    this.applyVolume();
  }

  setVolume(volume: number) {
    this.volume = volume;
    if(volume<=0)this.stopFieldAudio();
    this.applyVolume();
  }

  private applyVolume() {
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.65 * this.volume;
  }

  private out(pan: number, vol: number): AudioNode {
    const ctx = this.ctx!;
    const g = ctx.createGain();
    g.gain.value = vol;
    if (pan !== 0 && typeof ctx.createStereoPanner === 'function') {
      const p = ctx.createStereoPanner();
      p.pan.value = pan;
      g.connect(p);
      p.connect(this.master!);
    } else g.connect(this.master!);
    return g;
  }

  private env(t: number, dur: number, vol: number, attack: number): GainNode {
    const g = this.ctx!.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    return g;
  }

  private noise(t: number, dur: number, type: BiquadFilterType, f0: number, f1: number, q: number, vol: number, dest: AudioNode, attack = 0.002, offset?: number) {
    const ctx = this.ctx!;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) f.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    f.Q.value = q;
    const g = this.env(t, dur, vol, attack);
    src.connect(f);
    f.connect(g);
    g.connect(dest);
    src.start(t, offset ?? Math.random() * 0.4);
    src.stop(t + dur + 0.05);
  }

  private tone(t: number, dur: number, type: OscillatorType, f0: number, f1: number, vol: number, dest: AudioNode, attack = 0.003, filt?: [BiquadFilterType, number, number]) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    const g = this.env(t, dur, vol, attack);
    if (filt) {
      const f = ctx.createBiquadFilter();
      f.type = filt[0];
      f.frequency.value = filt[1];
      f.Q.value = filt[2];
      o.connect(f);
      f.connect(g);
    } else o.connect(g);
    g.connect(dest);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  beep(freq: number, vol = 0.18) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime + 0.005;
    const d = this.out(0, vol);
    this.tone(t, 0.09, 'sine', freq, freq, 1, d);
    this.tone(t, 0.05, 'triangle', freq * 2, freq * 2, 0.3, d);
  }

  /** Throttled metallic/surface bullet ricochet "ping/zing" sound (never disturbs gameplay RNG). */
  playRicochet(
    x: number,
    y: number,
    surface: 'metal' | 'armor' | 'wall' | 'wood' | 'ground' | 'flesh' = 'metal',
    intensity = 1,
  ) {
    const ctx = this.ctx;
    if (!ctx || this.muted || !this.master || !this.noiseBuf || this.volume <= 0 || ctx.state !== 'running') return;
    const d = Math.hypot(x - this.lx, y - this.ly);
    const att = Math.max(0, 1 - d / 1300);
    if (att < 0.05) return;
    const now = ctx.currentTime;
    const lt = this.last.get('ricochet');
    if (lt !== undefined && now - lt < (GAPS.ricochet ?? 0.068)) return;
    this.last.set('ricochet', now);

    const vol = Math.min(1.25, Math.max(0.35, intensity)) * (att * att * 0.85 + att * 0.15) * (CUE_MIX.ricochet ?? 0.72);
    const pan = Math.max(-0.85, Math.min(0.85, (x - this.lx) / 800));
    const o = this.out(pan, vol);
    const t = now + 0.003;
    // Deterministic pitch jitter from audio clock so rapid ricochets sound organic without touching Math.random()
    const h = ((Math.sin(now * 91.7 + x * 0.13 + y * 0.07) * 43758.5453) % 1 + 1) % 1;
    const noiseOff = h * Math.max(0, Math.min(0.4, this.noiseBuf.duration - 0.12));

    if (surface === 'metal' || surface === 'armor') {
      const fStart = (surface === 'armor' ? 3200 : 2550) + h * 1150;
      const fEnd = (surface === 'armor' ? 1480 : 760) + h * 340;
      const zingDur = (surface === 'armor' ? 0.11 : 0.155) + h * 0.045;
      // Crisp metallic impact transient
      this.noise(t, 0.026, 'bandpass', 3600 + h * 900, 1300, 2.2, 0.24, o, 0.0015, noiseOff);
      // Primary Doppler "zing" pitch sweep
      this.tone(t, zingDur, 'sine', fStart, fEnd, 0.22, o, 0.002);
      // Slightly detuned metallic overtone shimmer
      this.tone(t + 0.004, zingDur * 0.78, 'triangle', fStart * 1.49, fEnd * 1.38, 0.095, o, 0.0025);
    } else if (surface === 'wall') {
      const fStart = 1850 + h * 750;
      const fEnd = 680 + h * 260;
      this.noise(t, 0.036, 'bandpass', 2500 + h * 600, 820, 1.5, 0.22, o, 0.002, noiseOff);
      this.tone(t + 0.004, 0.105 + h * 0.035, 'sine', fStart, fEnd, 0.125, o, 0.0025);
    } else {
      // Wood / ground skip: soft chip + faint grazing chirp
      this.noise(t, 0.038, 'bandpass', 1550 + h * 450, 520, 1.2, 0.18, o, 0.002, noiseOff);
      this.tone(t + 0.005, 0.075 + h * 0.025, 'sine', 1420 + h * 480, 560 + h * 180, 0.075, o, 0.0025);
    }
  }

  /** The grouped event still comes from KillAudio; only the audible beat is redesigned. */
  playKillCue(cue: KillAudioCue) {
    const ctx=this.ctx;
    if(!ctx||this.muted||!this.master||this.volume<=0||ctx.state!=='running')return;
    const now=ctx.currentTime,last=this.last.get('score-kill');
    if(last!==undefined&&now-last<.105)return;
    const key=cue.kind+':'+Math.max(1,Math.min(5,cue.stage))+':'+(cue.count>=3?3:2);
    try{
      let buf=this.scoreCache.get(key);
      if(!buf){buf=this.buffer(renderScoreSound(cue));this.scoreCache.set(key,buf);}
      if(this.scoreVoice)this.severVoice(this.scoreVoice,.016);
      const voice=this.heldVoice(buf,.78);
      this.fieldVoices.add(voice);this.scoreVoice=voice;
      voice.source.onended=()=>this.closeVoice(voice);
      voice.source.start(now+.006);
      this.last.set('score-kill',now);this.lastScoreCue=key;this.scorePlays++;
    }catch{/* audio optional */}
  }

  play(name: string, x?: number, y?: number, vol = 1) {
    const ctx = this.ctx;
    if (!ctx || this.muted || !this.master || !this.noiseBuf || this.volume<=0 || ctx.state!=='running') return;
    const now = ctx.currentTime;
    let pan = 0;
    if (x !== undefined && y !== undefined) {
      const d = Math.hypot(x - this.lx, y - this.ly);
      const att = Math.max(0, 1 - d / 1500);
      if (att < 0.04) return;
      vol *= att * att * 0.85 + att * 0.15;
      pan = Math.max(-0.85, Math.min(0.85, (x - this.lx) / 800));
    }
    // A distant inaudible event must not consume the local cue cooldown.
    const gap = GAPS[name] ?? 0.012;
    const lt = this.last.get(name);
    if (lt !== undefined && now - lt < gap) return;
    this.last.set(name, now);
    const o = this.out(pan, vol*(CUE_MIX[name]??1));
    const t = now + 0.004;
    if (name === 'chestOpen') {
      if (this.playPilot('chest', t, o, .78)) return;
      name = 'open';
    } else if (name.startsWith('pilotPickup')) {
      const rarity = Number(name.slice(11));
      if (this.playPilot('pickup', t, o, .54 + .07 * rarity)) return;
      name = 'r' + rarity;
    } else if (name === 'catLand' && this.playPilot('land', t, o, .93)) return;
    else if (name === 'catSpring' && this.playPilot('spring', t, o, .83)) return;
    else if (name === 'catSwipe' && this.playPilot('swipe', t, o, 1.00)) return;
    else if (name === 'catVolley' && this.playPilot('cookie', t, o, 1.00)) return;
    else if (name === 'heal' && this.playPilot('healCloth', t, o, .75)) return;
    else if (name === 'rollLand' && this.playPilot('roll', t, o, .78)) return;
    else if (name === 'armor' && this.playPilot('armorPad', t, o, .71)) return;
    else if (name === 'ui' && this.playPilot('uiClick', t, o, .70)) return;
    else if (name === 'millPaddle') {
      if (!this.playPilot('paddle', t, o, 1)) o.disconnect();
      return;
    }
    switch (name) {
      case 'pistol':
        this.noise(t, 0.1, 'bandpass', 2400, 900, 0.9, 0.9, o);
        this.tone(t, 0.08, 'square', 260, 70, 0.16, o);
        this.tone(t, 0.12, 'sine', 150, 45, 0.6, o);
        break;
      case 'smg':
        this.noise(t, 0.075, 'bandpass', 2800, 1200, 0.8, 0.7, o);
        this.tone(t, 0.06, 'sine', 170, 60, 0.45, o);
        break;
      case 'rifle':
        this.noise(t, 0.14, 'lowpass', 5000, 700, 0.7, 0.85, o);
        this.tone(t, 0.12, 'sine', 130, 40, 0.7, o);
        this.tone(t, 0.04, 'square', 900, 300, 0.08, o);
        break;
      case 'lmg':
        this.noise(t, 0.13, 'lowpass', 4200, 600, 0.7, 0.85, o);
        this.tone(t, 0.12, 'sine', 115, 36, 0.75, o);
        break;
      case 'shotgun':
        this.noise(t, 0.32, 'lowpass', 3200, 250, 0.6, 1.0, o);
        this.tone(t, 0.25, 'sine', 95, 32, 0.9, o);
        this.noise(t + 0.38, 0.06, 'bandpass', 1500, 1500, 2, 0.25, o);
        this.noise(t + 0.5, 0.05, 'bandpass', 2200, 2200, 2, 0.25, o);
        break;
      case 'sniper':
        this.noise(t, 0.5, 'lowpass', 6000, 300, 0.6, 1.0, o);
        this.tone(t, 0.4, 'sine', 110, 28, 1.0, o);
        this.noise(t + 0.15, 0.45, 'lowpass', 1200, 200, 0.5, 0.25, o);
        break;
      case 'eshot':
        this.noise(t, 0.09, 'bandpass', 1700, 600, 0.8, 0.55, o);
        this.tone(t, 0.08, 'sine', 140, 50, 0.35, o);
        break;
      case 'hit':
        // A tight soft-tap accent, not another score chime.
        this.noise(t,.036,'bandpass',2100,860,1.3,.20,o);
        this.tone(t,.045,'triangle',980,460,.12,o,.0025);
        this.tone(t+.008,.055,'sine',285,142,.16,o);
        this.noise(t+.024,.038,'lowpass',920,350,.8,.085,o);
        break;
      case 'crit':
        this.noise(t,.029,'bandpass',2300,1460,1.2,.14,o);
        this.tone(t,.068,'triangle',1370,1120,.145,o,.0028);
        this.tone(t+.016,.09,'sine',1960,1780,.13,o,.006);
        this.tone(t+.003,.058,'sine',392,174,.14,o);
        break;
      case 'armor':
        this.tone(t, 0.07, 'triangle', 2400, 1900, 0.16, o);
        this.tone(t + .014, .059, 'sine', 520, 285, .09, o);
        break;
      case 'shield':
        this.noise(t, 0.18, 'highpass', 3000, 1500, 0.7, 0.35, o);
        this.tone(t, 0.22, 'triangle', 1700, 500, 0.2, o);
        break;
      case 'kill':
        this.tone(t, 0.09, 'sine', 880, 880, 0.3, o);
        this.tone(t + 0.06, 0.16, 'sine', 1320, 1320, 0.26, o);
        this.noise(t, 0.12, 'bandpass', 900, 400, 1, 0.25, o);
        break;
      case 'hurt':
        this.tone(t, 0.16, 'sawtooth', 320, 120, 0.2, o, 0.003, ['lowpass', 1400, 1]);
        this.noise(t, 0.12, 'lowpass', 900, 200, 0.7, 0.5, o);
        break;
      case 'quack':
        for (let i = 0; i < 2; i++) this.tone(t + i * 0.13, 0.11, 'sawtooth', 460, 330, 0.35, o, 0.006, ['bandpass', 1150, 2.5]);
        break;
      case 'cluck':
        for (let i = 0; i < 3; i++) this.tone(t + i * 0.07, 0.05, 'square', 950, 650, 0.14, o, 0.003, ['bandpass', 1500, 3]);
        break;
      case 'catNotice':
        this.tone(t,.115,'triangle',275,425,.17,o,.006,['lowpass',1220,.9]);
        this.tone(t+.074,.19,'sine',398,260,.13,o,.009);
        break;
      case 'catHurt':
        this.noise(t,.069,'bandpass',1120,660,1.66,.20,o);
        this.tone(t,.103,'triangle',390,188,.12,o,.003);
        break;
      case 'catPhase':
        this.tone(t,.24,'triangle',156,205,.25,o,.02,['bandpass',640,1.3]);
        this.tone(t+.18,.23,'triangle',230,138,.20,o,.02,['bandpass',880,1.4]);
        this.noise(t+.06,.21,'bandpass',730,420,1.1,.15,o,.014);
        break;
      case 'catSwipe':
        this.noise(t,.113,'bandpass',2600,470,1.44,.43,o,.003);
        this.tone(t,.086,'triangle',532,183,.14,o);
        break;
      case 'catSpring':
        this.tone(t,.24,'triangle',155,428,.27,o,.016,['lowpass',820,.7]);
        this.noise(t+.07,.115,'bandpass',780,1480,1.25,.27,o,.012);
        break;
      case 'catLand':
        this.noise(t,.127,'lowpass',880,275,.9,.38,o);
        this.tone(t,.17,'sine',152,68,.44,o);
        break;
      case 'catVolley':
        for(let k=0;k<3;k++) {
          this.noise(t+k*.035,.052,'bandpass',1370,740,1.61,.22,o);
          this.tone(t+k*.035,.067,'triangle',570+k*160,315+k*85,.12,o);
        }
        break;
      case 'catBoxWind':
        // Cloth lid shuffles twice; no shared goose/horn voice.
        this.noise(t,.16,'bandpass',900,560,1.45,.31,o,.013);
        this.noise(t+.15,.12,'bandpass',1400,690,1.15,.26,o,.012);
        this.tone(t+.09,.11,'triangle',304,368,.075,o);
        break;
      case 'catBoxSnap':
        this.noise(t,.083,'bandpass',1600,480,1.05,.44,o,.003);
        this.tone(t,.15,'triangle',510,224,.32,o,.006,['bandpass',1300,1.8]);
        this.tone(t+.025,.12,'sine',225,125,.13,o);
        break;
      case 'catToyWind':
        this.noise(t,.047,'bandpass',920,520,2.05,.34,o);
        this.tone(t,.068,'triangle',287,160,.17,o);
        this.noise(t+.195,.052,'bandpass',1170,570,1.8,.33,o);
        this.tone(t+.195,.074,'triangle',322,191,.15,o);
        break;
      case 'catToySlide':
        this.noise(t,.36,'bandpass',1800,435,1.15,.27,o,.028);
        this.tone(t,.18,'sine',129,68,.12,o);
        this.noise(t+.12,.21,'bandpass',770,310,1.1,.20,o);
        break;
      case 'catTreatBell':
        this.tone(t,.21,'sine',1095,1070,.17,o,.003);
        this.tone(t+.10,.215,'sine',1409,1380,.15,o,.003);
        this.tone(t+.102,.10,'triangle',2210,2060,.046,o,.003);
        break;
      case 'catNibble':
        for(let i=0;i<3;i++){
          this.noise(t+i*.124,.058,'bandpass',1800-i*275,855-i*105,1.3,.22-i*.025,o,.003);
          this.tone(t+i*.124,.07,'triangle',204-i*17,123-i*11,.085,o);
        }
        break;
      case 'honk':
        this.tone(t, 0.5, 'sawtooth', 300, 220, 0.55, o, 0.01, ['bandpass', 800, 1.4]);
        this.tone(t, 0.5, 'square', 304, 224, 0.2, o, 0.01, ['bandpass', 1300, 2]);
        this.tone(t + 0.55, 0.35, 'sawtooth', 280, 210, 0.45, o, 0.01, ['bandpass', 800, 1.4]);
        break;
      case 'peck':
        this.noise(t, 0.05, 'bandpass', 1800, 900, 2, 0.4, o);
        break;
      case 'explosion':
        this.noise(t, 1.1, 'lowpass', 1800, 60, 0.5, 1.2, o, 0.004);
        this.tone(t, 0.7, 'sine', 80, 25, 1.0, o);
        this.noise(t, 0.25, 'highpass', 1500, 600, 0.5, 0.35, o);
        break;
      // Mint Ray: one broken chord for the entire three-star volley.
      case 'rayFire':
        this.tone(t,.084,'sine',660,440,.095,o);
        this.tone(t+.022,.072,'sine',880,660,.069,o);
        this.tone(t+.041,.052,'sine',1100,880,.047,o);
        break;
      case 'rayLoad':
        this.noise(t,.14,'bandpass',480,1170,.72,.18,o,.015);
        this.tone(t+.063,.09,'sine',370,220,.1,o);
        break;
      case 'raySeat':
        this.tone(t,.048,'triangle',440,660,.072,o);
        this.tone(t+.031,.06,'sine',880,870,.064,o);
        break;
      case 'rayLand':
        this.tone(t,.061,'sine',385,157,.135,o);
        this.noise(t+.01,.058,'bandpass',2200,750,.92,.13,o);
        break;
      // Ribbon Koi: keep the needle transient shorter than a firing interval.
      case 'koiFire':
        this.noise(t,.034,'bandpass',2620,1340,1.5,.13,o);
        this.tone(t,.042,'triangle',985,340,.07,o);
        break;
      case 'koiLoad':
        this.noise(t,.10,'bandpass',1930,690,.62,.16,o,.015);
        this.noise(t+.09,.06,'bandpass',770,1800,.8,.14,o);
        break;
      case 'koiSeat':
        this.noise(t,.03,'bandpass',1840,850,1.6,.15,o);
        this.tone(t+.016,.04,'triangle',530,355,.08,o);
        break;
      case 'koiLand':
        this.tone(t,.041,'sine',510,212,.12,o);
        this.noise(t,.032,'bandpass',1450,530,1.2,.13,o);
        break;
      case 'reload':
        // Fabric sliding across the pouch before the latch closes.
        this.noise(t, .115, 'bandpass', 620, 1360, .84, .14, o, .012);
        this.noise(t, 0.04, 'bandpass', 3200, 3200, 3, 0.3, o);
        this.tone(t + 0.09, 0.03, 'square', 700, 500, 0.08, o);
        break;
      case 'reloadEnd':
        this.tone(t+.046, .061, 'sine', 285, 135, .11, o);
        this.noise(t, 0.03, 'bandpass', 2500, 2500, 3, 0.35, o);
        this.noise(t + 0.07, 0.04, 'bandpass', 4000, 4000, 3, 0.35, o);
        break;
      case 'empty':
        this.noise(t+.018, .045, 'bandpass', 1020, 550, .82, .135, o);
        this.tone(t, 0.025, 'square', 1800, 1500, 0.1, o);
        break;
      case 'roll':
        this.noise(t, 0.22, 'bandpass', 700, 250, 1.2, 0.35, o, 0.03);
        break;
      case 'world-crank':
        for (let i=0;i<3;i++) {
          this.tone(t+i*.075,.052,'triangle',281-i*32,126,.12,o);
          this.noise(t+i*.075,.04,'bandpass',760,440,1.5,.10,o,.007);
        }
        break;
      case 'world-rustle':
        this.noise(t,.28,'bandpass',1850,960,.85,.15,o,.04);
        this.noise(t+.12,.18,'lowpass',1300,400,1.1,.14,o,.028);
        break;
      case 'world-ring':
        [523,659,784].forEach((f,i) => {
          this.tone(t+i*.071,.36,'sine',f,f,.13,o,.012);
          this.tone(t+i*.071,.19,'triangle',f*2.01,f*2.01,.038,o,.008);
        });
        break;
      case 'world-radio':
        this.noise(t,.24,'bandpass',2040,1470,2,.09,o,.032);
        this.tone(t+.08,.11,'sine',370,291,.08,o,.022);
        break;
      case 'world-listen':
        this.tone(t,.24,'sine',403,381,.09,o,.035);
        this.tone(t+.09,.21,'sine',386,373,.042,o,.025);
        break;
      case 'world-inspect':
        this.noise(t,.13,'lowpass',660,380,1,.13,o,.018);
        this.tone(t+.057,.08,'triangle',587,644,.075,o,.008);
        break;
      case 'world-stamp':
        this.tone(t,.11,'triangle',173,82,.20,o,.003);
        this.noise(t,.065,'bandpass',880,498,1.8,.13,o,.003);
        break;
      case 'world-signal':
        this.tone(t,.07,'sine',784,784,.11,o,.014);
        this.tone(t+.135,.07,'sine',784,784,.10,o,.014);
        this.tone(t+.29,.24,'sine',888,888,.10,o,.021);
        break;
      case 'world-warm':
        this.noise(t,.34,'lowpass',650,330,1,.19,o,.055);
        this.tone(t+.1,.23,'sine',211,176,.048,o,.05);
        break;
      case 'world-play':
        [659,880,784].forEach((f,i) => this.tone(t+i*.11,.18,'triangle',f,f,.14,o,.009));
        break;
      case 'world-water':
        this.noise(t,.21,'bandpass',1100,590,1.3,.1,o,.022);
        this.tone(t,.13,'sine',660,440,.12,o,.014);
        this.tone(t+.11,.18,'sine',492,375,.08,o,.012);
        break;
      case 'open':
        this.noise(t, 0.18, 'bandpass', 500, 300, 2, 0.3, o, 0.02);
        this.tone(t, 0.12, 'triangle', 220, 160, 0.12, o);
        break;
      case 'tick':
        this.tone(t, 0.025, 'sine', 1400, 1400, 0.05, o);
        break;
      case 'r0':
        this.tone(t, 0.12, 'sine', 660, 660, 0.14, o);
        break;
      case 'r1':
        this.tone(t, 0.14, 'sine', 784, 784, 0.16, o);
        this.tone(t + 0.06, 0.14, 'sine', 988, 988, 0.12, o);
        break;
      case 'r2':
        [880, 1175].forEach((f, i) => this.tone(t + i * 0.07, 0.22, 'triangle', f, f, 0.18, o));
        break;
      case 'r3':
        [880, 1109, 1319, 1760].forEach((f, i) => this.tone(t + i * 0.06, 0.28, 'triangle', f, f, 0.18, o));
        break;
      case 'r4':
        [1047, 1319, 1568, 2093].forEach((f, i) => this.tone(t + i * 0.055, 0.4, 'triangle', f, f, 0.2, o));
        this.noise(t, 0.7, 'highpass', 6000, 6000, 0.5, 0.12, o, 0.05);
        this.tone(t, 0.5, 'sine', 131, 131, 0.3, o);
        break;
      case 'r5':
        [523, 659, 784, 1047].forEach((f) => this.tone(t, 1.3, 'triangle', f, f, 0.13, o, 0.02));
        [1047, 1319, 1568, 2093, 2637].forEach((f, i) => this.tone(t + 0.1 + i * 0.07, 0.45, 'sine', f, f, 0.16, o));
        this.tone(t, 1.0, 'sine', 65, 55, 0.6, o);
        this.noise(t, 1.2, 'highpass', 5000, 5000, 0.5, 0.15, o, 0.1);
        break;
      case 'extract':
        this.tone(t,.15,'sine',196,119,.23,o,.005);
        [523,659,784,1047,1319].forEach((f,i)=>this.tone(t+.035+i*.077,.29,'triangle',f,f,.18-i*.007,o,.009));
        this.tone(t+.35,.48,'sine',1047,1047,.17,o,.020);
        this.tone(t+.35,.42,'sine',784,784,.09,o,.02);
        break;
      case 'heal':
        this.tone(t, 0.3, 'sine', 500, 900, 0.15, o);
        this.tone(t + 0.1, 0.3, 'sine', 750, 1200, 0.1, o);
        break;
      case 'throw':
        this.tone(t, 0.02, 'square', 2200, 2200, 0.06, o);
        this.noise(t + 0.03, 0.14, 'bandpass', 900, 500, 1, 0.25, o, 0.01);
        break;
      case 'bounce':
        this.tone(t, 0.03, 'square', 420, 300, 0.07, o);
        break;
      case 'ricochet': {
        const h = ((Math.sin(now * 91.7) * 43758.5453) % 1 + 1) % 1;
        this.noise(t, 0.026, 'bandpass', 3500 + h * 800, 1250, 2.0, 0.22, o, 0.0015);
        this.tone(t, 0.145 + h * 0.04, 'sine', 2600 + h * 1100, 780 + h * 320, 0.2, o, 0.002);
        this.tone(t + 0.004, 0.11, 'triangle', (2600 + h * 1100) * 1.48, (780 + h * 320) * 1.36, 0.085, o, 0.0025);
        break;
      }
      case 'swap':
        this.noise(t, 0.05, 'bandpass', 2000, 2000, 2, 0.25, o);
        this.noise(t + 0.08, 0.04, 'bandpass', 3000, 3000, 2, 0.25, o);
        break;
      case 'alarm':
        [0, 0.24].forEach((dd) => {
          this.tone(t + dd, 0.16, 'square', 620, 620, 0.07, o);
          this.tone(t + dd + 0.1, 0.12, 'square', 830, 830, 0.07, o);
        });
        break;
      case 'death':
        this.tone(t, 0.9, 'sawtooth', 420, 70, 0.22, o, 0.01, ['lowpass', 1200, 1]);
        this.noise(t, 0.6, 'lowpass', 1200, 100, 0.6, 0.5, o);
        break;
      case 'uiPause':
      case 'uiResume': {
        const rising = name === 'uiResume';
        const soft = rising ? 523.25 : 659.25, answer = rising ? 783.99 : 440;
        this.tone(t, .106, 'triangle', soft, soft, .089, o, .006);
        this.tone(t + .052, .128, 'sine', answer, answer, .086, o, .006);
        break;
      }
      case 'ui':
        this.tone(t, 0.05, 'triangle', 900, 900, 0.12, o);
        break;
      case 'deploy':
        // One picked-up beat followed by a short lift: clean start accent.
        this.noise(t,.085,'bandpass',580,300,1,.17,o,.006);
        this.tone(t,.113,'sine',147,84,.22,o,.006);
        [392,523,659,784].forEach((f,i)=>this.tone(t+.044+i*.068,.139,'triangle',f,f,.16-i*.011,o,.009));
        this.tone(t+.25,.22,'sine',1047,1047,.10,o,.014);
        break;
      case 'stun':
        this.noise(t, 0.4, 'lowpass', 900, 100, 0.7, 0.8, o);
        this.tone(t, 0.3, 'sine', 90, 40, 0.6, o);
        break;
      case 'stepWool':
        this.noise(t,.072,'lowpass',680,275,.85,.14,o,.004);
        this.tone(t,.052,'sine',124,76,.048,o);
        break;
      case 'stepWood':
        this.tone(t,.066,'triangle',325,140,.066,o);
        this.noise(t,.040,'bandpass',1010,700,1.2,.085,o,.002);
        break;
      case 'stepSnow':
      case 'stepSolid':
      case 'stepOutpostWood': {
        // Preserve gameplay RNG: pick a bounded slice from the shared noise using audio time.
        const offset=(now*.731%1)*Math.max(0,Math.min(.4,this.noiseBuf.duration-.15));
        if(name==='stepSnow') this.noise(t,.092,'bandpass',1470,510,1.0,.115,o,.006,offset);
        else if(name==='stepSolid') this.noise(t,.041,'bandpass',1310,870,1.15,.085,o,.003,offset);
        else {
          this.tone(t,.066,'triangle',325,140,.066,o);
          this.noise(t,.040,'bandpass',1010,700,1.2,.085,o,.002,offset);
        }
        break;
      }
      case 'stepDirt':
        this.noise(t,.087,'bandpass',1050,450,.86,.125,o,.003);
        this.noise(t+.020,.044,'lowpass',460,210,.85,.06,o);
        break;
      case 'rollLand':
        this.tone(t,.075,'sine',115,61,.14,o);
        this.noise(t,.065,'bandpass',580,360,1.2,.095,o,.004);
        break;
      case 'dodgeConfirm':
        this.noise(t,.070,'bandpass',1760,760,1.8,.135,o);
        this.tone(t+.018,.065,'sine',395,475,.071,o);
        break;
      case 'hurtVest':
        this.tone(t,.084,'triangle',248,104,.23,o);
        this.noise(t,.062,'bandpass',1330,845,1.8,.24,o);
        break;
      case 'stepSand':
      case 'stepLeaf':
      case 'stepStone':
      case 'stepFelt': {
        const offset=(now*.731%1)*Math.max(0,Math.min(.38,this.noiseBuf.duration-.16));
        if(name==='stepSand'){
          this.noise(t,.085,'bandpass',1850,760,.82,.153,o,.005,offset);
          this.noise(t+.026,.045,'lowpass',840,430,.75,.067,o,.003,offset);
        }else if(name==='stepLeaf'){
          this.noise(t,.076,'bandpass',2250,790,.9,.126,o,.004,offset);
          this.noise(t+.023,.042,'bandpass',1080,410,1.05,.08,o,.004,offset);
        }else if(name==='stepStone'){
          this.tone(t,.056,'triangle',420,188,.10,o,.003);
          this.noise(t,.038,'bandpass',1840,1080,1.5,.105,o,.002,offset);
        }else{
          this.noise(t,.065,'lowpass',790,340,.82,.133,o,.005,offset);
          this.tone(t,.049,'sine',162,81,.058,o,.004);
        }
        break;
      }
      case 'step':
        this.noise(t, 0.04, 'lowpass', 600, 300, 0.7, 0.08, o);
        break;
    }
  }
}
