// Makes the levels in levels.js for Balance. Needs shared/kit.js and rules.js loaded first, then call Weights.level(n) for each
// level. How hard a level is, is "work": what each step costs a person (step in rules.js), added up.
const Weights={
 // what level n should be like: how much work, how many shapes, and the heaviest shape. A worn weight takes the place of the 6th
 aim(n){
  const p=[[1,2],[8,5],[15,8],[30,11],[60,15],[100,19],[150,24],[250,30]];let w=p[p.length-1][1];
  for(let i=1;i<p.length;i++)if(n<=p[i][0]){const[a,x]=p[i-1],[b,y]=p[i];w=x+(y-x)*(n-a)/(b-a);break}
  const S=n<3?2:n<11?3:n<51?4:n<131?5:6,worn=Balance.twists(n).worn;
  return{work:Balance.NEWS[n]?w*.75:Balance.hard(n)?w*1.2:n>20&&n%10==1?w*.65:n>20&&n%10==5?w*1.1:w,S:worn?Math.min(S,5):S,top:n<9?9:n<30?12:15}},
 // One scale of a kind: '' plain, long, hang or three. worn puts the worn weight on it. No shape is ever in two of its pans.
 // plain is for the level that a twist is new on. null when it didn't work out
 scale(kind,L,worn,r,plain){
  const R=k=>Math.floor(r()*k),left=shuffle([...Array(L.S).keys()],r),some=k=>{if(!k)return[];const own=left.splice(0,1+R(Math.min(k,2)));return own.length?[...own,...Array.from({length:k-own.length},()=>own[R(own.length)])]:[]},
   w=a=>a.reduce((x,q)=>x+(q=='?'?L.worn:q.k!=null?q.k:L.sol[q]),0),fits=q=>q.every(s=>Balance.all(s).every(x=>x.k==null||x.k<46)),iron=(a,d)=>{if(d)a.push({k:d})},shapes=a=>a.some(x=>x.k==null&&x!='?');let q;
  if(kind=='long'){const far=plain?[left.pop()]:some(1+R(2)),near=plain?[]:some(R(3));if(worn)(R(2)&&near.length<2?near:far).push('?');if(far.length<2&&(plain||r()<.7))iron(far,1+R(8));if(far.length<2||far.length>2)return null;
   const d=2*w(far)-w(near);if(d<0)return null;iron(near,d);if(near.length>2||!near.length)return null;q=[{far},{near}]}
  else if(kind=='hang'){const a=plain?[left.pop()]:some(1+R(2)),b=plain?[left.pop()]:some(1+R(2)),l=plain?[]:some(R(3));if(worn)[a,b,l][R(3)].push('?');if(!shapes(a)||!shapes(b))return null;const d=w(a)-w(b);iron(d>0?b:a,Math.abs(d));
   const e=w(a)+w(b)-w(l);if(e<0)return null;iron(l,e);if(a.length>2||b.length>2||l.length>3||!l.length)return null;q=[{near:l},{hang:[a,b]}]}
  else if(kind=='three'){const p=[some(1+R(2)),some(1+R(2)),some(1+R(2))];if(worn)p[R(3)].push('?');if(p.some(a=>!shapes(a)))return null;const top=Math.max(...p.map(w));p.forEach(a=>iron(a,top-w(a)));if(p.some(a=>a.length>3))return null;q=p.map(near=>({near}))}
  else{const a=some(1+R(3)),b=some(R(3));if(worn)(R(3)?a:b).push('?');const d=w(a)-w(b);iron(d>0?b:a,Math.abs(d));if(a.length>3||b.length>3||!b.length||L.n>30&&a.length+b.length<3)return null;q=[{near:a},{near:b}]}
  return fits(q)?shuffle(q,r):null},
 // Whether a level is fair and tidy: equations settle every shape, three at a time at most (two where a twist is new), and take away any one of them and
 // they no longer do. A small scale and a third pan count as one each, so every part of every scale tells something new.
 fair(L,q){if(q.left||Balance.NEWS[L.n]&&q.count[2])return false;const all=L.eq.flat(),done=e=>Balance.settle(e,L.S,[]).length==L.S,wo=x=>all.filter(e=>!x.includes(e));if(!done(all))return false;
  return L.eq.every(es=>es[0].part=='pans'?es.every(e=>!done([...wo(es),e])):es.every(e=>!done(wo([e]))))},
 // the best level found for n in time milliseconds
 level(n,time=5000,seed=1,goal){
  const t0=Date.now(),r=rng(n*3571+seed*50021),R=k=>Math.floor(r()*k),a=this.aim(n),t=Balance.twists(n),first=!!Balance.NEWS[n];if(goal)a.work=goal;let best=null,tries=0;
  while(Date.now()-t0<time&&!(best&&best.e<.04)){
   const L={n,S:a.S,sol:shuffle(Array.from({length:a.top},(_,i)=>i+1),r).slice(0,a.S),worn:t.worn?2+R(a.top-1):0},F=a.S+(t.worn?1:0),kinds=[];let f=F;
   for(const k of['hang','three','long'])if(t[k]){kinds.push(k);f-=k=='long'?1:2}
   while(f>0){const k=first?'':['','',...['hang','three','long'].filter(k=>t[k])][R(5)]||'',c=k=='hang'||k=='three'?2:1;if(c>f||k&&kinds.filter(x=>x==k).length>1)continue;kinds.push(k);f-=c}
   if(f<0)throw'full '+n;const on=t.worn?shuffle([...kinds.keys()],r).slice(0,Math.min(kinds.length,2+R(first?1:2))):[],one=i=>{for(let z=0;z<40;z++){const q=this.scale(kinds[i],L,on.includes(i),r,first&&!!kinds[i]);if(q)return q}return null};
   L.scales=kinds.map((_,i)=>one(i));if(L.scales.some(q=>!q))continue;
   const score=()=>{Balance.ready(L);const q=Balance.rate(L);tries++;q.e=q.left?10+q.left:Math.abs(q.work/a.work-1);if(q.v.some((x,i)=>x!=null&&x!=L.sol[i]))throw'wrong '+Balance.write(L);return q};
   let q=score(),stale=0;const keep=()=>{if(q.e<1&&(!best||q.e<best.e)&&this.fair(L,q))best={e:q.e,text:Balance.write(L),work:q.work,count:q.count}};keep();
   while(stale<50&&!(best&&best.e<.04)&&Date.now()-t0<time){const i=R(kinds.length),old=L.scales[i],s=one(i);if(!s)break;L.scales[i]=s;const p=score();if(p.e<=q.e){stale=p.e<q.e?0:stale+1;q=p;keep()}else{L.scales[i]=old;stale++}}}
  return best&&{...best,tries}}
};
