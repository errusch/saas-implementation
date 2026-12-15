import fs from 'node:fs'
let seed=75
const rand=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296)
const n=v=>+v.toFixed(2)
let s=''
const add=v=>s+=v+'\n'
const rect=(x,y,w,h,c,r=0,attr='')=>add(`<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${c}"${r?' rx="'+r+'"':''} ${attr}/>`)
const path=(d,c,stroke='none',width=1,attr='')=>add(`<path d="${d}" fill="${c}" stroke="${stroke}" stroke-width="${width}" ${attr}/>`)
const line=(x,y,X,Y,c,w=1,attr='')=>path(`M${n(x)} ${n(y)}L${n(X)} ${n(Y)}`,'none',c,w,attr)
const dot=(x,y,r,c,attr='')=>add(`<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${c}" ${attr}/>`)
const group=(x,y,attr='')=>add(`<g transform="translate(${x} ${y})" ${attr}>`)
const end=()=>add('</g>')
const label=(x,y,str,size,col,spacing=0,bold=700,font='Arial,Helvetica,sans-serif',attr='')=>add(`<text x="${x}" y="${y}" font-family="${font}" fill="${col}" letter-spacing="${spacing}" font-size="${size}" font-weight="${bold}" ${attr}>${str}</text>`)
const mono='Courier New,monospace',orange='#ff583a'
const ink='#05162a',warm='#ffd976',teal='#54efd3',cream='#fff4cc'
s=`<svg xmlns="http://www.w3.org/2000/svg" width="100%" viewBox="0 0 1440 480" role="img"><title>Night freight entering a Great Lakes harbor under the northern lights</title>
<defs>
<linearGradient id="sky" x2="0" y2="1"><stop stop-color="#04132c"/><stop offset=".4" stop-color="#133663"/><stop offset=".8" stop-color="#2b959d"/><stop offset="1" stop-color="#ffbe94"/></linearGradient>
<linearGradient id="aurora" x2="0" y2="1"><stop stop-color="#8a5fec" stop-opacity="0"/><stop offset=".54" stop-color="#2cd4be" stop-opacity=".34"/><stop offset=".93" stop-color="#62fcd2" stop-opacity=".9"/><stop offset="1" stop-color="#d5ffa5"/></linearGradient>
<linearGradient id="wave" x2="0" y2="1"><stop stop-color="#6adfc6"/><stop offset=".07" stop-color="#128ea1"/><stop offset=".46" stop-color="#105381"/><stop offset="1" stop-color="#071830"/></linearGradient>
<linearGradient id="beam"><stop stop-color="#fff583" stop-opacity="0"/><stop offset=".68" stop-color="#ffe883" stop-opacity=".13"/><stop offset="1" stop-color="#fff4ad" stop-opacity=".87"/></linearGradient>
<linearGradient id="veil"><stop stop-color="#051529"/><stop offset=".18" stop-color="#051529"/><stop offset=".33" stop-color="#051529" stop-opacity=".97"/><stop offset=".53" stop-color="#051529" stop-opacity="0"/></linearGradient>
<radialGradient id="halo"><stop stop-color="#ffefd1" stop-opacity=".75"/><stop offset="1" stop-color="#ffefd1" stop-opacity="0"/></radialGradient>
<radialGradient id="shine"><stop stop-color="#fffec6"/><stop offset=".15" stop-color="#ffcb60" stop-opacity=".7"/><stop offset="1" stop-color="#ff862f" stop-opacity="0"/></radialGradient>
<pattern id="dots" width="4" height="4" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".68" fill="#0a233e" opacity=".18"/></pattern>
</defs><style>
@media(prefers-reduced-motion:no-preference){
.ship{animation:sail 4.9s ease-out both}@keyframes sail{from{transform:translateX(-54px)}to{transform:translateX(0)}}
.ray{transform-origin:1270px 110px;animation:turn 4.7s ease-in-out both}@keyframes turn{0%{opacity:.4;transform:rotate(12deg)}52%{opacity:1;transform:rotate(-8deg)}100%{transform:rotate(0)}}
.blink{animation:light 2.25s ease-in-out 2}@keyframes light{50%{opacity:.18}}
.wake{animation:drift 4.9s ease-out both}@keyframes drift{from{transform:translateX(20px)}}
}
</style>`
rect(0,0,1440,340,'url(#sky)')
for(let i=0;i<2;i++){
 const y=x=>i?122+Math.sin(x/89)*51+Math.cos(x/41)*9-0.2*(x-980):105+Math.sin((x-112)/121)*62+Math.cos(x/59)*23
 let d='M350 -10'
 for(let x=350;x<1460;x+=4)d+='L'+x+' '+n(y(x))
 path(d+'V-50H350Z','url(#aurora)','none',0,'opacity="'+(i?'.37':'.89')+'"')
 let lights=['','','','']
 for(let x=355;x<1500;x+=3){const low=y(x);lights[~~(rand()*4)]+='M'+x+' '+n(low)+'l48 -214'}
 lights.forEach((a,k)=>path(a,'none','#7bfbd1',1.7,'opacity="'+(.014+k*.026)+'"'))
}
for(let i=0;i<210;i++){
 const x=rand()*1440,y=rand()*205
 dot(x,y,n(rand()+.28),i%3?'#caf1fc':'#ffe2ac')
 if(i%21===0){line(x-4,y,x+4,y,cream);line(x,y-5,x,y+5,cream)}
}
dot(995,196,187,'url(#halo)')
dot(995,196,113,'#fff4c2')
for(let j=0;j<18;j++){
 const x=500+rand()*900,y=144+rand()*96
 path(`M${n(x)} ${n(y)}l55 -4 33 1 66 3z`,j%3?'#ffe6ac':'#def6f4','none',0,'opacity=".5"')
}
for(let i=0;i<6;i++){
 const x=927+rand()*163,y=117+rand()*68
 path(`M${n(x)} ${n(y)}q6 -1 9 4q3 -6 10 -7`,'none','#183454',i>3?1.3:2)
}
for(let j=0;j<3;j++){
 let d='M370 340'
 for(let x=380;x<1500;x+=15)d+='L'+x+' '+n(240+19*j+18*Math.cos(x/47)+14*Math.sin(x/76)-rand()*11)
 path(d+'V340Z',['#42858e','#295277','#164367'][j])
}
for(let x=502;x<1460;){
 let k=Math.floor(rand()*24)+14,y=~~(rand()*47)+259
 rect(x,y,k,338-y,'#123355')
 if(rand()>.48){rect(x+4,y-7,k*.4,7,'#123355');line(x+5,y-6,x+5,y-25,ink,1.5);dot(x+5,y-26,1.6,'#ff8750')}
 for(let a=3;a<k-4;a+=6)for(let b=y+6;b<319;b+=8)if(rand()>.62)rect(x+a,b,3,3,rand()>.3?warm:teal)
 x+=k
}
function crane(x,y,q){
 group(x,y);add(`<g transform="scale(${q})">`)
 path('M0 0v155h9V60h40l15 95h11L56 33h-9V9H0M-51 16H144V25H-51Z',ink)
 path('M-48 16L9 -37 122 16M9 -37L0 18M9 -37L35 16M93 24V71m4-47v47M6 72l44-35M46 67L0 108','none',ink,3)
 rect(-45,23,22,16,ink);rect(86,70,18,6,ink);dot(9,-37,2.4,'#ff5937');rect(17,30,21,13,warm)
 end();end()
}
crane(656,205,.96);crane(792,235,.72);crane(1096,238,.63);crane(1380,187,1)
rect(0,325,1440,155,'url(#wave)')
for(let i=0;i<125;i++){
 let y=rand()*156,x=985+(rand()-.5)*(135+y*1.6)
 line(x,326+y,x+rand()*54,326+y,i%2?cream:'#f6ac66',n(rand()*2.7),'opacity=".65"')
}
for(let j=0;j<6;j++){
 let d=''
 for(let i=0;i<56;i++)d+='M'+n(418+rand()*1023)+' '+n(324+rand()*161)+'h'+n(6+rand()*42)
 path(d,'none',['#021b3a','#3fcfca','#599dbd','#16316a','#79d8df','#071835'][j],j%2?2:3,'opacity=".45"')
}
add('<g class="ship">')
path('M676 305H1016L1040 286H1142L1100 378H726Z','#08182d','#0a1734',3)
path('M712 356Q906 367 1112 354L1101 378H726Z','#ea4838')
path('M1040 287H1141L1122 326H1093L1087 343H1022L1012 323H687L676 305H1015Z','#103258')
path('M679 305H1016L1040 286H1142','none','#fda458',4)
for(let i=0;i<3;i++)dot(1068+i*24,302,4,ink)
for(let j=0;j<3;j++)for(let i=0;i<(j===0?5:6);i++){
 let x=788+i*38,y=236+j*23
 if(i===0&&j===0)continue
 const c=['#d84938','#fd8751','#1a526c','#4ec6ba','#244885','#f9b849'][(i*3+j*5+~~(rand()*6))%6]
 rect(x,y,37,22,c);line(x,y,x+36,y,'#ffdb8a',1.8)
 for(let m=1;m<8;m++)line(x+m*4,y+3,x+m*4,y+20,ink,1,'opacity=".48"')
 rect(x+24,y+5,8,4,'#ffe6a0')
}
rect(714,217,70,88,'#cee0d8');rect(714,217,18,88,'#548598');rect(692,249,22,55,ink);rect(692,237,22,22,'#ee5b41')
for(let j=0;j<4;j++){
 for(let i=0;i<5;i++)rect(736+i*10,236+j*17,6,7,i%3?'#14294a':warm)
 line(712,246+j*17,786,246+j*17,'#7199ad',2)
}
rect(704,212,92,18,ink);rect(699,208,101,5,'#c5ebe3')
for(let i=0;i<10;i++)rect(709+i*8.5,215,6,10,i%2?warm:'#fffcde')
path('M740 208V159M722 178H759M729 166H751M752 207L740 177 726 207M770 206V189M1116 283V236M1106 246H1123M1116 243L1085 284','none',ink,3)
dot(740,159,4,'#ff7b38');dot(740,159,17,'url(#shine)','class="blink"')
dot(1116,236,2.5,cream);rect(1116,243,16,8,'#ff5f35')
for(let i=0;i<17;i++)rect(756+i*14,334,6,3,i%4===0?warm:'#83b8b9')
label(1026,341,'H A R B O R L I N E',8,cream)
path('M660 373Q697 361 730 372H1088L1111 354 1111 365 1130 356 1123 369 1151 375 1107 381H636Z','#b1f3df')
end()
add('<g class="wake">')
for(let i=0;i<79;i++){
 let x=565+rand()*538,y=380+rand()*43
 line(x,y,x+rand()*69,y,i%4===0?'#f79062':i%3===0?'#bcefd3':ink,2.5)
}
end()
path('M1086 454L1141 430 1175 425 1199 383 1218 374 1236 333 1290 315 1330 334 1352 320 1440 326V480H990Z',ink)
path('M1279 335L1234 370 1208 391 1234 382 1171 436 1196 427 1149 457 1255 428 1358 337 1314 352Z','#13445f')
path('M1360 409l-75 39 29-27-42 10 68-52 47 1 30-18 23 7v35Z','#123251')
// Harbor beacon
path('M1271 107L395 37V216Z','url(#beam)','none',0,'class="ray"')
path('M1222 348L1246 139H1295L1316 348Z','#fff4d6',ink,4)
path('M1273 139H1294L1314 348H1282Z','#60a5ba')
for(let j=0;j<2;j++){
 let y=171+j*85
 path(`M${1245-10*j} ${y}h${53+19*j}l4 40h-${62+19*j}Z`,'#fa5340')
 path(`M127${j?8:5} ${y}h${23+6*j}l4 40h-${26+6*j}Z`,'#a53546')
}
rect(1251,314,20,34,ink,4);rect(1257,233,8,14,ink,2);rect(1263,157,8,13,ink,2)
rect(1234,131,73,12,ink);rect(1249,87,43,44,'#ffc34f')
path('M1237 88L1270 65 1304 88ZM1248 89V131M1292 89V131M1270 71V51M1236 131V114H1306V131','none',ink,4)
path('M1237 87L1270 64 1304 87Z',ink);dot(1270,52,3,orange)
rect(1260,90,18,35,'#fffcc0');dot(1270,108,67,'url(#shine)','class="blink"')
rect(1308,281,67,65,'#fff5ca');rect(1354,281,45,65,'#57939d')
path('M1297 282L1331 255H1380L1408 282Z','#ff603e');rect(1322,300,20,42,ink)
for(let x=1361;x<=1387;x+=13)rect(x,302,7,13,warm)
for(let i=0;i<17;i++){
 let x=1320+rand()*158,y=344+rand()*115
 path(`M${n(x)} ${n(y)}l22 -53 20 53h-12l14 18h-47l14-18z`,ink)
}
for(let i=0;i<7;i++){
 const x=516+i*53,y=410+rand()*50
 path(`M${x} 480l6 -67 13 6 5 61Z`,ink);line(x+6,413,x+18,417,'#4f8ba2',3)
}
rect(0,0,1440,480,'url(#dots)');rect(0,0,1440,480,'url(#veil)')
fs.writeFileSync('docs/harbor.svg',s+'</svg>')
add('<g font-family="Arial,Helvetica,sans-serif">')
label(52,78,'02   /   ENTERPRISE SAAS',25,teal,3,700,mono)
label(45,205,'Midnight',128,'#fff5dc',-7,700,'Georgia,serif','font-style="italic"')
label(41,320,'Cutover',136,'#fff5dc',-7,700)
rect(53,374,351,64,teal,3)
label(77,415,'Run the launch review',24,ink,0)
path('M346 405h35m-14-14 14 14-14 14','none',ink,4)
end()
fs.writeFileSync('art/midnight.svg',s+'</svg>')
