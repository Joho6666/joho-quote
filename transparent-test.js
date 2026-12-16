const assert = require('node:assert/strict');
const m = require('./joho-quote/main');
for (const fee of [0, 2.35]) for (const budget of [1, 5000]) {
  const d = m.normalize({service:'论文辅导',hours:9,rate:65,factor:1.1,revisionHours:0,revisions:2,fee,commission:3.7,tax:1.3,rush:10,cost:23.55,discount:5,budget});
  const r = m.estimate(d), copy = m.transparentCopy(d,r);
  if (budget===1) { assert.equal(copy,''); continue; }
  const lines = copy.split(' = ¥')[1];
  const amounts = lines.replaceAll(',','').match(/^[0-9.]+|¥[0-9.]+/g);
  assert.equal(amounts.length,8);
  assert.equal(amounts.reduce((sum,x)=>sum+Math.round(Number(x.replace('¥',''))*100),0),r.recommended*100);
  assert.equal(r.deposit+r.balance,r.recommended);
  assert.doesNotMatch(copy,/底价|安全线/);
}
console.log('PASS transparent quotes and budget conflicts');
