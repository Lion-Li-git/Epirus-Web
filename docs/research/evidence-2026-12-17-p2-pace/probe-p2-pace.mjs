/* scratch/p2-pace-probe.mjs — test whether 2P exam losses correlate with baseline speed/early kills. Read-only. */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { P2_FNAME, P2_NAMES } from '../../../tools/p2-baselines.mjs';
import { loadChamp } from '../../../tools/audit-lib.mjs';
const ROOT=join(dirname(fileURLToPath(import.meta.url)),'../../..');
const flag=(n,d)=>{const h=process.argv.find(a=>a.indexOf('--'+n+'=')===0);return h?h.split('=')[1]:d;};
const GAMES=Math.max(2,Number(flag('games',40))||40);
const argsPacks=flag('packs','TAR9W64-FIX,COMBO5K-MULTI-PPO,STYL-MX8CN-P3,V2-E3B-F60-PPO');
const sb={console,Math,JSON,Object,Array,Number,String,Error,Infinity,isNaN,parseInt,parseFloat,Date,window:{}}; sb.globalThis=sb;
for(const f of ['js/core/rules.js','js/core/state.js','js/core/resolve.js','js/core/play.js','js/train/bots.js','js/train/policy.js','js/train/policy2.js','js/train/evo.js','js/train/trainer.js']) vm.runInNewContext(readFileSync(join(ROOT,f),'utf8'),sb,{filename:f});
const W=sb.window, T=W.EpirusTrainer, B=W.EpirusBots, R=W.EpirusRules;
const P2PACK=Number(process.env.EPIRUS_SEED||1); if(P2PACK!==1) console.log('seed env ignored for exact exam seeds');
const rows=readFileSync(join(ROOT,'champion-map/data/page/pool-members.tsv'),'utf8').replace(/\r/g,'').trim().split('\n');
const head=rows[0].split('\t'); const col=Object.fromEntries(head.map((h,i)=>[h,i]));
const pool=rows.slice(1).filter(Boolean).map(l=>{const c=l.split('\t');return {id:c[col.id],tier:c[col.tier],path:c[col.path]};});
const ids=argsPacks.split(',').map(s=>s.trim()).filter(Boolean);
const targets=ids.length&&ids[0]==='all'?pool:ids.map(id=>pool.find(p=>p.id===id)||{id,path:'docs/artifacts/'+id+'.bak'});
function pct(x){return (x*100).toFixed(1);}
function stats(arr){if(!arr.length)return {n:0,mean:0,median:0,p25:0,p75:0,le2:0,le3:0,le4:0,le5:0,min:0};const s=arr.slice().sort((a,b)=>a-b);const sum=s.reduce((a,b)=>a+b,0);return {n:s.length,mean:sum/s.length,median:s[Math.floor(s.length/2)],p25:s[Math.floor(s.length*0.25)],p75:s[Math.floor(s.length*0.75)],le2:s.filter(x=>x<=2).length,le3:s.filter(x=>x<=3).length,le4:s.filter(x=>x<=4).length,le5:s.filter(x=>x<=5).length,min:s[0]};}
const out={games:GAMES,generatedAt:new Date().toISOString(),packs:{},baselines:{}};
for(const p of targets){
  const params=loadChamp(W,p.path); if(!params||!params.length){console.error('cannot load',p.id);process.exit(2);}
  const champSel=function(state,pid,legal){const aff=legal.filter(l=>l.affordable);const base=aff.length?aff:[{key:R.SK.JI,affordable:true}];return T.pickChampion(state,pid,base,params,0.15);};
  const res={id:p.id,tier:p.tier,per:{},allRounds:[],lossRounds:[],winRounds:[],draws:0,losses:0,wins:0};
  for(let i=0;i<P2_NAMES.length;i++){
    const nm=P2_NAMES[i], bfn=B[P2_FNAME[nm]]; if(typeof bfn!=='function'){console.error('missing baseline',nm);process.exit(3);}
    const sb0=20260207+i*977; let w=0,d=0,l=0; const rounds=[],lossRounds=[],winRounds=[];
    for(let g=0;g<GAMES;g++){
      const aIsP0=(g%2===0); const r=T.oneGameN(aIsP0?[champSel,bfn]:[bfn,champSel], sb0+g, 2, {mode:'multi'});
      const win = r.winner==='draw' ? null : ((r.winner===(aIsP0?0:1)));
      const rd = r.rounds; rounds.push(rd); res.allRounds.push(rd);
      if(win===null){d++;res.draws++;} else if(win){w++;res.wins++;winRounds.push(rd);res.winRounds.push(rd);} else {l++;res.losses++;lossRounds.push(rd);res.lossRounds.push(rd);}
    }
    const st=stats(rounds), lst=stats(lossRounds), wst=stats(winRounds);
    res.per[nm]={w,d,l,wr:(w+d*0.5)/GAMES,rounds:st,lossRounds:lst,winRounds:wst};
    const b=out.baselines[nm]||(out.baselines[nm]={n:0,wins:0,draws:0,losses:0,rounds:[],lossRounds:[],games:0});
    b.games+=GAMES; b.wins+=w; b.draws+=d; b.losses+=l; b.rounds.push(...rounds); b.lossRounds.push(...lossRounds);
  }
  const all=stats(res.allRounds), lr=stats(res.lossRounds), wr=stats(res.winRounds);
  res.summary={avgWR:Object.values(res.per).reduce((a,x)=>a+x.wr,0)/P2_NAMES.length,minWR:Math.min(...Object.values(res.per).map(x=>x.wr)),rounds:all,lossRounds:lr,winRounds:wr,lossBefore3:lr.le3,lossBefore4:lr.le4,lossBefore5:lr.le5,wins:res.wins,losses:res.losses,draws:res.draws};
  out.packs[p.id]=res;
  const weak=Object.entries(res.per).filter(([k,v])=>v.wr<=0.5).map(([k,v])=>k+':'+pct(v.wr)+'%(rd '+v.rounds.mean.toFixed(1)+')').join(' ');
  console.log(p.id.padEnd(26),'avg',pct(res.summary.avgWR)+'%','min',pct(res.summary.minWR)+'%','rounds',all.mean.toFixed(1),'lossRounds',lr.mean.toFixed(1),'loss<=3/4/5',res.summary.lossBefore3+'/'+res.summary.lossBefore4+'/'+res.summary.lossBefore5+' of '+res.losses,'weak:',weak||'-');
}
for(const [nm,b] of Object.entries(out.baselines)){const rs=stats(b.rounds);const lrs=stats(b.lossRounds); out.baselines[nm]={games:b.games,champWins:b.wins,draws:b.draws,champLosses:b.losses,champWR:(b.wins+b.draws*0.5)/b.games,rounds:rs,lossRounds:lrs,earlyLoss3:lrs.le3,earlyLoss4:lrs.le4,earlyLoss5:lrs.le5};}
out.baselineRank=Object.entries(out.baselines).map(([name,b])=>({name,...b})).sort((a,b)=>a.rounds.mean-b.rounds.mean);
console.log('--- baselines by mean rounds (fast -> slow)'); for(const b of out.baselineRank) console.log(b.name.padEnd(14),'rd',b.rounds.mean.toFixed(1),'champWR',pct(b.champWR)+'%','loss<=3/4/5',b.earlyLoss3+'/'+b.earlyLoss4+'/'+b.earlyLoss5+' of '+b.champLosses);
mkdirSync(join(ROOT,'scratch'),{recursive:true}); writeFileSync(join(ROOT,'scratch/p2-pace-probe.json'),JSON.stringify(out,null,1));
console.log('wrote scratch/p2-pace-probe.json');