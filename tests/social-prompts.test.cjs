const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
let now=0,id=0;const jobs=new Map(),fields={},listeners={};
const card={classList:{add:c=>fields[c]=true,remove:c=>fields[c]=false},style:{setProperty(){}},setAttribute:(k,v)=>fields[k]=v,querySelector:s=>fields[s]??={}};
function schedule(fn,ms,repeat){jobs.set(++id,{fn,at:now+ms,repeat});return id;}
function advance(end){while(true){let next;for(const job of jobs)if(job[1].at<=end&&(!next||job[1].at<next[1].at))next=job;if(!next)break;const[k,j]=next;now=j.at;if(j.repeat)j.at+=j.repeat;else jobs.delete(k);j.fn();}now=end;}
vm.runInNewContext(fs.readFileSync('assets/social-prompts.js','utf8'),{window:{KICCMedia:{settings:{facebook:'Church Facebook',youtube:'@ChurchYouTube'}},addEventListener:(type,fn)=>listeners[type]=fn},document:{getElementById:()=>null,createElement:()=>card,body:{appendChild(){}}},setInterval:(f,m)=>schedule(f,m,m),setTimeout:(f,m)=>schedule(f,m,0),clearTimeout:k=>jobs.delete(k)});
advance(119999);assert.equal(fields['aria-hidden'],'true');advance(120000);assert.equal(fields['.social-account'].textContent,'Church Facebook');
advance(125000);listeners['kicc-command']({detail:{action:'social'}});
advance(130000);assert.equal(fields['.social-account'].textContent,'Church Facebook');
advance(135000);assert.equal(fields['.social-account'].textContent,'@ChurchYouTube');assert(fields['is-visible']);
advance(145000);assert(!fields['is-visible']);advance(240000);assert(fields['is-visible']);assert.equal(fields['.social-account'].textContent,'Church Facebook');
console.log('PASS timed badge pair, configured account names and manual trigger without overlapping timers');
