// DEV40 commercial registry: deterministic shared browser/server reducer.
(function(root){ const factory=function commercialFactory(){
  const clone=x=>JSON.parse(JSON.stringify(x)), fail=m=>{throw Error("Economy: "+m)}, check=(x,m)=>{if(!x)fail(m)}, id=x=>typeof x==="string"&&/^[a-z0-9][a-z0-9_-]{0,99}$/.test(x), amount=x=>Number.isSafeInteger(x)&&x>=0, label=x=>typeof x==="string"&&x.trim().length>0&&x.length<=600;
  function seed(state,base){
    const l=clone(base);
    if(l.commercial)return l;
    const history=new Map((state.chronicle||[]).map(c=>[c.turn,c.text||""]));
    const established=state.preset==="one-piece"&&state.pc?.name==="King D. Kairo"&&state.turnCount>=195&&/independent treasury/i.test(history.get(153)||"")&&/bought Hajjar.s well/i.test(history.get(160)||"")&&/fifteen percent/i.test(history.get(181)||"")&&/three-million-berry expansion budget/i.test(history.get(195)||"");
    if(!established)return l;
    l.version=2;
    l.commercial={version:1,organizations:[{id:"sovereign-trading",name:"Sovereign Trading Company",owner:"pc",manager:"nadira-sahl",reviewer:"cabaji",authority:"Operations within approved budgets; expansion proposals require captain approval",license:{issuer:"nanohana-reeve",day:292,durationDays:365,pricePerCask:700,crownLevyBps:200},managementTerms:{monthlySalary:500000,netProfitShareBps:500,sourceTurns:[152,153,158,159]},assets:[{id:"nanohana-yard-lease",kind:"lease",status:"confirmed",historicalCost:470000,sourceTurn:157},{id:"hajjar-well",kind:"well",status:"confirmed",historicalCost:8000000,sourceTurn:160}],metrics:{day:309,productionBarrelsPerDay:400,distributionBarrelsPerDay:90,projectedDistribution:250,reportedGross:482000,reportedExpenses:191000,reportedNet:291000,sourceTurn:192},expansion:{approved:3000000,day:309,sourceTurn:195,status:"authorized"}}],contracts:[{id:"rain-dinners-freight",carrierOwner:"pc",counterparty:"crocodile",status:"active",sourceTurn:181,day:306,shareBps:1500,basis:"net",portFeesPayer:"counterparty",bribesPayer:"counterparty",individualApproval:true,riskFeeRequired:true,manifestRequired:true,agentIntroductionDueDay:335,carrier:"Sovereign"}],shipments:[{id:"rain-dinners-first-cargo",contractId:"rain-dinners-freight",status:"offered",sourceTurn:192,crates:11,origin:"Dry riverbed east of Rainbase",destination:"Nanohana",nature:null,declaredValue:null,projectedNet:null,expenses:null,riskFee:null}],reports:[{id:"stc-opening-report-192",organization:"sovereign-trading",turn:192,gross:482000,expenses:191000,net:291000,status:"reported-not-cash-reconciled",note:"Expense overlap with earlier owner-paid startup costs is unresolved; do not book report twice or assume net equals available cash."}],unallocated:[],operationIds:[],migration:{throughTurn:195,sourceTurns:[149,152,153,157,158,159,160,181,192,195],note:"Historical imports do not mutate current protagonist cash. Earlier startup payments and reported trading net are distinct evidence, not a second charge."}};
    l.accounts.push({id:"stc-operating",label:"Sovereign Trading Company operating treasury",organization:"sovereign-trading",opening:null,balance:null,status:"awaiting-cash-reconciliation"},{id:"stc-expansion",label:"Sovereign Trading Company restricted expansion fund",organization:"sovereign-trading",opening:0,balance:3000000,status:"confirmed-funding"});
    l.transactions.push({id:"legacy-stc-157-yard",turn:157,from:"pc",to:"external-yard-lessor",amount:470000,historical:true,evidence:"Chapter 157: yard lease arrears and transfer paid."},{id:"legacy-stc-157-cooper",turn:157,from:"pc",to:"external-cooper",amount:1050000,historical:true,evidence:"Chapter 157: six hundred casks, half down."},{id:"legacy-stc-157-carriers",turn:157,from:"pc",to:"external-carriers",amount:216000,historical:true,evidence:"Chapter 157: eighteen donkey men, ten days advance."},{id:"legacy-stc-160-well",turn:160,from:"pc",to:"external-well-seller",amount:8000000,historical:true,evidence:"Chapter 160: verified purchase of Hajjar's well."},{id:"legacy-stc-195-expansion",turn:195,from:"pc",to:"stc-expansion",amount:3000000,historical:true,evidence:"Chapter 195: approved funding and committed personal cash deduction."});
    return l;
  }
  function resolve(state,patch,prose,turn,base){
    const l=seed(state,base), ops=patch.commerce;
    if(!l.commercial&&ops===undefined)return l;
    if(!l.commercial){check(Array.isArray(ops)&&ops.length===0,"Commercial registry not initialized");return l;}
    const c=l.commercial, has=(a,k)=>a.some(x=>x.id===k), get=(a,k)=>a.find(x=>x.id===k);
    check(ops===undefined||Array.isArray(ops)&&ops.length<=64,"Invalid commerce operations");
    let pcDelta=0,pcTouched=false,pcBalance=state.pc.money;
    const currentDelta=patch.pc?.moneyChange??0;
    check(Number.isSafeInteger(currentDelta),"Invalid protagonist cash delta");
    function post(op,from,to,n,reason){
      check(id(from)&&id(to)&&from!==to&&amount(n)&&n>0,"Invalid transfer");
      const debit=get(l.accounts,from),credit=get(l.accounts,to);
      check(from==="pc"||debit||from.startsWith("external-"),"Unknown debit account");
      check(to==="pc"||credit||to.startsWith("external-"),"Unknown credit account");
      check(debit||credit||from==="pc"||to==="pc","Transfer must touch tracked cash");
      if(debit){check(amount(debit.balance)&&debit.balance>=n,"Insufficient or unreconciled debit balance: "+from);debit.balance-=n;}
      if(credit){check(amount(credit.balance)&&amount(credit.balance+n),"Unreconciled or overflowing credit balance: "+to);credit.balance+=n;}
      if(from==="pc"||to==="pc"){pcTouched=true;pcDelta+=(to==="pc"?n:-n);pcBalance+=(to==="pc"?n:-n);check(amount(pcBalance),"Insufficient or overflowing personal cash");}
      check(!has(l.transactions,op.id),"Duplicate financial transaction");
      l.transactions.push({id:op.id,turn,from,to,amount:n,evidence:op.evidence,reason});
    }
    for(const op of ops||[]){
      check(op&&id(op.id)&&!c.operationIds.includes(op.id)&&!has(l.transactions,op.id),"Duplicate or invalid commercial operation ID");
      check(typeof op.evidence==="string"&&op.evidence.length>=8&&op.evidence.length<=600&&String(prose).includes(op.evidence),"Exact current chapter evidence required");
      if(op.kind==="transfer"){
        check(label(op.reason),"Transfer reason required");
        post(op,op.from,op.to,op.amount,op.reason);
      }else if(op.kind==="reconcile-account"){
        const a=get(l.accounts,op.accountId);check(a&&a.organization&&a.balance===null&&amount(op.confirmedBalance)&&label(op.source),"Only an unresolved organization account with documented cash can be reconciled");
        check(op.evidence.includes(op.source),"Reconciliation source must be present in exact evidence");
        a.opening=op.confirmedBalance;a.balance=op.confirmedBalance;a.status="reconciled";a.reconciledTurn=turn;
        l.reconciliations.push({id:op.id,accountId:op.accountId,status:"reconciled",confirmedBalance:op.confirmedBalance,source:op.source,evidence:op.evidence,turn});
      }else if(op.kind==="report"){
        const org=get(c.organizations,op.organization);check(org&&amount(op.gross)&&amount(op.expenses)&&Number.isSafeInteger(op.net)&&op.net===op.gross-op.expenses,"Report arithmetic mismatch");
        c.reports.push({id:op.id,organization:op.organization,turn,gross:op.gross,expenses:op.expenses,net:op.net,status:"reported-not-cash-reconciled",evidence:op.evidence});
      }else if(op.kind==="metrics"){
        const org=get(c.organizations,op.organization);check(org&&amount(op.production)&&amount(op.distribution)&&op.distribution<=op.production,"Invalid actual capacity metrics");
        org.metrics={...org.metrics,day:patch.time.day,productionBarrelsPerDay:op.production,distributionBarrelsPerDay:op.distribution,sourceTurn:turn,evidence:op.evidence};
      }else if(op.kind==="manifest"){
        const s=get(c.shipments,op.shipmentId);check(s&&s.status==="offered","Unknown or already approved shipment");
        check(label(op.nature)&&amount(op.declaredValue)&&amount(op.projectedNet)&&amount(op.expenses)&&amount(op.riskFee)&&label(op.destination),"Incomplete manifest");
        Object.assign(s,{nature:op.nature,declaredValue:op.declaredValue,projectedNet:op.projectedNet,expenses:op.expenses,riskFee:op.riskFee,destination:op.destination,status:"documented",documentedTurn:turn,evidence:op.evidence});
      }else if(op.kind==="shipment-status"){
        const s=get(c.shipments,op.shipmentId);check(s,"Unknown shipment");
        const allowed={documented:["approved","declined"],approved:["delivered","cancelled"],offered:["declined"],delivered:[]};
        check((allowed[s.status]||[]).includes(op.status),"Invalid shipment transition");
        s.status=op.status;s.statusTurn=turn;s.statusEvidence=op.evidence;
      }else if(op.kind==="settlement"){
        const s=get(c.shipments,op.shipmentId),k=s&&get(c.contracts,s.contractId);
        check(s&&s.status==="delivered"&&k?.status==="active"&&amount(op.actualNet),"Shipment not eligible for settlement");
        const fee=Number(BigInt(op.actualNet)*BigInt(k.shareBps)/10000n)+s.riskFee;check(amount(fee)&&fee>0,"Invalid settlement fee");
        post(op,"external-rain-dinners","pc",fee,"Freight share and agreed risk fee");s.status="settled";s.actualNet=op.actualNet;s.payment=fee;s.settledTurn=turn;
      }else fail("Unsupported commercial operation: "+op.kind);
      c.operationIds.push(op.id);
    }
    if(pcTouched)check(pcDelta===currentDelta,"Structured cash transfers disagree with pc.moneyChange");
    else if(currentDelta!==0){const key="unallocated-"+turn;check(!has(c.unallocated,key),"Duplicate unallocated delta");c.unallocated.push({id:key,turn,amount:currentDelta,status:"needs-classification",evidence:String(patch.chronicle||"").slice(0,600)});}
    return l;
  }
  function prompt(state,base){
    const l=seed(state,base);
    if(!l.commercial)return "";
    return "=== COMMERCIAL REGISTRY ===\n"+JSON.stringify({organizations:l.commercial.organizations,contracts:l.commercial.contracts,shipments:l.commercial.shipments,accounts:l.accounts.filter(a=>a.organization),recentReports:l.commercial.reports.slice(-5)})+"\nUse commerce: [{id,kind,evidence,...}] for actual completed commercial changes only. IDs globally unique; evidence must be exact current prose excerpt. transfer {from,to,amount,reason} uses known account ids, pc or external-... counterparty; reconcile-account {accountId,confirmedBalance,source} only when an actual cash count and independent reconciliation are explicitly documented; report {organization,gross,expenses,net} is testimony, not cash; metrics {organization,production,distribution} actual barrels/day; manifest {shipmentId,nature,declaredValue,projectedNet,expenses,riskFee,destination}; shipment-status {shipmentId,status} only after explicitly narrated approval, decline, delivery or cancellation; settlement {shipmentId,actualNet} after completed delivery and actual payment. Include matching pc.moneyChange for transfers involving pc; do not debit again for historical funding. Do not spend unknown or unverified cash. Do not mark an incomplete manifest approved. Never invent receipts, ownership or consent. Other personal transactions can remain narrative; they are flagged for classification. Report no commerce changes if none happened.";
  }
  return {seed,resolve,prompt};
}; const api=factory(); if(typeof module==='object'&&module.exports)module.exports=api;else root.ChronicleCommercial=api;})(typeof globalThis!=='undefined'?globalThis:this);
