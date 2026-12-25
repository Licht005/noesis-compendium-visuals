const M=require('../site/attention/js/math.js'),D=require('../site/attention/js/attention-data.js'),A=require('assert');
for(let s=0;s<3;s++)for(let h=0;h<2;h++){const X=D.embed(s),Q=M.mul(X,D.heads[h].WQ),K=M.mul(X,D.WK),V=M.mul(X,D.WV);
 for(const mask of[false,true]){const r=M.attention(Q,K,V,{mask});
  r.W.forEach((row,i)=>{A(Math.abs(row.reduce((a,b)=>a+b)-1)<1e-12);if(mask)A(row.every((v,j)=>j<=i||v===0))});
  A(r.Z.flat().every(Number.isFinite));}
 const w=D.tokens(s),r=M.attention(Q,K,V);
 if(process.argv[2])console.log(D.heads[h].name+'\n'+w.map((t,i)=>t.padEnd(9)+r.W[i].map(v=>(v*100).toFixed(0).padStart(4)).join('')).join('\n'))}
A(M.softmaxRow([1000,0])[0]===1);
A.deepStrictEqual(M.mul([[1,2],[3,4]],[[5,6],[7,8]]),[[19,22],[43,50]]);
console.log('ok');
