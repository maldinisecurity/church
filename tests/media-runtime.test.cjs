const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
function environment() {
  const listeners={},intervals=[],elements={};
  const get=id=>elements[id]??={textContent:'',value:'',hidden:false,classList:{toggle(){},add(){},remove(){}},setAttribute(){},addEventListener(){}};
  const window={addEventListener:(type,fn)=>(listeners[type]??=[]).push(fn),dispatchEvent:event=>(listeners[event.type]||[]).forEach(fn=>fn(event))};
  const document={hidden:false,documentElement:{classList:{toggle(){}}},querySelectorAll:()=>[],querySelector:()=>get('query'),getElementById:get,addEventListener(){},createElement:()=>get('created')};
  const context=vm.createContext({window,document,console,crypto:{randomUUID:()=> 'test'},localStorage:{getItem:()=>null,setItem(){}},location:{hostname:'127.0.0.1',pathname:'/test.html',search:''},URLSearchParams,AbortSignal,CustomEvent:class{constructor(type,args){this.type=type;this.detail=args?.detail;}},setInterval:(fn,ms)=>{intervals.push({fn,ms});},setTimeout,clearTimeout,Date});
  vm.runInContext(fs.readFileSync('assets/church-settings.js','utf8'),context);
  return {context,window,document,get,intervals};
}
async function flush(){await new Promise(resolve=>setImmediate(resolve));}
(async()=>{
  const env=environment();let payload={instance:'first',version:1,settings:env.window.KICC_DEFAULTS,commands:[],lastCommand:0,clients:[]};
  env.context.fetch=async()=>({ok:true,json:async()=>payload});
  vm.runInContext(fs.readFileSync('assets/media-runtime.js','utf8'),env.context);await flush();
  const media=env.window.KICCMedia;assert(media.connected);
  assert.equal(media.displayValues().eventTime,'11:00 AM');assert.equal(media.displayValues().doors,'10:00 AM');
  let heard=[];env.window.addEventListener('kicc-command',event=>heard.push(event.detail.action));
  payload={...payload,version:2,settings:{...payload.settings,doorsTime:'10:15',eventStart:'2026-12-13T12:30:00+00:00'},commands:[{id:1,action:'social'}],lastCommand:1};
  await env.intervals[0].fn();assert.equal(media.displayValues().doors,'10:15 AM');assert.equal(media.displayValues().eventTime,'0:30 PM'.replace('0:','12:'));assert.deepEqual(heard,['social']);
  await env.intervals[0].fn();assert.equal(heard.length,1,'No duplicate command on repeated polls');
  payload={...payload,instance:'restarted',version:1,commands:[],lastCommand:0};await env.intervals[0].fn();
  payload={...payload,commands:[{id:1,action:'announcement-next'}],lastCommand:1};await env.intervals[0].fn();assert.equal(heard[1],'announcement-next','Commands survive server restart');
  assert.equal(media.validate({doorsTime:'28:00'}).doorsTime,undefined);
  assert.equal(media.validate({facebookUrl:'javascript:alert(1)'}).facebookUrl,undefined);
  assert.equal(media.validate({musicVolume:4}).musicVolume,.5);
  console.log('PASS shared settings, transport polling, deduplication, restart recovery and validation');

  const clock=environment();let now=Date.parse('2026-12-07T11:00:00Z');class Clock extends Date{static now(){return now;}}
  clock.context.Date=Clock;let subscribe;
  const settings=clock.window.KICC_DEFAULTS;
  clock.window.KICCMedia={settings,subscribe(fn){subscribe=fn;fn(settings);},displayValues:()=>({eventDate:'Sunday, 13 December 2026',eventTime:'11:00 AM'}),reportAudio(){}};
  const music=clock.get('background-music');music.paused=true;music.play=async()=>{music.paused=false;};music.pause=()=>{music.paused=true;};
  vm.runInContext(fs.readFileSync('christmas theme/countdown.js','utf8'),clock.context);await flush();
  assert.equal(clock.get('days').textContent,'06');assert.equal(music.playbackRate,1.15);
  const tick=clock.intervals.find(timer=>timer.ms===1000).fn;
  // Simulate 30 minutes of operation and then the service boundary.
  for(let i=0;i<1800;i++){now+=1000;tick();}
  assert.equal(clock.get('mins').textContent,'30');
  now=Date.parse('2026-12-13T11:00:00Z');tick();assert.equal(clock.get('days').textContent,'00');assert(clock.get('status').textContent.startsWith('WELCOME'));
  settings.eventStart='2026-12-14T11:00:00Z';subscribe(settings);assert.equal(clock.get('days').textContent,'01');assert(!clock.get('status').textContent.startsWith('WELCOME'));
  settings.musicEnabled=false;subscribe(settings);assert(music.paused);
  assert.equal(clock.intervals.length,3,'Only three fixed intervals during a long run');
  console.log('PASS 30-minute countdown simulation, event boundary, changed event date, music controls and stable timer count');
})().catch(error=>{console.error(error);process.exitCode=1;});
