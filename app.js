const $=id=>document.getElementById(id),val=id=>$(id).value.trim();
const day=()=>{const x=new Date();return new Date(x-x.getTimezoneOffset()*6e4).toISOString().slice(0,10)};
let d={t:[],bank:0,cash:0,budget:0},tab='Home',edit=null,pick=day().slice(0,7),f={q:'',k:'',w:'',c:''},locked;
try{d=JSON.parse(localStorage.getItem('pl'))||d}catch(e){}
d.cats=d.cats||['Food','Groceries','Stationery','Travel','Shopping','Education','Entertainment','Other'];
locked=!!d.pin;
const COL=['#8fae91','#b7a9d6','#d99aa5','#e6c27a','#8fbbc9','#c9a58f','#a7b86e','#9a9ab5'];
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const rs=p=>(p<0?'-₹':'₹')+(Math.abs(p)/100).toFixed(2),row=(a,b)=>`<p><span>${a}</span><span>${b}</span></p>`;
const card=(h,c='')=>`<section class="${c}">${h}</section>`;
const btn=(t,fn,c='')=>`<button class="${c}" onclick="${fn}">${t}</button>`;
const inp=(id,ph,v='',type='text')=>`<input id="${id}" type="${type}" placeholder="${ph}" value="${esc(v)}">`;
const sel=(id,list,v,all)=>`<select id="${id}" aria-label="${all||id}" onchange="changed(this)">${all?`<option value="">${all}</option>`:''}${list.map(x=>`<option${x==v?' selected':''}>${esc(x)}</option>`).join('')}</select>`;
const sum=a=>a.reduce((n,x)=>n+x.a,0),paise=s=>/^\d+(\.\d{1,2})?$/.test(s)?Math.round(s*100):null;
function toast(s){const t=$('toast');t.textContent=s;t.style.display='block';clearTimeout(t.h);t.h=setTimeout(()=>t.style.display='none',3500)}
function save(){try{localStorage.setItem('pl',JSON.stringify(d))}catch(e){toast('Could not save. Check browser storage.')}draw()}
function bal(list){let bank=d.bank,cash=d.cash;for(const x of list){const c=x.w=='Cash';if(x.k=='Transfer'){bank+=c?x.a:-x.a;cash+=c?-x.a:x.a}else{const v=x.k=='Income'?x.a:-x.a;c?cash+=v:bank+=v}}return{bank,cash}}
function month(m){const list=d.t.filter(x=>x.d.startsWith(m)),exp=list.filter(x=>x.k=='Expense'),inc=sum(list.filter(x=>x.k=='Income')),out=sum(exp);
 const by=k=>Object.entries(exp.reduce((o,x)=>(o[x[k]]=(o[x[k]]||0)+x.a,o),{}));return{list,inc,out,cats:by('c').sort((a,b)=>b[1]-a[1]),days:by('d').sort()}}
const prev=m=>{const[y,n]=m.split('-').map(Number);return new Date(Date.UTC(y,n-2,1)).toISOString().slice(0,7)};
function warning(){const out=month(day().slice(0,7)).out,p=d.budget?out/d.budget*100:0;return p>100?`You are over budget by ${rs(out-d.budget)}`:p>=80?`You have used ${Math.floor(p)}% of your budget`:''}
function form(){const x=edit||{k:'Expense',c:'Food',w:'UPI',d:day(),o:''};
 return card(`<b>${edit?'Edit':'Add'} transaction</b>${sel('k',['Expense','Income','Transfer'],x.k)}${inp('a','Amount ₹',edit?x.a/100:'')}
 ${x.k=='Transfer'?'<small>Choose the wallet the money leaves.</small>':sel('c',x.k=='Income'?['Pocket Money','Salary','Gift','Other']:d.cats,x.c)}
 ${sel('w',['UPI','Bank Transfer','Cash'],x.w)}${inp('dt','',x.d,'date')}${inp('o','Note (describe Other here)',x.o)}
 <label><input type="checkbox" id="p" style="width:auto"${x.p?' checked':''}> Paid from pocket money</label>${btn('Save transaction','add()')}${edit?btn('Cancel','edit=null;draw()','lav'):''}`)}
function changed(el){if(el.id=='k'){const keep={a:val('a'),o:val('o'),d:val('dt'),w:val('w')};edit=edit||{id:0};Object.assign(edit,{k:el.value,a:(paise(keep.a)||0),o:keep.o,d:keep.d,w:keep.w});draw()}else if(el.id[0]=='f'){f[el.id[1]]=el.value;results()}}
function add(){const a=paise(val('a')),dt=val('dt'),k=val('k');if(!a||!dt||dt>day())return toast('Enter a valid amount and a date up to today');
 const x={id:edit&&edit.id||Date.now(),k,a,c:k=='Transfer'?'Transfer':val('c'),w:val('w'),d:dt,o:val('o'),p:k=='Expense'&&$('p').checked};
 d.t=d.t.filter(y=>y.id!=x.id).concat(x);edit=null;save();toast(k=='Expense'&&warning()||'Saved')}
