"""Run from the repository root with Node.js and XlsxWriter."""
import csv, json, subprocess, textwrap
import xlsxwriter as xw
data=json.loads(subprocess.check_output(['node','-e',"console.log(JSON.stringify(require('./docs/case.js')))"]))
ports, defects, reqs = [data[k] for k in ['ports','defects','requirements']]
wb=xw.Workbook('docs/implementation.xlsx')
wb.set_properties({'title':'Midnight Cutover | Harborline Freight','author':'Eric Rusch','comments':'Fictional enterprise rollout. All figures are synthetic.'})
def fmt(bg,color='#102840',size=11,bold=False,**opts):
    return wb.add_format({'font_name':'Calibri','font_size':size,'bold':bold,'bg_color':bg,'font_color':color,'valign':'vcenter','text_wrap':True,'indent':1,**opts})
navy='#071B33'
green='#076960'
title=fmt(navy,'#FFF7DE',18,True)
hint=fmt('#DCF5EF','#0E514D',11)
head=fmt('#123C51','white',11,True)
pick=fmt('#FFF2CB','#674600',11,True)
bad=fmt('#FFE2D6','#992805',11,True)
good=fmt('#DBF9EA',green,11,True)
formats=[]
for bg in ['#FFFFFF','#F1F6F7']:
    formats.append([fmt(bg),fmt(bg,green,11,True),fmt(bg,green,11,True,num_format='0.00%'),fmt(bg,num_format='#,##0')])
def table(name,description,tip,headers,widths,items,number=(),percent=(),editable=(),freeze=1,export=None):
    sh=wb.add_worksheet(name)
    sh.hide_gridlines(2)
    sh.set_tab_color(green if not editable else '#DF9327')
    sh.set_landscape()
    sh.fit_to_pages(1,0)
    sh.set_paper(9)
    sh.repeat_rows(0,2)
    sh.set_margins(.3,.3,.5,.5)
    sh.set_footer('&LEric Rusch   /   Synthetic case study&R&P')
    sh.set_zoom(85)
    for j,width in enumerate(widths): sh.set_column(j,j,width)
    last=len(widths)-1
    sh.merge_range(0,0,0,last,'  %02d    /    '%len(wb.worksheets())+description,title)
    sh.merge_range(1,0,1,last,tip,hint)
    sh.set_row(0,44)
    sh.set_row(1,66)
    sh.set_row(2,35)
    sh.write_row(2,0,headers,head)
    sh.freeze_panes(3,freeze)
    sh.autofilter(2,0,len(items)+2,last)
    for i,row in enumerate(items,3):
        assert len(row)==len(widths)==len(headers)
        n=1
        for j,val in enumerate(row):
            f=pick if j in editable else formats[i%2][2 if j in percent else 3 if j in number else 1 if not j else 0]
            if isinstance(val,tuple):sh.write_formula(i,j,val[0],f,val[1])
            else:sh.write(i,j,val,f)
            n=max(n,len(textwrap.wrap(str(val[1] if isinstance(val,tuple) else val),max(5,int((widths[j]-4)*.84)))))
        sh.set_row(i,max(36,16*n+18))
    for col in ('Gate','Result','Handoff','Targets'):
        if col not in headers:continue
        j=headers.index(col)
        for value in ('Ready','Pass','Hold','Fail','Support'):
            sh.conditional_format(3,j,len(items)+2,j,{'type':'cell','criteria':'==','value':'"'+value+'"','format':good if value in ['Ready','Pass'] else bad})
    if export:
        with open('docs/'+export+'.csv','w',newline='',encoding='utf-8-sig') as fp:
            out=csv.writer(fp,lineterminator='\n')
            out.writerow(headers)
            for row in items:out.writerow([v[1] if isinstance(v,tuple) else v for v in row])
    return sh
