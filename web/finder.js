/* A reader can type a question around a name or its pronunciation. The correction
   cost applies to that name, never to every fragment inside an unrelated sentence. */
const hintBegin=/^(?:我最近|有人说的|老师说的|他们说的|课上说的|我刚刚|那个叫|我想问下|我想问|我想查|请教一下|请问一下|请问|听别人说|听人说|听老师说|老师提到|我听见|我听到|我听说|听说过|听过|听说|解释下|解释一下|告诉我|你知道|什么是|什么叫做|什么叫|想了解|查一下|介绍一下|想知道|我只知道|学过|我知道|我不明白|不太懂)/;
const hintEnd=/(?:我拼错没有|我有没有写错|这么写对吗|有没有写错|写对了吗|怎么拼|我拼对了吗|听起来|这个词|这个名词|这个概念|这个东西|这个术语|这个叫法|这个说法|整个词|这个词太长了|这个名词太长了|指的是什么|是什么意思|的意思|的中文名|的中文|中文叫什么|中文叫啥|是指啥|是指什么|中文是什么|中文怎么说|中文意思|的全称|的拼音|是哪个词|的原理|怎么解释|怎么理解|怎么回事|是什么东西|这是什么意思|干啥的|是什么啊|是什么|有什么用|什么意思|怎么用|怎么念|怎么读|是干嘛的|干嘛的|是做什么的|做什么用|能做什么|是干什么用的|是干什么的|是做啥的|是用来干嘛的|怎么写|怎么计算|如何计算|怎么算|这个|怎么拼写|怎么拼的|用英文怎么说|英文怎么写|指什么|代表什么|是指|是个什么|是怎么一回事|哪种技术|怎么工作|太长了|到底|究竟|到底是啥|什么|呀|吗|吧|啊|呢|的|是|了|来着)$/;
const latinTone=s=>s.replace(/[üǘǚǜǖ]/g,'v').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function termPrompt(input){
 let s=modernize(latinTone(input.toLowerCase())),was=s;
 if(s.length<2||s.length>56)return [];
 let cut=0;const chunks=[];
 const add=(word,bonus=0)=>{
  if(word.length<2||chunks.some(h=>h.word===word))return;
  chunks.push({word,bonus,latin:/^[a-z]+$/.test(word)})
 };
 for(let n=0;n<5;n++){
   const next=s.replace(hintBegin,'').replace(hintEnd,'');
   if(next===s||next.length<2)break;
   cut++;s=next;if(/[\u3400-\u9fff]/.test(s))add(s,Math.min(2,cut*.6))
 }
 const latinStr=was.match(/[a-z][a-z0-9]*/g)||[];
 if(latinStr.length===1&&latinStr[0]!=='ai'&&latinStr[0]!==s)add(latinStr[0],-3);
 if(cut||!/[一-龥]/.test(s)||s.length<=11)add(s,cut?.9:0);
 return chunks
}
let termIndex=null,soundSpellings=null;
function likeSound(s){
 if(!/^[一-龥]{3,13}$/.test(s))return '';
 if(!soundSpellings){
    soundSpellings=new Map();
    for(const [key,chars] of Object.entries(syllableRows))for(const ch of chars)soundSpellings.set(ch,key)
 }
 let out='';
 for(const ch of s){const sound=soundSpellings.get(ch);if(!sound)return '';out+=sound}
 return out
}
function promptMatches(input,q){
 const out=new Map();
 if(!termIndex){
   const map=new Map(),byLength=new Map();
   const add=(term,k,score,alt,spelling)=>{
      if(!k||k.length<2)return;
      const latin=/^[a-z]+$/.test(k),id=(latin?'l':'c')+k.length;
      const row={term,k,score,alt,spelling,latin};
      if(!map.has(k))map.set(k,[]);
      map.get(k).push(row);
      if((k.length>=(latin?4:3)&&!spelling)||spelling&&k.length>=6){
         if(!byLength.has(id))byLength.set(id,[]);
         byLength.get(id).push(row)
      }
   };
   for(const {s,name,p,keys}of searchIndex){
      add(name,s,190,false,false);
      if(p[2]&&p[2]!==s)add(name,p[2],184,false,false);
      for(const alias of keys)if(alias!==s&&(alias.length<=12||/[a-z]/.test(alias)))add(name,alias,180,true,false);
      if(p[0])add(name,p[0],175,false,true);
      if(p[1])add(name,p[1],171,false,true)
   }
   termIndex={map,byLength}
 }
 const put=(k,score,correction=false)=>{
    if(score>(out.get(k)?.score||0))out.set(k,{score,correction})
 };
 const {map,byLength}=termIndex;
 if(map.has(q))return out;
 for(const v of termPrompt(input)){
   const {word,bonus,latin}=v;
   const z=word.length;
   if(map.has(word)){
      if(word!=='ai')for(const row of map.get(word)){
        if(!latin&&z===2&&q.length>6&&broadWords.has(row.term)&&!hintBegin.test(q)&&!/(这个词|这个名词|什么意思|叫什么|这个术语)/.test(q))continue;
        const score=bonus<0?Math.min(row.score,173):row.score;
        put(row.term,score)
      }
      continue
   }
   if(z<3||z>(latin?30:12)||(!latin&&/(哪|什|就是|就能|这)/.test(word)))continue;
   if(!latin){
      const py=likeSound(word);
      if(py&&map.has(py))for(const row of map.get(py)){
         const target=norm(row.term);
         if(row.spelling&&target.length===z&&distance(target,word,2)<=2&&[...target].some((s,i)=>s===word[i]))put(row.term,174.8,true)
      }
   }
   const limit=z>=(latin?10:6)?2:1;
   for(let i=z-limit;i<=z+limit;i++)for(const row of byLength.get((latin?'l':'c')+i)||[]){
      const {k,term}=row;
      if(latin&&z<5&&k.length>z)continue;
      if(z<5&&(row.alt||row.spelling)&&k.length>z&&!latin)continue;
      if(limit===1&&k[0]!==word[0]&&k[i-1]!==word[z-1])continue;
      const d=distance(k,word,limit);
      if(d>limit)continue;
      if(!latin&&d>1&&(k[0]!==word[0]||k[k.length-1]!==word[word.length-1]))continue;
      const switched=d===1&&z===i&&word.split('').sort().join('')===k.split('').sort().join('');
      const extended=bonus>=0&&q.length>z;
      const confidence=switched?171.2:d>1?110:extended?142:122;
      put(term,confidence-(row.alt?7:row.spelling?4:0)+Math.min(6,z)+bonus,true)
   }
 }
 return out
}
