// Run with Node 20+. Exercise the same inline script used by the browser.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../Inquisitio.html',import.meta.url),'utf8').split('<script>')[1].split('</script>')[0];
const dom=new Map();
const element=()=>({value:'', children:[], files:[], appendChild(x){ this.children.push(x); },
  replaceChildren(){this.children=[];}});
const document={
  createElement:element,querySelectorAll:()=>Array.from(dom.values()),
  getElementById(id){ if(!dom.has(id))dom.set(id,element());return dom.get(id); }
};
let traffic=0;
const id='0000-0000-0000-0001';
const work={path:'/'+id+'/work/1','put-code':1,visibility:'PUBLIC',title:{title:{value:'Paper'}},
  'publication-date':{year:{value:'2022'}},'external-ids':{'external-id':[
    {'external-id-type':'doi','external-id-relationship':'SELF','external-id-value':'10.0000/test'}
  ]}};
const data={path:'/'+id+'/works',group:[{'work-summary':[work]}]};
let ok=true;
const fetch=async (url,opt)=>{
  traffic++;
  assert.equal(url,'https://pub.orcid.org/v3.0/'+id+'/works');
  assert.equal(opt.credentials,'omit');
  assert(!opt.body&&(!opt.method||opt.method==='GET'));
  return {ok,status:ok?200:503,arrayBuffer:()=>new Blob([JSON.stringify(data)]).arrayBuffer()};
};
const app=Function('document','fetch',source+
  '\nreturn {el,bibliography,identity,publicWorks,compare,run,recover,get:()=>current};')(document,fetch);
const {el,bibliography,publicWorks,identity}=app;
const sample='@article{k,title={Pa{p}er},year=2022,doi={https://doi.org/10.0000/TEST}}';
const extra='@book(k,title="Different",year=2010)\n@book{y,title={Paper},year={2022},note={Placeholder}}';
assert.throws(()=>identity('0000-0000-0000-0002'));
assert.throws(()=>publicWorks(data,'0000-0000-0000-001X'));
assert.throws(()=>publicWorks({...data,group:[{'work-summary':[{...work,visibility:'PRIVATE'}]}]}));
const mixed=bibliography('@book{bad,year={19itle={Other},year={2005}}\n'+sample+'\0\0');
assert.equal(mixed.rows.length,1);
assert.equal(mixed.held[0].key,'bad');
assert.equal(mixed.warnings.length,2);
assert.throws(()=>bibliography(''));
assert.throws(()=>bibliography('broken input'));
el('question').value='Test';
function attach(id,name,input){
  el(id).files=[new File([input],name)];
  return el(id).onchange?.();
}
attach('bib','sample.bib',sample);
attach('bib','other.bib',extra);
el('mode').value='file';
attach('works','works.json',JSON.stringify(data));
await app.run();
const saved=JSON.stringify(app.get());
assert(app.get(),el('status').textContent);
const {results}=app.get().body;
assert.equal(results[0].matches[0].basis,'DOI');
assert(results[1].flags.includes('Key conflict'));
assert(results[2].flags.includes('Review source note'));
assert.equal(results[2].matches[0].basis,'Title and year');
assert.equal(traffic,0);
await assert.rejects(app.recover(saved.replace('Test','different')));
el('clear').onclick();
await attach('prior','saved.json',saved);
el('reuse').checked=true;
el('mode').value='prior';
await app.run();
assert(app.get().body.previous===JSON.parse(saved).sha256);
assert.equal(traffic,0);
el('mode').value='live';
work.title.title.value='Changed title';
await app.run();
assert.equal(traffic,1);
assert(app.get().body.changes.some(x=>x.includes('Changed · 1')));
assert(app.get().body.results[0].flags.includes('DOI metadata differs'));
ok=false;
await app.run();
assert.equal(app.get(),null);
assert(el('status').textContent.includes('503'));
el('mode').value='file';
attach('works','works.bib',sample);
await app.run();
assert.equal(app.get().body.observation.format,'bib');
assert.equal(traffic,2);
console.log('PASS: parsing, holds, comparison, checksum, recovery, updates, outage and offline export');
