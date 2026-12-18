"use strict";
const O=(title,detail,days,spend,key)=>({title,detail,days,spend,key});
const D=(title,body)=>({title,body});
const S=(stage,text,prompt,options)=>({stage,text,prompt,options});
const scenario=document.documentElement.dataset.scenario;
const sharedClose=(person,choices)=>S('Close the loop','The insurer wants a decision note and an update for '+person+'. Only one team has time to review the file today.','What do you put on the diary?',choices);
const fraudFile={
  intro:D('Loss adjuster’s first note','The escape of water is confirmed. Drying has been recommended but not yet authorised. Leah needs access to her kitchen. A receipt summary lists £2,800 for an additional run of cupboards; an image of the sink area appears twice.'),
  schedule:D('Loss schedule · line 7','£2,800 for the additional cupboard run. The schedule records it as fitted before the escape of water. The schedule was uploaded through the adjuster’s portal; the covering message does not identify who prepared the value line.'),
  checks:{
    supplier:[
      D('Supplier order record','The £2,800 reference was a quote only. The supplier confirms no order, installation or payment under that reference. The quotation did not cover the existing sink units.'),
      D('Supplier order record','The £2,800 reference was a planning quote only. A separate paid order covered existing sink units. The quote and the invoice were combined in the same email chain.'),
      D('Supplier order record','The reference matches a £2,800 quotation. The business has changed hands. Installation and payment records are incomplete, and the current owner cannot say whether a subcontractor did the job.')
    ],
    audit:[
      D('Portal upload log','The two photos came from one upload that retried after a timeout. The cabinet schedule was uploaded separately. The log says nothing about who drafted its contents.'),
      D('Portal upload log','A retry duplicated the photo. Claim schedule revision history identifies the adjuster’s assistant as the author of line 7; the policyholder’s attachment is a bundle, not the schedule itself.'),
      D('Portal upload log','The two copies share one upload identifier, consistent with a system retry. The original schedule was overwritten by a later version. The audit cannot establish who supplied line 7.')
    ],
    reply:[
      D('Recorded clarification','Shown the exact schedule line and the reference in her submission, Leah confirms the extra run was never fitted. She then confirms that she supplied that amount and asked for it to be included as damage to existing units. She has had a chance to review the note and confirms it accurately records her response.'),
      D('Recorded clarification','Shown the exact line and quote, Leah identifies it as a future extension. Her original covering email, now recovered, says “for layout reference, not part of the claim”; she agrees that line 7 should be removed.'),
      D('Recorded clarification','Shown the exact line and the reference in her submission, Leah says a subcontractor fitted it and she remembers a bank transfer. She can’t locate the reference today and asks for time to recover older statements. Her account is recorded without an agreed finding.')
    ],
    condition:[
      D('Pre-loss inventory extract','A recent dated letting inventory shows the same walls and identifies existing sink units. The wall where line 7 was said to sit is clear. The photos were made independently of the claim.'),
      D('Pre-loss inventory extract','The inventory separately labels existing sink units and a blank wall marked “future extension”. The damaged sink units are on the schedule under a different line.'),
      D('Pre-loss inventory extract','The independent inventory shows the sink side only. The supposed extension wall is out of shot. It confirms the existing units, but cannot clear or prove line 7.')
    ]
  },
  labels:{supplier:'Supplier record',audit:'Upload and author history',reply:'Leah’s response',condition:'Pre-loss inventory'},
  scenes:[
    S('First notification','Drying can start this afternoon. The contractor wants sign-off before the full contents schedule has been checked. Leah needs a date for getting back into the kitchen.','What do you authorise today?',[
      O('Approve drying and give a review date','Book the work already supported and schedule a separate value review.',1,90,'dry'),
      O('Send the adjuster for one combined visit','Inspect drying needs and the disputed area together; first appointment is tomorrow.',2,125,'visit'),
      O('Book temporary kitchen access first','Cover the immediate disruption while the adjuster scopes a phased repair.',1,155,'support')]),
    S('Choose the first check','There is time to get one specialist return before the insurer needs an update. The upload and the cupboard line may be related, but they need not be.','Which return do you commission first?',[
      O('Get the supplier’s order history','Check whether the reference in the claim is a quote, an order or a paid invoice.',2,145,'supplier'),
      O('Get the portal log and revision history','Trace the duplicated attachment and who entered the value line.',1,55,'audit'),
      O('Get the pre-loss inventory','Check what was installed before the leak against a dated independent record.',2,115,'condition')]),
    S('Set the interim position','The adjuster can separate drying from reinstatement. The claim file also needs a clear record of whose account the insurer has actually heard.','What do you do before referral?',[
      O('Put the exact line to Leah','Use a recorded clarification. Let the verified work carry on separately.',2,90,'reply'),
      O('Ask the adjuster to reconcile the schedule','Give the adjuster scope to trace entries while you keep the customer review date.',1,70,'reconcile'),
      O('Hold line 7 for a timed review','Keep the undisputed work moving and send a written update; reserve the substantive interview for the solicitor.',1,40,'reserve')]),
    S('Frame the referral','External counsel has a short initial authority. The insurer needs a view it can act on, but may need a further instruction.','What question do you put to counsel?',[
      O('Test the evidence on the disputed line','Prioritise who submitted it, what they knew and the strength of the alternative explanation.',1,110,'dishonesty'),
      O('Advise on a corrected valuation','Prioritise what is supported and identify whether intent still prevents ordinary adjustment.',1,95,'valuation'),
      O('Review the process before a decision','Check provenance, what was put to Leah, and what the insurer can progress now.',1,125,'process')]),
    S('Use the legal budget','You have time for one fresh external enquiry before the report is due. Use it to test a gap, or spend nothing and report the limits of the file.','Which enquiry would most change the advice?',[
      O('Confirm the supplier records','Obtain a direct order-history response. Repeating an equivalent check adds no new exhibit.',2,180,'supplier'),
      O('Obtain Leah’s recorded response','Put the actual line and available documents to her. If already recorded, this does not change the record.',2,155,'reply'),
      O('Trace the upload and its author','Separate the photo retry from the schedule’s revision history.',1,110,'audit'),
      O('Report on the file as it stands','Keep the available legal authority for a later step if the report identifies a material gap.',0,0,'hold')]),
    S('Test the competing account','Your supervising partner can review one point before sign-off. They want to know which plausible explanation you tested, not how many pages you read.','Where do you direct their review?',[
      O('Source and scope of the extra line','Compare the supplier’s description with what the loss schedule actually claimed.',1,85,'scope'),
      O('Account and authorship','Compare the customer’s explanation with the provenance of the schedule.',1,85,'authorship'),
      O('Decision threshold and outstanding gap','Identify the fact that would change the advice and who can verify it.',0,55,'gap')]),
    S('Make the recommendation','The insurer needs a recommendation, not an internal label. Pick two records that support the specific position you’re taking.','What would you advise on this file?',[
      O('Refer for a fraud remedy decision','Advise that the evidence supports knowing exaggeration; leave the policy and remedy decision to the insurer.',1,150,'fraud'),
      O('Adjust the schedule without a fraud finding','Remove the unsupported line on the evidence and progress the verified loss.',1,95,'correct'),
      O('Reserve the disputed line pending one check','Progress supported work where appropriate and set a narrow check and review date for line 7.',2,70,'reserve')]),
    sharedClose('Leah',[
      O('Send a position letter for approval','Use a named decision-maker to check reasons, exhibits and customer wording before issue.',1,100,'letter'),
      O('Give a progress update and diary one return','Set a date and named owner, explain what is still open and continue agreed work.',1,65,'update'),
      O('Record the corrected schedule and arrange a call','Make the adjustment clear and check Leah understands what work will be funded.',0,60,'call')])
  ],
  tracks:['Knowing exaggeration','Schedule error','Inconclusive cabinet evidence'],
  truth:[
    'The policyholder confirmed that she knowingly included a quote for work that was never fitted. It is the combination of the independent order record and the recorded clarification, not the duplicated photo, that supports referral for a remedies decision.',
    'The extra line was an administrative error. The original covering email distinguished future work from insured damage. A wrong line on the schedule and a repeated upload were not proof of dishonesty.',
    'The supplier’s records could not resolve whether another contractor fitted the units. The account was testable but uncorroborated; neither dishonesty nor a clerical error was established.'
  ]
};
const motorFile={
  intro:D('First notification','Robin’s car is undriveable after a collision at a mini-roundabout. Both drivers disagree about who entered first. Robin needs a suitable car for home-care shifts.'),
  schedule:D('Insurer’s intake brief','Robin needs a suitable vehicle to make home-care visits while the car is off the road. Open separate notes for collision responsibility and replacement hire. No hire demand has been received at intake.'),
  demand:D('Hire demand · £2,480','The provider seeks £2,480 for replacement hire. The ordinary vehicle repair is separate. The insurer needs to know what duration is supported before it makes a proposal.'),
  checks:{
    footage:[
      D('Retail park CCTV','The uninterrupted sequence supports Robin’s account: Robin is on the roundabout before the van enters. No obstruction hides either approach.'),
      D('Retail park CCTV','The uninterrupted sequence shows the van already circulating when Robin enters. It weakens the recovery position; it does not answer what Robin reasonably needed for work.'),
      D('Retail park CCTV','A stationary vehicle obscures both entry points at the decisive moment. The recording fixes the time of impact but does not resolve priority.')
    ],
    witness:[
      D('Independent witness note','A cyclist saw Robin already on the roundabout. The witness remembers the van entering but could not see the van’s indicator.'),
      D('Independent witness note','A cyclist saw the van already moving around the roundabout before hearing impact. The cyclist’s view of Robin’s approach was partly blocked.'),
      D('Independent witness note','A cyclist heard the impact and saw the positions afterwards. They did not see either vehicle enter.')
    ],
    repair:[
      D('Repairer and replacement log','A suitable replacement was reserved and offered for day 5. Booking confirmation shows Robin could collect it that morning. The original repair was not ready until day 14.'),
      D('Repairer and replacement log','The courtesy vehicle on the original form was cancelled before Robin could collect it. No vehicle of the needed type was available until the repair was ready on day 14.'),
      D('Repairer and replacement log','A day-5 offer exists in the system, but it was marked “provisional”. The provider cannot confirm that a suitable vehicle was physically available.')
    ],
    call:[
      D('Mobility contact record','Robin’s day-5 callback acknowledges the suitable replacement but says they elected to keep the hire. The original start and actual return dates are also recorded.'),
      D('Mobility contact record','Robin called on days 5 and 8 to follow up. No confirmed workable option was communicated. The hire was returned promptly when the repair was ready.'),
      D('Mobility contact record','Robin recalls a discussion about a replacement but says no collection time was agreed. The insurer has no recording of the call.')
    ]
  },
  labels:{footage:'Collision footage',witness:'Independent witness',repair:'Repair and replacement log',call:'Mobility contact record'},
  scenes:[
    S('First notification','Robin’s next shift is tomorrow. The repairer can take the car this afternoon, but a courtesy vehicle is not yet confirmed.','What do you prioritise on the first call?',[
      O('Book a mobility callback','Establish the shift and vehicle needs, with a named handler calling back this afternoon.',1,95,'callback'),
      O('Get the vehicle into the repair queue','Secure the early slot and ask the repairer to confirm its replacement availability.',0,70,'queue'),
      O('Authorise a short transport bridge','Fund limited interim travel and set a two-day review while repair and liability are checked.',1,165,'bridge')]),
    S('Preserve evidence','The retail park can preserve its footage now but cannot keep it unrequested until referral. An independent witness is leaving town tomorrow.','Which evidence request goes out first?',[
      O('Request the complete CCTV sequence','Preserve all relevant angles and timestamp information before the footage expires.',1,165,'footage'),
      O('Take the witness’s account','Capture the view and limitations while the witness is still reachable.',1,90,'witness'),
      O('Get repair and replacement records','Arrange for the garage to supply its complete dated log once repair ends.',1,105,'repair')]),
    S('Manage mobility','The part won’t arrive until next week. The hire provider is already charging. The garage’s replacement entry does not say whether the car meets Robin’s shift needs.','What do you authorise now?',[
      O('Keep hire open through a fixed review','Protect the shifts; use a scheduled call to confirm options and record the dates.',2,330,'call'),
      O('Reserve a repairer replacement subject to suitability','Ask the repairer to confirm what is actually available before any switch.',1,145,'repair'),
      O('Continue existing hire to the repair date','Avoid another swap while locking a daily rate; document the assumption that nothing suitable is confirmed.',0,450,'extend')]),
    S('Frame the referral','The hire has ended and a £2,480 demand has arrived. The insurer has a limited litigation budget and the customer still expects a clear update.','What do you ask the solicitors to lead with?',[
      O('Lead with collision recovery','Assess responsibility first and keep the hire recommendation separately costed.',1,125,'recovery'),
      O('Lead with the hire chronology','Separate days supported by need from days the records leave open.',1,105,'quantum'),
      O('Lead with a commercial range','Price exposure, evidence gaps and next steps without committing the insurer to an offer.',0,95,'range')]),
    S('Use the legal budget','The response is due shortly. The camera retention window has closed; you can only use footage already captured. You have one funded follow-up.','Which return would most change the response?',[
      O('Verify stock and the timing of the offer','Obtain the actual repair and availability records behind the garage’s schedule.',2,170,'repair'),
      O('Reconstruct what Robin was told','Review call records and obtain a confirmed hire return date.',1,145,'call'),
      O('Follow up the witness request','Try to obtain the account before your report. The witness has left town and may not reply in time.',1,115,'witness'),
      O('Report on the file as it stands','Keep the budget for negotiation; give a time-limited position with explicit assumptions.',0,0,'hold')]),
    S('Stress-test the brief','The opponent may dispute the collision, the duration, or both. Your partner can test one issue before the response leaves.','Where do you put the review time?',[
      O('Test the point of entry','Compare the independent record with each driver’s account and preserve any limits.',1,80,'liability'),
      O('Test when hire could reasonably end','Compare real availability, communication, vehicle suitability and the return date.',1,95,'duration'),
      O('Test negotiating exposure','Compare expected spend and the effect of any findings you can’t safely concede.',0,60,'exposure')]),
    S('Make the recommendation','The insurer needs your position on the hire demand. Anchor the position in two records without confusing the collision with the length of hire.','What position do you recommend?',[
      O('Make a narrower evidenced offer','Use a supported change in circumstances to challenge the later hire days.',1,125,'narrow'),
      O('Seek authority for a broader settlement','Treat an extended period as supportable while keeping collision recovery separate.',1,155,'broad'),
      O('Reserve position and ask for one dated record','Name the evidence needed before pricing the disputed period; set a short review.',2,80,'reserve')]),
    sharedClose('Robin',[
      O('Send the figures for settlement review','Record the hire cutoff or duration, authority, and a separate customer update.',1,95,'settle'),
      O('Give a progress update and diary one return','Name the responsible handler and date; explain which part is still open.',1,65,'update'),
      O('Close mobility and leave recovery with its owner','Confirm the repair and end of hire to Robin, with a distinct next action for recovery.',0,60,'handover')])
  ],
  tracks:['Suitable alternative documented','Longer hire supported','Offer not confirmed'],
  truth:[
    'The day-5 alternative was suitable, genuinely available and acknowledged. A narrower hire position is supportable. The full footage separately supports collision recovery.',
    'The courtesy vehicle was cancelled and a usable replacement was never communicated during repair. The longer hire period is defensible on duration; the footage separately makes recovery less promising.',
    'The file could not establish whether a suitable alternative was available on day 5 or conveyed to Robin. Neither the collision footage nor the provisional booking entry settles the cutoff.'
  ]
};
// Briefings contain only known facts and the decision in front of the player.
const briefing={
  fraud:{opening:'You’re handling an escape-of-water claim. The leak and immediate drying needs are accepted in this exercise. The £2,800 is one separate schedule item, not the value of the entire claim. Your first job is to keep the kitchen claim moving without deciding what that extra line means on incomplete evidence.',
    handoff:'You now advise the insurer as its solicitor. Your advice is about the disputed £2,800 line; supported parts of the kitchen claim can be considered separately. You inherit the exhibits below, not the results of checks the insurer didn’t make. There is time for at most one fresh external enquiry.',
    steps:[
      ['Intake · insurer', 'The adjuster has confirmed water damage at Leah Morgan’s home. The drying contractor can start today, but needs an instruction. Leah needs a usable kitchen; she hasn’t been asked to explain the extra cupboard line.', 'Choose how to manage today’s disruption. You’re not deciding whether line 7 is genuine yet.'],
      ['Initial enquiries · insurer', 'Line 7 says an extra run of cupboards was already fitted when the pipe burst. A sink photo appears twice in the bundle, but that tells you neither whether the extra cupboards existed nor who wrote the line.', 'You have time for one initial check. Decide whether to test the purchase, the upload history, or what was in the kitchen before the loss.'],
      ['Customer contact · insurer', 'The part of the claim that’s supported can move separately from the £2,800 line. The adjuster could check their own schedule first, or you could ask Leah what she intended to submit.', 'Balance the value of hearing from Leah now against the time and cost of a separate review. The duplicated photo is not a finding.'],
      ['Referral · insurer', 'The insurer wants a short legal opinion before deciding how to handle line 7. The solicitor will receive only the records already on file and will have a limited follow-up budget.', 'Choose the main question to send with the file: what was submitted and why, what the loss is worth, or whether the investigation is ready for a decision.'],
      ['Legal enquiries · solicitor', 'The insurer wants initial advice soon. Review the handoff before spending your single enquiry. Repeating an enquiry already completed will confirm the same exhibit, not add independent evidence.', 'Pick the return most likely to distinguish knowing exaggeration, a schedule mistake and a genuine item that remains unverified. Or report the limits of what you have.'],
      ['Supervision · solicitor', 'A supervising partner has time to challenge one part of your analysis. This is an internal review, not another opportunity to obtain a new record.', 'Pick the issue that most needs scrutiny: what was claimed, who supplied it and why, or what you still need to know.'],
      ['Advice · solicitor', 'The insurer needs a defensible position on line 7, not a label for the whole claim. A document may show an amount was wrong without showing that Leah knew it was wrong.', 'Choose a recommendation, then cite two exhibits and say how certain you are. If you reserve your position, use the exhibits to show what is known and what still needs checking.'],
      ['Next action · solicitor', 'Your advice is recorded, but Leah still needs an update and someone needs to own the next step. There is capacity for one action today.', 'Choose what should happen next based on what your records support. A provisional position needs a clear reason and a review date.']
    ]},
  motor:{opening:'You’re handling Robin’s motor claim. Their car is undriveable and they need transport for home-care shifts. Work through two separate questions: who was responsible for the collision, and how long it was reasonable to keep a hired vehicle. You’ll start at the insurer before taking over the same file as the solicitor.',
    handoff:'You now advise the insurer as its solicitor. The £2,480 demand concerns replacement hire, not ordinary repair costs. Review the insurer’s instructions and inherited exhibits below. You can make one new follow-up; the CCTV retention window has already closed.',
    steps:[
      ['Intake · insurer', 'Robin’s car can go to the garage today. Their next home-care shift is tomorrow and nobody has confirmed a suitable replacement. The drivers disagree about who entered the roundabout first.', 'Decide which problem to act on first: getting clear on Robin’s needs, securing the repair slot, or providing short-term transport. You don’t have to decide fault today.'],
      ['Early evidence · insurer', 'The shops’ CCTV could show which driver entered first, but it will be overwritten without a request. A cyclist is also available today. The garage can provide a separate log about repair and replacement vehicles.', 'Choose your first evidence request. Collision evidence helps assess recovery; a dated availability record helps assess the hire period.'],
      ['During repair · insurer', 'A part is delayed and replacement hire is already running. A courtesy-car entry appears on the garage form, but the form alone doesn’t say whether a suitable car was ready or whether Robin knew about it.', 'Choose a mobility arrangement and weigh ongoing cost against the risk of leaving Robin without suitable transport.'],
      ['Hire demand · insurer', 'The hire has ended and the provider is seeking £2,480. Finance wants a recommendation it can act on, and the customer still needs a clear update. The ordinary repair bill is separate.', 'Decide whether to instruct solicitors to lead with collision recovery, how long hire was reasonable, or the cost of resolving an uncertain claim.'],
      ['Legal enquiries · solicitor', 'Your response is due soon. You can use any CCTV already captured, but can’t commission it now. A late witness request may go unanswered. A repeated request for the same record doesn’t add independent evidence.', 'Spend your one follow-up where it could change the response, or save the budget and explain the limits of the file.'],
      ['Supervision · solicitor', 'The other side may challenge fault, hire duration, or both. Your supervising partner has time to test one point; this won’t add a new exhibit.', 'Choose what to stress-test: the drivers’ accounts, when hire could reasonably end, or what it might cost to resolve the uncertainty.'],
      ['Advice · solicitor', 'The insurer needs a view on the hire period. A possible day-five replacement matters only if the file shows what was actually available, whether it was suitable and what was communicated. Collision footage does not answer those questions.', 'Choose a recommendation, cite two exhibits and say how certain you are. A gap in the file can justify keeping the disputed days open.'],
      ['Next action · solicitor', 'The car has been repaired and the hire has ended. The insurer still needs to decide what to offer or verify and how to explain the position to Robin.', 'Choose one closing action. Keep the hire decision and the collision recovery work separate.']
    ]}
};
const files=Object.freeze({fraud:fraudFile,motor:motorFile});
if(Object.hasOwn(files,scenario))globalThis.DOSSIER=Object.freeze({id:scenario,...files[scenario],briefing:briefing[scenario]});