gate=[]
runs=[]
for i,p in enumerate(ports):
    r=4+i
    start=4+12*i
    failures=[d for d in defects if d['port']==p['id']]
    for j,t in enumerate(data['tests']):
        d=next((d for d in failures if d['test']==t['id']),None)
        idx=start+j
        runs.append([p['name'],t['req'],t['id'],t['action'],t['expected'],d['actual'] if d else t['expected'],d['id'] if d else '—',('=IF(G%d="—","Pass",IF(COUNTIFS(Defects!A$4:A$5,G%d,Defects!H$4:H$5,"Verified")=1,"Pass","Fail"))'%(idx,idx),'Fail' if d else 'Pass')])
    gate.append([p['name'],p['staff'],p['trained'],(f'=C{r}/B{r}',p['trained']/p['staff']),p['tickets'],(f'=E{r}-IF(AND(A{r}="Detroit",COUNTIFS(Defects!A$4:A$5,"D23",Defects!H$4:H$5,"Verified")=0),28,0)',p['tickets']-p['missing']),(f'=COUNTIFS(UAT!A$4:A$39,A{r},UAT!H$4:H$39,"Pass")',12-len(failures)),(f'=COUNTIF(Defects!B$4:B$5,A{r})-COUNTIFS(Defects!B$4:B$5,A{r},Defects!H$4:H$5,"Verified")',len(failures)),(f'=IF(AND(D{r}>=95%,D{r}<=1,E{r}=F{r},G{r}=12,H{r}=0),"Ready","Hold")','Hold' if failures else 'Ready')])
table('Launch','Midnight Cutover    /    Launch review','In this fictional case by Eric Rusch, change the gold cells on Defects to Verified to see how each fix affects the decision. A desk qualifies when 95% or more have trained, all 12 tests pass, every ticket matches and no defects remain open. The sponsor still needs to approve the final switch.',['Desk','Agents','Trained','Training','Source','Matched','Passes','Open','Gate'],[20,13,14,16,14,14,13,12,15],gate,number=[1,2,4,5,6,7],percent=[3])
table('Scope','Business requirements    /    Service desk replacement','Harborline Freight has 240 agents and 15,000 open tickets across three desks. The teams plan to switch at 00:00 UTC in week six.',['Area','Operating requirement or decision','Acceptance evidence'],[26,59,53],[
['Problem','Shared inboxes split the history of late shipments across shifts. A manual handoff can hide an urgent deadline.','Walk one critical shipment through each current queue with its duty supervisor.'],
['Objective','Keep the original message, owner, port, history and deadline visible on a single cloud case.','Check the first three requirements and compare the 06:00 UTC export in BR06 with the open queue.'],
['In scope','The project covers email routing, cloud queues and single sign-on. It also covers open tickets, alerts, recovery procedures, training and reports.','The UAT sheet records how each desk performed on the 12 tests covering the six requirements.'],
['Out of scope','Billing, phone service and shipment tracking stay on the existing systems. Closed tickets stay in the archive.','Closed archives remain read-only. Preserve links to source IDs.'],
['Pilot condition','Each desk has an independent routing switch and staffed fallback inbox.','Rehearse isolation before authorizing a pilot. Hold all desks if the fault is shared.'],
['Baseline decision','I’d start with Duluth and keep Milwaukee and Detroit on email until they pass their retests.','Review the two original failures and controls. The VP of service signs after reconciliation.'],
['Handoff','For two straight weeks, at least 90% of agents must use the system and 95% of requests must get a timely reply. Duplicate tickets can account for at most 1% of cases.','Review each port separately. Continue Detroit support after week four.']])
sh=table('Defects','Defect log    /    Retest simulator','When you change a gold cell to Verified, the workbook uses the retest result in column G to update UAT and Launch. Change both cells back to Open to see why the rollout was on hold.',['ID','Desk','Priority','Test','Observed','Owner and correction','Simulated verification','State'],[12,17,12,11,42,44,42,17],[[d['id'],next(p['name'] for p in ports if p['id']==d['port']),d['level'],d['test'],d['actual'],d['owner']+' • '+d['fix'],d['proof'],'Open'] for d in defects],editable=[7])
sh.data_validation('H4:H5',{'validate':'list','source':['Open','Verified'],'ignore_blank':False})
table('People','Stakeholder analysis','Terminal managers sign locally. The VP of service makes the final launch decision. Escalate shared control failures immediately.',['Stakeholder','Decision area','Responsibility','Engagement'],[32,30,57,35],data['roles'])
table('Process','Shipment exception    /    Process map','If the service desk goes offline, the system holds incoming messages and alerts operations. Once service returns, process each message ID once and check that the queue is empty.',['Flow','1 • Intake','2 • Registration','3 • Escalation','4 • Handoff'],[19,30,32,36,36],data['flows'])
matrix=[]
for r in reqs:
    for tid,action,expected in r['tests']:
        defect=next((d for d in defects if d['test']==tid),None)
        matrix.append([r['id'],r['owner'],r['goal'],r['story'],tid,expected,defect['id']+' / '+defect['port'] if defect else '—'])
