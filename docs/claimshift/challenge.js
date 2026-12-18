"use strict";
(()=>{
const $=id=>document.getElementById(id);
const F=globalThis.DOSSIER, Engine=globalThis.CLAIM_REVIEW;
const scenario=document.documentElement.dataset.scenario;
if(!F||F.id!==scenario||!Engine){
  const error=$('scenario-error');error.textContent='This case did not load. Refresh the page to try again.';error.hidden=false;return;
}
const isFraud=F.id==='fraud';
const key='mc-showcase-claimshift-'+F.id+'-casework-v4';
const n=(tag,value,cls)=>{const e=document.createElement(tag);if(value!=null)e.textContent=value;if(cls)e.className=cls;return e;};
const money=x=>new Intl.NumberFormat('en-GB',{style:'currency',currency:'GBP',maximumFractionDigits:0}).format(x);
const labels=['Intake','Check','Manage','Refer','Enquire','Review','Advise','Close'];
const random=()=>crypto.getRandomValues(new Uint32Array(1))[0];
const fresh=(last)=>({scenario:F.id,variant:last==null?random()%3:(last+1+random()%2)%3,seed:random(),choices:[],phase:'decision',pins:[],confidence:null});
let game=fresh(), draft=null, draftPins=[], draftConfidence=null;
const openDocs=new Set();
function save(){try{localStorage.setItem(key,JSON.stringify(game));}catch{}}
function read(){
  try{
    const g=JSON.parse(localStorage.getItem(key));
    const phases=['decision','recorded','handoff','outcome'];
    if(!g||g.scenario!==F.id||!Number.isInteger(g.variant)||g.variant<0||g.variant>2||!Number.isInteger(g.seed)||!Array.isArray(g.choices)||g.choices.length>8||
      !g.choices.every((v,i)=>F.scenes[i].options.some(o=>o.key===v))||!phases.includes(g.phase)||
      (g.phase==='decision'&&g.choices.length>=8)||(g.phase==='recorded'&&!g.choices.length)||(g.phase==='handoff'&&g.choices.length!==4)||(g.phase==='outcome'&&g.choices.length!==8))return false;
    g.pins=Array.isArray(g.pins)?[...new Set(g.pins.filter(k=>Object.hasOwn(Engine.build(F,g.variant,g.choices).docs,k)))].slice(0,2):[];
    if(g.choices.length>=7&&(g.pins.length!==2||!['provisional','supported','firm'].includes(g.confidence)))return false;
    game=g;return true;
  }catch{return false;}
}
function focus(id){const e=$(id);if(!e)return;e.tabIndex=-1;e.focus({preventScroll:true});e.scrollIntoView({block:'nearest'});}
function list(id,rows){$(id).replaceChildren(...rows.map(v=>n('li',v)));}
function exhibit(k,d,state,surface,initialOpen=false){
  const e=n('details'), id=surface+'-'+k;
  e.open=openDocs.has(id)||(!openDocs.has('closed-'+id)&&initialOpen);
  e.addEventListener('toggle',()=>{
    if(!e.isConnected)return;
    if(e.open){openDocs.add(id);openDocs.delete('closed-'+id);}
    else{openDocs.delete(id);openDocs.add('closed-'+id);}
  });
  e.dataset.exhibit=k;
  const at=state.acquired[k], origin=at<0?'Opening file':(at<4?'Insurer':'Solicitor')+' · decision '+(at+1);
  e.append(n('summary',d.title),n('span',origin,'doc-type'),n('p',d.body));return e;
}
function sceneFile(state,entries,i,p){
  const box=$('scene-file');
  const newKeys=Object.keys(state.acquired).filter(k=>state.acquired[k]===(p==='recorded'?i:i-1)&&state.acquired[k]>=0);
  const recent=new Set(newKeys);
  const guide=n('p',p==='recorded'?'File after this decision':i===0?'Start with these two records':'Read the evidence you have so far','file-guide');
  const inline=n('div',null,'inline-records');
  for(const [k,d] of entries.slice().reverse()) inline.append(exhibit(k,d,state,'inline',recent.has(k)||(i===0&&k==='intro')));
  const wrapper=n('details',null,'inline-dossier');
  wrapper.append(n('summary','Evidence on this decision · '+entries.length+' records'),guide,inline);
  wrapper.open=p==='decision'||recent.size>0;
  box.replaceChildren(wrapper);
  if(p==='decision'&&i>0){
    const prior=state.moves[i-1], title=i===4?'Insurer’s instruction': 'Last decision';
    box.prepend(n('p',title+': '+prior.title+'. '+state.notes[i-1],'previous-move'));
  }
}
function index(){return game.phase==='recorded'?game.choices.length-1:Math.min(game.choices.length,7);}
function render(go){
  const i=index(),stage=F.scenes[i], state=Engine.build(F,game.variant,game.choices),p=game.phase;
  $('intro').hidden=true;$('workspace').hidden=false;
  $('role').textContent=p==='handoff'?'INSURER TO LAW FIRM':p==='outcome'?'CASE COMPLETE':i<4?'INSURER DESK':'LAW FIRM DESK';
  $('step-title').textContent=p==='handoff'?'The handoff':p==='outcome'?'The debrief':stage.stage;
  $('step-count').textContent=p==='handoff'||p==='outcome'?game.choices.length+' of 8 decisions made':'Decision '+(i+1)+' of 8';
  $('route').replaceChildren(...F.scenes.map((s,j)=>{
    const li=n('li',null,j<game.choices.length?'done':null);
    if(j===i&&p!=='outcome')li.setAttribute('aria-current','step');
    li.setAttribute('aria-label',s.stage+(j<game.choices.length?', complete':''));
    li.append(n('span',s.stage,'long'),n('span',labels[j],'short'));return li;
  }));
  const entries=Object.entries(state.docs);
  $('metrics').replaceChildren(...[['Decision days',state.day],['Handling spend',money(state.spend)],['Records on file',entries.length]].map(([label,value])=>{
    const e=n('div',null,'metric');e.append(n('strong',value),n('span',label));return e;
  }));
  $('file-count').textContent=entries.length+' records';
  $('documents').replaceChildren(...entries.slice().reverse().map(([k,d])=>exhibit(k,d,state,'file')));
  $('scene').hidden=p!=='decision'&&p!=='recorded';
  $('handoff').hidden=p!=='handoff';$('outcome').hidden=p!=='outcome';
  if(p==='handoff'){
    $('handoff-copy').textContent=F.briefing.handoff;
    list('handoff-list',['Instruction: '+state.moves[3].title+'.',...entries.map(([,d])=>'On file: '+d.title+'.')]);
  }else if(p==='outcome'){outcome(state);}
  else{
    const [timing,context,task]=F.briefing.steps[i];
    $('scene-time').textContent=timing;
    $('scene-text').textContent=context;
    $('scene-task').textContent=task;
    sceneFile(state,entries,i,p);
    $('scene-prompt').textContent=stage.prompt;
    $('decision-error').textContent='';
    $('commit').hidden=p!=='decision';
    $('recommend').replaceChildren();
    $('feedback').hidden=p!=='recorded';
    const box=$('choices');box.replaceChildren();
    Engine.shuffled(stage.options,game.seed,i).forEach((o,j)=>{
      const b=n('button',null,'choice');
      b.type='button';b.dataset.choice=o.key;
      const chosen=(p==='recorded'?game.choices[i]:draft)===o.key;
      b.classList.toggle('selected',chosen);b.setAttribute('aria-pressed',String(chosen));b.disabled=p==='recorded';
      const letter=n('span',String.fromCharCode(65+j),'letter');letter.setAttribute('aria-hidden','true');
      b.append(letter,n('strong',o.title),n('span',o.detail,'detail'),n('span',o.days+' '+(o.days===1?'day':'days')+' · '+money(o.spend),'choice-cost'));
      if(p==='decision'&&i===4&&Object.hasOwn(state.docs,o.key)){
        b.append(n('span','Already on file · no new exhibit','choice-cost'));
      }
      b.addEventListener('click',()=>{
        draft=o.key;$('decision-error').textContent='';
        for(const e of box.children){const yes=e===b;e.classList.toggle('selected',yes);e.setAttribute('aria-pressed',String(yes));}
      });
      box.append(b);
    });
    if(i===6&&p==='decision')recommend(entries);
    if(p==='recorded'){
      $('feedback-title').textContent=state.moves[i].title;
      $('feedback-text').textContent=state.notes[i];
      $('effects').hidden=true;$('alternatives').hidden=true;
      $('next').textContent=i===3?'Open the law firm handoff':i===7?'Open the debrief':'Continue';
    }
  }
  if(go)focus(go);
}
function recommend(entries){
  const field=n('fieldset',null,'pins');field.append(n('legend','Cite two exhibits'));
  const count=n('p',null,'metadata');count.setAttribute('aria-live','polite');const opts=n('div',null,'challenge-pin-list');
  field.append(count,opts);
  const sync=()=>{
    count.textContent=draftPins.length+' of 2 selected';
    for(const input of opts.querySelectorAll('input')){input.checked=draftPins.includes(input.value);input.disabled=draftPins.length===2&&!input.checked;}
  };
  for(const [k,d] of entries.slice().reverse()){
    const row=n('label',null,'pin-option'),cb=n('input');cb.type='checkbox';cb.value=k;
    row.append(cb,n('span',d.title));opts.append(row);
    cb.addEventListener('change',()=>{draftPins=cb.checked?[...draftPins,k]:draftPins.filter(x=>x!==k);$('decision-error').textContent='';sync();});
  }
  sync();
  const confidence=n('fieldset',null,'pins');confidence.append(n('legend','How certain are you?'));
  for(const [v,label] of [['provisional','Provisional: one fact could change my view'],['supported','Supported: enough for this recommendation, with limits'],['firm','Firm on this recommendation: no further fact-finding needed for this step']]){
    const row=n('label',null,'pin-option'),cb=n('input');cb.type='radio';cb.name='confidence';cb.value=v;cb.checked=draftConfidence===v;
    cb.addEventListener('change',()=>{draftConfidence=v;$('decision-error').textContent='';});
    row.append(cb,n('span',label));confidence.append(row);
  }
  $('recommend').append(field,confidence);
}
function outcome(state){
  const r=Engine.review(F,isFraud,game.variant,game.choices,game.pins,game.confidence);
  $('ending-title').textContent=r.verdict;
  $('ending-copy').textContent='On the records you assembled, the file supported '+r.advice+'. '+r.rationale;
  $('ending-summary').replaceChildren(...[
    ['Your recommendation',state.moves[6].title],['Your two exhibits',game.pins.map(k=>state.docs[k].title).join(' and ')],
    ['Handling spend',money(state.spend)],['Decision days',state.day]
  ].flatMap(([k,v])=>[n('dt',k),n('dd',v)]));
  list('lessons',[r.citations,r.confidence,r.referral,r.reviewStep,r.followup,'Full scenario (including facts you may not have uncovered): '+F.truth[game.variant]]);
  $('replay-log').open=false;
  $('decision-log').replaceChildren(...state.moves.map((o,i)=>{const li=n('li');li.append(n('strong',F.scenes[i].stage+': '+o.title),n('p',state.notes[i]+' '+o.days+' '+(o.days===1?'day':'days')+' · '+money(o.spend)+'.'));return li;}));
}
function resetDraft(){draft=null;draftPins=[];draftConfidence=null;}
$('begin').addEventListener('click',()=>{save();render(game.phase==='outcome'?'ending-title':'step-title');});
$('discard').addEventListener('click',()=>{if(confirm('Replace this saved playthrough with a different case file?')){game=fresh(game.variant);resetDraft();openDocs.clear();save();render('step-title');}});
$('commit').addEventListener('click',()=>{
  if(game.phase!=='decision')return;
  if(!draft){$('decision-error').textContent='Select a decision before recording it.';return;}
  if(game.choices.length===6){
    if(draftPins.length!==2||!draftConfidence){$('decision-error').textContent='Cite two exhibits and choose a confidence level.';return;}
    game.pins=draftPins.slice();game.confidence=draftConfidence;
  }
  game.choices.push(draft);game.phase='recorded';resetDraft();save();render('feedback-title');
});
$('next').addEventListener('click',()=>{
  if(game.phase!=='recorded')return;
  game.phase=game.choices.length===4?'handoff':game.choices.length===8?'outcome':'decision';
  save();render(game.phase==='handoff'?'handoff-heading':game.phase==='outcome'?'ending-title':'step-title');
});
$('take').addEventListener('click',()=>{if(game.phase!=='handoff')return;game.phase='decision';save();render('step-title');});
$('replay-law').addEventListener('click',()=>{
  if(game.phase!=='outcome'||!confirm('Keep the insurer file and replace your four law firm decisions?'))return;
  game.choices=game.choices.slice(0,4);game.pins=[];game.confidence=null;game.phase='handoff';resetDraft();openDocs.clear();save();render('handoff-heading');
});
$('replay-all').addEventListener('click',()=>{
  if(game.phase!=='outcome')return;
  game=fresh(game.variant);resetDraft();openDocs.clear();save();render('step-title');
});
$('opening-brief').textContent=F.briefing.opening;
if(read()){
  $('begin').textContent=game.phase==='outcome'?'Open your case debrief':'Resume the case';
  $('discard').hidden=false;
}
$('begin').disabled=false;
})();
