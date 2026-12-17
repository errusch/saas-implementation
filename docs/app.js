'use strict';
const $=id=>document.getElementById(id);
const fmt=v=>v.toLocaleString('en-US');
const pct=(v,places=1)=>(v*100).toFixed(places)+'%';
const portName=id=>ports.find(p=>p.id===id).name;
const ids=ports.map(p=>p.id);
let selected=[...ids], fixed=[], week=4;
const chip=(label,pass)=>'<span class="chip '+(pass?'pass':'')+'">'+label+'</span>';
const byTest=d=>requirements.find(r=>r.tests.some(t=>t[0]===d.test));
function recommendation(a){
 if(!a.selected.length)return 'Everyone stays on email until you select a desk for the rollout.';
 if(a.held.length){
  const available=a.selected.filter(p=>p.ready);
  return 'I’d keep '+new Intl.ListFormat('en').format(a.held.map(p=>p.name))+' on email until '+(a.held.length===1?'the failed test passes.':'both tests pass.')+(available.length?' '+new Intl.ListFormat('en').format(available.map(p=>p.name))+(available.length===1?' is':' are')+' ready for a separate rollout.':'');
 }
 return a.selected.length===ports.length?'All three teams passed. I’d ask the sponsor to approve the switch once we’ve accounted for the changes since the last import.':'I’d switch '+new Intl.ListFormat('en').format(a.selected.map(p=>p.name))+' once we’ve checked the latest tickets and the sponsor signs off. The remaining '+(a.selected.length===1?'teams stay':'team stays')+' on email.';
}
function decision(){
 const a=assess(selected,fixed), n=a.selected.length;
 $('scope').textContent=n+' of 3 desks';
 const passed=a.selected.reduce((t,p)=>t+p.passed,0);
 $('decision').innerHTML='<strong class="call '+(a.held.length||!n?'warn':'')+'">'+a.decision+'</strong><p>'+recommendation(a)+'</p><div class="figures">'+a.agents+' agents in scope · '+(n?passed+' / '+(n*tests.length)+' tests passed':'No desks selected')+'</div>';
 $('pilot').disabled=ports.every(p=>selected.includes(p.id)===readiness(p,fixed).ready);
}
function roster(){
 $('sites').innerHTML=ports.map(port=>{
  const p=readiness(port,fixed),issue=p.issues[0],cleared=defects.find(d=>d.port===p.id);
  let note=chip('Ready',true);
  if(issue)note='<a href="#launch/'+issue.id+'">'+issue.id+' · '+(issue.id==='D17'?'Alert 8 min late':'28 missing tickets')+'</a><small>'+issue.owner+' · Retest '+issue.test+'</small>';
  else if(cleared)note+='<a class="verified" href="#launch/'+cleared.id+'">'+cleared.id+' verified</a>';
  const marks=tests.map(t=>p.issues.some(d=>d.test===t.id)?'<i class="failed"></i>':'<i></i>').join('');
  return `<div class="site">
   <label><input type="checkbox" name="desks" value="${p.id}" ${selected.includes(p.id)?'checked':''}>${p.name}</label>
   <div class="counts"><span class="measure">${p.trained}/${p.staff} <span>trained</span></span>
   <span class="measure">${fmt(p.matched)}/${fmt(p.tickets)} <span>tickets</span></span>
   <span class="measure">${p.passed}/12 <span>tests</span><span class="ticks" aria-hidden="true">${marks}</span></span></div>
   <span class="note">${note}</span>
  </div>`;
 }).join('');
 decision();
}
$('sites').onchange=()=>{
 $('outcome').textContent='';
 selected=[...$('sites').querySelectorAll(':checked')].map(i=>i.value);
 decision();
};
$('pilot').onclick=()=>{$('outcome').textContent='';selected=ports.filter(p=>readiness(p,fixed).ready).map(p=>p.id);roster();$('sites').querySelector('input').focus()};
const milestones=[0,8,15,23];
let replayMinute=15;
function replay(){
 const ok=fixed.includes('D17'),state=escalation(replayMinute,ok);
 const note=state.sent?(state.late?'Supervisor alerted eight minutes late.':'Supervisor alerted on time.'):
  state.overdue?'No alert. The restarted timer still has eight minutes left.':
  state.transferred?'Ticket transferred. The timer '+(ok?'keeps the 00:05 deadline.':'restarts and moves the alert to 00:13.'):'The agent receives a critical request. The alert is due at 00:05.';
 const times=milestones.map((m,i)=>{
  const label=['Opened','Transferred','Alert due',ok?'No repeat':'Alert sent'][i];
  return `<button data-minute="${m}" aria-pressed="${m===replayMinute}">${escalation(m).time}<span>${label}</span></button>`;
 });
 $('replay').innerHTML='<p class="hint">Select a time to replay the '+(ok?'retest':'failed test')+'.</p><div class="track" role="group" aria-label="Replay T04 in UTC">'+times.join('')+'</div><p role="status"><b>'+state.time+' UTC</b> '+note+'</p>';
}
function defectLog(){
 $('faults').innerHTML=defects.map(d=>{
  const ok=fixed.includes(d.id);
  const proof=ok?'<p class="proof">'+d.proof+'</p>':'';
  const trace=d.id==='D17'?'<div id="replay"></div>':
   '<div class="manifest"><span>Original IDs <b>6,600</b></span><span>First import <b>6,572</b></span><span>DT2 <b>28</b></span></div>';
  return `<article class="defect" aria-labelledby="name-${d.id}">
   <div class="ticket"><h3 id="name-${d.id}">${portName(d.port)} · ${d.id}</h3>${chip(ok?'Retested':d.level+' open',ok)}<a href="#requirements/${byTest(d).id}">Inspect ${d.test} for ${byTest(d).id}</a></div>
   <div class="observation"><h4>${d.title}</h4><p>${d.actual}</p>${trace}</div>
   <div class="action"><h4>${d.owner}</h4><p>${d.fix}</p>${proof}
    <button class="${ok?'bare':'secondary'}" data-fix="${d.id}">${ok?'Undo simulated retest':'Apply fix and retest'}</button>
   </div></article>`;
 }).join('');
 replay();
}
$('faults').onclick=e=>{
 const step=e.target.closest('[data-minute]');
 if(step){
  replayMinute=Number(step.dataset.minute);
  replay();
  $('replay').querySelector('[aria-pressed=true]').focus({preventScroll:true});
  return;
 }
 const id=e.target.dataset.fix;if(!id)return;
 fixed=fixed.includes(id)?fixed.filter(x=>x!==id):[...fixed,id];
 if(id==='D17')replayMinute=15;
 roster();defectLog();matrix();
 $('faults').querySelector('[data-fix="'+id+'"]').focus({preventScroll:true});
 $('outcome').textContent=portName(defects.find(d=>d.id===id).port)+(fixed.includes(id)?' passed the retest.':' is back on hold.')+' '+recommendation(assess(selected,fixed));
};
$('faults').insertAdjacentHTML('afterend','<div class="row result"><span id="outcome" role="status"></span><a href="#launch" id="back">Review decision</a></div>');

