from pathlib import Path
import json
p=Path('joho-quote');g=json.loads((p/'ghost.json').read_text());g.update(version='3.0.0',releaseNotes='新增分业务增量计价、修改工时、套餐和预算反推，过滤过期行情。增加退款、坏账、实付成本、复购和经营复盘。');a=g['tools'][0]['parameters']['properties'];g['tools'][0]['description']+=' 工时含首轮修改。增量按模板以外的额外数量计算。返回套餐试算及预算工时上限。';
for k,t in dict(extraA='新增量 A：论文千字、毕设模块、小结千字、工作流节点、视频分钟、电路元件、小程序页面、销售系统流程、软件模块、Agent 知识库、Skill 规则',extraB='新增量 B：论文统计、毕设环境、小结图表、工作流接口、视频镜头、电路扫描组、小程序接口、销售系统接口、软件接口、Agent 工具、Skill 脚本',extraC='新增量 C：论文深改章节、毕设联调、资料组、工作流异常分支、特效镜头、电路波形、小程序部署、销售报表、软件部署、评测组或测试组',revisionHours='首轮以外每轮小时数，填 0 表示已计入基准工时').items():a[k]={'type':'number','minimum':0,'description':t}
a['marketResults']['items']['properties']['published_date']={'type':'string','description':'原文发布日期 YYYY-MM-DD，未知请留空'}
(p/'ghost.json').write_text(json.dumps(g,ensure_ascii=False,indent=2));f=p/'main.js';s=f.read_text();s=s.replace('const defaults = {','''const workloads={
 '论文辅导':['千字','统计分析项','深改章节',.3,2,.8,.5,'引用与格式复核'],
 '毕设调试':['功能模块','环境配置','联调场景',2,1,1.5,1,'部署演示'],
 '小结/课程作业':['千字','图表','资料组',.4,.3,.5,.25,'版式复核'],
 '工作流开发':['流程节点','接口','异常分支',.4,1.5,.5,1,'运维交接'],
 '视频制作':['成片分钟','镜头','特效镜头',1,.1,.6,.75,'竖版适配'],
 '电路仿真':['元件','参数扫描组','波形分析项',.1,.8,.4,.75,'参数对照表'],
 '小程序开发':['页面','接口','部署环境',2,1,1.5,1,'上线协助'],
 '销售系统开发':['业务流程','接口','报表',2,1.5,1,1,'操作培训'],
 '软件开发':['模块','接口','部署环境',2,1.5,2,1,'交付培训'],
 'Agent 搭建':['知识库','工具','评测组',1,1.5,.5,.5,'使用培训'],
 'Skill 定制':['规则','脚本','测试组',.2,1,.5,.5,'安装演示']}
function workload(service){return workloads[service]||['任务','接口','交付项',1,1,1,.5,'交付讲解']}
function increments(d){const w=workload(d.service);return round(d.extraA*w[3]+d.extraB*w[4]+d.extraC*w[5]+Math.max(0,d.revisions-1)*d.revisionHours)}
const defaults = {extraA:0,extraB:0,extraC:0,revisionHours:.5,''').replace('const p = SERVICE_PRESETS[s];','const p = SERVICE_PRESETS[s];d.revisionHours=workload(s)[6];').replace('factor: 10,','extraA:10000,extraB:10000,extraC:10000,revisionHours:100,factor: 10,');s=s.replace('function estimate(d) {\n  const labor = round(d.hours * d.rate * d.factor),','''function estimate(d) {
  const extraHours=increments(d),totalHours=round(d.hours+extraHours),labor=round(totalHours*d.rate*d.factor),''').replace('    labor,\n    rush,','    extraHours,totalHours,labor,\n    rush,');s=s.replace('    d.scope ||', '''    ...['extraA','extraB','extraC'].map((k,i)=>d[k]?'增补'+workload(d.service)[i]+' × '+d[k]:''),
    d.scope ||''');s=s.replace('        inputs: d,','        inputs: d, options:offer(d),');i=s.index('function ledger(');j=s.index('function analyzeHistory',i);s=s[:i]+'''function offer(d){
 const w=workload(d.service),options=[]
 for(const [name,change] of [['基础',{revisions:Math.min(d.revisions,1),extraA:0,extraB:0,extraC:0}],['标准',{}],['增值',{hours:round(d.hours+1),revisions:d.revisions+1,scope:d.scope+'，另含一小时'+w[7]}]]){
 const next={...d,...change};if(name==='基础'&&!increments(d)&&d.revisions<=1)continue
 if(name!=='标准'){Object.assign(next,{low:'',high:'',source:''});if(next.promotion==='bundle')next.promotion='none'}
 try{const input=normalize(next),r=estimate(input);options.push({name,input,price:r.recommended,minimum:r.minSafe,copy:salesCopy(input,r)})}catch{}
 }
 let maxHours=null
 if(d.budget!==''){let lo=0,hi=1000000;while(lo<hi){const mid=Math.ceil((lo+hi)/2);let pass=false;try{pass=estimate({...d,hours:mid/100,low:'',high:''}).recommended!==null}catch{}if(pass)lo=mid;else hi=mid-1}maxHours=lo/100}
 return {options,maxHours,addon:w[7]}}
function ledger(v){
 const deal=num(v.deal||0,1e10),paid=num(v.paid||0,1e10),hours=num(v.actual||0,10000),refund=num(v.refund||0,1e10),bad=num(v.bad||0,1e10)
 if(paid>deal||refund>paid||bad>round(deal-paid))throw Error('收款不能超过成交额，退款不能超过收款，坏账不能超过未收余额')
 const direct=v.spent!=null&&v.spent!==''?num(v.spent):Number(v.d.cost||0),cost=round((hours?hours*v.d.rate:v.r.total-Number(v.d.cost||0))+direct),cash=round(paid-refund),due=round(deal-paid-bad),income=round(cash+due),charges=round(income*round((v.d.fee||0)+(v.d.tax||0)+(v.d.commission||0))/100)
 return {deal,paid:cash,due,hours,cost,direct,refund,bad,income,charges,profit:deal?round(income-charges-cost):v.spent!==''&&v.spent!=null||hours?round(-(hours*v.d.rate+Number(v.spent||0))):0}}
''' +s[j:];s=s.replace('    profit: 0,','    profit: 0,refund:0,bad:0,income:0,').replace('["paid", "due", "profit"]','["paid", "due", "profit","refund","bad","income"]').replace('v.d.scope === d.scope &&', '''v.d.scope?.replace(/\\s/g,'')===d.scope.replace(/\\s/g,'') && ['extraA','extraB','extraC','revisionHours'].every(k=>(v.d[k]??(k==='revisionHours'?workload(d.service)[6]:0))===d[k]) && !+v.refund && !+v.bad &&''').replace('v.d.cost) /','ledger(v).direct) /');s=s.replace('"行情依据",','"行情依据","退款","坏账","预计净收入","直接成本","成交日","失单原因","返工小时",').replace('        v.d.source,','        v.d.source,f.refund,f.bad,f.income,f.direct,v.closedDate,v.lost,v.rework,').replace('round((f.deal *','round((f.income *').replace('"实收",','"净收款",');s=s.replace('    SERVICE_PRESETS,','    SERVICE_PRESETS,offer,workload,screen,review,');f.write_text(s)