function results(){const list=month(pick).list.filter(x=>(!f.k||x.k==f.k)&&(!f.w||x.w==f.w)&&(!f.c||x.c==f.c)&&`${x.c} ${x.o} ${x.a/100}`.toLowerCase().includes(f.q.toLowerCase())).sort((a,b)=>b.d.localeCompare(a.d)||b.id-a.id);
 $('list').innerHTML=list.map(x=>card(row(x.d+', '+x.w,(x.k=='Income'?'+':x.k=='Expense'?'-':'⇄ ')+rs(x.a))+row(esc(x.c),esc(x.o))+btn('Edit',`startEdit(${x.id})`,'lav')+btn('Delete',`del(${x.id},this)`,'pink'))).join('')||card('No transactions match.')}
function startEdit(id){edit={...d.t.find(x=>x.id==id)};tab='Home';draw();scrollTo(0,0)}
function del(id,b){if(b.textContent=='Delete')return b.textContent='Tap again to delete';d.t=d.t.filter(x=>x.id!=id);if(edit&&edit.id==id)edit=null;save()}
const picker=()=>`<input type="month" aria-label="Month" value="${pick}" onchange="pick=this.value||pick;draw()">`;
const money=(label,key)=>row(label,rs(d[key]))+inp(key,label+' ₹')+btn('Save',`setMoney('${key}')`);
function setMoney(k){const v=paise(val(k));if(v===null)return toast('Enter a valid amount');d[k]=v;save()}
const views={
Home(){const now=day(),m=month(now.slice(0,7)),b=bal(d.t),got=d.t.filter(x=>x.k=='Income'&&x.c=='Pocket Money'),used=d.t.filter(x=>x.p),w=warning();
 return `<h2>${d.name?'Hi, '+esc(d.name):'Hi there'}</h2>`+(w&&card(w,'pink'))+card(`Total money<br><b class="big">${rs(b.bank+b.cash)}</b>${row('Bank balance',rs(b.bank))+row('Cash wallet',rs(b.cash))}`,'sage')+form()
 +card(`<b>This month (${pick.length&&now.slice(0,7)})</b>${row('Income',rs(m.inc))+row('Expenses',rs(m.out))+row('Savings',rs(m.inc-m.out))+row('Daily average',rs(Math.round(m.out/+now.slice(8))))}`)
 +card(`<b>Pocket money</b>${row('Received',rs(sum(got)))+row('Spent',rs(sum(used)))+row('Remaining',rs(sum(got)-sum(used)))}${got.concat(used).sort((a,b)=>b.d.localeCompare(a.d)).slice(0,10).map(x=>row(x.d+' '+esc(x.c),(x.p?'-':'+')+rs(x.a))).join('')}`,'lav')},
Transactions(){return picker()+`<input placeholder="Search" value="${esc(f.q)}" oninput="f.q=this.value;results()">`+sel('fk',['Income','Expense','Transfer'],f.k,'All types')+sel('fw',['UPI','Bank Transfer','Cash'],f.w,'All payment methods')+sel('fc',[...new Set(month(pick).list.map(x=>x.c))],f.c,'All categories')+'<div id="list"></div>'},
Reports(){const m=month(pick),p=month(prev(pick)),c=bal(d.t.filter(x=>x.d.slice(0,7)<=pick)),top=[...m.days].sort((a,b)=>b[1]-a[1])[0],big=Math.max(m.inc,m.out,1);let at=0;
 const stops=m.cats.map(([,v],i)=>`${COL[i%8]} ${at}% ${at+=v/m.out*100}%`).join();
 return picker()+card(row('Income',rs(m.inc))+`<div class="bar" style="width:${m.inc/big*100}%"></div>`+row('Expenses',rs(m.out))+`<div class="bar" style="width:${m.out/big*100}%"></div>`+row('Savings',rs(m.inc-m.out))+row('Closing bank',rs(c.bank))+row('Closing cash',rs(c.cash)))
 +card('<b>Spending by category</b>'+(m.out?`<div class="pie" style="background:conic-gradient(${stops})"></div>`:'<p>No expenses yet.</p>')+m.cats.map(([n,v],i)=>row(`<span style="color:${COL[i%8]}">●</span> ${esc(n)}${i?'':' (highest)'}`,rs(v))).join(''))
 +card('<b>Daily spending</b>'+(top?row('Highest day: '+top[0],rs(top[1])):'')+`<div class="days">${m.days.map(([n,v])=>`<div><i style="height:${v/top[1]*110+3}px"></i>${n.slice(8)}</div>`).join('')}</div>`)
 +card(`<b>Compared with ${prev(pick)}</b>`+row('Income change',rs(m.inc-p.inc))+row('Expense change',rs(m.out-p.out))+row('Savings change',rs(m.inc-m.out-p.inc+p.out)))},
Budget(){const out=month(day().slice(0,7)).out,w=warning();return (w&&card(w,'pink'))+card(row('Spent this month',rs(out))+(d.budget?row('Used',Math.round(out/d.budget*100)+'%')+`<div class="bar" style="width:${Math.min(out/d.budget*100,100)}%"></div>`+row('Left',rs(d.budget-out)):'')+money('Monthly budget','budget'))},
Profile(){return card(inp('nm','Your name',d.name||'')+btn('Save name',"d.name=val('nm');save()")+btn('Switch light / dark',"d.theme=d.theme=='dark'?'light':'dark';save()",'lav'),'lav')
 +card(money('Opening bank','bank')+money('Opening cash','cash'))
 +card('<b>Reconcile bank</b>'+row('Calculated balance',rs(bal(d.t).bank))+inp('act','Actual bank balance ₹')+btn('Check difference','reconcile()')+'<div id="diff"></div>')
 +card('<b>Categories</b>'+d.cats.map((c,i)=>c=='Other'?'':`<input value="${esc(c)}" aria-label="Category" onchange="rename(${i},this.value.trim())">`+btn('Delete '+esc(c),`remove(${i},this)`,'pink')).join('')+inp('new','New category')+btn('Add category','addCat()'))
 +card('<b>App lock</b>'+inp('pin','New PIN (4 to 6 digits)','','password')+btn('Turn on lock','setPin()')+btn('Turn off lock',"delete d.pin;save();toast('Lock is off')",'lav'))+btn('Export data (CSV)','exportCsv()')}};
