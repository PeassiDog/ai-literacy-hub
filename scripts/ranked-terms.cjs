// Generate exact-name entries from the curriculum, never from the test suite.
const queries=new Set(cmdAsks);
const positions=new Map([...words,...articles].map((x,j)=>[x.id,j]));
for(const item of [...articles,...words]){
 queries.add(item.title||item.name);
 for(const label of item.a||[])if(label.length>1)queries.add(label);
 const en=enTag(item);
 if(en){
   queries.add(en);queries.add(en.toLowerCase());
   if(/^[A-Za-z]{3,}$/.test(en)&&enStem(en.toLowerCase()+'s')===(en.toLowerCase()))queries.add(en+'s');
 }
}
for(const key of [...queries]){
 if(!key||key.length>45)queries.delete(key);
}
const table=Object.create(null);
for(const term of queries){
 const hits=lookupAll(term);
 if(!hits.length||hits.some(r=>r.en===undefined||!r.id||!(W[r.id]||U[r.id])||r.key))continue;
 table[term]=hits.map(r=>{
   const raw=makeSearchRow(W[r.id]||U[r.id]),flags={};
   for(const [k,v]of Object.entries(r)){
     if(k==='fuzzyLatin'||k==='score'||k==='matchedAlias'&&!v||k==='correction'&&!v||JSON.stringify(v)===JSON.stringify(raw[k]))continue;
     flags[k]=v
   }
   const short=[positions.get(r.id),r.score];if(Object.keys(flags).length)short.push(flags);return short
 })
}
const searchPrep={variants,ways:normalizedWays(),reverse:normalizedDefinitions(),context:normalizedContext()};
process.stdout.write(JSON.stringify({rankedTerms:table,searchPrep}));
