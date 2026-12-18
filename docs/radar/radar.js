"use strict";
const $ = id => document.getElementById(id);
const STORE = 'mc-showcase-radar-v1';
const { signals, checked } = globalThis.RADAR_FEED;
const plans = globalThis.RADAR_PLANS;
const labels = { act:'Act now', watch:'Watch', internal:'Internal only' };
const numeric = ['visits','enquiries','meetings','assists'];
const channels = ['LinkedIn','Client email','Webinar','Partner outreach','Other'];
const stages = ['Planned','Live','Reviewed'];
const media = ['social','email','webinar','referral','other'];
let notice = '', state = { schema:1, queue:[], campaigns:[] }, editing = null;
function node(tag, value, klass) {
  const el = document.createElement(tag);
  if (value !== undefined) el.textContent = value;
  if (klass) el.className = klass;
  return el;
}
function add(parent, ...els) { parent.append(...els); return parent; }
const p = text => node('p',text);
function button(text, fn, klass) {
  const b = node('button',text,klass); b.type='button'; b.addEventListener('click',fn); return b;
}
function status(message, warning=false) {
  $('status').textContent=message; $('status').classList.toggle('problem',warning);
}
function safeDestination(raw) {
  try { const u = new URL(raw); return u.protocol==='https:' && /^(?:[a-z0-9-]+\.)+[a-z]{2,63}$/i.test(u.hostname) && !/\.(?:local|internal|test|invalid|example)$/i.test(u.hostname) && !u.username && !u.password && !u.port ? u : null; }
  catch { return null; }
}
function validRecord(x) {
  if (!x || typeof x !== 'object') return false;
  return typeof x.id==='string' && /^[\w-]{1,90}$/.test(x.id) &&
    typeof x.campaign==='string' && x.campaign.trim().length>0 && x.campaign.length<=120 &&
    typeof x.signal==='string' && (x.signal==='' || /^[a-z0-9-]{1,90}$/.test(x.signal)) &&
    (x.launch==='' || (typeof x.launch==='string' && /^\d{4}-\d{2}-\d{2}$/.test(x.launch) && Number.isFinite(Date.parse(x.launch)) && new Date(x.launch).toISOString().startsWith(x.launch))) &&
    channels.includes(x.channel) && stages.includes(x.stage) &&
    typeof x.destination==='string' && x.destination.length<=650 && (!x.destination || safeDestination(x.destination)) &&
    numeric.every(k=> x[k]===null || (Number.isInteger(x[k]) && x[k]>=0 && x[k]<=100000000)) &&
    (x.meetings===null || (x.enquiries!==null && x.meetings<=x.enquiries));
}
function clean(raw) {
  if (!raw || raw.schema!==1 || !Array.isArray(raw.queue) || !Array.isArray(raw.campaigns) || raw.queue.length>1000 || raw.campaigns.length>1000 ||
      !raw.queue.every(x=>typeof x==='string' && /^[a-z0-9-]{1,90}$/.test(x)) || !raw.campaigns.every(validRecord) ||
      new Set(raw.campaigns.map(x=>x.id)).size!==raw.campaigns.length) throw Error('This is not a valid radar backup.');
  return {schema:1,queue:[...new Set(raw.queue)],campaigns:raw.campaigns.map(x=>Object.fromEntries(
    ['id','campaign','signal','launch','channel','stage','destination',...numeric].map(k=>[k,x[k]])))};
}
try {
  const raw=localStorage.getItem(STORE);
  if (raw) state=clean(JSON.parse(raw));
} catch {notice='Could not read browser storage. Export a backup after recording results.';}
function save(next) {
  state=next;
  try { localStorage.setItem(STORE,JSON.stringify(next)); return true; }
  catch { return false; }
}
function anchor(item) {
  const a=node('a',item[0]); a.href=item[1]; a.target='_blank'; a.rel='noopener noreferrer'; return a;
}
function sources(items) {
  const ul=node('ul',undefined,'source-list');
  for (const item of items) ul.append(add(node('li'),anchor(item)));
  return ul;
}
function evidence(label,items) {
  if (!items?.length) return null;
  return add(node('div',undefined,'evidence-group'),node('strong',label),sources(items));
}
function evidenceFor(s, sections=['original','peer']) {
  const box=node('div',undefined,'evidence');
  for(const [type,label,items] of [['original','Original sources',s.sources],['peer','Peer or market coverage',s.peers]]) {
    if (sections.includes(type) && items?.length) box.append(evidence(label,items));
  }
  return box;
}
function line(dl,label,value) { add(dl,node('dt',label),node('dd',value)); }
function brief(s) {
  return [
    'MC working brief: '+s.title,
    'Source date: '+s.date,
    'Verified development: '+s.fact,
    'Audience: '+s.audience,
    'Suggested practice team: '+s.owner,
    'Suggested angle: '+s.angle,
    'Peer coverage checked: '+s.peer,
    'Where MC can differ: '+s.gap,
    'Suggested next step: '+s.next,
    'Measurement: '+s.proof,
    'Sources checked:', ...s.sources.concat(s.peers,s.background??[]).map(x=>x[0]+': '+x[1]),
    'Internal working brief. Practice-team review before external use.'
  ].join('\n\n');
}
async function copy(value, message) {
  try { await navigator.clipboard.writeText(value); status(message); }
  catch {
    if (document.querySelector('.copy-fallback')) document.querySelector('.copy-fallback').remove();
    const area=node('textarea',undefined,'copy-fallback'); area.value=value; area.readOnly=true; area.rows=6; area.style.width='100%'; area.setAttribute('aria-label','Text to copy manually');
    $('status').after(area); area.focus(); area.select(); status('Copy the selected text manually.',true);
  }
}
function toggle(s) {
  const queued=state.queue.includes(s.id);
  const ok=save({...state,queue:queued ? state.queue.filter(id=>id!==s.id) : [...state.queue,s.id]});
  renderSignals();
  const replacements=[...$('signals').querySelectorAll('button')];
  const replacement=replacements.find(b=>b.dataset.queueFor===s.id);
  if (replacement) replacement.focus(); else $('filter').focus();
  status(ok ? (queued?'Removed from your queue.':'Added to your queue.'):'Updated for this session only; browser storage is unavailable.',!ok);
}
function renderSignals() {
  const list=$('signals'); list.replaceChildren();
  const filter=$('filter').value, topic=$('topic').value;
  const terms=$('query').value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  for (const s of signals) {
    const queued=state.queue.includes(s.id);
    if (filter!=='all' && (filter==='saved'? !queued : s.priority!==filter)) continue;
    if (topic!=='all' && s.topic!==topic) continue;
    const searchable=[s.title,s.topic,s.kind,s.fact,s.owner,s.angle,s.audience,s.peer,...s.sources.map(a=>a[0])].join(' ').toLowerCase();
    if (!terms.every(t=>searchable.includes(t))) continue;
    const card=node('article',undefined,'box signal'), dl=node('dl');
    line(dl,'Who to brief',s.owner); line(dl,'Who it’s for',s.audience);
    line(dl,'MC angle',s.angle); line(dl,'Next move',s.next);
    const q=button(queued?'Remove from queue':'Add to queue',()=>toggle(s)); q.dataset.queueFor=s.id; q.setAttribute('aria-pressed',queued);
    const actions=add(node('div',undefined,'rowactions'),q,button('Copy practice brief',()=>copy(brief(s),'Practice brief copied.')));
    actions.append(button('Suggested activity',()=>openActivity(s)));
    add(card,add(node('div',undefined,'flagrow'),node('span',labels[s.priority],'flag '+s.priority),node('span',s.kind+' · '+s.date)),
      node('h3',s.title),p(s.fact),evidenceFor(s),dl,actions);
    list.append(card);
  }
  const count=list.children.length;
  $('signal-count').textContent=count+' of '+signals.length+' opportunities';
  if (!count) list.append(node('p','No matching stories. Change the filters or clear your search.','empty'));
}
function renderPeers() {
  const list=$('peer-cards'); list.replaceChildren();
  for (const s of signals) {
    const body=add(node('div',undefined,'peer-body'),p(s.peer),evidenceFor(s,['peer']),node('h4','How MC could differ'),p(s.gap));
    list.append(add(node('article',undefined,'box'),node('h3',s.title),body));
  }
}
function actionBrief(s, plan) {
  return [
    'Suggested MC marketing activity: '+plan.title,
    'Proposed timing: '+plan.timing,
    'Audience: '+s.audience,
    'Practice owner: '+s.owner,
    'Format: '+plan.format,
    'Primary channel: '+plan.channel,
    'Why this activity: '+plan.why,
    'Delivery: '+plan.steps.map((step,i)=>(i+1)+'. '+step).join('\n'),
    'Call to action: '+plan.cta,
    'Before publishing: '+plan.gate,
    'Measure: '+plan.measure,
    'Original sources:', ...s.sources.map(a=>a[0]+': '+a[1]),
    'For internal review. No outreach sent or scheduled.'
  ].join('\n\n');
}
function renderMarketing() {
  const list=$('marketing-cards'); list.replaceChildren();
  for (const s of signals) {
    const plan=plans[s.id];
    if (!plan) continue;
    const card=node('article',undefined,'box marketing-card');card.id='activity-'+s.id;card.tabIndex=-1;
    const head=add(node('div',undefined,'flagrow'),node('span',labels[s.priority],'flag '+s.priority),node('span',plan.timing));
    const dl=node('dl');
    line(dl,'Suggested format',plan.format);
    line(dl,'Primary channel',s.priority==='internal'?'Internal only':plan.channel);
    line(dl,'Audience and practice team',s.audience+' '+s.owner);
    line(dl,'Call to action',plan.cta);
    line(dl,'Check before use',plan.gate);
    line(dl,'Measure',plan.measure);
    const ol=node('ol',undefined,'plan-steps');
    for(const step of plan.steps) ol.append(node('li',step));
    const actions=add(node('div',undefined,'rowactions'),button('Copy activity plan',()=>copy(actionBrief(s,plan),'Activity plan copied.')));
    if(s.priority!=='internal') actions.append(button('Start campaign record',()=>{setView('results');openForm(null,s,plan);},'primary'));
    add(card,head,node('h3',plan.title),p(plan.why),node('h4','What to do'),ol,dl,evidenceFor(s,['original']),actions);
    list.append(card);
  }
}
function openActivity(s) {
  setView('marketing','activity-'+s.id);
  const card=$('activity-'+s.id); card?.focus({preventScroll:true});card?.scrollIntoView({block:'start'});
}
function setView(name, fragment) {
  for (const b of document.querySelectorAll('[data-view]')) {
    const active=b.dataset.view===name;
    b.setAttribute('aria-pressed',active);
    $(b.dataset.view+'-view').hidden=!active;
  }
  const target=fragment??(name==='marketing'?'marketing-activity':name==='radar'?'':name);
  history.replaceState(null,'',target?'#'+target:location.pathname+location.search);
  const fallback=document.querySelector('.copy-fallback');
  if (fallback) fallback.remove();
  status('');
  if(name==='results') renderCampaigns();
}
const number = n => n.toLocaleString('en-GB');
function total(key) {
  const measured=state.campaigns.map(x=>x[key]).filter(x=>x!==null);
  return measured.length ? {value:measured.reduce((a,b)=>a+b,0),coverage:measured.length} : null;
}
function renderCampaigns() {
  const stats=$('stats'); stats.replaceChildren();
  for (const [key,label] of [['enquiries','Direct qualified enquiries'],['meetings','Meetings from direct enquiries'],['visits','Tagged link clicks']]) {
    const t=total(key);
    stats.append(add(node('div',undefined,'stat'),node('strong',t?number(t.value):'—'),node('span',label),node('span',t?t.coverage+' of '+state.campaigns.length+' records measured':'Not measured')));
  }
  const list=$('campaigns'); list.replaceChildren();
  const ordered=[...state.campaigns].sort((a,b)=>(b.enquiries??-1)-(a.enquiries??-1)||b.launch.localeCompare(a.launch));
  for (const c of ordered) {
    const card=add(node('article',undefined,'box campaign'),node('h3',c.campaign),node('p',[c.channel,c.stage,c.launch].filter(Boolean).join(' · '),'flagrow'));
    if (c.signal) {const s=signals.find(x=>x.id===c.signal); if(s) card.append(p('Radar: '+s.title));}
    card.append(p([['Direct',c.enquiries],['Meetings',c.meetings],['Clicks',c.visits],['Assisted',c.assists]].map(([k,v])=>k+': '+(v===null?'not measured':number(v))).join(' · ')));
    const actions=add(node('div',undefined,'rowactions'),button('Edit record',()=>openForm(c)));
    if (tagged(c)) actions.append(button('Copy tagged link',()=>copy(tagged(c),'Tagged link copied.')));
    actions.append(button('Delete record',()=>{
      if(!window.confirm('Delete this campaign record from this browser?'))return;
      const ok=save({...state,campaigns:state.campaigns.filter(x=>x.id!==c.id)});
      if (editing===c.id) closeForm();
      renderCampaigns(); $('new').focus(); status(ok?'Campaign record deleted.':'Deleted for this session only.',!ok);
    }));
    card.append(actions); list.append(card);
  }
  if (!ordered.length) list.append(node('p','No campaign records yet. Choose Plan campaign on a radar story, or add an existing campaign here.','empty'));
}
function closeForm() {$('campaign-form').hidden=true; editing=null; $('new').focus();}
function openForm(c,s,plan) {
  editing=c?.id??null; $('campaign-form').reset();
  $('form-title').textContent=c?'Edit campaign record':'New campaign record';
  $('campaign').value=c?.campaign??plan?.title??s?.title??'';
  $('signal').value=c?.signal??s?.id??'';
  if(c?.signal && $('signal').value!==c.signal){ const opt=node('option','Archived radar story'); opt.value=c.signal; $('signal').append(opt); $('signal').value=c.signal;}
  $('channel').value=c?.channel??plan?.channel??channels[0];
  $('launch').value=c?.launch??'';
  $('stage').value=c?.stage??stages[0];
  $('destination').value=c?.destination??'';
  $('destination').setCustomValidity('');
  for(const k of numeric)$(k).value=c?.[k]??'';
  $('meetings').setCustomValidity('');
  refreshLink(); $('campaign-form').hidden=false; $('campaign').focus(); $('campaign-form').scrollIntoView({block:'nearest'});
}
function tagged(rec) {
  const u=safeDestination(rec.destination);
  const slug=rec.campaign.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'_').replace(/^_+|_+$/g,'').slice(0,70);
  if(!u||!slug||!channels.includes(rec.channel))return null;
  const i=channels.indexOf(rec.channel);
  u.searchParams.set('utm_source',rec.channel.toLowerCase().replace(/ /g,'_'));
  u.searchParams.set('utm_medium',media[i]);
  u.searchParams.set('utm_campaign',slug+(rec.launch?'_'+rec.launch:''));
  return u.href;
}
function refreshLink() {
  const value=tagged({channel:$('channel').value,campaign:$('campaign').value,launch:$('launch').value,destination:$('destination').value.trim()});
  $('tagoutput').hidden=!value; $('tagged').value=value??'';
}
function persistForm(e) {
  e.preventDefault();
  if(!editing && state.campaigns.length>=1000){status('This browser has reached 1,000 records. Export a backup before archiving records.',true);return;}
  const x={id:editing??(globalThis.crypto?.randomUUID?.() || Date.now()+'-'+Math.random().toString(36).slice(2)),campaign:$('campaign').value.trim(),signal:$('signal').value,channel:$('channel').value,launch:$('launch').value,stage:$('stage').value,destination:$('destination').value.trim()};
  for (const k of numeric)x[k]=$(k).value===''?null:Number($(k).value);
  if(x.destination&&!safeDestination(x.destination)) {$('destination').setCustomValidity('Use a public HTTPS address.');$('destination').reportValidity();return;}
  if(x.meetings!==null && (x.enquiries===null||x.meetings>x.enquiries)){$('meetings').setCustomValidity('Enter direct enquiries first. Meetings cannot exceed them.');$('meetings').reportValidity();return;}
  if(!validRecord(x)) {status('Check the title, date and counts before saving.',true);return;}
  if (state.campaigns.some(c=>c.id!==x.id && c.campaign.toLowerCase()===x.campaign.toLowerCase() && c.channel===x.channel && c.launch===x.launch)){
    status('A record already exists for that campaign, channel and launch date. Edit that record instead.',true); return;
  }
  const ok=save({...state,campaigns:[...state.campaigns.filter(c=>c.id!==x.id),x]});
  closeForm(); renderCampaigns(); status(ok?'Campaign saved in this browser.':'Saved for this session only. Export a backup to keep it.',!ok);
}
function backup() {
  const url=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}));
  const a=node('a'); a.href=url; a.download='mc-radar-backup.json'; document.body.append(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(url),5000);
  status('Backup exported.');
}
async function restore(e) {
  const file=e.target.files[0]; e.target.value=''; if(!file)return;
  try{
    if(file.size>2500000)throw Error('Backup too large.');
    const next=clean(JSON.parse(await file.text()));
    if((state.queue.length||state.campaigns.length)&&!window.confirm('Replace this browser’s queue and campaign records with the backup?'))return;
    const ok=save(next); closeForm(); renderSignals(); renderCampaigns(); status(ok?'Backup restored.':'Backup opened for this session only.',!ok);
  }catch{status('Could not restore this file. Choose a valid MC radar JSON backup.',true);}
}
$('checked').textContent=checked;
for(const s of signals){const opt=node('option',s.title);opt.value=s.id;$('signal').append(opt);}
for(const t of [...new Set(signals.map(s=>s.topic))].sort()) {
  const option=node('option',t); option.value=t; $('topic').append(option);
}
for(const b of document.querySelectorAll('[data-view]'))b.addEventListener('click',()=>setView(b.dataset.view));
$('filter').addEventListener('change',renderSignals);
$('topic').addEventListener('change',renderSignals);
$('query').addEventListener('input',renderSignals);
$('new').addEventListener('click',()=>openForm());
$('cancel').addEventListener('click',closeForm);
$('campaign-form').addEventListener('submit',persistForm);
for(const k of ['channel','campaign','launch','destination'])$(k).addEventListener('input',()=>{$('destination').setCustomValidity('');refreshLink();});
for(const k of ['enquiries','meetings'])$(k).addEventListener('input',()=>$('meetings').setCustomValidity(''));
$('tag-copy').addEventListener('click',()=>copy($('tagged').value,'Tagged link copied.'));
$('export').addEventListener('click',backup);
$('import').addEventListener('click',()=>$('backup').click());
$('backup').addEventListener('change',restore);
renderSignals(); renderPeers(); renderMarketing();
function readFragment() {
  const fragment=location.hash.slice(1), story=signals.find(s=>'activity-'+s.id===fragment);
  if(story) openActivity(story);
  else if(fragment==='marketing-activity')setView('marketing');
  else if(['results','peers'].includes(fragment))setView(fragment);
  else if(!fragment)setView('radar');
}
readFragment(); window.addEventListener('hashchange',readFragment); if(notice)status(notice,true);
