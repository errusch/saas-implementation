const {test}=require('node:test');
const assert=require('node:assert/strict');
const {ports,defects,tests,requirements,readiness,assess,weekly,handover}=require('../docs/case.js');
const all=ports.map(p=>p.id);

test('six stories trace to 12 distinct scripts and two unique failed runs',()=>{
 assert.equal(requirements.length,6);
 assert.ok(requirements.every(r=>r.story && r.tests.length===2));
 assert.equal(new Set(tests.map(t=>t.id)).size,12);
 assert.equal(new Set(defects.map(d=>d.port+d.test)).size,2);
 for(const d of defects)assert.ok(all.includes(d.port)&&tests.some(t=>t.id===d.test));
});
test('the original decision records both blockers',()=>{
 const a=assess(all);
 assert.equal(a.decision,'Hold');
 assert.equal(a.agents,240);
 assert.deepEqual(a.held.map(s=>s.name),['Milwaukee','Detroit']);
 assert.deepEqual(['trained','matched','tickets','passed'].map(k=>a.selected.reduce((sum,p)=>sum+p[k],0)),[232,14972,15000,34]);
});
test('all 32 combinations of desk selection and verified fixes',()=>{
 for(let mask=0;mask<8;mask++)for(let flags=0;flags<4;flags++){
  const ids=all.filter((_,i)=>mask & (1<<i));
  const fixed=['D17','D23'].filter((_,i)=>flags & (1<<i));
  const held=ids.includes('MKE')&&!fixed.includes('D17')||ids.includes('DET')&&!fixed.includes('D23');
  assert.equal(assess(ids,fixed).decision,!mask?'Defer':held?'Hold':mask===7?'Full launch':'Phased launch');
  assert.equal(readiness(ports[2],fixed).matched,flags&2?6600:6572);
 }
});
test('training threshold is inclusive, even after every test passes',()=>{
 assert.ok(readiness({...ports[0],trained:57}).ready);
 assert.equal(readiness({...ports[0],trained:56}).ready,false);
});
test('aggregate response and adoption rates use the correct denominators',()=>{
 const w=weekly('ALL',4);
 assert.equal(w.service,3775/3928);
 assert.equal(w.adoption,223/240);
 assert.equal(w.duplicate,17/3928);
 assert.ok(weekly('DET',3).duplicate>.01);
});
test('each desk requires two consecutive qualifying weeks',()=>{
 assert.ok(weekly('ALL',4).pass);
 assert.equal(handover('ALL',4),false);
 assert.deepEqual(all.map(id=>handover(id,4)),[true,true,false]);
 assert.ok(all.every(id=>!handover(id,1)));
});

test('the escalation replay crosses midnight, keeps the original deadline on retest and sends once',()=>{
 const {escalation}=require('../docs/case.js');
 assert.equal(escalation(0).time,'23:50');
 assert.equal(escalation(7).transferred,false);
 assert.equal(escalation(8).time,'23:58');
 assert.equal(escalation(8).due,'00:13');
 assert.equal(escalation(8,true).due,'00:05');
 assert.equal(escalation(10,true).time,'00:00');
 assert.ok(escalation(15).overdue);
 for(const repaired of [true,false]){
  const series=Array.from({length:24},(_,i)=>escalation(i,repaired));
  assert.deepEqual(series.filter((s,i)=>s.sent&&!series[i-1].sent).map(s=>s.time),[repaired?'00:05':'00:13']);
  assert.equal(series[23].late,repaired?0:8);
  assert.equal(series[23].overdue,false);
 }
});
