const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
let count=0;
for(const fraud of [false,true]){
  let c=vm.createContext({document:{documentElement:{dataset:{scenario:fraud?'fraud':'motor'}}}});
  for(const s of ['dossier','judgement'])vm.runInContext(fs.readFileSync('docs/claimshift/'+s+'.js','utf8'),c);
  const F=c.DOSSIER,E=c.CLAIM_REVIEW;
  const best=fraud?['fraud','correct','reserve']:['narrow','broad','reserve'];
  const seen=new Set();
  for(let v=0;v<3;v++){
    function walk(a){
      if(a.length<8){for(const x of F.scenes[a.length].options)walk([...a,x.key]);return;}
      const s=E.build(F,v,a),pins=Object.keys(s.docs).slice(-2),r=E.review(F,fraud,v,a,pins,'supported');count++;
      assert([best[v],'reserve'].includes(r.justified));assert.equal(r.good,a[6]===r.justified);
      assert(r.rationale&&r.verdict&&r.referral&&r.reviewStep&&r.followup);
      assert(s.spend>=0&&s.day>=0);
      if(a[6]===best[v]&&r.good)seen.add(v);
    }
    walk([]);
  }
  assert.equal(seen.size,3);
  const full=fraud?['dry','supplier','reply','dishonesty','audit','authorship','fraud','letter']:
    ['callback','footage','repair','quantum','call','duration','narrow','settle'];
  const rival=F.scenes[6].options.find(o=>o.key===best[1]).key;
  const pins=fraud?['supplier','reply']:['repair','call'];
  assert.equal(E.review(F,fraud,0,full,pins,'firm').verdict,'Defensible on this file');
  assert.equal(E.review(F,fraud,1,full,pins,'firm').verdict,'The recommendation outran the file');
  const alt=full.slice();alt[6]=rival;alt[7]=fraud?'call':'settle';
  assert.equal(E.review(F,fraud,1,alt,pins,'supported').verdict,'Defensible on this file');
  assert.equal(E.review(F,fraud,0,full,['intro','schedule'],'firm').verdict,'Proportionate position, weaker record');
  const hold=full.slice();hold[6]='reserve';hold[7]='update';
  assert.equal(E.review(F,fraud,2,hold,pins,'provisional').verdict,'Defensible on this file');
  const missing=full.slice();missing[4]='hold';missing[fraud?2:1]=fraud?'reconcile':'witness';
  const missingState=E.build(F,0,missing);
  assert(!missingState.docs[fraud?'reply':'call']);
  assert.equal(E.review(F,fraud,0,missing,['intro','schedule'],'provisional').justified,'reserve');
}
const src=fs.readFileSync('docs/claimshift/dossier.js','utf8');
for(const [name,scenario,expected] of [['fraud.html','fraud',/Leah.*kitchen/],['index.html','motor',/Robin/]]){
  const html=fs.readFileSync('docs/claimshift/'+name,'utf8');
  const declared=html.match(/data-scenario="([^"]+)"/)?.[1];
  assert.equal(declared,scenario);
  assert.match(html,/src="dossier\.js\?v=5"/);
  for(const pathname of ['/', '/fraud', '/fraud.html', '/fraud.html/', '/embedded/private-preview/']){
    const ctx={document:{documentElement:{dataset:{scenario:declared}}},location:{pathname}};
    vm.runInNewContext(src,ctx);
    assert.equal(ctx.DOSSIER.id,scenario);
    assert.match(ctx.DOSSIER.scenes[0].text,expected);
  }
}
for(const scenario of [undefined,'unexpected']){
  const ctx={document:{documentElement:{dataset:{scenario}}}};
  vm.runInNewContext(src,ctx);assert.equal(ctx.DOSSIER,undefined,'Invalid identity must not fall back to motor');
}
console.log('Scenario identity passed on canonical and rewritten paths.');
console.log('Verified '+count+' decision routes plus targeted verdict, evidence and confidence regressions.');
for(const scenario of ['motor','fraud']){
  const ctx=vm.createContext({document:{documentElement:{dataset:{scenario}}}});
  for(const script of ['dossier','judgement'])vm.runInContext(fs.readFileSync('docs/claimshift/'+script+'.js','utf8'),ctx);
  const F=ctx.DOSSIER,E=ctx.CLAIM_REVIEW;
  assert.equal(F.briefing.steps.length,8);
  assert(F.briefing.steps.every(step=>step.length===3&&step[1].length>90&&step[2].length>70));
  for(const [i,scene] of F.scenes.entries()){
    const size=scene.options.length, counts=Array.from({length:size},()=>Array(size).fill(0));
    const orders=new Set();
    for(let seed=0;seed<2400;seed++){
      const order=E.shuffled(scene.options,seed,i);
      assert.equal(order.map(x=>x.key).join(),E.shuffled(scene.options,seed,i).map(x=>x.key).join());
      order.forEach((x,pos)=>counts[scene.options.indexOf(x)][pos]++);
      orders.add(order.map(x=>x.key).join());
    }
    assert(counts.flat().every(x=>Math.abs(x-2400/size)<110),JSON.stringify(counts));
    assert.equal(orders.size,size===4?24:6);
  }
  if(scenario==='motor'){
    const early=E.build(F,0,['queue','repair']);
    const late=E.build(F,0,['queue','repair','call','quantum']);
    assert(!early.docs.repair&&!early.docs.demand);
    assert(late.docs.repair&&late.docs.demand&&!late.docs.footage);
    assert.equal(late.acquired.repair,2);
  }else{
    const after=E.build(F,2,['dry','audit','reply','valuation','supplier']);
    assert.equal(after.acquired.reply,2);
    assert.equal(after.acquired.supplier,4);
    assert.equal(E.review(F,true,2,['dry','audit','reply','valuation','supplier','scope','reserve','update'],['reply','supplier'],'provisional').referral,'The valuation-led brief lacked a direct supplier or inventory return.');
  }
}
console.log('Every option occupies all positions, all permutations occur, and evidence timing survives handoff.');