$('reset').onclick=()=>{selected=[...ids];fixed=[];replayMinute=15;$('outcome').textContent='';roster();defectLog();matrix()};
$('memo').onclick=()=>{
 const a=assess(selected,fixed);
 const content=['Harborline Freight launch decision','Eric Rusch prepared this example with simulated data. The sponsor still needs to approve any switch.','',a.decision.toUpperCase()+' for '+a.agents+' agents',recommendation(a),'',
 ...ports.map(port=>{
  const p=readiness(port,fixed);
  return p.name+' ('+(selected.includes(p.id)?'included':'excluded')+')\n'+p.passed+' of 12 tests passed. '+fmt(p.matched)+' of '+fmt(p.tickets)+' tickets matched. '+pct(p.trainedRate)+' of staff trained. '+(p.ready?'Ready.':'Open issues include '+p.issues.map(i=>i.id).join(', ')+'.');
 }), '',...defects.map(d=>d.id+' · '+portName(d.port)+' · '+d.owner+' · '+d.test+'\n'+d.actual+'\n'+(fixed.includes(d.id)?'Retested. '+d.proof:'Open. '+d.fix)),'','The VP of service makes the final decision after each terminal manager signs off and the migration team accounts for changes since the last import.',rollback].join('\n');
 const aLink=document.createElement('a');aLink.href=URL.createObjectURL(new Blob([content],{type:'text/plain'}));aLink.download='harborline-decision.txt';aLink.click();setTimeout(()=>URL.revokeObjectURL(aLink.href),1000);
};
for(const id of ['siteFilter','adoptFilter'])for(const p of ports)$(id).add(new Option(p.name,p.id));
$('maps').innerHTML=flows.map((a,i)=>'<div class="lane '+(i?'future':'')+'"><b>'+a[0]+'</b>'+a.slice(1).map((s,i)=>'<div><small>Step '+(i+1)+'</small>'+s+'</div>').join('')+'</div>').join('')+'<p class="inset">If the connection goes down, the system holds each message and alerts operations. When service resumes, it processes each message ID once. BR05 covers that test.</p>';
function matrix(){
 const scope=ports.filter(p=>$('siteFilter').value==='ALL'||$('siteFilter').value===p.id);
 $('results').innerHTML=requirements.map(r=>{
  const ds=defects.filter(d=>byTest(d)===r&&scope.some(p=>p.id===d.port)&&!fixed.includes(d.id));
  return `<details id="${r.id}" class="sheet"><summary><span class="ref">${r.id}</span><b>${r.name}</b>${chip(ds.length?'Failed':'Passed',!ds.length)}</summary><div class="trace"><h4>${r.goal}</h4><p>Owner &nbsp; ${r.owner}</p><p>${r.story}</p>
  ${r.tests.map(([id,action,expected])=>`<div class="test"><b>${id} &nbsp; ${action}</b><p><strong>Expected result</strong><br>${expected}</p>${scope.map(p=>{
   const d=defects.find(d=>d.test===id&&d.port===p.id);
   return d?'<p class="proof '+(fixed.includes(d.id)?'':'bad')+'"><b>'+p.name+' ('+d.id+')'+'</b> '+(fixed.includes(d.id)?d.proof:d.actual)+' <a href="#launch/'+d.id+'">View defect</a></p>':'<span class="mini">'+p.name+' passed</span>'
  }).join('')}</div>`).join('')}</div></details>`
 }).join('');
}
$('siteFilter').onchange=matrix;
function rows(lines){return lines.map(([tag,title,desc,exit,gate])=>'<div class="line"><b>'+tag+'</b><div><h4>'+title+'</h4><p>'+(gate?'<b>'+desc+'</b> '+exit:desc)+'</p>'+(exit?'<small>'+(gate||exit)+'</small>':'')+'</div></div>').join('')}
$('timeline').innerHTML+=rows(phases);$('owners').innerHTML=rows(roles);$('steps').innerHTML=rows(cutover);$('fallback').textContent=rollback;
function adoption(){
 const id=$('adoptFilter').value, data=weekly(id,week);
 const targets=[['Active agents','adoption','active','staff',.90],['Within service target','service','met','cases',.95],['Duplicate rate','duplicate','duplicates','cases',.01]];
 $('weeks').innerHTML=[1,2,3,4].map(w=>'<button data-week="'+w+'" aria-pressed="'+(w===week)+'">W'+w+'</button>').join('');
 $('kpis').innerHTML=targets.map(([name,key,num,den,target])=>`<div><b>${name}</b><strong>${pct(data[key],key==='duplicate'?2:1)}</strong>${chip((key==='duplicate'?'≤ ':'≥ ')+pct(target),key==='duplicate'?data[key]<=target:data[key]>=target)}<p>${fmt(data[num])} of ${fmt(data[den])}</p></div>`).join('');
 $('trend').innerHTML='<h4>Agents updating or closing a case</h4>'+[1,2,3,4].map(w=>{
 const d=weekly(id,w);
 return '<div class="bar"><span>Week '+w+'</span><div><div style="width:'+pct(d.adoption)+'"></div></div><b>'+pct(d.adoption)+'</b></div>';
 }).join('')+'<p>I count an agent as active only if they update or close a case. The line marks the 90% target. We measure how often customers get a first reply within 30 minutes separately from the 15-minute alert for critical cases.</p>';
 const sites=ports.filter(p=>id==='ALL'||id===p.id);
 function evidence(p,w){
  const d=weekly(p.id,w);
  return `<tr><th scope="row">W${w}</th><td>${pct(d.adoption)}</td><td>${pct(d.service)}</td><td>${pct(d.duplicate,2)}</td><td>${chip(d.pass?'Pass':'Miss',d.pass)}</td></tr>`;
 }
 const pending=sites.filter(p=>!handover(p.id,week));
 const handoffTitle=pending.length===1?'Keep supporting '+pending[0].name:pending.length?'Keep project support in place':'Transfer to local operations';
 $('hand').innerHTML='<h3>'+handoffTitle+'</h3>'+sites.map(p=>{
  const d=weekly(p.id,week),ok=handover(p.id,week);
  const gaps=[d.adoption<.9?'low usage':null,d.service<.95?'late replies':null,d.duplicate>.01?'duplicate tickets':null].filter(Boolean);
  const next=ok?fmt(d.active)+' of '+p.staff+' agents used the desk in week '+week+'. The local team can take over after two weeks meeting every target.':d.pass?'The service analyst should check again in week '+(week+1)+'. The team needs two passing weeks in a row.':'The duty supervisor should look into '+new Intl.ListFormat('en').format(gaps)+'.';
  return `<div class="handoff"><div><h4>${p.name} ${chip(ok?'Handoff ready':d.pass?'One week clear':'Needs support',ok)}</h4><p>${next}</p></div>
   <table aria-label="${p.name} handoff evidence"><thead><tr><th>Week</th><th>Active</th><th>On time</th><th>Duplicates</th><th>Result</th></tr></thead>
   <tbody>${week>1?evidence(p,week-1):''}${evidence(p,week)}</tbody></table></div>`;
 }).join('');
}
$('adoptFilter').onchange=adoption;
$('weeks').onclick=e=>{if(!e.target.dataset.week)return;week=Number(e.target.dataset.week);adoption();$('weeks').querySelector('[aria-pressed=true]').focus({preventScroll:true})};
function route(){
 const [key,detail]=location.hash.slice(1).split('/');
 if(key==='content')return;
 const view=['requirements','rollout','adoption'].includes(key)?key:'launch';
 document.querySelectorAll('main>section').forEach(s=>s.hidden=s.id!==view);
 document.querySelectorAll('nav a').forEach(a=>a.hash==='#'+view?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 document.body.classList.toggle('inner',view!=='launch');
 if(view==='requirements'&&requirements.some(r=>r.id===detail)){
  $('siteFilter').value='ALL';matrix();$(detail).open=true;$(detail).querySelector('summary').focus({preventScroll:true});$(detail).scrollIntoView({block:'start'});
 }else if(view==='launch'&&defects.some(d=>d.id===detail)){
  const article=$('faults').querySelector('[data-fix="'+detail+'"]').closest('article');
  article.tabIndex=-1;
  article.focus({preventScroll:true});
  article.scrollIntoView({block:'center'});
 }else window.scrollTo(0,0);
}
roster();defectLog();matrix();adoption();route();window.addEventListener('hashchange',route);
document.addEventListener('click',event=>{
 const a=event.target.closest('a[href^="#"]');
 if(!a||a.classList.contains('skip')||event.metaKey||event.ctrlKey||event.altKey||event.shiftKey)return;
 event.preventDefault();
 if(location.hash!==a.hash) history.pushState(null,'',a.hash);
 route();
});
window.addEventListener('load',route);
