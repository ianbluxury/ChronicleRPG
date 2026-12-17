// DEV40 commercial registry: deterministic shared browser/server reducer.
(function(root){ const factory=function commercialFactory(){
  const clone=x=>JSON.parse(JSON.stringify(x)), fail=m=>{throw Error("Economy: "+m)}, check=(x,m)=>{if(!x)fail(m)}, id=x=>typeof x==="string"&&/^[a-z0-9][a-z0-9_-]{0,99}$/.test(x), amount=x=>Number.isSafeInteger(x)&&x>=0, label=x=>typeof x==="string"&&x.trim().length>0&&x.length<=600;
  // Match typography and whitespace only, returning an actual contiguous source excerpt.
  // No fuzzy matching, numeric substitution, or invented evidence.
  function exactExcerpt(source,quote){
    if(typeof quote!=="string"||quote.trim().length<8||quote.length>600)return null;
    source=String(source??"");
    if(source.includes(quote))return quote;
    function norm(x){let text="",map=[];for(let i=0;i<x.length;i++){
      let ch=x[i];if(/[‘’]/.test(ch))ch="'";else if(/[“”]/.test(ch))ch='"';else if(/[‐‑‒–—]/.test(ch))ch="-";
      if(/\s/.test(ch)){if(!text.length||text.endsWith(" "))continue;ch=" ";}
      text+=ch;map.push(i);
    }return {text,map};}
    const a=norm(source),b=norm(quote).text.trim(),at=a.text.indexOf(b);
    if(b.length<8||at<0)return null;
    const end=a.map[at+b.length-1]+1,actual=source.slice(a.map[at],end);
    return actual.length<=600?actual:null;
  }
  function seed(state,base){
    const l=clone(base);
    if(l.commercial){autonomy(state,l.commercial);return l;}
    const history=new Map((state.chronicle||[]).map(c=>[c.turn,c.text||""]));
    const established=state.preset==="one-piece"&&state.pc?.name==="King D. Kairo"&&state.turnCount===195&&state.pc.money===996713538600&&/independent treasury/i.test(history.get(153)||"")&&/bought Hajjar.s well/i.test(history.get(160)||"")&&/fifteen percent/i.test(history.get(181)||"")&&/three-million-berry expansion budget/i.test(history.get(195)||"");
    if(!established)return l;
    l.version=2;
    l.commercial={version:1,organizations:[{id:"sovereign-trading",name:"Sovereign Trading Company",owner:"pc",manager:"nadira-sahl",reviewer:"cabaji",authority:"Operations within approved budgets; expansion proposals require captain approval",license:{issuer:"nanohana-reeve",day:292,durationDays:365,pricePerCask:700,crownLevyBps:200},managementTerms:{monthlySalary:500000,netProfitShareBps:500,sourceTurns:[152,153,158,159]},assets:[{id:"nanohana-yard-lease",kind:"lease",status:"confirmed",historicalCost:470000,sourceTurn:157},{id:"hajjar-well",kind:"well",status:"confirmed",historicalCost:8000000,sourceTurn:160}],metrics:{day:309,productionBarrelsPerDay:400,distributionBarrelsPerDay:90,projectedDistribution:250,reportedGross:482000,reportedExpenses:191000,reportedNet:291000,sourceTurn:192},expansion:{approved:3000000,day:309,sourceTurn:195,status:"authorized"}}],contracts:[{id:"rain-dinners-freight",carrierOwner:"pc",counterparty:"crocodile",status:"active",sourceTurn:181,day:306,shareBps:1500,basis:"net",portFeesPayer:"counterparty",bribesPayer:"counterparty",individualApproval:true,riskFeeRequired:true,manifestRequired:true,agentIntroductionDueDay:335,carrier:"Sovereign"}],shipments:[{id:"rain-dinners-first-cargo",contractId:"rain-dinners-freight",status:"offered",sourceTurn:192,crates:11,origin:"Dry riverbed east of Rainbase",destination:"Nanohana",nature:null,declaredValue:null,projectedNet:null,expenses:null,riskFee:null}],reports:[{id:"stc-opening-report-192",organization:"sovereign-trading",turn:192,gross:482000,expenses:191000,net:291000,status:"reported-not-cash-reconciled",note:"Expense overlap with earlier owner-paid startup costs is unresolved; do not book report twice or assume net equals available cash."}],unallocated:[],operationIds:[],migration:{throughTurn:195,sourceTurns:[149,152,153,157,158,159,160,181,192,195],note:"Historical imports do not mutate current protagonist cash. Earlier startup payments and reported trading net are distinct evidence, not a second charge."}};
    l.commercial.delegations=[{id:"nadira-expansion-authority",organization:"sovereign-trading",actorId:"nadira-sahl",accountId:"stc-expansion",ceiling:3000000,spent:0,sourceTurn:195,status:"active"}];l.commercial.payroll=[];l.commercial.transport=[];l.commercial.ownershipHistory=[];
    l.accounts.push({id:"stc-operating",label:"Sovereign Trading Company operating treasury",organization:"sovereign-trading",opening:null,balance:null,status:"awaiting-cash-reconciliation"},{id:"stc-expansion",label:"Sovereign Trading Company restricted expansion fund",organization:"sovereign-trading",opening:0,balance:3000000,status:"confirmed-funding"});
    l.transactions.push({id:"legacy-stc-157-yard",turn:157,from:"pc",to:"external-yard-lessor",amount:470000,historical:true,evidence:"Chapter 157: yard lease arrears and transfer paid."},{id:"legacy-stc-157-cooper",turn:157,from:"pc",to:"external-cooper",amount:1050000,historical:true,evidence:"Chapter 157: six hundred casks, half down."},{id:"legacy-stc-157-carriers",turn:157,from:"pc",to:"external-carriers",amount:216000,historical:true,evidence:"Chapter 157: eighteen donkey men, ten days advance."},{id:"legacy-stc-160-well",turn:160,from:"pc",to:"external-well-seller",amount:8000000,historical:true,evidence:"Chapter 160: verified purchase of Hajjar's well."},{id:"legacy-stc-195-expansion",turn:195,from:"pc",to:"stc-expansion",amount:3000000,historical:true,evidence:"Chapter 195: approved funding and committed personal cash deduction."});
    autonomy(state,l.commercial);
    return l;
  }

  // DEV41. Game-day clocks and bounded, explicitly authorized operating models.
  // Unknown historic balances, rates, consumption and demand remain unknown.
  function autonomy(state,c){
    if(c.autonomy)return c.autonomy;
    const a=c.autonomy={version:1,throughDay:state.time.day,policies:[],daily:[],payrollObligations:[],profitShares:[],vessels:[],tasks:[],reconciliationIssues:[]};
    const org=c.organizations.find(x=>x.id==="sovereign-trading"&&x.license?.day===292&&x.expansion?.sourceTurn===195);
    if(org){
      a.reconciliationIssues.push(
        {id:"stc-crown-160",organization:org.id,sourceTurns:[158,160],status:"open",note:"41 casks at 700 imply gross 28700 and 2% levy 574; reported crown payment 29000 is inconsistent. No cash correction inferred."},
        {id:"stc-opening-192",organization:org.id,sourceTurns:[157,160,192],status:"open",note:"Opening reported net 291000 is not independently reconciled; startup category overlap and cash on hand require review."}
      );
      a.tasks.push({id:"stc-expansion-proposal-316",organization:org.id,actorId:org.manager,dueDay:316,kind:"expansion-proposal",status:"scheduled",note:"Prepare the approved research proposal; no branch purchase or additional funding implied."},
        {id:"stc-operating-reconciliation",organization:org.id,actorId:org.reviewer,dueDay:state.time.day+1,kind:"reconcile-opening",status:"scheduled",note:"Obtain cash count, expense breakdown, actual sales and levy; distinguish owner-paid costs."},
        {id:"stc-operating-model",organization:org.id,actorId:org.manager,dueDay:state.time.day+1,kind:"operating-policy",status:"scheduled",note:"Obtain actual cask/barrel conversion, sustainable daily sales, ongoing costs and stock. Do not equate distribution capacity with sales."},
        {id:"sovereign-fuel-baseline",actorId:"nami",dueDay:state.time.day+1,kind:"fuel-baseline",status:"scheduled",note:"Obtain actual onboard fuel stock, unit, mode burn rates and maintenance intervals; range and speed are not fuel burn."});
    }
    return a;
  }
  const vesselKey=x=>String(x).trim().toLowerCase().replace(/\s+/g," ");
  function vessel(a,name){let v=a.vessels.find(x=>x.id===vesselKey(name));if(!v){v={id:vesselKey(name),name,fuel:[],distanceNm:0,byMode:{surface:0,submerged:0,flight:0},maintenance:[],lastServiceDistance:0,maintenanceIntervalNm:null};a.vessels.push(v)}return v;}
  function tank(v,unit){const key=String(unit).trim().toLowerCase();let f=v.fuel.find(x=>x.unit===key);if(!f){f={unit:key,balance:null,totalConsumed:0,unreconciledConsumption:0};v.fuel.push(f)}return f;}
  function schedule(a,c,state,endDay){
    const start=state.time.day;
    check(Number.isSafeInteger(endDay)&&endDay>=start&&endDay-start<=365,"Invalid commercial time advance");
    for(const org of c.organizations){
      const terms=org.managementTerms;
      const anchor=terms?.effectiveDay??(org.id==="sovereign-trading"&&org.license?.day===292?292:null);
      if(!Number.isSafeInteger(anchor)||!amount(terms?.monthlySalary)||!org.manager)continue;
      for(let due=anchor+30;due<=endDay;due+=30){
        if(due<=a.throughDay)continue;
        const period="d"+(due-30)+"-d"+(due-1),key=org.id+"-"+period;
        if(!a.payrollObligations.some(x=>x.id===key))a.payrollObligations.push({id:key,organization:org.id,payee:org.manager,period,dueDay:due,amount:terms.monthlySalary,status:"due"});
        const reportId=key+"-report";
        if(!a.tasks.some(x=>x.id===reportId))a.tasks.push({id:reportId,organization:org.id,actorId:org.reviewer||org.manager,kind:"monthly-report",dueDay:due,status:"due"});
      }
    }
    for(const k of c.contracts){if(Number.isSafeInteger(k.agentIntroductionDueDay)){const id=k.id+"-introduction";if(!a.tasks.some(x=>x.id===id))a.tasks.push({id,kind:"contract-milestone",actorId:k.counterparty,dueDay:k.agentIntroductionDueDay,status:"scheduled",note:"Introduction is due, not automatically completed."})}}
    for(const task of a.tasks)if(task.status==="scheduled"&&task.dueDay<=endDay)task.status="due";
  }
  function tick(a,c,l,state,patch,turn,post,system,owned,deferred=false){
    const end=patch.time.day, ops=patch.commerce||[];
    const add=(x,y)=>{check(amount(x)&&amount(y)&&amount(x+y),"Commercial arithmetic overflow");return x+y};
    const pct=(x,b)=>Number(BigInt(x)*BigInt(b)/10000n);
    for(const p of a.policies){
      const org=c.organizations.find(x=>x.id===p.organization),acct=l.accounts.find(x=>x.id===p.accountId);
      if(!org||!owned(org.id)||acct?.organization!==org.id||p.status!=="active")continue;
      const touched=deferred||ops.some(x=>["transfer","report","reconcile-account","metrics","operating-policy","management","organization-transfer"].includes(x.kind)&&(x.organization===org.id||[x.from,x.to,x.accountId].includes(acct.id)));
      for(let day=Math.max(a.throughDay+1,p.effectiveDay);day<end;day++){
        const id=org.id+"-day-"+day;
        if(a.daily.some(x=>x.id===id))continue;
        if(touched||!amount(acct.balance)){a.daily.push({id,organization:org.id,day,status:"unresolved",reason:touched?"chapter contains overlapping financial activity":"unreconciled cash"});continue}
        // Fixed, replayable demand inside a registered range. No real-world clock or randomness.
        let n=2166136261;for(const ch of id)n=Math.imul(n^ch.charCodeAt(0),16777619)>>>0;
        const units=p.minUnits+(n%(p.maxUnits-p.minUnits+1)),gross=units*p.pricePerUnit;
        check(amount(gross),"Daily revenue overflow");const levy=pct(gross,p.levyBps),cost=add(levy,p.dailyCost);
        const row={id,organization:org.id,day,units,unit:p.unit,gross,levy,operatingCost:p.dailyCost,net:gross-cost,status:"settled",source:"engine-authorized-policy",turn};
        const emit=(suffix,from,to,amount,reason)=>{if(amount>0)post({id:"auto-"+id+"-"+suffix,actorId:"engine",category:"operations",evidence:"Registered policy "+p.id+"; completed game day "+day,[system]:true},from,to,amount,reason)};
        if(gross>0)emit("sale","external-customers",acct.id,gross,"Modeled daily sales");
        // If cash is short, record the unpaid obligation; never overdraw or use personal cash.
        if(acct.balance>=cost){emit("levy",acct.id,"external-crown",levy,"Daily crown levy");emit("cost",acct.id,"external-operating-costs",p.dailyCost,"Registered daily operating cost")}
        else{row.status="unpaid-costs";row.unpaid=cost;row.net=null}
        a.daily.push(row);
      }
    }
    for(const due of a.payrollObligations){
      if(deferred||due.status!=="due"||due.dueDay>end)continue;
      const p=a.policies.find(x=>x.organization===due.organization&&x.status==="active"&&x.autoPayroll);
      const acct=p&&l.accounts.find(x=>x.id===p.accountId);
      if(!p||!amount(acct?.balance)||acct.balance<due.amount||!owned(due.organization))continue;
      const id="auto-pay-"+due.id;
      if(due.amount>0)post({id,actorId:"engine",category:"payroll",evidence:"Registered payroll policy "+p.id+"; due game day "+due.dueDay,[system]:true},acct.id,"external-"+due.payee,due.amount,"Scheduled salary "+due.period);
      due.status="paid";due.paidTurn=turn;c.payroll.push({id,organization:due.organization,payee:due.payee,period:due.period,amount:due.amount,turn});
    }
    for(const due of a.payrollObligations){
      if(a.profitShares.some(x=>x.id===due.id+"-share"))continue;
      const org=c.organizations.find(x=>x.id===due.organization),bps=org?.managementTerms?.netProfitShareBps;
      if(!amount(bps)||bps>10000)continue;
      const days=a.daily.filter(x=>x.organization===due.organization&&x.day>=due.dueDay-30&&x.day<due.dueDay);
      const complete=days.length===30&&days.every(x=>x.status==="settled"&&Number.isSafeInteger(x.net));
      const net=complete?days.reduce((n,x)=>n+x.net,0)-due.amount:null;
      const share=complete&&Number.isSafeInteger(net)?pct(Math.max(0,net),bps):null;
      a.profitShares.push({id:due.id+"-share",organization:due.organization,payee:due.payee,period:due.period,dueDay:due.dueDay,net,amount:share,status:share===null?"unreconciled":"due"});
    }
    for(const share of a.profitShares){
      if(deferred||share.status!=="due"||share.dueDay>end||!amount(share.amount)||!a.payrollObligations.some(x=>x.organization===share.organization&&x.period===share.period&&x.status==="paid"))continue;
      const p=a.policies.find(x=>x.organization===share.organization&&x.status==="active"&&x.autoPayroll);
      const acct=p&&l.accounts.find(x=>x.id===p.accountId);
      if(!p||!amount(acct?.balance)||acct.balance<share.amount||!owned(share.organization))continue;
      if(share.amount>0)post({id:"auto-"+share.id,actorId:"engine",category:"profit-share",evidence:"Reconciled period "+share.period+" under registered policy "+p.id,[system]:true},acct.id,"external-"+share.payee,share.amount,"Scheduled net profit share");
      share.status="paid";share.paidTurn=turn;
    }
    for(const v of a.vessels)v.maintenanceDue=Number.isSafeInteger(v.maintenanceIntervalNm)&&v.distanceNm-v.lastServiceDistance>=v.maintenanceIntervalNm;
    a.throughDay=Math.max(a.throughDay,end-1);
  }
  function resolveCore(state,patch,prose,turn,base,playerInput,deferred=false){
    const l=seed(state,base), ops=patch.commerce;
    if(!l.commercial&&(ops===undefined||Array.isArray(ops)&&!ops.length))return l;
    if(!l.commercial){l.version=2;l.commercial={version:1,organizations:[],contracts:[],shipments:[],reports:[],unallocated:[],operationIds:[],delegations:[],payroll:[],transport:[],ownershipHistory:[]};}
    const c=l.commercial, a=autonomy(state,c), system=Symbol("engine-only"), has=(a,k)=>a.some(x=>x.id===k), get=(a,k)=>a.find(x=>x.id===k);
    for(const k of ["delegations","payroll","transport","ownershipHistory"])if(!Array.isArray(c[k]))c[k]=[];
    const actor=x=>id(x)&&!x.startsWith("external-");
    function authorization(op){check(typeof op.authorization==="string"&&op.authorization.length>=8&&op.authorization.length<=600,"Explicit player authorization required: "+op.id);check(typeof playerInput==="string"&&exactExcerpt(playerInput,op.authorization),"Authorization is not an exact current player instruction: "+op.id);}
    function owned(orgId,seen=new Set()){if(orgId==="pc")return true;if(seen.has(orgId))return false;seen.add(orgId);const org=get(c.organizations,orgId);return !!org&&owned(org.owner,seen);}
    function orgAsset(assetId){for(const org of c.organizations){const a=get(org.assets||[],assetId);if(a)return {org,a};}return null;}
    check(ops===undefined||Array.isArray(ops)&&ops.length<=64,"Invalid commerce operations");
    schedule(a,c,state,patch.time?.day??state.time.day);
    let pcDelta=0,pcTouched=false,pcBalance=state.pc.money;
    const currentDelta=patch.pc?.moneyChange??0;
    check(Number.isSafeInteger(currentDelta),"Invalid protagonist cash delta");
    function post(op,from,to,n,reason){
      check(id(from)&&id(to)&&from!==to&&amount(n)&&n>0,"Invalid transfer");
      const debit=get(l.accounts,from),credit=get(l.accounts,to);
      check(from==="pc"||debit||from.startsWith("external-"),"Unknown debit account");
      check(to==="pc"||credit||to.startsWith("external-"),"Unknown credit account");
      check(debit||credit||from==="pc"||to==="pc","Transfer must touch tracked cash");
      if(debit){check(amount(debit.balance)&&debit.balance>=n,"Insufficient or unreconciled debit balance: "+from);if(debit.organization){const org=get(c.organizations,debit.organization);check(org&&owned(org.id),"No authority over debit organization");const performer=op.actorId||"pc";if(performer!=="pc"&&!(performer==="engine"&&op[system]===true)){const d=c.delegations.find(x=>x.actorId===performer&&x.accountId===from&&x.status==="active");check(d&&amount(d.ceiling)&&amount(d.spent)&&d.ceiling-d.spent>=n,"Delegated spending exceeds authority");d.spent+=n;}}debit.balance-=n;}
      if(credit){check(amount(credit.balance)&&amount(credit.balance+n),"Unreconciled or overflowing credit balance: "+to);credit.balance+=n;}
      if(from==="pc"||to==="pc"){pcTouched=true;pcDelta+=(to==="pc"?n:-n);pcBalance+=(to==="pc"?n:-n);check(amount(pcBalance),"Insufficient or overflowing personal cash");}
      check(!has(l.transactions,op.id),"Duplicate financial transaction");
      l.transactions.push({id:op.id,turn,from,to,amount:n,evidence:op.evidence,reason,actorId:op.actorId||"pc",category:op.category||"other"});
    }
    for(const proposed of ops||[]){
      check(proposed&&id(proposed.id)&&!proposed.id.startsWith("auto-")&&!c.operationIds.includes(proposed.id)&&!has(l.transactions,proposed.id),"Duplicate, reserved or invalid commercial operation ID");
      const op={...proposed};let excerpt=exactExcerpt(prose,op.evidence),evidenceSource="chapter";
      // Approval/decline/cancellation is a player decision, not evidence of physical delivery.
      if(!excerpt&&op.kind==="shipment-status"&&["approved","declined","cancelled"].includes(op.status)&&typeof op.authorization==="string"){
        authorization(op);
        excerpt=exactExcerpt(playerInput,op.authorization);
        evidenceSource="player-instruction";
      }
      if(!excerpt){
        // Non-cash observations may wait for reconciliation; money, ownership, delivery,
        // authorization and stock movements still fail closed.
        const optional=["manifest","report","metrics","task-complete","fuel-profile"].includes(op.kind);
        if(optional){
          if(!Array.isArray(c.pendingEvidence))c.pendingEvidence=[];
          c.pendingEvidence.push({id:op.id,turn,kind:op.kind,status:"awaiting-evidence",reason:"No exact source excerpt",proposal:clone(op)});
          c.operationIds.push(op.id);continue;
        }
        fail("Exact current chapter evidence required: "+op.kind+" ("+op.id+")");
      }
      op.evidence=excerpt;
      if(op.kind==="organization-register"){
        check(id(op.organization)&&!has(c.organizations,op.organization)&&label(op.name)&&actor(op.owner),"Invalid organization identity");
        check(op.owner!==op.organization,"Organization cannot own itself");if(owned(op.owner))authorization(op);
        c.organizations.push({id:op.organization,name:op.name,owner:op.owner,manager:null,reviewer:null,assets:[],metrics:{},sourceTurn:turn,evidence:op.evidence});
      }else if(op.kind==="organization-transfer"){
        const org=get(c.organizations,op.organization);check(org&&org.owner===op.fromOwner&&actor(op.toOwner)&&op.toOwner!==op.fromOwner&&op.toOwner!==org.id,"Invalid organization transfer");authorization(op);
        check(["purchase","agreement","lawful-succession","conquest-recognized"].includes(op.basis),"Explicit basis of ownership required");
        let parent=op.toOwner,seen=new Set([org.id]);while(get(c.organizations,parent)){check(!seen.has(parent),"Ownership cycle");seen.add(parent);parent=get(c.organizations,parent).owner;}
        c.ownershipHistory.push({id:op.id,organization:org.id,from:org.owner,to:op.toOwner,basis:op.basis,turn,evidence:op.evidence});org.owner=op.toOwner;
        for(const d of c.delegations)if(d.organization===org.id)d.status="revoked";
      }else if(op.kind==="account-open"){
        const org=get(c.organizations,op.organization);check(org&&owned(org.id)&&id(op.accountId)&&!has(l.accounts,op.accountId)&&op.accountId!=="pc"&&!op.accountId.startsWith("external-")&&label(op.name),"Invalid organization account");authorization(op);
        l.accounts.push({id:op.accountId,label:op.name,organization:org.id,opening:0,balance:0,status:"opened",sourceTurn:turn});
      }else if(op.kind==="management"){
        const org=get(c.organizations,op.organization);check(org&&owned(org.id)&&actor(op.manager)&&actor(op.reviewer)&&amount(op.monthlySalary)&&amount(op.netProfitShareBps)&&op.netProfitShareBps<=10000,"Invalid management terms");authorization(op);
        org.manager=op.manager;org.reviewer=op.reviewer;org.managementTerms={monthlySalary:op.monthlySalary,netProfitShareBps:op.netProfitShareBps,sourceTurn:turn,effectiveDay:patch.time.day};
      }else if(op.kind==="delegate"){
        const org=get(c.organizations,op.organization),a=get(l.accounts,op.accountId);check(org&&owned(org.id)&&a?.organization===org.id&&actor(op.actorId)&&amount(op.ceiling)&&op.ceiling>0,"Invalid delegation");authorization(op);
        for(const d of c.delegations)if(d.accountId===a.id&&d.actorId===op.actorId)d.status="revoked";
        c.delegations.push({id:op.id,organization:org.id,actorId:op.actorId,accountId:a.id,ceiling:op.ceiling,spent:0,status:"active",sourceTurn:turn,evidence:op.evidence});
      }else if(op.kind==="asset-register"){
        const org=get(c.organizations,op.organization);check(org&&id(op.assetId)&&!orgAsset(op.assetId)&&label(op.name)&&label(op.assetKind)&&amount(op.cost),"Invalid asset registration");if(owned(org.id))authorization(op);
        org.assets.push({id:op.assetId,name:op.name,kind:op.assetKind,status:"confirmed",historicalCost:op.cost,sourceTurn:turn,evidence:op.evidence});
      }else if(op.kind==="asset-transfer"){
        const old=orgAsset(op.assetId),dest=get(c.organizations,op.toOrganization);check(old&&dest&&old.org.id===op.fromOrganization&&dest.id!==old.org.id,"Invalid asset transfer");authorization(op);
        check(["purchase","agreement","lawful-succession","conquest-recognized"].includes(op.basis),"Explicit asset ownership basis required");
        old.org.assets=old.org.assets.filter(a=>a.id!==op.assetId);dest.assets.push({...old.a,transferredTurn:turn});c.ownershipHistory.push({id:op.id,assetId:op.assetId,from:old.org.id,to:dest.id,basis:op.basis,turn,evidence:op.evidence});
      }else if(op.kind==="contract-create"){
        check(id(op.contractId)&&!has(c.contracts,op.contractId)&&actor(op.counterparty)&&label(op.carrier)&&amount(op.shareBps)&&op.shareBps<=10000&&["pc",...l.accounts.filter(a=>a.organization&&owned(a.organization)).map(a=>a.id)].includes(op.payee),"Invalid freight contract");authorization(op);
        c.contracts.push({id:op.contractId,status:"active",counterparty:op.counterparty,carrier:op.carrier,carrierOwner:"pc",payee:op.payee,shareBps:op.shareBps,basis:"net",individualApproval:true,riskFeeRequired:true,manifestRequired:true,day:patch.time.day,sourceTurn:turn,evidence:op.evidence});
      }else if(op.kind==="shipment-create"){
        const k=get(c.contracts,op.contractId);check(k?.status==="active"&&id(op.shipmentId)&&!has(c.shipments,op.shipmentId)&&amount(op.crates)&&op.crates>0&&label(op.origin)&&label(op.destination),"Invalid shipment offer");
        c.shipments.push({id:op.shipmentId,contractId:k.id,status:"offered",crates:op.crates,origin:op.origin,destination:op.destination,nature:null,declaredValue:null,projectedNet:null,expenses:null,riskFee:null,sourceTurn:turn,evidence:op.evidence});
      }else if(op.kind==="operating-policy"){
        const org=get(c.organizations,op.organization),account=get(l.accounts,op.accountId);
        check(org&&owned(org.id)&&account?.organization===org.id&&account.status!=="confirmed-funding"&&!c.delegations.some(x=>x.accountId===account.id&&x.status==="active"),"Operating policy requires a nonrestricted operating account");
        check(label(op.unit)&&amount(op.pricePerUnit)&&op.pricePerUnit>0&&amount(op.minUnits)&&amount(op.maxUnits)&&op.minUnits<=op.maxUnits&&op.maxUnits<=1000000&&amount(op.dailyCost)&&amount(op.levyBps)&&op.levyBps<=10000&&amount(op.maxUnits*op.pricePerUnit)&&typeof op.autoPayroll==="boolean","Invalid operating policy");
        if(org.license){check(op.pricePerUnit===org.license.pricePerCask&&op.levyBps===org.license.crownLevyBps&&op.unit.toLowerCase()==="cask","Policy conflicts with licensed terms");}
        authorization(op);
        for(const p of a.policies)if(p.organization===org.id)p.status="superseded";
        a.policies.push({id:op.id,organization:org.id,accountId:account.id,unit:op.unit,pricePerUnit:op.pricePerUnit,minUnits:op.minUnits,maxUnits:op.maxUnits,dailyCost:op.dailyCost,levyBps:op.levyBps,autoPayroll:op.autoPayroll,effectiveDay:patch.time.day+1,status:"active",sourceTurn:turn,evidence:op.evidence});
      }else if(op.kind==="review-discard"){
        authorization(op);
        const pending=(c.pendingBatches||[]).find(x=>x.id===op.reviewId&&x.status==="pending");
        check(pending&&label(op.reason),"Unknown pending review or missing reason");
        pending.status="discarded-by-owner";pending.resolvedTurn=turn;pending.resolution=op.reason;pending.resolutionEvidence=op.evidence;
      }else if(op.kind==="task-complete"){
        const t=get(a.tasks,op.taskId);check(t&&t.status==="due","Unknown or not-due task");
        if(["reconcile-opening","operating-policy","fuel-baseline"].includes(t.kind)){
          // A narrative report is not proof of the underlying financial or measured records.
          // Preserve the chapter and the attempted completion, but never clear the obligation here.
          t.lastReportedCompletion={turn,evidence:op.evidence,operationId:op.id,status:"awaiting-underlying-records"};
        }else{t.status="completed";t.completedTurn=turn;t.evidence=op.evidence;}
      }else if(op.kind==="profit-share-reconcile"){
        const s=get(a.profitShares,op.shareId),org=s&&get(c.organizations,s.organization);
        check(s?.status==="unreconciled"&&org&&owned(org.id)&&amount(op.gross)&&amount(op.expenses)&&Number.isSafeInteger(op.net)&&op.net===op.gross-op.expenses&&label(op.reviewSource)&&op.evidence.includes(op.reviewSource),"Documented independently reviewed period net required");
        s.net=op.net;s.amount=Number(BigInt(Math.max(0,op.net))*BigInt(org.managementTerms.netProfitShareBps)/10000n);s.status="due";s.reconciledTurn=turn;s.evidence=op.evidence;
      }else if(op.kind==="profit-share-pay"){
        const s=get(a.profitShares,op.shareId),account=get(l.accounts,op.accountId);
        check(s?.status==="due"&&account?.organization===s.organization&&owned(s.organization)&&account.status!=="confirmed-funding"&&amount(s.amount)&&op.amount===s.amount&&a.payrollObligations.some(x=>x.organization===s.organization&&x.period===s.period&&x.status==="paid"),"Invalid profit share settlement or unpaid salary");
        if(s.amount>0)post({...op,category:"profit-share"},account.id,"external-"+s.payee,s.amount,"Reconciled profit share "+s.period);
        s.status="paid";s.paidTurn=turn;
      }else if(op.kind==="fuel-profile"){
        check(label(op.vessel)&&label(op.fuelUnit)&&["surface","submerged","flight"].includes(op.mode)&&amount(op.unitsPer1000Nm)&&op.unitsPer1000Nm>0,"Invalid measured fuel rate");
        const v=vessel(a,op.vessel),f=tank(v,op.fuelUnit);
        if(op.capacity!==undefined){check(amount(op.capacity)&&op.capacity>0&&(f.balance===null||f.balance<=op.capacity),"Invalid fuel capacity");f.capacity=op.capacity}
        if(!v.rates)v.rates={};v.rates[op.mode]={unit:f.unit,unitsPer1000Nm:op.unitsPer1000Nm,sourceTurn:turn,evidence:op.evidence};
      }else if(op.kind==="fuel-stock"){
        check(label(op.vessel)&&label(op.fuelUnit)&&amount(op.quantity)&&amount(op.cashCost)&&["opening-count","refuel"].includes(op.action),"Invalid fuel stock record");
        const v=vessel(a,op.vessel),f=tank(v,op.fuelUnit);
        if(op.action==="opening-count"){check(f.balance===null&&op.cashCost===0,"Opening stock is a count, not a purchase");f.balance=op.quantity;f.reconciledTurn=turn}
        else{check(amount(f.balance)&&amount(f.balance+op.quantity),"Fuel opening count required");if(op.cashCost>0)post({...op,category:"transport"},op.accountId,"external-transport-supplier",op.cashCost,"Actual refuel purchase");f.balance+=op.quantity}
        check(f.capacity===undefined||f.balance<=f.capacity,"Fuel tank capacity exceeded");
        f.lastStockTurn=turn;
      }else if(op.kind==="maintenance-service"){
        check(label(op.vessel)&&label(op.service)&&amount(op.cashCost),"Invalid maintenance service");
        const v=vessel(a,op.vessel);if(op.cashCost>0)post({...op,category:"transport"},op.accountId,"external-transport-supplier",op.cashCost,"Actual vessel service");
        if(op.intervalNm!==undefined){check(amount(op.intervalNm)&&op.intervalNm>0,"Invalid service interval");v.maintenanceIntervalNm=op.intervalNm}
        v.lastServiceDistance=v.distanceNm;v.maintenance.push({id:op.id,turn,service:op.service,cashCost:op.cashCost,distanceNm:v.distanceNm,evidence:op.evidence});
      }else if(op.kind==="payroll"){
        const org=get(c.organizations,op.organization),a=get(l.accounts,op.accountId);check(org&&owned(org.id)&&a?.organization===org.id&&actor(op.payee)&&id(op.period)&&amount(op.amount)&&op.amount>0,"Invalid payroll");
        check(!c.payroll.some(x=>x.organization===org.id&&x.payee===op.payee&&x.period===op.period),"Payroll period already settled");
        const due=a.payrollObligations.find(x=>x.organization===org.id&&x.payee===op.payee&&x.period===op.period);
        if(org.manager===op.payee){check(op.amount===org.managementTerms?.monthlySalary,"Manager salary does not match agreed terms");if(a.payrollObligations.some(x=>x.organization===org.id&&x.payee===op.payee))check(due?.status==="due","Use the exact outstanding salary period");}
        if(due){due.status="paid";due.paidTurn=turn;}
        post({...op,category:"payroll"},a.id,"external-"+op.payee,op.amount,"Payroll "+op.period);c.payroll.push({id:op.id,organization:org.id,payee:op.payee,period:op.period,amount:op.amount,turn});
      }else if(op.kind==="transport-use"){
        check(label(op.vessel)&&["surface","submerged","flight"].includes(op.mode)&&amount(op.distanceNm)&&amount(op.cashCost),"Invalid transport record");
        const v=vessel(a,op.vessel),rate=v.rates?.[op.mode];
        let fuelUsed=op.fuelUsed,fuelUnit=op.fuelUnit;
        if(fuelUsed===undefined){check(rate&&amount(rate.unitsPer1000Nm),"Measured mode-specific fuel rate required");fuelUsed=Number((BigInt(op.distanceNm)*BigInt(rate.unitsPer1000Nm)+999n)/1000n);fuelUnit=rate.unit;}
        check(amount(fuelUsed)&&label(fuelUnit),"Invalid fuel consumption");
        if(op.cashCost>0)post({...op,category:"transport"},op.accountId,"external-transport-supplier",op.cashCost,"Actual fuel or maintenance payment");
        const f=tank(v,fuelUnit);
        check(amount(v.distanceNm+op.distanceNm)&&amount(v.byMode[op.mode]+op.distanceNm)&&amount(f.totalConsumed+fuelUsed),"Transport accumulation overflow");
        v.distanceNm+=op.distanceNm;v.byMode[op.mode]+=op.distanceNm;f.totalConsumed+=fuelUsed;
        if(f.balance===null){check(amount(f.unreconciledConsumption+fuelUsed),"Fuel accumulation overflow");f.unreconciledConsumption+=fuelUsed;}
        else{check(f.balance>=fuelUsed,"Insufficient registered fuel");f.balance-=fuelUsed;}
        c.transport.push({id:op.id,vessel:op.vessel,mode:op.mode,distanceNm:op.distanceNm,fuelUsed,fuelUnit,cashCost:op.cashCost,calculated:op.fuelUsed===undefined,turn,evidence:op.evidence});
      }else if(op.kind==="transfer"){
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
        const s=get(c.shipments,op.shipmentId);check(s&&["offered","documented"].includes(s.status),"Unknown or already approved shipment");
        check(label(op.nature)&&amount(op.declaredValue)&&amount(op.projectedNet)&&amount(op.expenses)&&amount(op.riskFee)&&label(op.destination),"Incomplete manifest");
        if(s.status==="documented"){
          check(["declaredValue","projectedNet","expenses","riskFee","destination"].every(k=>s[k]===op[k]),"Manifest clarification cannot change agreed financial terms or destination");
          (s.revisions||(s.revisions=[])).push({turn,priorNature:s.nature,priorEvidence:s.evidence,evidence:op.evidence});s.nature=op.nature;s.evidence=op.evidence;s.revisedTurn=turn;
        }else Object.assign(s,{nature:op.nature,declaredValue:op.declaredValue,projectedNet:op.projectedNet,expenses:op.expenses,riskFee:op.riskFee,destination:op.destination,status:"documented",documentedTurn:turn,evidence:op.evidence});
      }else if(op.kind==="shipment-status"){
        const s=get(c.shipments,op.shipmentId);check(s,"Unknown shipment");
        const allowed={documented:["approved","declined"],approved:["delivered","cancelled"],offered:["declined"],delivered:[]};
        check((allowed[s.status]||[]).includes(op.status),"Invalid shipment transition");if(op.status==="approved"||op.status==="declined"||op.status==="cancelled")authorization(op);
        s.status=op.status;s.statusTurn=turn;s.statusEvidence=op.evidence;s.statusEvidenceSource=evidenceSource;
      }else if(op.kind==="settlement"){
        const s=get(c.shipments,op.shipmentId),k=s&&get(c.contracts,s.contractId);
        check(s&&s.status==="delivered"&&k?.status==="active"&&amount(op.actualNet),"Shipment not eligible for settlement");
        const fee=Number(BigInt(op.actualNet)*BigInt(k.shareBps)/10000n)+s.riskFee;check(amount(fee)&&fee>0,"Invalid settlement fee");
        post(op,"external-"+k.counterparty,k.payee||"pc",fee,"Freight share and agreed risk fee");s.status="settled";s.actualNet=op.actualNet;s.payment=fee;s.settledTurn=turn;
      }else fail("Unsupported commercial operation: "+op.kind);
      c.operationIds.push(op.id);
    }
    tick(a,c,l,state,patch,turn,post,system,owned,deferred);
    for(const task of a.tasks){
      if(task.status==="completed")continue;
      if(task.kind==="reconcile-opening"){const account=l.accounts.find(x=>x.organization===task.organization&&x.id==="stc-operating"&&x.status==="reconciled"&&amount(x.balance));if(account&&c.reports.some(r=>r.organization===task.organization&&r.turn>=account.reconciledTurn)){task.status="completed";task.completedTurn=turn;task.evidence="Reconciled cash count and current arithmetic report; historical discrepancies remain separately tracked."}}
      if(task.kind==="operating-policy"&&a.policies.some(p=>p.organization===task.organization&&p.status==="active")){task.status="completed";task.completedTurn=turn}
      if(task.kind==="fuel-baseline"&&a.vessels.some(v=>v.id==="sovereign"&&v.fuel.some(f=>f.balance!==null)&&["surface","submerged","flight"].every(m=>v.rates?.[m]))) {task.status="completed";task.completedTurn=turn}
    }
    if(!pcTouched&&currentDelta!==0&&c.pendingEvidence?.some(x=>x.turn===turn))fail("Cash delta accompanies unresolved commercial evidence");
    if(pcTouched)check(pcDelta===currentDelta,"Structured cash transfers disagree with pc.moneyChange");
    else if(currentDelta!==0){const key="unallocated-"+turn;check(!has(c.unallocated,key),"Duplicate unallocated delta");c.unallocated.push({id:key,turn,amount:currentDelta,status:"needs-classification",evidence:String(patch.chronicle||"").slice(0,600)});}
    for(const pending of c.pendingBatches||[]){
      if(pending.status!=="pending"||!Array.isArray(pending.operations)||!pending.operations.length)continue;
      const ids=pending.operations.map(x=>x?.id);
      if(!ids.every(x=>id(x)&&c.operationIds.includes(x)&&!(c.pendingEvidence||[]).some(y=>y.id===x)))continue;
      const applied=l.transactions.filter(x=>ids.includes(x.id)).reduce((n,x)=>n+(x.to==="pc"?x.amount:x.from==="pc"?-x.amount:0),0);
      if(applied!==pending.proposedMoneyDelta)continue;
      pending.status="reconciled";pending.resolvedTurn=turn;pending.resolution="Original operation IDs applied with valid evidence and matching personal cash delta.";
    }
    return l;
  }
  // The model proposes metadata. Only the reducer may apply it. A rejected commercial
  // batch is an atomic, durable pending record, never an excuse to discard paid prose.
  // Do not recover unexpected programming failures, invalid time, or strict campaigns.
  function resolve(state,patch,prose,turn,base,playerInput){
    try{return resolveCore(state,patch,prose,turn,base,playerInput);}
    catch(e){
      if(state.continuity?.enabled||!base?.commercial||!Object.prototype.hasOwnProperty.call(patch,"commerce")||!String(e.message).startsWith("Economy: ")||/Invalid commercial time advance|Invalid protagonist cash delta/.test(e.message))throw e;
      const delta=patch.pc?.moneyChange??0;
      const safe={...patch,pc:{...patch.pc,moneyChange:0},commerce:[]};
      // Replay from the original checkpoint, never from the partially mutated batch.
      const l=resolveCore(state,safe,prose,turn,base,playerInput,true),c=l.commercial;
      const pending={id:"commercial-review-"+turn,turn,status:"pending",reason:String(e.message),proposedMoneyDelta:delta,appliedMoneyDelta:0,operations:clone(patch.commerce)};
      if(!Array.isArray(c.pendingBatches))c.pendingBatches=[];
      check(!c.pendingBatches.some(x=>x.id===pending.id),"Duplicate pending batch");
      c.pendingBatches.push(pending);
      return l;
    }
  }
  function effectiveMoneyDelta(ledger,patch,turn){
    const review=ledger?.commercial?.pendingBatches?.find(x=>x.turn===turn);
    return review?review.appliedMoneyDelta:(patch.pc?.moneyChange??0);
  }
  function prompt(state,base){
    const l=seed(state,base);
    if(!l.commercial)return "";
    return "=== COMMERCIAL REGISTRY ===\n"+JSON.stringify({organizations:l.commercial.organizations,contracts:l.commercial.contracts,shipments:l.commercial.shipments,accounts:l.accounts.filter(a=>a.organization),delegations:l.commercial.delegations||[],pendingBatches:(l.commercial.pendingBatches||[]).filter(x=>x.status==="pending").slice(-10),pendingEvidence:(l.commercial.pendingEvidence||[]).slice(-15),recentReports:l.commercial.reports.slice(-5),recentTransport:(l.commercial.transport||[]).slice(-5),recentPayroll:(l.commercial.payroll||[]).slice(-5),autonomy:l.commercial.autonomy?{throughDay:l.commercial.autonomy.throughDay,policies:l.commercial.autonomy.policies,unpaid:l.commercial.autonomy.payrollObligations.filter(x=>x.status==="due"),profitShares:l.commercial.autonomy.profitShares.slice(-10),tasks:l.commercial.autonomy.tasks.filter(x=>x.status!=="completed").slice(-20),issues:l.commercial.autonomy.reconciliationIssues,vessels:l.commercial.autonomy.vessels,recentDaily:l.commercial.autonomy.daily.slice(-10)}:null})+"\nUse commerce: [{id,kind,evidence,...}] for actual completed commercial changes only. Pending batches are unapplied proposals from prior chapters, not receipts. Do not replay physical actions, training or expenses from those chapters; reconcile with actual records and fresh evidence first. Never treat withheld money as spendable. Corrected operations may reuse the original pending batch IDs (not previously applied IDs); the engine closes the batch when all original IDs have valid receipts and the cash delta matches. review-discard {reviewId,reason} requires explicit current owner authorization and exact evidence; it does not pay or transfer anything. IDs globally unique; evidence must be an exact contiguous current prose excerpt, not paraphrase or historical text. Non-cash observations lacking evidence remain pending; never assume they were applied. For shipment approval, decline or cancellation only, exact current player authorization can serve as decision evidence; delivery and settlement require actual current prose. A documented manifest may be clarified before approval with identical financial terms and destination; do not repeat stale historical evidence. If clarification occurred earlier, report it in current prose or leave it pending for later reconciliation. Ownership, account opening, management, delegation, asset registration for owned organizations, transfers of ownership, contract creation and shipment approval/decline/cancellation require authorization: an exact excerpt from CURRENT player input, not inferred consent. Registration/transfer is distinct from protection, access, military victory and sovereignty; preserve existing ownership unless completed transfer is established. organization-register {organization,name,owner}; organization-transfer {organization,fromOwner,toOwner,basis}; account-open {organization,accountId,name}; management {organization,manager,reviewer,monthlySalary,netProfitShareBps}; delegate {organization,actorId,accountId,ceiling}; asset-register {organization,assetId,name,assetKind,cost}; asset-transfer {assetId,fromOrganization,toOrganization,basis}; contract-create {contractId,counterparty,carrier,payee,shareBps}; shipment-create {contractId,shipmentId,crates,origin,destination}; payroll {organization,accountId,payee,period,amount,actorId}; transport-use {vessel,mode,distanceNm,fuelUsed,fuelUnit,cashCost,accountId}; only actual measured or narrated values, never invent fuel quantities or charge prepaid fuel again. For delegated transfers include actorId; the engine enforces a cumulative spending ceiling. transfer {from,to,amount,reason} uses known account ids, pc or external-... counterparty; reconcile-account {accountId,confirmedBalance,source} only when an actual cash count and independent reconciliation are explicitly documented; report {organization,gross,expenses,net} is testimony, not cash; metrics {organization,production,distribution} actual barrels/day; manifest {shipmentId,nature,declaredValue,projectedNet,expenses,riskFee,destination}; shipment-status {shipmentId,status} only after explicitly narrated approval, decline, delivery or cancellation; settlement {shipmentId,actualNet} after completed delivery and actual payment. Include matching pc.moneyChange for transfers involving pc; do not debit again for historical funding. Do not spend unknown or unverified cash. Do not mark an incomplete manifest approved. Never invent receipts, ownership or consent. Other personal transactions can remain narrative; they are flagged for classification. Report no commerce changes if none happened. DEV41: operating-policy {organization,accountId,unit,pricePerUnit,minUnits,maxUnits,dailyCost,levyBps,autoPayroll} requires explicit CURRENT player authorization and actual supported assumptions; automatically models completed game days only, never use restricted expansion cash. Unknown expenses/demand or unreconciled accounts are not spendable receipts. Observe scheduled manager/reviewer tasks and payroll obligations independently; use exact due period for payroll. task-complete {taskId} only for ordinary tasks after documented actual completion. For reconcile-opening, operating-policy and fuel-baseline, emit the underlying structured records instead; engine closes tasks only when prerequisites are present. A reported completion without records remains pending and never creates money, policy or fuel. fuel-stock {vessel,fuelUnit,quantity,cashCost,action:opening-count or refuel,accountId} requires measured evidence; transport-use decrements known inventory, unknown opening remains unknown; maintenance-service {vessel,service,cashCost,accountId,intervalNm} records actual service, interval only when established. fuel-profile {vessel,fuelUnit,mode,unitsPer1000Nm,capacity?} requires a demonstrated measured rate; omit fuelUsed in transport-use only when a registered mode rate exists. profit-share-reconcile {shareId,gross,expenses,net,reviewSource} uses documented independent review of the complete period, including salary and before owner distributions; profit-share-pay {shareId,accountId,amount} only for exact outstanding amount. Do not separately charge a purchase already included in transport-use. Engine receipts are authoritative, do not repeat them as new transfers.";
  }
  return {seed,resolve,prompt,effectiveMoneyDelta};
}; const api=factory(); if(typeof module==='object'&&module.exports)module.exports=api;else root.ChronicleCommercial=api;})(typeof globalThis!=='undefined'?globalThis:this);