function reconcile(){const a=paise(val('act'));if(a===null)return toast('Enter a valid amount');const diff=a-bal(d.t).bank;$('diff').innerHTML=row('Actual balance',rs(a))+row('Difference',rs(diff))+btn('Adjust opening balance to match',`d.bank+=${diff};save()`)}
const taken=n=>!n||d.cats.some(c=>c.toLowerCase()==n.toLowerCase());
function addCat(){const n=val('new');if(taken(n))return toast('Enter a new category name');d.cats.push(n);save()}
function move(old,n){d.t.forEach(x=>{if(x.k=='Expense'&&x.c==old)x.c=n})}
function rename(i,n){if(taken(n)){draw();return toast('Use a new, unique name')}move(d.cats[i],n);d.cats[i]=n;save()}
function remove(i,b){if(!b.dataset.ok){b.dataset.ok=1;return b.textContent='Tap again. Expenses move to Other'}move(d.cats[i],'Other');d.cats.splice(i,1);save()}
const hash=async s=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))].join('.');
async function setPin(){if(!/^\d{4,6}$/.test(val('pin')))return toast('PIN must be 4 to 6 digits');d.pin=await hash(val('pin'));save();toast('Lock is on')}
async function unlock(){if(await hash(val('code'))==d.pin){locked=false;draw()}else toast('Wrong PIN')}
function exportCsv(){const q=v=>`"${String(v).replace(/^([=+\-@])/,"'$1").replace(/"/g,'""')}"`;
 const rows=[['date','type','amount','category','method','note','pocket'],...d.t.map(x=>[x.d,x.k,x.a/100,x.c,x.w,x.o,x.p?'yes':'no']),['Opening bank',d.bank/100],['Opening cash',d.cash/100]];
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([rows.map(r=>r.map(q).join(',')).join('\n')],{type:'text/csv'}));a.download='paisalens.csv';a.click()}
function draw(){document.documentElement.dataset.theme=d.theme||'light';
 if(locked){$('n').innerHTML='';$('m').innerHTML=card('<b>PaisaLens is locked</b>'+inp('code','PIN','','password')+btn('Unlock','unlock()'));return}
 $('m').innerHTML=views[tab]();if(tab=='Transactions')results();
 $('n').innerHTML=Object.keys(views).map(x=>btn(x,`tab='${x}';draw()`,x==tab?'on':'')).join('')}
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(d.pin){locked=true;edit=null;draw()}}else if(!locked&&tab=='Home'&&!edit&&!val('a'))draw()});
if('serviceWorker' in navigator&&location.protocol=='https:')navigator.serviceWorker.register('sw.js');
draw();
