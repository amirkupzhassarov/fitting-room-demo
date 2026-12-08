/* Independent portfolio demo. All integrations are simulated; processing is real and local. */
(function(root){
'use strict';
const clone=x=>JSON.parse(JSON.stringify(x));
const validId=x=>typeof x==='string' && /^[a-zA-Z0-9_-]{1,60}$/.test(x);
function cents(value){const s=String(value);if(!/^\d{1,8}(\.\d{1,2})?$/.test(s))throw Error('Use a non-negative amount with at most two decimal places.');const [a,b='']=s.split('.');return Number(a)*100+Number(b.padEnd(2,'0'));}
const money=n=>(n/100).toFixed(2);
const samples={
catalog:{store:[{sku:'OBJ-101',name:'Arc table lamp',price:'89.00',stock:12},{sku:'OBJ-102',name:'Linen cushion',price:'32.00',stock:18},{sku:'OBJ-103',name:'Stone vessel',price:'46.00',stock:7},{sku:'OBJ-104',name:'Oak side table',price:'210.00',stock:4},{sku:'OBJ-105',name:'Woven throw',price:'72.00',stock:9}],supplier:[{sku:'OBJ-101',price:'92.00',stock:8},{sku:'OBJ-102',price:'32.00',stock:18},{sku:'OBJ-103',price:'44.00',stock:0},{sku:'OBJ-104',price:'21.00',stock:4},{sku:'OBJ-106',price:'59.00',stock:6},{sku:'OBJ-107',price:'42.00',stock:-2},{sku:'OBJ-108',price:'15.00',stock:3},{sku:'OBJ-108',price:'17.00',stock:3}]},
payments:[{event:'evt_001',order:'ORD-4101',type:'paid',amount:'129.00',currency:'USD'},{event:'evt_002',order:'ORD-4102',type:'paid',amount:'84.00',currency:'USD',failOnce:true},{event:'evt_001',order:'ORD-4101',type:'paid',amount:'129.00',currency:'USD'},{event:'evt_003',order:'ORD-4103',type:'paid',amount:'65.00',currency:'USD'},{event:'evt_004',order:'ORD-4103',type:'refunded',amount:'65.00',currency:'USD'},{event:'evt_005',order:'ORD-4104',type:'paid',amount:'-20.00',currency:'USD'},{event:'evt_006',order:'ORD-4105',type:'refunded',amount:'30.00',currency:'USD'}],
leads:[{id:'L-101',name:'Alex Morgan',email:'alex@example.com',company:'North Studio',service:'website',budget:4500,message:'We need to replace our old services website.'},{id:'L-102',name:'Sam Lee',email:'sam@example.com',company:'Example Retail',service:'automation',budget:1800,message:'Reconcile supplier prices with our catalogue.'},{id:'L-103',name:'Alex Morgan',email:'ALEX@example.com',company:'North Studio',service:'website',budget:4500,message:'Following up on my website request.'},{id:'L-104',name:'Robin Wells',email:'robin@example.com',company:'Fictional Co',service:'app',budget:12000,message:'Build a customer operations dashboard.'},{id:'L-105',name:'Jamie',email:'not-an-email',company:'Sample Store',service:'automation',budget:900,message:'Connect our daily reports.'},{id:'L-106',name:'Taylor Brook',email:'taylor@example.com',company:'Field Studio',service:'website',budget:300,message:'A small landing page update.'}]
};
function reconcile(data,threshold=25){
if(!data||!Array.isArray(data.store)||!Array.isArray(data.supplier))throw Error('Expected an object with store and supplier arrays.');
if(!Number.isFinite(threshold)||threshold<0||threshold>100)throw Error('Threshold must be between 0 and 100.');
if(data.store.length+data.supplier.length>10000)throw Error('Demo limit: 10,000 total rows.');
const base=new Map(), counts=new Map();
for(const r of data.store){if(!r||!validId(r.sku)||base.has(r.sku)||!Number.isSafeInteger(r.stock)||r.stock<0)throw Error('Store requires unique SKUs and non-negative integer stock.');cents(r.price);base.set(r.sku,r);}
for(const r of data.supplier){if(r&&validId(r.sku))counts.set(r.sku,(counts.get(r.sku)||0)+1);}
const rows=data.supplier.map(r=>{let old=r&&base.get(r.sku);const row={sku:r?.sku||'—',name:old?.name||'Unmatched item',before:old?`$${old.price} · ${old.stock} units`:'Not in store',after:r?`$${r.price} · ${r.stock} units`:'—',status:'review',reason:'',patch:null};
try{if(!r||!validId(r.sku))throw Error('Missing or invalid SKU.');if(counts.get(r.sku)>1)throw Error('Duplicate supplier SKU. Both rows are held for review.');const next=cents(r.price);if(!Number.isSafeInteger(r.stock)||r.stock<0)throw Error('Stock must be a non-negative integer.');if(!old)throw Error('SKU is not in the store. Review before creating a product.');const prev=cents(old.price);if(prev===next&&old.stock===r.stock){row.status='unchanged';row.reason='Price and stock already match.';return row;}const delta=prev===0?(next===0?0:Infinity):Math.abs(next-prev)/prev*100;if(delta>threshold)throw Error(`Price change exceeds the ${threshold}% guardrail.`);row.status='ready';row.reason=next!==prev?'Validated price and stock update.':'Validated stock update.';row.patch={sku:r.sku,price:money(next),stock:r.stock};}catch(e){row.reason=e.message;}return row;});
for(const [sku,r]of base)if(!counts.has(sku))rows.push({sku,name:r.name,before:`$${r.price} · ${r.stock} units`,after:'No supplier row',status:'review',reason:'Missing from supplier feed; original preserved.',patch:null});
return rows;
}
function createPayments(){return {events:Object.create(null),orders:Object.create(null),attempts:Object.create(null)};}
function processPayments(input,state){
if(!Array.isArray(input)||input.length>5000)throw Error('Expected an array of at most 5,000 events.');
return input.map(e=>{const row={id:e?.event||'—',order:e?.order||'—',type:e?.type||'—',status:'rejected',reason:''};try{
if(!e||!validId(e.event)||!validId(e.order))throw Error('Valid event and order IDs are required.');
if(!['paid','refunded'].includes(e.type)||e.currency!=='USD')throw Error('Demo supports paid/refunded events in USD.');
const amount=cents(e.amount);if(amount===0)throw Error('Amount must be greater than zero.');
const key=JSON.stringify([e.order,e.type,amount,e.currency]);
if(state.events[e.event]){row.status=state.events[e.event]===key?'duplicate':'conflict';row.reason=row.status==='duplicate'?'Already processed. No second write.':'Event ID reused with different data; no write.';return row;}
state.attempts[e.event]=(state.attempts[e.event]||0)+1;
if(e.failOnce===true&&state.attempts[e.event]===1){row.status='retry';row.reason='Simulated temporary destination failure. Safe to retry.';return row;}
const order=state.orders[e.order];
if(e.type==='refunded'&&(!order||order.status!=='paid'||order.amount!==amount))throw Error('No matching paid order for this full refund.');
if(e.type==='paid'&&order)throw Error('Order already exists. Manual review required.');
state.orders[e.order]={status:e.type,amount,currency:e.currency};state.events[e.event]=key;row.status='processed';row.reason=e.type==='paid'?'Order marked paid in the local ledger.':'Full refund recorded in the local ledger.';
}catch(err){row.reason=err.message;}return row;});
}
function routeLeads(input,minBudget=1000){
if(!Array.isArray(input)||input.length>5000)throw Error('Expected an array of at most 5,000 enquiries.');
if(!Number.isFinite(minBudget)||minBudget<0)throw Error('Minimum budget must be non-negative.');
const seen=new Set();return input.map(l=>{const row={id:l?.id||'—',name:l?.name||'Unknown',company:l?.company||'—',email:String(l?.email||'').trim().toLowerCase(),service:l?.service||'—',status:'review',owner:'Unassigned',reason:'',draft:''};
if(!l||!validId(l.id)||typeof l.name!=='string'||!l.name.trim()||!/^\S+@[^\s@]+\.[^\s@]+$/.test(row.email)||!Number.isFinite(l.budget)||l.budget<0){row.reason='Missing name/ID, invalid email or invalid budget.';return row;}
if(!['website','automation','app'].includes(l.service)){row.reason='Unknown service. Route manually.';return row;}
if(seen.has(row.email)){row.status='duplicate';row.reason='Same normalized email in this batch; no second task.';return row;}seen.add(row.email);
row.status=l.budget>=minBudget?'qualified':'nurture';row.owner=l.service==='automation'?'Operations':l.service==='app'?'Product':'Web studio';row.reason=row.status==='qualified'?'Valid contact and budget meets the routing rule.':'Valid contact; scope and budget need a conversation.';
row.draft=`Hi ${l.name.trim().split(/\s+/)[0]},\n\nThanks for your ${l.service} enquiry. Could you share your current workflow, the main problem and the outcome you need? We can then agree a small first stage, price and timeline.\n\nBest,\nThe team`;
return row;});
}
const api={samples,clone,cents,money,reconcile,createPayments,processPayments,routeLeads};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.Relay=api;
})(typeof window==='undefined'?globalThis:window);
