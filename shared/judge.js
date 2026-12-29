// Works out, away from the page so that nothing stutters, whether a level can still be finished. kit.js starts it and
// sends each position. The game's rules.js answers with dead(L, position): true, false, or null for not sure.
let rules;
onmessage=({data:d})=>{
 if(d.file){importScripts(d.file);rules=(0,eval)(d.name);return}
 let dead=null;try{dead=rules.dead(d.L,d.s)}catch{}
 postMessage({id:d.id,dead})};