table('Trace','Requirements traceability    /    Stories and acceptance criteria','Each test runs at all three desks. The final column retains the original exception for audit history. See UAT for steps and recalculated results.',['ID','Owner','Business requirement','User story','Test','Acceptance criteria','Exception'],[12,20,38,45,11,42,18],matrix,export='traceability')
table('UAT','User acceptance testing    /    36 executions','Use a test tenant with port-specific agent and supervisor accounts, a frozen source manifest, a replay queue and a UTC clock. Reset between scripts except T09–T10. Initial observations stay unchanged after a retest.',['Desk','Req','Test','Steps','Expected','Initial observation','Defect','Result'],[17,12,11,42,44,45,13,13],runs,freeze=3)
table('Plan','Delivery schedule    /    Ten weeks','Handoff dates are conditional. Continue support at any desk that misses the exit criteria.',['Week','Phase','Lead','Work','Exit criteria'],[13,28,25,56,40],data['phases'])
table('Runbook','Midnight cutover    /    Control points','Times refer to the midnight switch at 00:00 UTC. Record the sponsor’s decision, which desks will switch and the final counts. Each port keeps its inbox staffed until service is stable.',['Time','Owner','Action'],[20,26,88],data['cutover']+[['Rollback','Incident lead',data['rollback']]])
adoption=[]
for p in ports:
    prior=False
    for w,(active,met,total,dupes) in enumerate(data['usage'][p['id']],1):
        r=len(adoption)+4
        rates=[active/p['staff'],met/total,dupes/total]
        ok=rates[0]>=.9 and rates[1]>=.95 and rates[2]<=.01
        adoption.append([p['name'],w,p['staff'],active,met,total,dupes,(f'=D{r}/C{r}',rates[0]),(f'=E{r}/F{r}',rates[1]),(f'=G{r}/F{r}',rates[2]),(f'=IF(AND(H{r}>=90%,I{r}>=95%,J{r}<=1%),"Pass","Fail")','Pass' if ok else 'Fail'),(f'=IF(AND(B{r}>1,K{r}="Pass",COUNTIFS(A$4:A$15,A{r},B$4:B$15,B{r}-1,K$4:K$15,"Pass")=1),"Ready","Support")','Ready' if ok and prior else 'Support')])
        prior=ok
table('Adoption','After launch    /    Four-week follow-up','This example assumes both fixes worked. Agents count as active if they update or close a case. A timely first reply takes at most 30 minutes. Each desk must meet all targets for two weeks in a row using unrounded rates.',['Desk','Week','Staff','Active','Timely','Cases','Duplicates','Use','Service','Dup. rate','Targets','Handoff'],[17,11,11,11,12,12,15,14,14,14,13,16],adoption,number=range(2,7),percent=[7,8,9],export='adoption')
wb.close()
