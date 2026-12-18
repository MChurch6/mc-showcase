'use strict';
const assert=require('node:assert/strict'), fs=require('node:fs'),path=require('node:path');
const base=path.join(__dirname,'../docs/radar/editions');
const read=(id)=>JSON.parse(fs.readFileSync(path.join(base,id+'.json'),'utf8'));
const manifest=read('index');
assert(manifest.editions.length>0);
assert.equal(new Set(manifest.editions).size,manifest.editions.length);
assert.equal([...manifest.editions].sort().at(-1),manifest.current);
assert.deepEqual(fs.readdirSync(base).filter(n=>n.endsWith('.json')&&n!=='index.json').sort(),[...manifest.editions].sort().map(id=>id+'.json'));
for(const id of manifest.editions){
  const edition=read(id);
  assert(/^\d{4}-\d{2}-\d{2}$/.test(id));
  assert.equal(edition.id,id);
  assert(edition.checked&&edition.summary);
  if(edition.featured)assert(edition.featured.title&&edition.featured.body);
  const keys=edition.signals.map(s=>s.id);
  assert(keys.length&&new Set(keys).size===keys.length);
  assert.deepEqual([...keys].sort(),Object.keys(edition.plans).sort());
  for(const s of edition.signals){
    assert(/^[a-z0-9-]{1,90}$/.test(s.id));
    assert(['act','watch','internal'].includes(s.priority));
    for(const field of ['date','title','fact','topic','kind','peer','gap','audience','owner','angle','next','proof'])
      assert(typeof s[field]==='string'&&s[field],field+' missing in '+s.id);
    assert(s.sources.length);
    for(const [label,href] of [...s.sources,...s.peers,...(s.background??[])])
      assert(label&&new URL(href).protocol==='https:');
    const plan=edition.plans[s.id];
    for(const field of ['title','timing','format','channel','why','steps','cta','gate','measure'])assert(plan[field],field+' missing in '+s.id);
    assert(Array.isArray(plan.steps)&&plan.steps.length>0);
  }
  assert(!/\bH-?F\b|Horwich|Farrelly|Hempsons|h-f\.co\.uk|chatgpt\.site/i.test(JSON.stringify(edition)));
  console.log(id+': '+keys.length+' opportunities and matching plans validated');
}
