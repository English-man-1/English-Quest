/* Information I review engine; pass the existing save object and question bank. */
(function(root){
'use strict';
function create(save,bank){
 const index=new Map(); for(const [category,qs] of Object.entries(bank)) for(const q of qs) index.set(q.id,{...q,category});
 function state(){return save.infoReviewV1 ||= {items:{}};}
 function record(id,choice){const q=index.get(id);if(!q||!q.choices.includes(choice)) throw Error('Invalid question or choice');const items=state().items;const r=items[id] ||= {attempts:0,correct:0,wrong:0,pending:false};const ok=choice===q.answer;r.attempts++;r.correct+=Number(ok);r.wrong+=Number(!ok);if(ok&&r.pending)r.recovered=true;r.pending=!ok;r.last=Date.now();return ok;}
 function stats(){return Object.keys(bank).map(category=>{let attempts=0,correct=0,pending=0;for(const q of bank[category]){const r=state().items[q.id];if(r){attempts+=r.attempts;correct+=r.correct;pending+=Number(r.pending);}}return {category,attempts,correct,pending,accuracy:attempts?correct/attempts:null};});}
 function select(mode,count,category){if(![5,10,25,50,100].includes(count))throw Error('Invalid count');if(!['wrong','weak'].includes(mode))throw Error('Invalid mode');const rates=new Map(stats().map(s=>[s.category,s.accuracy]));const pool=[...index.values()].filter(q=>(!category||q.category===category)&&(mode==='wrong'?state().items[q.id]?.pending:true));const score=q=>{const r=state().items[q.id];return (r?.pending?10:0)+(1-(rates.get(q.category)??0.5))*2+(r?.attempts?1-r.correct/r.attempts:0.5);};return pool.map(q=>({q,score:score(q),tie:Math.random()})).sort((a,b)=>b.score-a.score||a.tie-b.tie).slice(0,count).map(x=>x.q);}
 return {record,stats,select};
}
if(typeof module!=='undefined'&&module.exports)module.exports={create};else root.InfoReview={create};
})(typeof globalThis!=='undefined'?globalThis:this);
