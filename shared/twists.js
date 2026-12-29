// The picture on the card that explains a new twist, for each game and each entry in that game's NEWS. The name and the
// words are in NEWS, in the game's rules.js. Pictures are 120 wide and 80 tall with 0,0 in the middle, and sit on the
// game's own background color. The helpers below draw the same things the games do.
const PICS=(()=>{
 const word=(x,y,t,size=16,fill='#fff')=>`<text x="${x}" y="${y+size*.35}" text-anchor="middle" font-family="Sniglet,Nunito,system-ui" font-weight="800" font-size="${size}" fill="${fill}">${t}</text>`;
 const arrow=(d,c,w=4)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
 // Juice bar: a glass standing at y 30. juice lists its colors from the bottom up, ? for a hidden one
 const J={r:'#e23b3b',y:'#f7c51e',g:'#2fa64a',b:'#2f6fe0'};
 const glass=(x,juice,size=4)=>{const top=30-size*13-5;return[...juice].map((c,i)=>`<rect x="${x-11}" y="${16-i*13}" width="22" height="13" fill="${J[c]||'#8f8299'}"/>`+(J[c]?'':word(x,22.500-i*13,'?',11))).join('')+`<path d="M${x-14} ${top}L${x-12} 27Q${x-12} 31 ${x-8} 31H${x+8}Q${x+12} 31 ${x+12} 27L${x+14} ${top}" fill="#fff" fill-opacity=".12" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`};
 // Metro: lines, round stations and square stops
 const line=(d,c)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`;
 const dot=(x,y,t,c)=>`<circle cx="${x}" cy="${y}" r="10" fill="${c}"/>`+word(x,y,t,12),stop=(x,y,t,c)=>`<rect x="${x-9}" y="${y-9}" width="18" height="18" rx="4" fill="${c}"/>`+word(x,y,t,12);
 const tree=(x,y)=>`<rect x="${x-14}" y="${y-14}" width="28" height="28" rx="7" fill="#7cc46a"/><path d="M${x-5} ${y+3}V${y+10}M${x+6} ${y}V${y+7}" stroke="#6b4423" stroke-width="2.600" stroke-linecap="round"/><circle cx="${x-5}" cy="${y-1.5}" r="6.500" fill="#2f7d3b"/><circle cx="${x+6}" cy="${y-5}" r="5.500" fill="#3c9449"/>`;
 // Loose ends: a rope in any color, and its round ends
 const rope=(d,c='var(--cord)')=>`<path d="${d}" fill="none" stroke="var(--edge)" stroke-width="17"/><path d="${d}" fill="none" stroke="${c}" stroke-width="11"/>`,knob=(x,y,c='var(--cord)')=>`<circle cx="${x}" cy="${y}" r="10" fill="${c}" stroke="var(--edge)" stroke-width="3"/><circle cx="${x}" cy="${y}" r="3.500" fill="var(--edge)"/>`;
 // the tag on linked pieces, the same as twin in the game
 const linked=(x,y)=>`<rect x="${x-21}" y="${y-21}" width="42" height="42" rx="8" fill="var(--edge)" fill-opacity=".25" stroke="var(--edge)" stroke-width="3"/>`,tag=(x,y)=>`<rect x="${x-9}" y="${y-9}" width="18" height="18" rx="6" fill="var(--cord)" stroke="var(--edge)" stroke-width="2"/><path d="M0-8.5L9 7H-9Z" transform="translate(${x} ${y}) scale(.7)" fill="var(--tag)"/>`;
 // Number crunch: number tiles and targets
 const tile=(x,y,t,w=24)=>`<rect x="${x-w/2}" y="${y-12}" width="${w}" height="24" rx="7" fill="var(--btn)"/>`+word(x,y,t,14,'var(--btnink)'),goal=(x,y,t,w=30)=>`<rect x="${x-w/2}" y="${y-13}" width="${w}" height="26" rx="8" fill="var(--hit)"/>`+word(x,y,t,15,'#1b1520');
 // Critter chomp: a critter with a number, and candy
 const pet=(x,y,c,t)=>`<path d="M${x-11} ${y-7}L${x-12} ${y-19}L${x-2} ${y-13}ZM${x+11} ${y-7}L${x+12} ${y-19}L${x+2} ${y-13}Z" fill="${c}" stroke="#1d2b2a" stroke-width="2" stroke-linejoin="round"/><circle cx="${x}" cy="${y}" r="15" fill="${c}" stroke="#1d2b2a" stroke-width="2.500"/><circle cx="${x-5}" cy="${y-4}" r="3.500" fill="#fff"/><circle cx="${x+5}" cy="${y-4}" r="3.500" fill="#fff"/><circle cx="${x-5}" cy="${y-3.500}" r="1.700" fill="#1d2b2a"/><circle cx="${x+5}" cy="${y-3.500}" r="1.700" fill="#1d2b2a"/>`+word(x,y+7,t,11,'#1d2b2a');
 const sweet=(x,y,c,r=9)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="#1d2b2a" stroke-width="2"/><circle cx="${x-r/3}" cy="${y-r/3}" r="${r/4}" fill="#fff" opacity=".8"/>`;
 // Parking jam: a car seen from above, its middle at x,y, turned a degrees
 const auto=(x,y,c,a=0,stripes='')=>`<g transform="translate(${x} ${y}) rotate(${a})"><path d="M-15-13H-6M7-13H16M-15 13H-6M7 13H16" stroke="#1d2430" stroke-width="5"/><rect x="-22" y="-12" width="44" height="24" rx="7" fill="${c}"/><rect x="4" y="-8" width="7" height="16" rx="2" fill="#1d2430"/><rect x="-15" y="-8" width="5" height="16" rx="2" fill="#1d2430"/>${stripes?'<path d="M-22-3H-16M-22 3H-16M13-3H21M13 3H21" stroke="#fff" stroke-width="3"/>':''}</g>`;
 const lot='<rect x="-60" y="-40" width="120" height="80" fill="#4b515c"/>',coin=(x,y,r=9)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#ffd45c" stroke="#1d2430" stroke-width="2"/><g transform="translate(${x} ${y}) scale(${r/17})" fill="none" stroke="#1d2430" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="-6" r="5"/><path d="M-1 0H11V5M6 0V4"/></g>`;
 // Light beams: a stretch of light, a mirror leaning / or \, and a gem, all as in the game
 const ray=(d,c)=>`<path d="${d}" fill="none" stroke="${c}" stroke-opacity=".32" stroke-width="13" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="5.500" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="1.800" stroke-linejoin="round"/>`;
 const glassy=(x,y,a,split)=>`<g transform="translate(${x} ${y}) rotate(${a})">${split?'<rect x="-19" y="-4.500" width="38" height="9" rx="4.500" fill="#171d33" stroke="#9fe8ff" stroke-width="2"/><path d="M-13 0H13" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-dasharray="3 5.700"/>':'<rect x="-19" y="-3.500" width="38" height="7" rx="3.500" fill="#8fa0c9"/><rect x="-17" y="-2.700" width="34" height="3" rx="1.500" fill="#fff"/>'}</g>`;
 const jewel=(x,y,a,b=a)=>`<g transform="translate(${x} ${y}) scale(.62)"><path d="M0-20H-12L-23-6L0 23Z" fill="${a}"/><path d="M0-20H12L23-6L0 23Z" fill="${b}"/><path d="M-12-20H12L23-6L0 23L-23-6Z${a==b?'':'M0-20V23'}" fill="none" stroke="#fff" stroke-width="3" stroke-linejoin="round"/></g>`;
 const pair=(x,y,a,t)=>`<rect x="${x-19}" y="${y-19}" width="38" height="38" rx="9" fill="#fff" fill-opacity=".1" stroke="#ffd45c" stroke-width="3"/>`+glassy(x,y,a)+`<rect x="${x+t*12-7}" y="${y-19}" width="14" height="14" rx="4" fill="#ffd45c"/>`+word(x+t*12,y-12,'A',11,'#171d33');
 // Carousel: a trolley with one seat for each color in w (got of them filled), and a bag
 const load=(x,y,w,got=0,mixed=0)=>{const n=w.length;return`<g transform="translate(${x} ${y})"><path d="M-25-19H-31" stroke="#1c1a17" stroke-width="4" stroke-linecap="round"/><rect x="-25" y="-21" width="50" height="34" rx="6" fill="${mixed?'#f4ead9':w[0]}" stroke="#1c1a17" stroke-width="2"/><rect x="-22" y="-8" width="44" height="18" rx="4" fill="#000" fill-opacity=".4"/>${w.map((c,i)=>`<rect x="${(i-(n-1)/2)*42/n-4.500}" y="-5" width="9" height="12" rx="2.500" fill="${mixed||i<got?c:'none'}" stroke="#fff" stroke-width="1.500"${i<got?'':' stroke-dasharray="2.500 2"'}/>`+(mixed?`<circle cx="${(i-(n-1)/2)*13}" cy="-14.500" r="4.500" fill="${c}"/>`:'')).join('')}<circle cx="-14" cy="17" r="4.500" fill="#fff6e2" stroke="#1c1a17" stroke-width="2"/><circle cx="14" cy="17" r="4.500" fill="#fff6e2" stroke="#1c1a17" stroke-width="2"/></g>`};
 const cased=(x,y,c)=>`<path d="M${x-5} ${y-10}V${y-15}H${x+5}V${y-10}" fill="none" stroke="#efe6d6" stroke-width="3"/><rect x="${x-15}" y="${y-11}" width="30" height="26" rx="6" fill="${c}" stroke="#1c1a17" stroke-width="1.500"/><path d="M${x-10} ${y-10}V${y+14}M${x+10} ${y-10}V${y+14}" stroke="#000" stroke-opacity=".22" stroke-width="3.500"/>`,slot=(x,w=38)=>`<rect x="${x-w/2}" y="-30" width="${w}" height="80" rx="10" fill="#1c1a17"/>`;
 return{
  carousel:{
   16:`<g transform="scale(.85)">${load(-29,2,['#e23b3b','#e23b3b'],1)+load(33,2,['#2f6fe0','#2f6fe0','#2f6fe0','#2f6fe0'],2)}</g>`,
   31:slot(-24)+slot(24)+cased(-24,2,'#2fa64a')+cased(24,2,'#f7c51e')+'<path d="M-15 4H15" stroke="#1c1a17" stroke-width="11" stroke-linecap="round"/><path d="M-15 4H15" stroke="#fff6e2" stroke-width="6" stroke-linecap="round"/>'+arrow('M-24-22V-36M-29-32L-24-37L-19-32M24-22V-36M19-32L24-37L29-32','#1c1a17',3.500),
   51:load(-20,4,['#e23b3b','#e23b3b','#e23b3b'],3)+slot(34,40)+cased(34,14,'#2f6fe0')+'<rect x="14" y="-30" width="40" height="80" rx="10" fill="#1c1a17" opacity=".5"/><path d="M28-6V-12A6 6 0 0 1 40-12V-6" fill="none" stroke="#fff6e2" stroke-width="4"/><rect x="22" y="-7" width="24" height="22" rx="5" fill="#ffd45c" stroke="#1c1a17" stroke-width="2"/>'+word(34,4,'1',15,'#1c1a17'),
   81:`<g transform="scale(1.35)">${load(1,1,['#e23b3b','#2f6fe0','#f7c51e'],0,1)}</g>`,
   121:`<g transform="scale(1.35)">${load(-3,3,['#8a45c9','#8a45c9','#8a45c9'],2)}<circle cx="13" cy="-9" r="7.500" fill="#d3122a" stroke="#1c1a17" stroke-width="2"/>${word(13,-9,'2',10)}</g>`},
  beams:{
   16:ray('M-54 8H44M-8 8V-22','#f7c51e')+glassy(-8,8,-45,1)+jewel(44,8,'#f7c51e')+jewel(-8,-25,'#f7c51e'),
   31:pair(-30,6,-45,-1)+pair(30,6,-45,-1)+arrow('M-46-22Q-30-38-14-22M-14-32V-22H-24','#ffd45c',3)+arrow('M14-22Q30-38 46-22M46-32V-22H36','#ffd45c',3),
   51:ray('M-54 0H-8','#e23b3b')+ray('M54 0H8','#5b96ff')+`<g transform="scale(1.5)">${jewel(0,0,'#e23b3b','#5b96ff')}</g>`,
   81:'<rect x="-15" y="-36" width="30" height="72" rx="6" fill="#5b96ff" fill-opacity=".3" stroke="#5b96ff" stroke-width="3"/>'+ray('M-54-17H50','#5b96ff')+ray('M-54 17H-19','#e23b3b')+arrow('M26 11L38 23M38 11L26 23','#ff8a7d',4),
   121:ray('M-54 22H14V-30','#f7c51e')+glassy(14,22,-45)+'<g transform="translate(-20 -9)"><path d="M-16-18L-9-12H9L16-18V8Q16 21 0 21Q-16 21-16 8Z" fill="#b98a5e"/><ellipse cy="11" rx="9" ry="8" fill="#ecd2ae"/><path d="M-12-4Q-7 2-2-4M2-4Q7 2 12-4" fill="none" stroke="#1b1520" stroke-width="2.800" stroke-linecap="round"/><path d="M-3 3H3L0 8Z" fill="#f7a928"/></g>'+arrow('M-52-24H-45L-52-15H-45','#dfe6ff',2.500)},
  parking:{
   16:lot+auto(-30,0,'#e0332b',0,1)+'<rect x="8" y="-17" width="34" height="34" rx="7" fill="#d9cdb2"/><rect x="12" y="-13" width="26" height="26" rx="5" fill="#6b4423"/><circle cx="20" cy="-5" r="8" fill="#2f7d3b"/><circle cx="31" cy="-3" r="8" fill="#3c9449"/><circle cx="25" cy="6" r="8" fill="#348a41"/><circle cx="19" cy="-6" r="2.5" fill="#ffb3d1"/><circle cx="31" cy="-4" r="2.5" fill="#ffe07a"/>',
   31:lot+auto(-22,0,'#9fb4c8')+arrow('M-33 0H-13M-20-7L-12 0L-20 7','#1d2430',9)+arrow('M-33 0H-13M-20-7L-12 0L-20 7','#fff',4.5)+arrow('M12 0H42M33-9L43 0L33 9','#ffd45c',5),
   51:lot+auto(-18,-7,'#f58220',90)+auto(18,7,'#f7c51e',90)+arrow('M-18 0H18','#1d2430',11)+arrow('M-18 0H18','#ffd45c',6),
   81:lot+auto(-22,-16,'#e0332b',0,1)+arrow('M14-16H40M32-24L41-16L32-8','#ff8a7d',5)+auto(-38,18,'#2f6fe0',0,1).replace('rotate(0)','rotate(90) scale(.8)')+arrow('M-14 4V28M-22 20L-14 29L-6 20','#8fbaff',5),
   121:lot+auto(-36,-20,'#8a45c9')+coin(-36,-20)+arrow('M-36-3V8','#ffd45c',3)+'<rect x="-58" y="13" width="44" height="22" rx="5" fill="#ffd45c" fill-opacity=".3" stroke="#ffd45c" stroke-width="2.500" stroke-dasharray="5 3"/>'+coin(-36,24,7)+auto(12,4,'#e0332b',0,1)+[0,1,2,3].map(k=>`<rect x="42" y="${k*8-12}" width="7" height="8" fill="${k%2?'#fff':'#d3122a'}"/>`).join('')+coin(45.500,-20)},
  juice:{
   16:glass(-24,'rybg')+glass(22,'ry',2),
   31:glass(-30,'??b')+arrow('M-6 4H8M3-2L9 4L3 10','#fff')+glass(32,'?g')+'<rect x="19.5" y="1.5" width="25" height="15" rx="3" fill="none" stroke="#ffd45c" stroke-width="3"/>'+arrow('M32-20V-7M26-12L32-6L38-12','#ffd45c',3.5),
   51:glass(-30,'gggg')+arrow('M-6 4H8M3-2L9 4L3 10','#fff')+glass(32,'ybr')+'<path d="M21-36H43L41-18H23Z" fill="#d9a066" stroke="#7a4a1e" stroke-width="2" stroke-linejoin="round"/>'+word(32,-27,'1',13,'#4a2508'),
   81:'<rect x="-52" y="-34" width="50" height="22" rx="11" fill="#36102f"/>'+word(-36,-23,'1st',12)+`<circle cx="-13" cy="-23" r="7" fill="${J.b}" stroke="#fff" stroke-width="2"/>`+arrow('M-26-4V12Q-26 18-20 18H-4M-9 12L-3 18L-9 24','#fff')+glass(26,'bbbb')},
  metro:{
   16:line('M-44 14V-20H0','#2f6fe0')+line('M0-20H44V14','#2f6fe0')+dot(-44,16,'A','#2f6fe0')+dot(44,16,'A','#2f6fe0')+tree(0,14),
   31:'<path d="M0-40V40" stroke="#3fa9e8" stroke-width="10"/><rect x="-9" y="-14" width="18" height="28" fill="#e8c48f"/>'+line('M-42 0H42','#e23b3b')+'<path d="M-9-14H9M-9 14H9" stroke="#8a5a2b" stroke-width="4" stroke-linecap="round"/>'+dot(-42,0,'B','#e23b3b')+dot(42,0,'B','#e23b3b'),
   51:line('M-42 16H0V-16H42','#1f9a48')+dot(-42,16,'C','#1f9a48')+dot(42,-16,'C','#1f9a48')+stop(0,0,'C','#1f9a48'),
   81:line('M-44 0H44','#13a8a3')+'<rect x="-11" y="-16" width="22" height="32" fill="#fff"/>'+line('M0-34V34','#8b46c9')+'<path d="M-9-15V15M9-15V15" stroke="#16244f" stroke-width="3.500" stroke-linecap="round"/>'},
  'loose-ends':{
   16:[-30,30].map(x=>linked(x,12)+rope(`M${x} 12V33`)+knob(x,12)+tag(x+18,-6)+arrow(`M${x-18}-18Q${x-4}-34 ${x+8}-24M${x+2}-32L${x+9}-23L${x-1}-20`,'var(--cord)')).join(''),
   31:rope('M-40 18V-6Q-40-18-28-18H28Q40-18 40-6V18M0-18V18')+knob(-40,18)+knob(0,18)+knob(40,18)+'<circle cx="0" cy="-18" r="8" fill="var(--cord)" stroke="var(--edge)" stroke-width="3"/>',
   51:rope('M-36-18H36','var(--dye1)')+knob(-36,-18,'var(--dye1)')+knob(36,-18,'var(--dye1)')+rope('M-36 18H36','var(--dye2)')+knob(-36,18,'var(--dye2)')+knob(36,18,'var(--dye2)'),
   81:rope('M10 0H44')+knob(10,0)+rope('M-44 0H-14')+knob(-12,0)+arrow('M50-6L56 0L50 6','var(--cord)')+arrow('M-56-6L-50 0L-56 6','var(--cord)')+arrow('M44-18Q0-46-44-18M-44-27V-17H-34','var(--cord)',3)},
  make:{
   16:tile(-39,14,'2')+tile(-13,14,'5')+tile(13,14,'3')+tile(39,14,'7')+arrow('M-46-14L-41-9L-32-19M-20-14L-15-9L-6-19M6-14L11-9L20-19M32-14L37-9L46-19','var(--hit)'),
   31:goal(-22,-16,'12',36)+goal(22,-16,'30',36)+tile(-39,20,'4')+tile(-13,20,'3')+tile(13,20,'5')+tile(39,20,'6'),
   51:['+','\u2212','\u00d7'].map((s,i)=>`<rect x="${i*36-52}" y="-18" width="32" height="36" rx="9" fill="var(--btn)" opacity="${i==1?.45:1}"/>`+word(i*36-36,-5,s,19,'var(--btnink)')+word(i*36-36,10,'\u00d7'+[2,0,1][i],11,'var(--hit)')).join(''),
   101:goal(-38,-16,'8')+goal(0,-16,'21')+goal(38,-16,'45')+tile(-39,20,'3')+tile(-13,20,'5')+tile(13,20,'7')+tile(39,20,'9'),
   161:goal(-43,-16,'6',25)+goal(-14.500,-16,'14',25)+goal(14.500,-16,'32',25)+goal(43,-16,'50',25)+tile(-39,20,'2')+tile(-13,20,'4')+tile(13,20,'8')+tile(39,20,'7')},
  chomp:{
   hide:pet(-26,4,'#ff8a2b',8)+pet(26,4,'#9aa7a4','?'),
   21:'<path d="M-24 4H24" stroke="#1d2b2a" stroke-width="10"/><path d="M-24 4H24" stroke="#ffd45c" stroke-width="5"/>'+pet(-26,4,'#ff8a2b',8)+pet(26,4,'#6fb7ff',5),
   25:'<path d="M-46-12L-36 0L-46 12M-10-12L-20 0L-10 12" fill="#ff9ec6" stroke="#1d2b2a" stroke-width="2" stroke-linejoin="round"/>'+sweet(-28,0,'#ff9ec6',12)+arrow('M0 0H14M9-6L15 0L9 6','#0c3a33')+sweet(34,0,'#ff9ec6',12),
   35:'<rect x="-54" y="-13" width="26" height="26" rx="5" fill="#a9785a" stroke="#1d2b2a" stroke-width="2.500"/><path d="M-47-13L-40-3L-45 4L-38 13" fill="none" stroke="#1d2b2a" stroke-width="2.500"/>'+sweet(-12,0,'#ff8a2b',11)+arrow('M7 0H20M15-6L21 0L15 6','#0c3a33')+'<rect x="29" y="-12" width="24" height="24" rx="5" fill="none" stroke="#1d2b2a" stroke-opacity=".5" stroke-width="2.500" stroke-dasharray="4 4"/>',
   45:'<rect x="-28" y="-28" width="56" height="56" rx="12" fill="#6fb7ff" stroke="#1d2b2a" stroke-width="3"/><path d="M-18-18H-4" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/>'+word(0,2,'6',28,'#1d2b2a')}}
})();
