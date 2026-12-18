"use strict";
((root)=>{
function build(file,variant,choices){
  const state={day:0,spend:0,docs:{intro:file.intro,schedule:file.schedule},notes:[],moves:[],acquired:{intro:-1,schedule:-1}};
  let repairRequested=false;
  for(const [i,key] of choices.entries()){
    const option=file.scenes[i].options.find(o=>o.key===key);
    if(!option)throw Error('Unknown decision');
    state.day+=option.days;state.spend+=option.spend;state.moves.push(option);
    let note='Recorded for the case review.';
    const updates={dry:'Drying is booked. Leah has a date for the separate value review.',visit:'The adjuster has tomorrow’s joint slot; no drying instruction is issued today.',support:'Temporary kitchen access is arranged pending the phased repair.',callback:'A named handler owns the mobility callback. No replacement is booked yet.',queue:'The repair slot is booked. The repairer is checking availability.',bridge:'Interim travel is authorised for two days, with a fixed review.',reconcile:'The adjuster is tracing the schedule entries. The customer update remains due on the original date.',reserve:'Line 7 is marked for review at referral. The instruction to continue supported work is unchanged.',extend:'Robin stays in hire to the repair date at the agreed rate. Alternative suitability remains unconfirmed.'};
    if(Object.hasOwn(updates,key)&&(i===0||i===2)){note=updates[key];}
    else if(i===4&&key==='witness'&&!state.docs.witness&&variant===0){note='The witness did not respond before the advice deadline. The file is unchanged.';}
    else if(key==='repair'&&i===1&&file.id==='motor'){
      repairRequested=true;note='The log is requested. The garage will return the completed record when the repair ends.';
    }
    else if(Object.hasOwn(file.checks,key)){
      if(key==='repair'&&repairRequested)note='The garage confirms the existing request; the complete log will be filed at the end of repair.';
      else if(state.docs[key])note='The request confirms the existing exhibit; no second independent record is added.';
      else {state.docs[key]=file.checks[key][variant];state.acquired[key]=i;note='New return filed: '+state.docs[key].title+'.';}
    }else if(i===4&&key==='hold'){note='No external request made. The solicitor will advise on the file as inherited.';}
    else if(i===3){note='Scope sent to the law firm. The solicitor inherits only the records you obtained.';}
    if(i===2&&file.id==='motor'){
      if(repairRequested){state.docs.repair=file.checks.repair[variant];state.acquired.repair=i;note+=' The requested garage log is now on file.';}
      state.docs.demand=file.demand;state.acquired.demand=i;
    }
    state.notes.push(note);
  }
  return state;
}

// Mix high bits for each draw. Low-bit modulo on a linear generator
// correlates the final swap with earlier swaps, especially for four options.
function shuffled(options,seed,stage){
  const list=options.slice();let x=(seed^Math.imul(stage+1,0x9e3779b9))>>>0;
  const draw=()=>{
    x=(x+0x9e3779b9)>>>0;
    let z=Math.imul(x^(x>>>16),0x21f0aaad);
    z=Math.imul(z^(z>>>15),0x735a2d97);
    return (z^(z>>>15))>>>0;
  };
  for(let i=list.length-1;i>0;i--){
    const count=i+1, limit=2**32-(2**32%count);
    let value;do{value=draw();}while(value>=limit);
    const j=value%count;[list[i],list[j]]=[list[j],list[i]];
  }
  return list;
}

function review(file,isFraud,variant,choices,pins,confidence){
  const state=build(file,variant,choices), d=state.docs, set=new Set(pins), has=k=>!!d[k], cites=k=>set.has(k)&&has(k);
  const cabinetProof=has('reply')&&has('supplier');
  const adminProof=has('reply')&&(has('audit')||has('supplier')||has('condition'));
  const timedProof=has('repair')&&has('call');
  const clear=isFraud?variant===0?cabinetProof:variant===1&&adminProof:variant<2&&timedProof;
  const justified=clear?(isFraud?['fraud','correct'][variant]:['narrow','broad'][variant]):'reserve';
  const position=choices[6], good=position===justified;
  const supporting=isFraud?(
    justified==='fraud'?['reply','supplier']:
    justified==='correct'?['reply',...['audit','supplier','condition'].filter(has)]:['reply','supplier','condition','audit'].filter(has)
  ):['repair','call'].filter(has);
  let relevant=supporting.filter(cites).length;
  if(justified==='reserve'&&((relevant===1&&cites(isFraud?'schedule':'demand'))||
    (!supporting.length&&((isFraud&&cites('intro')&&cites('schedule'))||(!isFraud&&cites('demand')&&cites('schedule'))))))relevant=2;
  const pinQuality=relevant>=2?2:relevant;
  const calibrated=justified==='reserve'?confidence==='provisional':confidence!=='firm'||(good&&pinQuality===2);
  const overclaim=!good&&position!=='reserve' || !calibrated;
  const followup=isFraud?{fraud:'letter',correct:'call',reserve:'update'}:{narrow:'settle',broad:'settle',reserve:'update'};
  const closeFit=choices[7]===followup[justified] || (good&&justified!=='reserve'&&choices[7]==='update');
  const tags={
    fraud:'fraud remedy review',correct:'ordinary adjustment',reserve:'a time-limited reservation',narrow:'a narrower evidenced offer',broad:'a broader settlement remit'
  };
  let rationale;
  if(isFraud){
    if(justified==='fraud')rationale='The supplier record establishes what the document covered. Leah’s recorded response establishes what she knew and what she asked to claim. The upload log cannot do either job.';
    else if(justified==='correct')rationale='Leah’s recovered covering email explains why she sent the quote. Compare it with the separate documentary return before attributing the wrong schedule line to her.';
    else if(variant===2&&has('reply')&&has('supplier'))rationale='The two accounts do not rule each other out. A subcontractor record or payment confirmation could move the decision; a duplicate photo cannot.';
    else rationale='The file does not yet pair independent evidence about the £2,800 line with a corroborated account of why it was submitted. Keep the enquiry narrow and record the gap.';
  } else {
    if(justified==='narrow')rationale='The provider log and contact record together show a suitable vehicle was available and that Robin knew. Proof of contact matters as much as the entry in the system.';
    else if(justified==='broad')rationale='The provider log and contact record together support continuing hire during the repair. That does not decide liability for the collision or every charge on the demand.';
    else rationale='Without firm proof of suitability, availability and what was communicated, the file does not support a confident hire cutoff. Collision evidence informs recovery separately.';
  }
  const verdict=good?(pinQuality===2&&!overclaim&&closeFit?'Defensible on this file':'Proportionate position, weaker record'):
    position==='reserve'?'A workable position was left open':'The recommendation outran the file';
  const reviewStep=isFraud?
    ({scope:has('supplier')?'The supplier return gave the scope review something concrete to test.':'The scope review lacked a direct supplier return.',authorship:has('reply')||has('audit')?'The authorship review could test an existing account or provenance record.':'The authorship review lacked an account or provenance record.',gap:'The review was scoped to the remaining uncertainty rather than reopening the whole claim.'})[choices[5]]:
    ({liability:has('footage')||has('witness')?'The liability review had an independent account to test.':'The liability review lacked independent collision evidence.',duration:has('repair')||has('call')?'The duration review had records to test.':'The duration review lacked both timing records.',exposure:'The commercial review separated the cost of holding the position from the merits.'})[choices[5]];
  const inherited=k=>has(k)&&state.acquired[k]<4;
  const referral=isFraud?{
    dishonesty:inherited('reply')?'The intent-led brief had an account to test.':'The intent-led brief put a question to counsel without a recorded customer account.',
    valuation:inherited('supplier')||inherited('condition')?'The valuation-led brief let counsel test the particular item.':'The valuation-led brief lacked a direct supplier or inventory return.',
    process:'The process-led brief gave counsel room to identify gaps before advising on the merits.'
  }:{
    recovery:inherited('footage')||inherited('witness')?'The recovery-led brief had independent evidence to work with.':'The recovery-led brief lacked independent collision evidence.',
    quantum:inherited('repair')||inherited('call')?'The hire-led brief had at least one timing record.':'The hire-led brief lacked timing records.',
    range:'The commercial brief could price uncertainty without settling liability.'
  };
  return {state,verdict,good,overclaim,justified,rationale,followup:closeFit?'Your closing step fits the file.':'Your closing step did not match the outstanding decision or customer update.',
    confidence:calibrated?'Your confidence matches the evidence or errs on the side of caution.':'Your stated confidence was stronger than the available evidence or than the exhibits you cited.',
    citations:pinQuality===2?'Both selected exhibits help support the file-based position.':pinQuality===1?'One selected exhibit helps. Pair it with a record that tests the other part of the inference.':'Neither selected exhibit establishes what matters for this position.',
    advice:tags[justified],reviewStep,referral:referral[choices[3]]};
}
root.CLAIM_REVIEW={build,review,shuffled};
})(globalThis);
