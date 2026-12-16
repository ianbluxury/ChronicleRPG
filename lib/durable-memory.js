
      function durableMemoryEntries(n){
        return (n.memories||[]).filter(m=>m&&typeof m.text==='string').map(m=>({turn:m.turn||0,text:m.text,kind:m.pinned?'milestone':'memory',pinned:!!m.pinned})).concat((n.intelligence?.knowledge||[]).filter(k=>k&&typeof k.text==='string').map(k=>({turn:k.turn||0,id:k.id,text:k.text,kind:'knowledge',source:k.source,sourceId:k.sourceId||null})));
      }
      function recallDurableMemory(n,query='',limit=8500){
        const entries=durableMemoryEntries(n),stop=new Set('the a an and is are was were to of for from he she his her they them their it this that with as by in on at had has have said says told about what who when where why how will would could can not no then now'.split(' '));
        const tokenize=s=>[...new Set((String(s||'').toLowerCase().match(/[\p{L}\p{N}]+/gu)||[]).filter(w=>w.length>=3&&!stop.has(w)))];
        const terms=tokenize(query),rank=e=>tokenize(e.text).filter(w=>terms.includes(w)).length;
        const chronological=entries.slice().sort((a,b)=>a.turn-b.turn);
        if(JSON.stringify(chronological).length<=limit)return chronological;
        const chosen=new Set(),out=[];let used=2;
        const add=e=>{if(chosen.has(e))return;const size=JSON.stringify(e).length+1;if(used+size>limit)return;chosen.add(e);used+=size;out.push(e);};
        chronological.filter(e=>/^Permanent continuity correction:/i.test(e.text)).forEach(add);
        chronological.filter(e=>rank(e)>0).sort((a,b)=>rank(b)-rank(a)||Number(b.pinned)-Number(a.pinned)||a.turn-b.turn).forEach(add);
        chronological.filter(e=>e.pinned||e.kind==='knowledge'&&/\b(reveal|revealed|disclosed|promis|swore|betray|destroyed|murder|secret|agreement|identity|brotherhood|immortal)/i.test(e.text)).forEach(add);
        chronological.slice(-8).reverse().forEach(add);
        chronological.filter(e=>e.kind==='knowledge').forEach(add);
        chronological.forEach(add);
        return out.sort((a,b)=>a.turn-b.turn);
      }
      function memoryRegressionConflicts(state,npcs,prose){
        const out=[],text=String(prose||'');
        const esc=s=>String(s).replace(/[.*+?^\u0024{}()|[\]\\]/g,'\\$&');
        const verbs='(?:said|says|asked|asks|replied|replies|answered|answers|declared|declares|muttered|mutters|whispered|whispers|added|adds|snapped|snarled|growled|insisted|admitted|stated|retorted|exclaimed|hissed|barked|murmured)';
        const frieza=/\bfrieza\b/i,planet=/(?:planet vegeta|homeworld|our planet|our world|saiyan race|our people)/i;
        const normalized=s=>String(s).replace(/[*_]/g,'').replace(/[’‘]/g,"'").toLowerCase();
        const cast=(npcs||[]).filter(n=>n&&n.name);
        for(const q of text.matchAll(/“([^”\n]+)”|"([^"\n]+)"/g)){
          const before=text.slice(Math.max(0,q.index-150),q.index),after=text.slice(q.index+q[0].length,q.index+q[0].length+150);
          const actors=cast.filter(n=>[n.name,...(n.aliases||[])].filter(a=>a&&a.length>=3).some(a=>{
            const name=esc(a);
            return new RegExp('\\b'+name+'\\s+'+verbs+'\\s*[:,]?\\s*$','i').test(before)||new RegExp('^\\s*[,—-]?\\s*(?:'+name+'\\s+'+verbs+'|'+verbs+'\\s+'+name+')\\b','i').test(after);
          }));
          if(actors.length!==1)continue;
          const n=actors[0],quote=normalized(q[1]||q[2]),entries=durableMemoryEntries(n);
          if(/\b(?:used to|back then|before you|before he|i once|i had been|i was told|i've been told|i had thought|still doubt|if you're right|if you're lying|don't believe|not convinced|pretend|lied|lying|play along)\b/.test(quote))continue;
          const context=text.slice(Math.max(0,q.index-180),q.index+q[0].length+180);
          if(/\b(?:pretended|feigned|lied|lying deliberately|deliberate lie)\b/i.test(context))continue;
          const known=entries.find(e=>frieza.test(e.text)&&planet.test(e.text)&&/destroy|murder|fabricat|meteor/i.test(e.text)&&/told|claim|states?|revealed|learned|admitted|murdered/i.test(e.text));
          const denial=/(?:\b(?:i (?:never|haven't|have not) (?:heard|known|been told)|no one (?:ever )?told me|nobody (?:ever )?told me|you never told me)\b)/.test(quote);
          const meteor=/(?:\b(?:i (?:still )?think|i (?:still )?believe|i know|it was)\b[^.!?]{0,100}\bmeteor\b|\ba meteor (?:destroyed|hit|killed)\b[^.!?]{0,100}|\b(?:planet vegeta|our homeworld|our planet) (?:was destroyed|was hit) by a meteor\b)/.test(quote);
          const accepted=entries.find(e=>/planet (?:that )?(?:turned out to have been |was )?murdered|murdered planet|accepted (?:the )?(?:truth|revelation)|(?:admitted|confirmed|knew) (?:that )?frieza (?:had )?destroyed/i.test(e.text));
          if(known&&((denial&&(frieza.test(quote)||planet.test(quote)||/\bmeteor\b/.test(quote)))||(accepted&&meteor&&planet.test(quote)&&!/\b(?:maybe|perhaps|could|might|if|question)\b/.test(quote)&&!quote.includes('?')))){
            out.push({type:'memory-regression',actorId:n.id,turn:known.turn,quote:q[1]||q[2],fact:known.text,message:n.name+' already heard this disclosure in chapter '+known.turn+'. Preserve awareness; uncertainty or an explicitly motivated lie is allowed.'});continue;
          }
          const m=quote.match(/\b(?:you never told me about|no one (?:ever )?told me about|i(?:'ve| have) never heard of|i(?:'ve| have) never heard about)\s+([^.!?;,]{3,100})/);
          if(!m||quote.includes('?'))continue;
          const topic=m[1].trim().replace(/^(?:the |your |my |our |that )/,'');
          if(topic.length<4||/^(?:it|this|that|anything|such a thing|him|her|them|you)$/.test(topic))continue;
          const hit=entries.find(e=>/\b(?:told|informed|revealed|explained|disclosed|heard|learned|said|states|claims)\b/i.test(e.text)&&normalized(e.text).includes(topic));
          if(hit)out.push({type:'memory-regression',actorId:n.id,turn:hit.turn,quote:q[1]||q[2],fact:hit.text,message:n.name+' has an earlier record of this topic (chapter '+hit.turn+').'});
        }
        return out;
      }

module.exports={durableMemoryEntries,recallDurableMemory,memoryRegressionConflicts};
