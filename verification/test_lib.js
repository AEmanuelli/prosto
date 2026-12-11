require('../lib.js'); const {q,Q,compare,stationary,classes,period,hitProb,meanHit,parseExpr}=globalThis.PS;
const P=[[q(1,2),q(1,2),q(0)],[q(1,4),q(1,2),q(1,4)],[q(0),q(1,3),q(2,3)]];
console.log('pi',stationary(P).map(String));
const tests=[["2/6","1/3",true],["0,3333","1/3",true],["0.3","1/3",false],["1-2/3","1/3",true],["\\frac{1}{3}","1/3",true],["4e^{-2}","4*exp(-2)",true],["4exp(-2)","4*exp(-2)",true],["4 e^(-2)","4*exp(-2)",true],["e^-2*4","4*exp(-2)",true],["3^2/27","1/3",true],["sqrt(4)/6","1/3",true],["1/3+","1/3",false],["","1/3",false],["0,25","1/4",true],["−1/4","-1/4",true],["2·3","6",true],["(1/2)^3","1/8",true],["0.125","1/8",true]];
for(const [u,e,exp] of tests){const r=compare(u,e); if(r.ok!==exp) console.log('FAIL',u,e,r);}
console.log('parser tests done');
const Pc=[[q(1),q(0),q(0)],[q(1,2),q(0),q(1,2)],[q(0),q(0),q(1)]];
console.log(JSON.stringify(classes(Pc)), period([[q(0),q(1)],[q(1),q(0)]],0));
console.log(hitProb(Pc,[0],[2]).map(String), meanHit(Pc,[0,2]).map(String));
