const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const norm=input=>{const s=String(input||'');return /^[a-z0-9\u4e00-\u9fa5]+$/.test(s)?s:s.normalize('NFKC').toLowerCase().replace(/[\s\p{P}\p{S}]+/gu,'')};

const slots=Object.create(null);
function takeData(id){
 const read=slots[id];if(!read)throw new Error('Missing offline payload '+id);
 const value=read();delete slots[id];return value
}
function onceField(target,key,load){
 Object.defineProperty(target,key,{configurable:true,enumerable:true,get(){
   const value=load();
   Object.defineProperty(target,key,{value,enumerable:true});
   return value
 }})
}
function by(rows,field){
 const out=Object.create(null);
 for(const row of rows)out[row[field]]=row;
 return out
}
const DATA=JSON.parse(document.getElementById('corpus').textContent);
document.getElementById('corpus').remove();
const {words,articles,sections,cells,books}=DATA;
const U=by(articles,'id'),W=by(words,'id'),K=by(cells,'key'),names=by(words,'name');
function installSheets(reader,views,enhancements){
 document.getElementById('reader-sheet').textContent=reader;
 document.getElementById('views-sheet').textContent=views;
 const tail=document.createElement('style');
 tail.textContent=enhancements;document.head.append(tail)
}
function installLibrary(data){
 // Keep IDs and object identity stable for bookmarks, graph edges and deep links.
 for(const [name,index,key] of [['articles',U,'id'],['words',W,'id'],['cells',K,'key']]){
   for(const record of data[name])Object.assign(index[record[key]],record);
 }
 books.splice(0,books.length,...data.books);
 DATA.bibliography=data.bibliography;DATA.license=data.license;DATA.spelling=data.spelling;DATA.trialCards=data.trialCards;
}
for(const key of ['language','assets','samples'])onceField(DATA,key,()=>takeData(key));
onceField(DATA,'media',()=>{
 const data=takeData('media');
 const base='';
 const all=by(data.gallery,'code');
 for(const item of data.gallery){
   const target=U[item.targetId]||W[item.targetId];
   if(!('title' in item))item.title=target.title||target.name;
   if(!('headline' in item)&&target.question)item.headline=target.question;
   if(!('summary' in item)&&target.definition)item.summary=target.definition;
   if(!('path' in item))item.path='可视化原理图/'+item.file;
   for(const prop of ['path','posterPath','videoPath'])if(item[prop])item[prop]=base+item[prop];
 }
 for(const group of [data.byArticle,data.byWord]){
   for(const key in group)group[key]=all[group[key]]
 }
 data.byCode=all;
 return data
});
// Search has no side effects until a query is entered. The engine and all of
// its private indexes belong to one instance, scoped to this document.
let searchEngine,rankedTerms;
function hasRanking(q){
 if(!rankedTerms)rankedTerms=takeData('rankedTerms');
 return Object.prototype.hasOwnProperty.call(rankedTerms,q)
}
const recentHits=new Map();
function lookupAll(input){
 if(recentHits.has(input))return recentHits.get(input);
 const rows=hasRanking(input)?rankedTerms[input]:null;
 let result;
 if(rows)result=rows.map(([pos,score,flags])=>{
   const item=pos<words.length?words[pos]:articles[pos-words.length];
   return {...makeSearchRow(item),score,matchedAlias:'',correction:false,...flags}
 });
 else{
   if(!searchEngine)searchEngine=createSearch();
   result=searchEngine(input)
 }
 if(input.length<=90&&result.length<=80){
   if(recentHits.size===48)recentHits.delete(recentHits.keys().next().value);
   recentHits.set(input,result)
 }
 return result
}
