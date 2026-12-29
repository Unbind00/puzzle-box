// Number flash: numbers in random places. From level 9, some levels skip numbers, so counting on won't help.
const Flash={
 level(n){const many=Math.min(15,4+Math.floor(n*.28)),[cols,rows]=many<6?[3,4]:many<9?[4,5]:[5,6];return{many,cols,rows,skip:n>8&&n%3==0,time:Math.max(330,720-n*9)}},
 lay(L,round,r){const k=Math.max(3,L.many-2+round-1),where=shuffle([...Array(L.cols*L.rows).keys()],r).slice(0,k);let v=0;return where.map(c=>({c,v:v+=L.skip?1+Math.floor(r()*5):1}))}
};
