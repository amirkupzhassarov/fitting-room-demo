'use strict';
const $=id=>document.getElementById(id);
const cases={
 delivery:['Delivery promises','Will it arrive<br>on time?','The store says three days. The supplier needs nine. See which delivery estimates need a second look.','Store','Supplier','Stage new estimate'],
 feed:['Shopping feed audit','One lamp.<br>Two prices.','The ad says £89. The store says £99. Catch price and stock differences before the next upload.','Advertised','Storefront','Stage correction'],
 variants:['Marketplace preflight','Find the<br>missing SKU.','One lamp is missing, one stool is listed twice and a vase has no colour. Repair the file before it goes live.','Export rows','Expected','Stage repair'],
 events:['Webhook recovery','Paid once.<br>Even on retry.','Retry a failed delivery, then replay the batch. Watch the order ledger to see which events actually change a balance.','Event amount','Order ledger','Retry delivery']
};
const key=new URLSearchParams(location.search).get('case');
const mode=Object.hasOwn(cases,key)?key:'delivery',pay=mode==='events',cfg=cases[mode];
document.querySelectorAll('nav a')[Object.keys(cases).indexOf(mode)].setAttribute('aria-current','page');
$('sub').textContent=cfg[0]+' / fictional data';
document.title='Relay / '+cfg[0];
document.querySelector('h1').innerHTML=cfg[1];
$('intro').textContent=cfg[2];
$('advanced').href='relay.html?view='+(pay?'payments':'catalog');
const items=[
 ['LN-201','Arc lamp','Moss',3,9,8900,9900,4,4],
 ['ST-402','Low stool','Clay',5,8,7400,7400,8,0],
 ['VS-233','Bud vase','Sand',2,2,4200,4200,3,3],
 ['LT-031','Arc lamp','Ink',7,12,9900,8900,0,5],
 ['ST-403','Low stool','Oak',4,4,8400,8400,6,6],
 ['VS-234','Bud vase','Chalk',5,5,4200,4200,1,1]
];
const gbp=n=>'£'+(n/100).toFixed(2),usd=n=>'$'+(n/100).toFixed(2);
let changed,ledger,rows,current,base,log;
function compare(){
 const outgoing=[items[1],items[1],[items[2][0],items[2][1],''],...items.slice(3)];
 return items.map(([id,name,colour,a,b,p,q,s,t],i)=>{
  const found=outgoing.filter(r=>r[0]===id);
  const problem=!found.length?'Missing':found.length>1?'Duplicate':!found[0][2]?'No colour':'';
  const offer=(price,stock)=>gbp(price)+' · '+(stock?'In stock':'Sold out');
  let [from,to,flag,why]=mode==='delivery'?[a+' days',b+' days',a===b?'':'+'+(b-a)+' days','The supplier needs '+(b-a)+' extra days to dispatch. Match the listing to the latest estimate.']:
  mode==='feed'?[offer(p,s),offer(q,t),p!==q&&!!s!==!!t?'Price + stock':p!==q?'Price':!!s!==!!t?'Stock':'','The listing and store disagree. Use the storefront snapshot as the source for this feed.']:
  [found.length+' × '+(found[0]?.[2]||'—'),'1 × '+colour,problem,({Missing:'This SKU is absent. Add one row from the catalogue.',Duplicate:'Two identical rows use this SKU. Keep just one.','No colour':'The destination requires colour. Copy it from the matching source SKU.'})[problem]];
  const fixed=changed.has(i);
  return {id,name:name+' / '+colour,from,to,flag:fixed?'Staged':flag||'Match',action:!!flag&&!fixed,why:fixed?'Correction staged locally. The original stays visible for review.':flag?why:'The source and destination match. No edit needed.',fixed};
 })
}
function processBatch(batch){
 const result=Relay.processPayments(batch,ledger);
 log.push(...result);
 rows=result.map((r,i)=>({id:r.id,name:r.order+' / '+r.type,from:'$'+batch[i].amount,to:ledger.orders[r.order]?.status||'No order',flag:r.status,why:r.reason,action:r.status==='retry',held:['rejected','conflict'].includes(r.status)}));
 current=Math.max(0,rows.findIndex(r=>r.action));
}
function init(){
 changed=new Set();ledger=Relay.createPayments();log=[];current=0;
 if(pay)processBatch(Relay.samples.payments);else rows=compare();
 base=rows.filter(r=>r.action).length;
 $('list').scrollTop=0;
 draw(pay?'One delivery failed. Retry it and inspect the ledger.':'Select a row to compare both sources.');
}
function chart(){
 const orders=Object.entries(ledger.orders);
 const total=orders.reduce((n,[,v])=>n+(v.status==='paid'?v.amount:0),0);
 const pending=rows.filter(r=>r.action).length;
 const title=pay?'Net paid · USD':mode==='delivery'?'Dispatch time · days':mode==='feed'?'Feed agreement':'Variant coverage';
 const metric=pay?usd(total):mode==='delivery'?'+'+Math.max(0,...items.map((r,i)=>changed.has(i)?0:r[4]-r[3]))+'d max':(rows.length-pending)+' / '+rows.length;
 const channel=rows.map((r,i)=>{
  const x=(i%3)*145,y=Math.floor(i/3)*54+4,c=r.action?'#a64400':'#0071e3';
  return '<g transform="translate('+x+' '+y+')"><rect width="137" height="48" rx="6" fill="#e9edf5"/><text x="10" y="18">'+r.id+'</text><text x="10" y="38" fill="'+c+'">'+r.flag+'</text></g>'
 }).join('');
 const audit=mode==='feed'&&rows.map((r,i)=>{
  const x=3+i*72, h=12+items[i][6]*.006, a=12+(r.action?items[i][5]:items[i][6])*.006;
  return '<rect x="'+x+'" y="'+(80-a)+'" width="25" height="'+a+'" rx="4" fill="'+(r.action?'#f89a45':'#0071e3')+'"/><rect x="'+(x+28)+'" y="'+(80-h)+'" width="25" height="'+h+'" rx="4" fill="#b6d9fd"/><text x="'+x+'" y="101">'+r.id+'</text>'
 }).join('');
 const graphic=mode==='feed'?audit:mode==='variants'?channel:pay?orders.map(([id,v],i)=>'<text x="0" y="'+(23+i*35)+'">'+id+'</text><rect x="90" y="'+(14+i*35)+'" width="'+(v.amount/80)+'" height="8" rx="4" fill="'+(v.status==='paid'?'#0071e3':'#9298a4')+'"/><text text-anchor="end" x="427" y="'+(23+i*35)+'">'+usd(v.amount)+' · '+v.status+'</text>').join(''):
 rows.map((r,i)=>{
  const x=3+i*72, h=mode==='delivery'?items[i][4]*6:67;
  const level=mode==='delivery'?(r.action?items[i][3]*6:h):r.action?0:h;
  return '<rect x="'+x+'" y="'+(80-h)+'" width="57" height="'+h+'" rx="4" fill="#f89a45"/><rect x="'+x+'" y="'+(80-level)+'" width="57" height="'+level+'" rx="4" fill="#0071e3"/><text x="'+x+'" y="101">'+r.id+'</text>'
 }).join('');
 $('figure').innerHTML='<div class="key"><small>'+title+'</small><strong>'+metric+'</strong></div><svg aria-hidden="true" viewBox="0 0 430 116" fill="#303038" font-family="monospace" font-size="14">'+graphic+'</svg><div class="key">'+(pay?orders.length+' distinct orders · '+log.length+' deliveries':mode==='delivery'?'Blue shows dispatch time · Orange shows delay':mode==='variants'?'One row per SKU · Colour required':'Ad vs store price · Orange flags price or stock')+'</div>';
}
function draw(message){
 chart();
 const focus=rows[current], pending=rows.filter(r=>r.action).length;
 $('summary').textContent=pay?rows.length+' events · '+rows.filter(r=>r.held).length+' held':pending+' to review · '+changed.size+' staged';
 $('list').innerHTML=rows.map((r,i)=>'<button aria-pressed="'+(i===current)+'" data-i="'+i+'"><span class="ico">'+miniature(i,pay,'row'+i)+'</span><span>'+r.name+'<small>'+r.id+'</small></span><span class="badge '+(r.action||r.held?'':'ok')+'">'+r.flag+'</span></button>').join('');
 $('detail').innerHTML='<div class="product">'+miniature(current,pay,'large')+'</div><small>'+focus.id+' / '+focus.flag+'</small><h3>'+focus.name+'</h3><div class="pair"><div><small>'+cfg[3]+'</small><b>'+focus.from+'</b></div><div><small>'+cfg[4]+'</small><b>'+focus.to+'</b></div></div><p>'+focus.why+'</p>'+(focus.action||focus.fixed?'<button id="act">'+(focus.fixed?'Undo change':cfg[5])+' →</button>':'');
 if($('act'))$('act').onclick=()=>{
  if(pay){processBatch(Relay.samples.payments.filter(e=>e.event===focus.id));draw('Retry complete. Replay the full batch to check for duplicates.');return}
  if(focus.fixed)changed.delete(current);else changed.add(current);
  rows=compare();draw(focus.fixed?'Change undone.':focus.id+' staged. Export the report to review the proposed values.');
 };
 $('note').textContent=message;
 $('next').textContent=pay?'Replay batch →':pending?'Stage all '+pending+' changes →':'Download changes ↓';
}
$('list').onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 current=Number(b.dataset.i);draw('Inspect the decision or choose another record.');
 $('list').children[current].focus({preventScroll:true});
};
$('next').onclick=()=>{
 if(pay){processBatch(Relay.samples.payments);draw(rows.filter(r=>r.flag==='processed').length+' new writes. Repeated events leave the balance unchanged.');return}
 if(changed.size===base)return save(true);
 rows.forEach((r,i)=>{if(r.action)changed.add(i)});rows=compare();draw('All corrections staged locally. Select any staged row to undo it.');
};
function save(changesOnly){
 const corrected=items.filter((_,i)=>changed.has(i));
 const patches=mode==='delivery'?[['sku','dispatch_days'],...corrected.map(r=>[r[0],r[4]])]:
  mode==='feed'?[['sku','price_gbp','availability'],...corrected.map(r=>[r[0],(r[6]/100).toFixed(2),r[8]?'in_stock':'out_of_stock'])]:
  [['sku','product','colour'],...corrected.map(r=>r.slice(0,3))];
 const lines=changesOnly?patches:pay?[['event','order','status','reason'],...log.map(r=>[r.id,r.order,r.status,r.reason])]:[['sku','variant',cfg[3],cfg[4],'decision'],...rows.filter(r=>!changesOnly||r.fixed).map(r=>[r.id,r.name,r.from,r.to,r.flag])];
 const csv=lines.map(line=>line.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'}));a.download='relay-'+mode+(changesOnly?'-changes':'-report')+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500);
}
$('save').onclick=()=>save(false);$('reset').onclick=init;init();
