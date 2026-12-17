// Synthetic scenario. No live customer or employee records.
const ports=[
 {id:'DLH',name:'Duluth',staff:60,trained:59,tickets:3600,missing:0},
 {id:'MKE',name:'Milwaukee',staff:80,trained:77,tickets:4800,missing:0},
 {id:'DET',name:'Detroit',staff:100,trained:96,tickets:6600,missing:28}
];
const requirements=[
 {id:'BR01',name:'Create one case per conversation',owner:'Service lead',goal:'Replace three shared inboxes without creating duplicate work.',
 story:'As an agent, I need replies attached to the original case so the next shift sees the full conversation.',
 tests:[
 ['T01','Send a new message with a valid shipment ID.','Create one case with the original message ID and timestamp.'],
 ['T02','Replay the same message twice, then send a reply.','Keep one case, ignore both retries and append the reply once.']]},
 {id:'BR02',name:'Keep the original escalation clock',owner:'Duty supervisor',goal:'The supervisor must get an alert within 15 minutes if nobody acknowledges a critical case, even if the shift changes.',
 story:'As the duty supervisor, I need an overdue alert on the original deadline so a transfer cannot hide an urgent request.',
 tests:[
 ['T03','Create a priority-one case at 23:50 UTC. Leave it unacknowledged.','At 00:05 UTC alert the on-call supervisor once.'],
 ['T04','Create a critical case at 23:50 UTC and transfer it at 23:58 without acknowledging it.','Alert the receiving supervisor once at 00:05 UTC. The timer must not restart.']]},
 {id:'BR03',name:'Reconcile open tickets',owner:'Migration lead',goal:'Preserve every open case and its history at the correct terminal.',
 story:'As a migration lead, I need a one-to-one source ID match so I can account for every open ticket before cutover.',
 tests:[
 ['T05','Compare the open-case manifest with the target by source ID and port.','Each original ID appears exactly once at the correct port, and every imported ticket has a matching source ID.'],
 ['T06','Compare the latest note and attachment checksum on 20 matched cases per port.','All 20 samples retain their note, timestamp and checksum.']]},
 {id:'BR04',name:'Restrict queue access',owner:'Identity lead',goal:'Keep customer details inside the assigned desk.',
 story:'As a terminal manager, I need agents limited to their own queue while duty supervisors cover approved ports.',
 tests:[
 ['T07','Sign in as a local agent and open another port’s case link.','Deny access and display no case details. Record the denied request.'],
 ['T08','Assign a duty supervisor two ports and sign in through corporate SSO.','Show exactly the two assigned queues. Reject a search for the third.']]},
 {id:'BR05',name:'Recover from a routing outage',owner:'Integration lead',goal:'Keep intake recoverable while the cloud connector is unavailable.',
 story:'As a support lead, I need incoming messages held safely during an outage so I can resume work without losing requests.',
 tests:[
 ['T09','Pause delivery to the service desk, then send five unique messages.','Hold all five in the retry queue and notify operations within two minutes.'],
 ['T10','Re-enable delivery, replay the five messages and repeat the batch.','Create exactly five cases, empty the retry queue and retain the replay log.']]},
 {id:'BR06',name:'Make adoption measurable',owner:'Service analyst',goal:'Reconcile usage to the assigned roster and support the daily handoff.',
 story:'As a service analyst, I need a weekly view of meaningful activity so managers can coach teams still relying on email.',
 tests:[
 ['T11','Have one agent log in only, one close two cases and one update a case.','Count two distinct active agents. Exclude login-only activity and duplicate actions.'],
 ['T12','Export the open-case handoff and compare it to the source queue at 06:00 UTC.','Match all open IDs, assignees and original deadlines at the same cutoff.']]}
];
const defects=[
 {id:'D17',port:'MKE',test:'T04',level:'P1',title:'A transfer resets the clock',owner:'Routing administrator',
 actual:'The request came in at 23:50 UTC. When the agent transferred it at 23:58, the system restarted the 15-minute timer. The next supervisor got the alert at 00:13 instead of 00:05.',
 fix:'Use the time the message arrived to set the deadline. When the ticket changes hands, change who gets the alert. Test the same request with and without a transfer.',
 proof:'In T04, the Milwaukee supervisor got one alert at 00:05 UTC. The alert arrived at the same time without a transfer in T03. The duty supervisor approved both results.'},
 {id:'D23',port:'DET',test:'T05',level:'P2',title:'28 open cases are missing',owner:'Migration lead',
 actual:'We matched 6,572 of Detroit’s 6,600 open tickets. The 28 we couldn’t find all had DT2, a terminal code Detroit had stopped using.',
 fix:'Map DT2 to Detroit and import just those 28 tickets using their original IDs. Check all 6,600 IDs again and compare the notes and attachments on the sample.',
 proof:'T05 matched 6,600 unique Detroit IDs without a duplicate. In T06, the latest notes and attachment checksums matched on all 20 tickets we sampled.'}
];
const roles=[
 ['VP of service','Accountable sponsor','Approve scope, budget and the final go/no-go record.','Decision review and each launch gate'],
 ['Business analyst','Requirements and evidence','Facilitate walkthroughs, reconcile UAT results and record exceptions.','Twice-weekly design review and daily UAT'],
 ['Terminal managers','Local readiness','Validate the roster, sign off local tests and staff the fallback desk.','Each shift change'],
 ['Agents and duty supervisors','Business testers','Run acceptance scripts, validate alerts and report adoption barriers.','Daily during pilot'],
 ['Platform and identity leads','Configuration','Set queue roles, SSO, routing and independent rollback switches.','Daily change review'],
 ['Migration and integration leads','Data and intake','Reconcile manifests, replay held messages and certify the fallback.','Each rehearsal and cutover'],
 ['Service analyst','Post-launch controls','Measure active use and service quality, then transfer ownership.','Weekly through week four']
];
const phases=[
 ['W1','Discovery','Business analyst','Ask each team to show how it handles a late shipment today, who takes over at shift change and when the supervisor gets involved.','Sponsor approves six requirements and exclusions.'],
 ['W2','Design','Platform lead','Map port codes, message IDs, queue roles and the daily export. Define one routing switch per port.','Desk leads approve both workflow maps.'],
 ['W3–4','Configure and rehearse','Integration lead','Connect email, SSO and alerting in a test tenant. Rehearse import, outage replay and reversal.','Freeze the test configuration and source manifest.'],
 ['W5','User acceptance','Business analyst','Run 12 scripts per port. Link defects to scripts, retain results and arrange role-based training.','Local leads record results and own failed tests.'],
 ['W6','Launch window','VP of service','Authorize each eligible desk separately. Teams that still have open issues keep using email.','The sponsor confirms that each desk met the launch criteria and demonstrated how to switch back.'],
 ['W7–10','Stabilize and hand over','Service analyst','Review usage, timeliness and duplicate intake weekly. Work with supervisors on shifts that missed a target.','Meet all three targets per port for two consecutive weeks.']
];
const cutover=[
 ['T−24h','Terminal managers','Confirm shift coverage, 95% training, signed UAT results and a staffed fallback inbox.'],
 ['T−30m','Migration lead','Freeze edits for selected desks. Buffer incoming messages and record the last source ID.'],
 ['T−10m','Business analyst','Check each ticket that changed since the last import against its original ID. Delay the switch for any desk with a missing or duplicate ticket.'],
 ['00:00 UTC','Platform lead','Switch only the desks the sponsor approved. Release each queued message once, using its ID to prevent duplicates.'],
 ['T+15m','Duty supervisors','Confirm a new case, a transfer alert and a denied cross-port request. Check source and target counts.'],
 ['T+60m','Incident lead','Review incident log, sign off stable desks and start the daily handoff.']
];
const rollback='The incident lead stops the switch if an alert for a critical case arrives late, someone can see a ticket without permission, or a ticket is missing or duplicated. Disable the connection for that desk and stop edits. Save the audit log and use the original IDs to reconcile changes made in the cloud. Restore email routing and process each waiting message once. Check the counts and notify the sponsor within 30 minutes. Pause every desk if they share the same problem.';
const flows=[
 ['Today','Email arrives','Agent copies details to a spreadsheet','Supervisor checks the clock manually','Next shift searches threads and notes'],
 ['Proposed','Route by terminal and message ID','Create or update one case','Preserve the original deadline on transfer','Hand over an export with owner and due time']
];
// Weekly counts [distinct agents who updated or closed a case, cases within SLA, total cases, duplicate cases].
const usage={
 DLH:[[41,861,930,17],[50,928,980,8],[55,943,982,4],[57,961,998,4]],
 MKE:[[48,1082,1200,20],[62,1180,1250,13],[73,1213,1270,6],[75,1232,1280,6]],
 DET:[[53,1375,1600,39],[68,1460,1620,24],[82,1510,1630,17],[91,1582,1650,7]]
};
const tests=requirements.flatMap(r=>r.tests.map(([id,action,expected])=>({id,action,expected,req:r.id})));
function readiness(port,fixed=[]){
 const issues=defects.filter(d=>d.port===port.id&&!fixed.includes(d.id));
 const missing=issues.some(d=>d.test==='T05')?port.missing:0;
 const passed=tests.length-new Set(issues.map(d=>d.test)).size;
 const trained=port.trained/port.staff;
 return {...port,issues,matched:port.tickets-missing,passed,trainedRate:trained,
   ready:!issues.length && passed===tests.length && missing===0 && trained>=.95};
}
function assess(ids,fixed=[]){
 const selected=ports.filter(p=>ids.includes(p.id)).map(p=>readiness(p,fixed));
 const held=selected.filter(p=>!p.ready);
 const decision=!selected.length?'Defer':held.length?'Hold':selected.length===ports.length?'Full launch':'Phased launch';
 return {selected,held,decision,agents:selected.reduce((n,p)=>n+p.staff,0)};
}
function weekly(id,week){
 const sites=ports.filter(p=>id==='ALL'||id===p.id);
 const [active,met,cases,duplicates,staff]=sites.reduce((a,p)=>a.map((v,i)=>v+[...usage[p.id][week-1],p.staff][i]),[0,0,0,0,0]);
 const adoption=active/staff,service=met/cases,duplicate=duplicates/cases;
 return {active,met,cases,duplicates,staff,adoption,service,duplicate,pass:adoption>=.9&&service>=.95&&duplicate<=.01};
}
function handover(id,week){
 return week>=2 && ports.filter(p=>id==='ALL'||id===p.id).every(p=>weekly(p.id,week).pass&&weekly(p.id,week-1).pass);
}
if(typeof module!=='undefined')module.exports={ports,requirements,tests,defects,roles,phases,cutover,rollback,flows,usage,readiness,assess,weekly,handover};

// Minutes from receipt at 23:50 UTC. The replay describes the recorded test;
// moving its cursor never changes the launch decision.
function escalation(elapsed, repaired=false) {
 const stamp=minutes=>new Date(Date.UTC(2000,0,1,23,50+minutes)).toISOString().slice(11,16);
 const transferred=elapsed>=8;
 const trigger=transferred&&!repaired?23:15;
 return {
  time:stamp(elapsed), transferred, due:stamp(trigger),
  sent:elapsed>=trigger, overdue:elapsed>=15&&elapsed<trigger,
  late:Math.max(0, Math.min(elapsed,trigger)-15)
 };
}
if(typeof module!=='undefined')module.exports.escalation=escalation;
