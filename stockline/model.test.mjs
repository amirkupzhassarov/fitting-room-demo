import test from 'node:test';
import assert from 'node:assert/strict';
import {forecast} from './dist/model.js';

const run = options => forecast({ opening:160, demand:8, arrival:10, quantity:120, enabled:true, days:30, ...options });
test('opening day and default projection', () => {
  const plan = run();
  assert.equal(plan.points.length,31);
  assert.deepEqual(plan.points[0],{day:0,stock:160,lost:0});
  assert.equal(plan.closing,40);
  assert.equal(plan.firstRisk,undefined);
});
test('exact threshold stays safe', () => assert.equal(run({opening:40,demand:10}).firstRisk,2));
test('delivery before sales, including the last day', () => {
  assert.deepEqual(run({opening:0,days:1,arrival:1,quantity:8}).points[1],{day:1,stock:0,lost:0});
});
test('no shipment and out-of-window shipment are equivalent', () => {
  assert.deepEqual(run({enabled:false,days:14}),run({arrival:15,days:14}));
});
test('late receipt cannot undo a missed sale', () => {
  const plan = run({arrival:25});
  assert.equal(plan.lost,32);
  assert.equal(plan.closing,72);
  assert.equal(plan.firstRisk,17);
});
test('inventory balance for every day across 216 scenarios', () => {
  for (const opening of [96,160,225]) for (const demand of [1,8,17,24])
  for (const arrival of [1,14,30]) for (const quantity of [0,120,300])
  for (const enabled of [true,false]) {
    const {points}=run({opening,demand,arrival,quantity,enabled});
    for(const {stock,day,lost} of points){
      assert.ok(stock>=0);
      assert.equal(stock,opening+(enabled && arrival<=day?quantity:0)-demand*day+lost);
    }
  }
});
