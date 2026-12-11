const A=require("../nalia-rds-stats.js");const d={header:["x","y","g"],rows:[[1,2,"A"],[2,5,"A"],[4,5,"A"],[5,7,"B"],[7,9,"B"],[9,12,"B"]].map(r=>r.map(String))};
const run=(m,b)=>A.analyze(d,m,"x",b).metrics;
console.log(JSON.stringify({welch:run("welch","g"),paired:run("paired_t","y"),anova:run("anova","g"),ols:run("ols","y")}));
