// Metro level maker. Starts from a finished map (every square on a line) and keeps only the end stations.
const Metro={
 make(n){
  const r=rng(n*8123+29),Z=[[5,5],[5,5],[5,6],[6,6],[6,6],[6,7],[7,7],[7,7],[7,8],[8,8],[8,9],[9,9],[8,10],[9,10]];
  const s=Math.floor((n-1)/3),[w,h]=s<Z.length?Z[s]:Z[8+Math.floor(r()*6)];
  const want=Math.min(12,Math.round((w+h)/2)+(n<4?-1:0));
  const near=c=>{const x=c%w,y=c/w|0,o=[];if(x)o.push(c-1);if(x<w-1)o.push(c+1);if(y)o.push(c-w);if(y<h-1)o.push(c+w);return o};
  for(;;){
   // every square begins as its own line; lines then steal end squares from each other
   let lines=Array.from({length:w*h},(_,i)=>[i]);const own=lines.map((_,i)=>i);let left=w*h;
   for(let k=0;k<60000;k++){
    const a=Math.floor(r()*lines.length),A=lines[a];if(!A.length)continue;
    const back=r()<.5,e=back?A[A.length-1]:A[0],o=near(e),c=o[Math.floor(r()*o.length)],b=own[c],B=lines[b];
    if(a==b||(B[0]!=c&&B[B.length-1]!=c))continue;
    if(B.length>A.length+1&&r()<.55)continue;
    if(near(c).some(x=>x!=e&&own[x]==a))continue; // no line runs alongside itself
    if(B[0]==c)B.shift();else B.pop();if(!B.length)left--;
    own[c]=a;if(back)A.push(c);else A.unshift(c);
    if(left<=want&&left>=want-1&&k>400&&lines.every(l=>!l.length||l.length>3))return{n,w,h,lines:shuffle(lines.filter(l=>l.length),r)};
   }
  }
 }
};
