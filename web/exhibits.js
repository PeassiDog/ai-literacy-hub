/* A separate, complete illustration for each phenomenon. 694 x 322 is the
   compact focus area. Evidence at right moves below it on a small screen. */
const extraPlates={};
// Transcribed from the approved storyboard. The builder checks these fields verbatim.
const stageScripts = {
  "attention": {
    "title": "向量与注意力 · 按上下文关联分量汇总线索",
    "steps": [
      "整句读取",
      "逐词比对",
      "示意比重",
      "汇总线索",
      "换句与单向"
    ],
    "caps": [
      "先读完整句话：小猫追着蝴蝶，它飞走了。光看它字，须结合整句上下文判断指谁。",
      "本例演示双向读完整句：拿它和飞走了的特征，与前文每个词逐一比对关联强弱。",
      "假设这一层分配的示意比重为蝴蝶 72%、小猫 18%、其余 10%，比重不是答案正确率。",
      "按这组示意比重汇总线索，蝴蝶传来的分量最重；实际结论由多层多头共同算出。",
      "若后句改为它喵喵叫了，演示比重转向小猫（76%）；若从左到右续写，读到它时看不到下文。"
    ]
  },
  "semantic": {
    "title": "语义搜索 · 按意思远近而非字面重合查找资料",
    "steps": [
      "口语提问",
      "字面落空",
      "示意坐标",
      "近邻优先",
      "区分干扰"
    ],
    "caps": [
      "用户用口语提问怎么把说的话写下来，整句话里没有出现语音识别四个字。",
      "如果只按字面关键词死板比对，就会漏掉名称不同但意思一致的相关资料。",
      "语义搜索把问题和资料转成向量；这里用教学示意二维坐标表示估算的意思远近。",
      "提问点与语音识别在本例示意坐标里距离仅 0.06，靠得最近，排在首位返回。",
      "语音合成虽含语音二字但方向相反，本例距离 1.50 较远；查到结果仍需细读正文。"
    ]
  },
  "multimodal": {
    "title": "多模态模型 · 同时看懂统计图与文字提问，精细数字仍须核表",
    "steps": [
      "图文同输",
      "提取特征",
      "图文对齐",
      "刻度易偏",
      "查表核实"
    ],
    "caps": [
      "把运动会积分柱状图和文字问题同时交给多模态模型，单看图或单看字都无法作答。",
      "模型把柱高、坐标刻度与问题里的第一、几分分别编成可互相比较的数值特征。",
      "问题里的第一对准最高那根柱子，顺着柱底找到三班，完成图文跨模态对齐。",
      "放大柱顶可见它略高于 40 分刻度线，模型视觉估读时容易粗略报成约 40 分。",
      "核对原始计分表（一班 32、二班 36、三班 41、四班 28），确认三班实得 41 分。"
    ]
  },
  "exposure": {
    "title": "信息茧房 · 单类点击连环加权让推荐视野越收越窄",
    "steps": [
      "四类均衡",
      "只点一类",
      "持续倾斜",
      "视野收窄",
      "切看全分类"
    ],
    "caps": [
      "起初推荐栏有 12 个位置，科普、运动、音乐、美食四个频道各占 3 席。",
      "按这条简化规则，读者只点开科普后，下一轮系统从其余三类各挪 1 席给科普。",
      "看到大片科普后继续点击，科普涨到 9 席，另外三个频道各只剩 1 席。",
      "连点三轮后 12 席全被同类占满：没点其他主题，往往是因为根本没机会看见。",
      "切换到全部分类目录或主动检索跨领域话题可重获多元内容；原推荐栏未必自动重置。"
    ]
  },
  "missing": {
    "title": "选择偏差 · 偏颇取样高估整体，满刻度与分母还原真相",
    "steps": [
      "年级全体",
      "球场取样",
      "偏颇推算",
      "补查全局",
      "对比反差"
    ],
    "caps": [
      "想调查全年级 128 名同学里有多少人每周至少打 3 次篮球，取样地点决定结果偏差。",
      "如果只去放学后的篮球场问在场的 36 人，其中 16 人达到每周至少打 3 次标准。",
      "球场样本比例达 44.4%（16/36），但不在球场的 92 名同学此时尚未调查、情况未知。",
      "补查其余 92 名同学后发现其中达标为 0 人，全年级 128 人现已核实完毕。",
      "达标的 16 人没变，只是分母从 36 换成 128，全年级真实比例仅 12.5%（按 100% 满刻度对照）。"
    ]
  },
  "sort": {
    "title": "推荐排序 · 计分权重改变会令榜首与排名彻底洗牌",
    "steps": [
      "四条候选",
      "看重点击",
      "排出榜首",
      "改重收获",
      "名次洗牌"
    ],
    "caps": [
      "四条校园科普视频配有例题假设的吸引点击分和看完收获分，准备按不同规则排序。",
      "规则甲更看重短期热度：吸引点击分乘 3 倍，加上看完收获分算总分。",
      "按规则甲排序，夸张标题快讯以 30 分冲上榜首，最先获得大众曝光。",
      "材料不变，改用规则乙把看完收获分乘 3 倍（完播不等同于真正学会）。",
      "实验慢讲深析以 32 分跃居榜首，A 与 D 同为 18 分按原序排；排第一取决于排序目标。"
    ]
  },
  "generative": {
    "title": "生成式 AI 与大语言模型 · 按概率逐段接龙，事实须独立查证",
    "steps": [
      "海量阅读",
      "学习规律",
      "接收提示",
      "逐段接龙",
      "查证补全"
    ],
    "caps": [
      "大语言模型在海量文本里学习词语搭配和上下文衔接的统计规律，而非死存答案库。",
      "它掌握的是给定前文后哪个片段接上去更通顺，并非自带真实性查验引擎。",
      "输入提示请用一句话向小学生解释春雷，模型以此为起点估算候选片段概率。",
      "每选中一个高概率片段就并回前文再算下一步，接出初稿并标为待核实。",
      "对照权威气象资料核查，补全闪电加热空气迅速膨胀发声的因果，查证后才算核实。"
    ]
  },
  "finetune": {
    "title": "预训练与微调 · 继续训练改写内部参数，区别于临时贴纸条",
    "steps": [
      "通识预训练",
      "直接讲太晦涩",
      "示范集改参数",
      "生动分步讲",
      "对比临时便签"
    ],
    "caps": [
      "预训练先在海量通用文本上学习，建成掌握基础读写与常识的蓝色通用底座。",
      "直接让它给小学三年级讲月亮为什么圆缺，它会甩出朔望月 29.53 天这类成人术语。",
      "灌入优秀科学老师的启发式教学示范继续训练，内部参数节点真实更新变绿。",
      "内部参数改好后再问同一道题，它自然用上手电筒照橙子做实验的通俗讲法。",
      "微调真正改了内部参数，关掉对话依然有效；临时提示只是外部便签，撕掉即恢复原样。"
    ]
  },
  "agent": {
    "title": "智能体 · 围绕目标拆步、调工具并在关键处交人拍板",
    "steps": [
      "接收目标",
      "拆解规划",
      "调用工具",
      "观察纠偏",
      "交出人工审核"
    ],
    "caps": [
      "普通对话工具答完一句就停下；智能体则围绕你设定的目标，分步推进任务。",
      "接到安排本周运动会日程目标后，它先拆出查天气、核对场地、排时间表三步。",
      "它按权限调用天气和场馆表工具，查出周四下午有雨，室外跑道无法使用。",
      "查室内馆周四已占满后，改查周五晴天档期，确认周五天晴且室外跑道空闲。",
      "生成完整备选草案后停在人工确认关口：工具负责跑腿试错，最终决定由老师拍板。"
    ]
  },
  "deepfake": {
    "title": "深度伪造与内容凭证 · 凭证查链与官方独立渠道双重核实",
    "steps": [
      "逼真合成",
      "细节破绽",
      "情况一查凭证",
      "情况二无凭证",
      "多方独立核实"
    ],
    "caps": [
      "深度伪造能用少量照片和几秒录音，合成出外貌、嗓音都酷似熟人或名人的假视频。",
      "可初步观察口型节奏与面部边缘光影，但高水平伪造单靠肉眼和耳朵很难看穿。",
      "情形一：若文件带有内容凭证，可查数字签名链查看记录的 AI 音频替换或剪辑环节。",
      "情形二：许多真实文件转存后也会丢凭证或本无凭证，无凭证不等于假，须查官方首发。",
      "凡涉及停课、转账或隐私，绝不轻信单段音视频，必须经官方通知栏或当面独立核实。"
    ]
  }
};
function exhibit(id,title,steps,caps,draw,poster=3.9,tempo=4.9,early=[]){
 const info=Array.isArray(steps)?steps:steps.split(' ');
 const make=(i,p)=>{
  const res=draw(i,p,i+p);
  if(res.full)return res.full;
  const {panel,heading,report,focus,note='',right=''}=res;
  let h=label(400,heading)+put(panel,58,72)+ln(785,78,785,361,C.grid,1.2);
  const reveal=i>0?seg(p,.06,.30):1;
  if(right)h+=fade(put(right,795,66),reveal);
  else{
   h+=fade(tx(974,128,report,23,C.sub,570),reveal);
   const strong=typeof focus==='string'?focus:focus[0],tint=typeof focus==='string'?C.cyan:focus[1];
   const size=Math.min(44,Math.floor(337/glyphUnits(strong)));
   h+=fade(tx(974,230,strong,size,tint,645)+tx(974,321,note,Math.min(21,315/glyphUnits(note||' ')),C.sub,510),reveal)
  }
  return h
 };
 film(id,title,info,caps,make,poster,tempo);
 extraPlates[id]=draw;
 if(early.length)cues[id]=early;
}
function tag(x,y,s,c=C.ink,size=23){
 return tx(x,y,s,size,c,545)
}
function actor(x,y,r,c,s,n=30){
 return circ(x,y,r*1.35,c,.042)+circ(x,y,r*1.12,c,.093)+circ(x,y,r,C.card,1,c,1.8)+tx(x,y+Math.floor(n*.37),s,n,c,610)
}
function wire(x,y,u,v,q,c=C.cyan){
 let d=clamp(q);return trail(x,y,u,v,d,c,4)+(d>=.96?put(shape('M-9 -5L1 0L-9 5Z',c),u,v,1,1,Math.atan2(v-y,u-x)*180/Math.PI):'')
}
function cardText(x,y,w,s,c=C.ink,size=24,edge=C.grid,h=63){
 return box(x-w/2,y-h/2,w,h,C.card,13,edge,1.3)+tx(x,y+size*.34,s,size,c,570)
}
function limits(l,r,q){return mix(l,r,clamp(q))}
function plotLine(points,c,w=3){return path(points.map(([x,y],k)=>(k?'L':'M')+r2(x)+' '+r2(y)).join(''),c,w)}
function later(a,i){return a[Math.min(i,a.length-1)]}

/* 真实实景照片卡片（用于图像特征全画幅动画及封面） */
function realPetPhoto(key,x,y,w,h,labelTxt,badgeCol,borderCol,scanP=0,focusBox=false,cid='p'){
 const src=typeof assetUrl==='function'?assetUrl(key):'';
 let g=box(x-4,y-4,w+8,h+8,C.card,16,borderCol||C.grid,2);
 g+='<clipPath id="'+cid+'"><rect x="'+r2(x)+'" y="'+r2(y)+'" width="'+r2(w)+'" height="'+r2(h)+'" rx="12"/></clipPath>';
 g+='<g clip-path="url(#'+cid+')">';
 if(src)g+='<image href="'+src+'" x="'+r2(x)+'" y="'+r2(y)+'" width="'+r2(w)+'" height="'+r2(h)+'" preserveAspectRatio="xMidYMid slice"/>';
 else g+=box(x,y,w,h,'#1E293B',0);
 if(scanP>0&&scanP<1){
   const sy=y+scanP*(h-10);
   g+=box(x,sy,w,10,badgeCol||C.cyan,0,'none',0,.34)+ln(x,sy+5,x+w,sy+5,'#FEF08A',2.4);
 }
 if(focusBox){
   // Dim outer background slightly and spotlight the animal face/ears in center
   g+=box(x,y,w,h,'#020617',0,'none',0,.42);
   const fx=x+w*.18,fy=y+h*.14,fw=w*.64,fh=h*.70;
   if(src){
     g+='<clipPath id="'+cid+'_in"><rect x="'+r2(fx)+'" y="'+r2(fy)+'" width="'+r2(fw)+'" height="'+r2(fh)+'" rx="12"/></clipPath>'+
        '<image href="'+src+'" x="'+r2(x)+'" y="'+r2(y)+'" width="'+r2(w)+'" height="'+r2(h)+'" preserveAspectRatio="xMidYMid slice" clip-path="url(#'+cid+'_in)"/>';
   }
   g+=box(fx,fy,fw,fh,'none',12,C.green,2.6)+scanBox(fx+4,fy+4,fw-8,fh-8,'#6EE7B7');
 }
 g+='</g>';
 if(labelTxt){
   const bw=Math.max(112,labelTxt.length*16+28);
   g+=box(x+10,y+10,bw,30,'rgba(10,19,36,.84)',15,badgeCol||C.cyan,1.4)+tx(x+10+bw/2,y+30,labelTxt,15.5,badgeCol||'#FFF',680);
 }
 return g
}
function petPhotoCard(x,y,k,isDog,isSnow){
 const key=isDog?(isSnow?'ch2_dog_snow':'ch2_dog_grass'):(isSnow?'ch2_cat_snow':'ch2_cat_grass');
 const w=146*k,h=112*k;
 return realPetPhoto(key,x-w/2,y-h/2,w,h,'',isDog?C.amber:C.purple,isDog?C.amber:C.purple,0,false,'pc_'+Math.round(x)+'_'+Math.round(y))
}
exhibit('features','图像特征 · 换掉背景后，偷懒只看背景色的程序立刻露馅',
 '背景绑死 两种认法 换草地露馅 补齐照片 聚焦真轮廓',
 ['训练相册里小狗总配白雪地、小猫总配绿草地，动物和背景颜色绑在了一起。','在这两张图上，偷懒只看背景颜色和认真看耳朵轮廓都能答对 2 张。','把同一只小狗放到绿草地上，只看背景色的程序立刻错认成小猫。','补齐草地小狗与雪地小猫四张照片后，只看背景色立刻跌到对 2 错 2。','去掉背景干扰、盯住耳朵眼鼻等主体轮廓，无论换什么场景都能稳稳认对。'],
 (i,p,t)=>{
  let full='';
  const heads=[
    '1. 训练照片凑巧绑死背景：小狗全在白雪地，小猫全在绿草地',
    '2. 两条规则同时测试：偷懒只看底色，竟然也能拿满分',
    '3. 保持同一只小狗不变，只把白雪地换成绿草地：偷懒规则瞬间露馅',
    '4. 补齐四种背景搭配：只看底色跌到 50%，只有看轮廓全对',
    '5. 真正靠谱的图像特征：甩掉背景颜色，盯紧耳朵与脸部轮廓'
  ];
  full+=tx(600,38,heads[i],21,C.ink,660);

  if(i===0){
    const a1=seg(p,.04,.45),a2=seg(p,.22,.65);
    full+=fade(realPetPhoto('ch2_dog_snow',96,76,340,256,'雪地小狗',C.amber,C.amber,0,false,'f0a')+
      box(148,346,236,34,'rgba(122,184,255,.16)',17,C.blue,1.4)+tx(266,369,'小狗 ↔ 总是白色雪地',16.5,C.blue,660),a1);
    full+=fade(realPetPhoto('ch2_cat_grass',486,76,340,256,'草地小猫',C.purple,C.purple,0,false,'f0b')+
      box(538,346,236,34,'rgba(62,224,184,.16)',17,C.green,1.4)+tx(656,369,'小猫 ↔ 总是绿色草地',16.5,C.green,660),a2);
    // Right insight card
    full+=fade(box(868,94,284,238,C.card,18,C.amber,1.6)+
      tx(1010,146,'藏着一个隐患',21,C.amber,700)+
      tx(1010,198,'背景颜色太抢眼',19,C.ink,600)+
      tx(1010,236,'电脑可能会偷懒',19,C.ink,600)+
      tx(1010,282,'不看猫狗 · 只看底色',19,C.amber,680),seg(p,.48,.85));
  }else if(i===1){
    const s1=seg(p,.05,.52),s2=seg(p,.35,.85);
    full+=realPetPhoto('ch2_dog_snow',78,76,304,232,'雪地小狗',C.amber,C.amber,s1,false,'f1a');
    full+=realPetPhoto('ch2_cat_grass',416,76,304,232,'草地小猫',C.purple,C.purple,s1,false,'f1b');
    // Score duel panel on right
    full+=box(758,76,396,294,C.card,18,C.grid,1.5)+tx(956,114,'两套认图规则打分',20,C.ink,660);
    // Rule 1: Background color shortcut
    full+=box(782,138,348,96,C.tint,14,C.amber,1.7)+
      tx(802,170,'偷懒规则：只看底色（白=狗，绿=猫）',15.5,C.amber,660,'start')+
      beamGauge(802,202,230,s1,C.amber,13)+tx(1114,208,s1>.7?'2 / 2 对':'测中',18,C.amber,700,'end');
    // Rule 2: True pet contour
    full+=box(782,254,348,96,C.tint,14,C.green,1.7)+
      tx(802,286,'靠谱规则：看耳朵、鼻头与脸型轮廓',15.5,C.green,660,'start')+
      beamGauge(802,318,230,s2,C.green,13)+tx(1114,324,s2>.7?'2 / 2 对':'测中',18,C.green,700,'end');
    full+=tx(398,354,'训练照太单一，两条规则暂时打成平手',18.5,C.sub,580);
  }else if(i===2){
    // Dramatic real-photo wipe from Snow Dog -> Grass Dog!
    const wipe=seg(p,.14,.62),errP=seg(p,.62,.92);
    full+=realPetPhoto('ch2_dog_snow',72,78,312,240,'原来的雪地小狗',C.blue,C.blue,0,false,'f2a')+
      tx(228,354,'两套规则都认对：小狗 ✓',18,C.green,650);
    full+=channelPath([[396,198],[462,198]],C.cyan,seg(p,.04,.24),3);
    // Wiping photo box at x=474..786
    const wx=474,wy=78,ww=312,wh=240;
    const cutX=r2(wx+ww*(1-wipe));
    const snowSrc=typeof assetUrl==='function'?assetUrl('ch2_dog_snow'):'';
    const grassSrc=typeof assetUrl==='function'?assetUrl('ch2_dog_grass'):'';
    full+=box(wx-4,wy-4,ww+8,wh+8,C.card,16,C.amber,2.2)+
      '<clipPath id="f2wipe"><rect x="'+wx+'" y="'+wy+'" width="'+ww+'" height="'+wh+'" rx="12"/></clipPath>'+
      '<g clip-path="url(#f2wipe)">'+
      (snowSrc?'<image href="'+snowSrc+'" x="'+wx+'" y="'+wy+'" width="'+ww+'" height="'+wh+'" preserveAspectRatio="xMidYMid slice"/>':'')+
      '<clipPath id="f2grass"><rect x="'+cutX+'" y="'+wy+'" width="'+r2(wx+ww-cutX)+'" height="'+wh+'"/></clipPath>'+
      (grassSrc?'<image href="'+grassSrc+'" x="'+wx+'" y="'+wy+'" width="'+ww+'" height="'+wh+'" preserveAspectRatio="xMidYMid slice" clip-path="url(#f2grass)"/>':'')+
      (wipe>0&&wipe<1?ln(cutX,wy,cutX,wy+wh,C.cyan,3.2):'')+
      '</g>'+
      box(wx+10,wy+10,162,30,'rgba(10,19,36,.84)',15,C.amber,1.4)+tx(wx+91,wy+30,'换到绿草地的小狗',15,C.amber,680);
    full+=tx(630,354,'小狗没变，只把背景换成绿草地',18,C.ink,600);
    // Right verdict cards
    full+=fade(
      box(822,82,332,124,'rgba(239,68,68,.16)',16,'#F87171',2)+
      tx(988,120,'偷懒规则（只看底色）',17.5,'#FCA5A5',660)+
      tx(988,158,'看到绿底 → 错认成小猫 ×',20,'#F87171',720)+
      tx(988,188,'立刻露馅！',16,C.sub,580)+
      box(822,226,332,118,'rgba(16,185,129,.16)',16,C.green,2)+
      tx(988,262,'靠谱规则（看耳朵与脸型）',17.5,'#6EE7B7',660)+
      tx(988,302,'盯住主体 → 依然认出小狗 ✓',19.5,C.green,700),
      errP
    );
  }else if(i===3){
    const enter=seg(p,.06,.48),barP=seg(p,.35,.85);
    const items=[
      ['ch2_dog_snow','雪地小狗',84,74,1],['ch2_cat_grass','草地小猫',366,74,1],
      ['ch2_dog_grass','草地小狗',84,230,enter],['ch2_cat_snow','雪地小猫',366,230,enter]
    ];
    items.forEach(([k,lb,x,y,al],idx)=>{
      full+=fade(realPetPhoto(k,x,y,252,138,lb,idx%2===0?C.amber:C.purple,idx>=2?C.cyan:C.grid,0,false,'f3_'+idx),al);
    });
    // Right racing meters
    full+=box(666,74,484,296,C.card,18,C.grid,1.6)+tx(908,116,'四张全考 · 准确率立刻拉开差距',19.5,C.ink,660);
    full+=tx(696,172,'偷懒只看底色：错 2 张，仅剩 50%',17.5,'#FCA5A5',660,'start')+
      beamGauge(696,204,424,mix(1,.5,barP),'#F87171',16)+tx(1120,172,'2 / 4 ×',19,'#F87171',700,'end');
    full+=tx(696,274,'认真看身体轮廓：四张全对 100%',17.5,'#6EE7B7',660,'start')+
      beamGauge(696,306,424,1,C.green,16)+tx(1120,274,'4 / 4 ✓',19,C.green,700,'end');
  }else{
    // Step 4: All 4 real photos with luminous green contour spotlight dimming backgrounds!
    const sp=seg(p,.08,.65);
    const items=[
      ['ch2_dog_snow','雪地小狗 · 认狗 ✓',68],['ch2_cat_grass','草地小猫 · 认猫 ✓',344],
      ['ch2_dog_grass','草地小狗 · 认狗 ✓',620],['ch2_cat_snow','雪地小猫 · 认猫 ✓',896]
    ];
    items.forEach(([k,lb,x],idx)=>{
      full+=realPetPhoto(k,x,84,240,214,lb,C.green,C.green,0,sp>.2,'f4_'+idx);
    });
    full+=fade(box(246,332,708,46,'rgba(16,185,129,.16)',23,C.green,1.8)+
      tx(600,362,'好特征 = 换背景、换光线依然稳稳指向动物本身（耳朵 · 眼鼻 · 轮廓）✓',18.5,'#6EE7B7',680),sp);
  }
  return {full,panel:full,heading:heads[i],report:'',focus:''}
 },0,5.0)
// Explicit features for this classroom calculation. Search in the book uses
// a separate lexical index. No pretrained language model is implied here.
function contextState(i,p){
 const add=i<=1?0:i===2?Math.round(30*seg(p,.05,.56)):30;
 const dropped=i<3?0:i===3?clamp(Math.floor((p-.105)/.012)+1,0,20):20;
 return {add,dropped,count:90+add-dropped}
}
exhibit('window','上下文窗口 · 超出容量上限时，最早的内容会被挤出视野',
 '固定视窗 装入九十词 新来塞不下 挤出开头规则 开头成灰雾',
 ['模型一次能同时看清的文字上限是一扇 100 词元的固定玻璃视窗。','先装入 90 个词元，最前面橙色卡片写着按日期排序的要求，右侧只剩 10 格空位。','再新加 30 个词元，总量涨到 120 个，直接撞上视窗右边界塞不下了。','视窗只能留住最近的 100 词元：整条对话左移，最左侧的橙色排序规则被推出窗外灰雾里。','再让它按日期排序时，视窗里已找不到开头那张橙卡，必须重新提醒才能生效。'],
 (i,p)=>{
   // Physical glowing glass sliding viewing window (x=246..966 = 720px = 100 tokens -> 7.2px per token, leaving 234px on right for overflow card!)
   const winX=246,winW=720,winY=116,winH=172,pxPerTok=7.2;
   const shiftTok=i<3?0:i===3?20*seg(p,.12,.82):20;
   const fillP=i===1?seg(p,.06,.72):1;
   const newInP=i===2?seg(p,.08,.68):i>=3?1:0;
   const used=i===0?0:i===1?Math.round(90*fillP):i===2?90+Math.round(30*newInP):100;
   const heads=[
     '1. 模型一次能看清的文字有限：假设这扇蓝框视窗最多装 100 词元',
     '2. 先放进 90 词元对话（最前面橙卡写着按日期排序），还剩 10 格空位',
     '3. 新来 30 词元：90 + 30 = 120，超出视窗容量 20 词元（右半截塞不下）',
     '4. 只留最近 100 词元：整条对话向左滑动，开头橙卡被挤出窗外灰雾',
     '5. 开头规则掉出视野之外：模型眼里只剩蓝绿三卡，需要重新写明要求'
   ];
   let full=tx(600,38,heads[i],20.5,C.ink,660);

   // Left fog zone (x=24..232) representing forgotten / outside-window region
   full+=box(24,winY,208,winH,'rgba(15,23,42,.68)',14,C.grid,1.2)+
     tx(128,winY-16,'← 视窗之外（看不见）',15,C.sub,580);

   // Glowing glass window backdrop + ruler ticks (0..100 tokens)
   full+=box(winX,winY,winW,winH,'rgba(26,92,224,.09)',16,i===2&&newInP>.5?'#F87171':C.cyan,2.8);
   full+=tx(winX+winW/2,winY-16,'模型当前视野：上下文窗口（上限 100 词元）',17.5,C.cyan,680);
   for(let tk=0;tk<=100;tk+=20){
     const rx=winX+tk*pxPerTok;
     full+=ln(rx,winY+winH,rx,winY+winH+12,C.sub,1.5)+tx(rx,winY+winH+30,tk,15,C.sub,560);
   }

   // Conversation cards positioned cleanly on the continuous filmstrip
   const cards=[
     {tok0:0,len:20,t1:'开头规则',t2:'按日期排序',sub:'20 词元',col:C.amber,fill:'rgba(245,158,11,.22)',show:i>=1},
     {tok0:20,len:35,t1:'原有对话 A',t2:'校园科技节安排',sub:'35 词元',col:C.blue,fill:'rgba(56,189,248,.16)',show:i>=1},
     {tok0:55,len:35,t1:'原有对话 B',t2:'社团报名名单',sub:'35 词元',col:C.blue,fill:'rgba(56,189,248,.16)',show:i>=1},
     {tok0:90,len:30,t1:'新加入内容',t2:'运动会补充日程',sub:'30 词元',col:C.green,fill:'rgba(16,185,129,.22)',show:i>=2}
   ];
   cards.forEach((c,idx)=>{
     if(!c.show)return;
     const slide=idx===3?mix(1180,winX+(c.tok0-shiftTok)*pxPerTok,newInP):winX+(c.tok0-shiftTok)*pxPerTok;
     const cw=c.len*pxPerTok-8;
     const appear=idx<3?(i===1?seg(p,idx*.16,.44+idx*.16):1):newInP;
     const outLeft=slide+cw<winX+16;
     const alpha=outLeft?.38:1;
     const bCol=outLeft?'#64748B':c.col;
     full+=fade(
       box(slide+4,winY+20,cw,winH-40,outLeft?'rgba(30,41,59,.85)':c.fill,14,bCol,outLeft?1.5:2.2)+
       tx(slide+4+cw/2,winY+66,c.t1,idx===0?16.5:18,bCol,700)+
       tx(slide+4+cw/2,winY+104,c.t2,idx===0?15.5:17,outLeft?C.sub:C.ink,620)+
       tx(slide+4+cw/2,winY+136,outLeft?'已挤出视野':c.sub,14.5,outLeft?'#FCA5A5':C.sub,580),
       appear*alpha
     );
   });

   // Step 4 radar sweep inside window ONLY, showing it can't see the left card
   if(i===4){
     const scanX=winX+20+seg(p,.1,.78)*(winW-60);
     full+=box(scanX-18,winY+8,36,winH-16,C.cyan,8,'none',0,.18)+ln(scanX,winY+8,scanX,winY+winH-8,C.cyan,2.4);
     full+=box(54,winY+winH+10,148,32,'rgba(239,68,68,.2)',16,'#F87171',1.6)+tx(128,winY+winH+31,'已掉出窗外 ×',14.5,'#FCA5A5',700);
   }

   // Bottom live capacity meter bar
   const barCol=i===2&&newInP>.4?'#F87171':i>=3?C.green:C.cyan;
   const statusTxt=i===0?'当前已用：0 / 100 词元（空窗口）':i===1?'当前已用：'+used+' / 100 词元（还剩 '+(100-used)+' 格）':i===2?'合计需要：'+(90+Math.round(30*newInP))+' / 100 词元（超出 '+Math.max(0,Math.round(30*newInP)-10)+' 格！）':i===3?'正在左移：最早 20 词元滑出左侧，新 30 词元全部进窗':'当前窗口保留最近 100 词元 · 如需按日期排序请重新发一遍要求';
   full+=box(220,342,760,44,C.card,22,barCol,1.6)+tx(600,371,statusTxt,17.5,barCol,660);
   return {full,panel:full,heading:heads[i],report:'',focus:''}
 },0,4.85)

/* The dates and the seven *unlocated* citations are distinct from
   the later determination. Do not infer nonexistence from a failed lookup. */
function excerptIcon(x,y,c,marked=0){
 const body=shape('M-55 -68H22L55 -35V68H-55Z',C.card,c,2)+shape('M22 -67V-35H54',C.track,c,1.5);
 let g=body;
 for(let j=0;j<5;j++){
    let active=j===2||j===3;
    g+=ln(-36,-37+j*20,[-2,32,35,16,31][j],-37+j*20,active?c:C.edge,active?4.2:2.4,active?.93:.62)
 }
 if(marked)g+=box(-43,-7,86,40,c,4,'none',0,.115*marked);
 return put(g,x,y)
}
exhibit('retrieve','模型幻觉与检索增强 · 写着出处不等于真有原件，先查档案再作答',
 'AI写假出处 档案库查无 多渠道核对 法院定性假 先查再答RAG',
 ['2023 年真实案例：AI 写出一份格式极其逼真的法律材料，列出 7 条看似完整的判决引用。','对方去公开档案库逐条扫描检索，7 条引用全部亮起待核问号，一条都找不到。','单次没搜到先标存疑，必须顺着案名、编号、原文换多渠道核查，不草率定性。','6 月 22 日法院公开裁定书盖章确认：多份判决并不存在，引文确系 AI 编造。','检索增强生成（RAG）改变顺序：先打开真实档案柜调出原件，再让模型照原件写答案。'],
 (i,p,t)=>{
   const heads=[
     '1. AI 按常见格式顺手拼出 7 条看似逼真的判决引用，律师直接提交',
     '2. 公开档案库逐条扫描：7 条引用全部查不到原件，集体亮灯存疑',
     '3. 严谨核查三要素：顺着案名、编号、原文换多渠道复查，不凭单次漏搜妄断',
     '4. 法院公开裁定书确认：判决并不存在，逼真出处全是模型编造的幻觉',
     '5. 检索增强（RAG）解法：先开档案柜找真实原件，再照原文作答并回查页码'
   ];
   let full=tx(600,38,heads[i],20,C.ink,660);

   if(i<4){
     // Left: AI Legal Brief Document
     full+=box(74,78,300,282,C.card,16,i===3?'#F87171':C.cyan,2)+
       box(94,96,260,36,i===3?'rgba(239,68,68,.18)':'rgba(56,189,248,.16)',10,i===3?'#F87171':C.cyan,1.4)+
       tx(224,120,i===3?'法院裁定：存在编造引用':'提交的法律引用材料',17,i===3?'#FCA5A5':C.cyan,680);
     ['案例 1：Varghese 案 · 标称 2019','案例 2：Shaboon 案 · 标称 2013','案例 3：Petersen 案 · 标称 2012','案例 4：Martinez 案 · 标称 2019','…… 对方先列出 7 条待核出处'].forEach((line,k)=>{
       const yy=168+k*38,a=i===0?seg(p,k*.1,.35+k*.1):1;
       full+=fade(box(96,yy-20,256,30,C.tint,7,i===3?'#F87171':C.grid,1)+tx(110,yy,line,14.5,i===3?'#FCA5A5':C.ink,580,'start'),a);
     });

     // Center animated pulse arrow
     const q=seg(p,.06,.56);
     const col=i===0?C.cyan:i===3?'#F87171':C.amber;
     full+=channelPath([[384,218],[496,218]],col,q,3);

     // Right panel changes cleanly per investigation stage
     full+=box(512,78,616,282,C.card,16,col,1.8);
     if(i===0){
       full+=tx(820,136,'看起来格式工整，其实尚未查过任何原件',21,C.ink,650)+
         excerptIcon(820,234,C.blue,1)+
         fade(box(646,314,348,34,'rgba(245,158,11,.18)',17,C.amber,1.4)+tx(820,337,'语言通顺 ≠ 事实存在',17,C.amber,680),seg(p,.45,.82));
     }else if(i===1){
       full+=tx(820,122,'检索公开法庭档案库：7 条全部未命中',20,C.amber,660);
       for(let j=0;j<7;j++){
         const z=seg(p,.06*j,.34+.06*j),cx=584+j*78;
         full+=fade(box(cx-28,162,56,92,C.tint,10,C.amber,1.8)+tx(cx,200,'#'+(j+1),15,C.sub,600)+tx(cx,236,'？',28,C.amber,750),z);
       }
       full+=fade(box(670,292,300,40,'rgba(245,158,11,.18)',20,C.amber,1.6)+tx(820,318,'7 条存疑 · 查不到原件',19,C.amber,700),seg(p,.55,.85));
     }else if(i===2){
       full+=tx(820,118,'单次没搜到先标存疑 · 换渠道逐项核对三要素',19.5,C.ink,650);
       [['核对案名','换官方卷宗库再查'],['核对编号','对照年份与法院代码'],['核对原文','确认整段引文出处']].forEach(([k,sub],idx)=>{
         const yy=168+idx*64,z=seg(p,idx*.16,.46+idx*.16);
         full+=fade(box(556,yy-24,528,48,C.tint,12,C.amber,1.5)+tx(580,yy+6,k,19,C.amber,700,'start')+tx(700,yy+6,sub,17,C.ink,560,'start')+tx(1062,yy+6,'待查证',16,C.amber,660,'end'),z);
       });
     }else{
       const stamp=seg(p,.22,.64);
       full+=tx(820,126,'2023 年 6 月 22 日 · 法院正式裁定书',20,C.ink,660);
       full+=fade(box(572,158,496,76,'rgba(239,68,68,.16)',14,'#F87171',2)+tx(820,192,'✕ 7 条待核中最终确认 6 份判决根本不存在',19.5,'#FCA5A5',700)+tx(820,222,'引文与年份均系 AI 凭空拼凑出的虚假幻觉',16.5,C.ink,580),stamp);
       full+=fade(box(620,264,400,66,C.tint,14,C.amber,1.6)+tx(820,294,'教训：关键事实、法律与数据出处',17.5,C.ink,620)+tx(820,318,'绝不能直接轻信模型顺嘴编的引用',16.5,C.amber,680),seg(p,.52,.88));
     }
   }else{
     // Step 4: RAG Flow — Archive Cabinet FIRST -> Real Page 1 -> Model writes grounded answer -> Human verifies!
     const a=seg(p,.06,.38),b=seg(p,.36,.68),v=seg(p,.66,.94);
     // Stage 1: Real Archive Cabinet
     full+=box(64,122,266,226,C.card,16,C.cyan,2.2)+tx(197,160,'1. 先查真实档案柜',19.5,C.cyan,700)+
       box(94,184,206,42,C.tint,8,C.cyan,1.4)+tx(197,211,'公开裁定书库',16.5,C.ink,620)+
       box(94,240,206,42,C.tint,8,C.grid,1.2)+tx(197,267,'权威教科书库',16,C.sub,560)+
       tx(197,322,'不让模型凭空瞎猜',15.5,C.cyan,600);
     full+=channelPath([[338,232],[430,232]],C.cyan,a,3.2);
     // Stage 2: Retrieved Grounded Page
     full+=fade(box(438,122,292,226,C.card,16,C.green,2.2)+tx(584,160,'2. 调出裁定书原文',19.5,C.green,700)+
       box(464,186,240,104,'rgba(16,185,129,.12)',10,C.green,1.4)+
       tx(584,218,'第 1 页：确认含虚构判例',15,C.green,660)+
       tx(584,248,'第 15 页第 36 段列明：',15,C.ink,620)+tx(584,274,'6 份 ChatGPT 虚构判决',15.5,C.ink,660)+
       tx(584,322,'把真原文塞给模型参考',15.5,C.green,600),a);
     full+=channelPath([[738,232],[828,232]],C.green,b,3.2);
     // Stage 3: Grounded Answer + Back-check loop
     full+=fade(box(836,122,300,226,'rgba(16,185,129,.14)',16,C.green,2.2)+tx(986,160,'3. 照原件作答并标出处',19.5,'#6EE7B7',700)+
       box(860,186,252,100,C.card,10,C.green,1.5)+
       tx(986,222,'确认 6 份虚构判决',18,C.ink,660)+
       tx(986,258,'出处：第 1 页、第 15 页 ✓',16,C.green,680)+
       tx(986,322,'答完人再点开原文复核',15.5,C.amber,660),b);
     // Return verification arc cleanly separated below heading
     full+=fade(channelPath([[986,118],[986,78],[584,78],[584,118]],C.amber,v,2.6)+
       box(712,64,146,28,C.stage,14,C.amber,1.4)+tx(785,83,'人工回查原文 ✓',14.5,C.amber,700),v);
   }
   return {full,panel:full,heading:heads[i],report:'',focus:''}
 },0,5.12);
exhibit('calibrate','置信度与校准 · 拿天气预报的降雨概率对照实际下雨天数',
 '按档攒够天数 挑出八十档 核对下雨天 对比爱吹牛 对照校准线',
 ['把天气预报过去多天的降雨概率按把握分档，单看某一天下没下雨看不出准不准。','把所有预报降雨概率 80% 的 10 天单独挑出来，这组预报的平均把握是 80%。','逐天翻开真实天气记录：10 天里正好 8 天下雨、2 天放晴，实测 80%，校准良好。','再看另一套爱说大话的预报：自报 90% 必下雨的 10 天里只下了 5 天，属于过度自信。','画成校准曲线一目了然：点紧贴 45 度对角线才靠谱，高估或低估都需要校准回正。'],
 (i,p,t)=>{
   const heads=[
     '1. 检验模型自报 80% 把握靠不靠谱：不能只看单次，要按档攒一批核对',
     '2. 先把所有预报降雨概率 80% 的 10 天单独挑出来',
     '3. 翻开这 10 天的真实天气：8 天真下雨、2 天放晴 → 实际 80%，校准很准',
     '4. 对比爱说大话的模型：自报 90% 必下雨的 10 天里，实际只下了 5 天（50%）',
     '5. 校准对角线：模型自报把握与实际发生比例越贴近 45 度绿线越靠谱'
   ];
   let full=tx(600,38,heads[i],20,C.ink,660);

   const cloudRain=(cx,cy,s=1)=>put(
     shape('M-22 2Q-30 2 -30 -7Q-30 -16 -20 -16Q-17 -29 -3 -29Q12 -29 14 -15Q26 -17 27 -5Q28 2 18 2Z','#38BDF8','#7DD3FC',1.8)+
     ln(-10,10,-14,22,'#60A5FA',2.8)+ln(0,10,-4,22,'#60A5FA',2.8)+ln(10,10,6,22,'#60A5FA',2.8),cx,cy,s);
   const sunGlyph=(cx,cy,s=1)=>put(
     circ(0,0,12,'#FBBF24',1,'#FEF08A',1.8)+
     [0,1,2,3,4,5,6,7].map(k=>{const a=k*Math.PI/4;return ln(Math.cos(a)*16,Math.sin(a)*16,Math.cos(a)*22,Math.sin(a)*22,'#FBBF24',2.4)}).join(''),cx,cy,s);

   if(i===0){
     // 4 confidence buckets (20%, 50%, 80%, 90%)
     const buckets=[['20% 档',20,C.blue],['50% 档',50,C.cyan],['80% 档',80,C.green],['90% 档',90,C.amber]];
     buckets.forEach(([nm,v,col],k)=>{
       const bx=112+k*256,a=seg(p,k*.1,.42+k*.1);
       full+=fade(box(bx,92,208,236,C.card,16,k===2?C.green:C.grid,k===2?2.4:1.4)+
         tx(bx+104,132,'预报 '+nm,20,col,700)+
         Array.from({length:10},(_,d)=>box(bx+26+(d%5)*32,162+Math.floor(d/5)*38,24,26,col,6,'none',0,.28)).join('')+
         tx(bx+104,284,'归入同一档',16,C.sub,560)+tx(bx+104,310,'各攒 10 天核对',15.5,col,620),a);
     });
     full+=tx(600,372,'置信度 = 模型自报的把握分 · 单靠一次对错没法检验，必须按同分数段成批统计',17.5,C.sub,580);
   }else if(i===1||i===2||i===3){
     const over=i===3;
     const rainCount=over?5:8,claim=over?90:80;
     const flipP=i===1?0:seg(p,.08,.74);
     const revealed=Math.round(10*flipP);
     // Left 10-day inspection cards (2 rows x 5 cols)
     full+=box(64,74,626,294,C.card,18,over?C.amber:C.cyan,1.8)+
       tx(377,112,over?'另一套模型：挑出自报 90% 降雨的 10 天':'挑出所有预报 80% 降雨的 10 天',19.5,over?C.amber:C.cyan,680);
     for(let d=0;d<10;d++){
       const cx=136+(d%5)*120,cy=182+Math.floor(d/5)*112;
       const isRain=d<rainCount,open=d<revealed;
       const cCol=open?(isRain?C.blue:C.amber):C.grid;
       full+=box(cx-46,cy-42,92,84,open?(isRain?'rgba(56,189,248,.16)':'rgba(251,191,36,.14)'):C.tint,12,cCol,open?2:1.2);
       if(open){
         full+=(isRain?cloudRain(cx,cy-6,.75):sunGlyph(cx,cy-6,.72))+tx(cx,cy+32,isRain?'下雨 ✓':'晴天',15,isRain?C.cyan:C.amber,680);
       }else{
         full+=tx(cx,cy-4,'第 '+(d+1)+' 天',15.5,C.sub,580)+tx(cx,cy+22,claim+'%',19,over?C.amber:C.cyan,700);
       }
     }
     // Right live comparison gauge
     full+=box(726,74,412,294,C.card,18,C.grid,1.5)+tx(932,114,'自报把握 vs 真实发生',20,C.ink,660);
     const curRain=Math.min(rainCount,revealed),actualPct=i===1?0:Math.round(curRain/10*100);
     full+=tx(756,166,'模型自报平均把握',17,C.sub,580,'start')+tx(1108,166,claim+'%',24,C.blue,720,'end')+
       beamGauge(756,194,352,claim/100,C.blue,15);
     const actCol=over?'#F87171':C.green;
     full+=tx(756,248,'实际下雨比例',17,C.sub,580,'start')+tx(1108,248,i===1?'待翻牌核对':actualPct+'%（'+curRain+'/10）',22,i===1?C.sub:actCol,720,'end')+
       beamGauge(756,276,352,actualPct/100,actCol,15);
     if(i>=2&&flipP>.8){
       const vBg=over?'rgba(239,68,68,.18)':'rgba(16,185,129,.18)',vCol=over?'#F87171':C.green;
       full+=box(756,312,352,40,vBg,20,vCol,1.8)+
         tx(932,338,over?'高估 40 百分点 · 过度自信 ⚠':'自报 80% = 实下 80% · 校准准确 ✓',17.5,over?'#FCA5A5':'#6EE7B7',700);
     }
   }else{
     // Step 4: Crisp 45° Calibration Curve Plot!
     const ox=166,oy=324,pw=474,ph=210;
     const X=v=>ox+v*pw,Y=v=>oy-v*ph;
     full+=box(84,68,612,312,C.card,16,C.grid,1.5);
     for(let t0=0;t0<=1;t0+=.25){
       full+=ln(X(t0),oy,X(t0),oy-ph,C.grid,1,.45,'4 4')+ln(ox,Y(t0),ox+pw,Y(t0),C.grid,1,.45,'4 4');
       full+=tx(X(t0),oy+20,Math.round(t0*100)+'%',14,C.sub,540)+tx(ox-12,Y(t0)+5,Math.round(t0*100)+'%',14,C.sub,540,'end');
     }
     full+=arrow(ox,oy,ox+pw+18,oy,C.edge,2)+arrow(ox,oy,ox,oy-ph-18,C.edge,2)+
       tx(ox+pw/2,369,'模型自报把握分 →',15,C.sub,580)+tx(ox+14,94,'↑ 实际下雨比例',15,C.sub,600,'start');
     // Perfect 45° diagonal
     const drawP=seg(p,.06,.75);
     full+=ln(X(0),Y(0),mix(X(0),X(1),drawP),mix(Y(0),Y(1),drawP),C.green,3.2,.95,'7 5')+
       tx(X(.8),Y(.88),'45° 完美校准线',16,C.green,680);
     // Good model points near diagonal
     [[.2,.21],[.5,.49],[.8,.80],[.9,.89]].forEach(([a,b])=>full+=fade(circ(X(a),Y(b),7.5,C.green,1,'#FFF',1.8),drawP));
     // Overconfident model sagging curve
     const badPts=[[.2,.18],[.5,.38],[.8,.52],[.9,.50]];
     full+=fade(plotLine(badPts.map(([a,b])=>[X(a),Y(b)]),'#F87171',3.2),drawP);
     badPts.forEach(([a,b])=>full+=fade(circ(X(a),Y(b),7.5,'#F87171',1,'#FFF',1.8),drawP));
     // Right legend & takeaway
     full+=box(734,68,402,306,C.card,16,C.grid,1.5)+
       tx(935,112,'读懂校准曲线',21,C.ink,700)+
       box(762,138,346,72,'rgba(16,185,129,.14)',12,C.green,1.6)+tx(935,168,'贴近绿斜线 · 校准良好 ✓',18,C.green,680)+tx(935,194,'说 80% 把握，就真有八成对',15.5,C.ink,560)+
       box(762,226,346,72,'rgba(239,68,68,.14)',12,'#F87171',1.6)+tx(935,256,'跌在红线下方 · 过度自信 ⚠',18,'#FCA5A5',680)+tx(935,282,'嘴上喊 90%，实际只对一半',15.5,C.ink,560)+
       tx(935,342,'必要时可用温度缩放等方法校正分数',15.5,C.cyan,620);
   }
   return {full,panel:full,heading:heads[i],report:'',focus:''}
 },0,5.2);
function stem(x,y,u,v,q,c=C.cyan){
 const d='M'+x+' '+y+'C'+mix(x,u,.48)+' '+y+' '+mix(x,u,.52)+' '+v+' '+u+' '+v;
 let h=path(d,c,2,.3);
 if(q>0)h+='<path d="'+d+'" pathLength="1" fill="none" stroke="'+c+'" stroke-width="2.8" stroke-dasharray="1" stroke-dashoffset="'+(1-r2(q))+'"/>';
 return h
}
const speechTrials=()=>examples.filter(x=>x.audio);
/* 工具衔接与对照：出游小助手三环串联（青城山错听成青岛 → 查错天气 → 错推雨衣 → 回溯定错纠偏） */
exhibit('pipeline','工具衔接与误差传递 · 前一环听错地名，顺着链条放大成错穿衣建议',
 '说出目的地 听错地名 查错天气 倒查定位 更正重跑',
 ['你对出游小助手说周末去青城山，任务要串联语音转地名、查天气、出穿衣建议三环。','第一环语音识别把青城山听成了青岛，把错误地名青岛交给了下一环。','天气与穿衣两环本身没坏，却照着青岛查出大雨降温，连带错推你带厚雨衣。','别急着改穿衣模块：顺着交接日志往前倒查，立刻锁定第一环地名听错。','把第一环地名纠回青城山重跑后两环，查出青城山晴天，穿衣建议恢复正常薄外套。'],
 (i,p,t)=>{
   const heads=[
     '1. 周末出游三环流水线：语音转地名 → 查询天气 → 推荐穿衣带伞',
     '2. 第一环出错：语音把青城山错听成了青岛，直接传给下一环',
     '3. 错误顺链放大：天气模块忠实查了青岛大雨，推荐模块跟着错推厚雨衣',
     '4. 顺着中间交接记录往前倒查：锁定病根在第一环地名听错',
     '5. 更正第一环为青城山重跑全链：查出青城山晴天，改推轻便薄外套 ✓'
   ];
   let full=tx(600,38,heads[i],19.5,C.ink,660);
   const fixed=i===4,bad=i>=1&&i<=3;
   const cards=[
     {x:70,t:'第 1 环 · 语音转地名',inTxt:'原话：周末去青城山',outTxt:i===0?'准备识别…':fixed?'更正：青城山 ✓':'误转：青岛 ×',c:i===0?C.cyan:fixed?C.green:'#F87171'},
     {x:446,t:'第 2 环 · 查询天气',inTxt:i<2?'等待地名输入':fixed?'输入：青城山':'输入：青岛（错）',outTxt:i<2?'待查询':fixed?'青城山 · 晴 24℃ ✓':'青岛 · 大雨 14℃',c:i<2?C.grid:fixed?C.green:C.amber},
     {x:822,t:'第 3 环 · 穿衣建议',inTxt:i<2?'等待天气输入':fixed?'输入：晴 24℃':'输入：大雨 14℃',outTxt:i<2?'待生成':fixed?'轻便薄外套 ✓':'请带厚雨衣 ⚠',c:i<2?C.grid:fixed?C.green:'#F87171'}
   ];
   cards.forEach((cd,k)=>{
     const act=i===0?k===0:i===1?k<=1:true;
     const vis=i===4?seg(p,k*.15,.45+k*.15):1;
     full+=fade(box(cd.x,96,308,218,C.card,16,act?cd.c:C.grid,act?2.2:1.3)+
       box(cd.x+16,114,276,34,act?cd.c:C.grid,10,'none',0,.16)+tx(cd.x+154,137,cd.t,16.5,act?cd.c:C.sub,700)+
       tx(cd.x+154,186,cd.inTxt,16,C.sub,580)+ln(cd.x+32,210,cd.x+276,210,C.grid,1.2)+
       tx(cd.x+154,256,cd.outTxt,20,act?cd.c:C.sub,700),vis);
     if(k<2){
       const q=i===1&&k===0?seg(p,.1,.65):i===2?seg(p,.1+k*.2,.55+k*.2):i===4?seg(p,.1+k*.2,.5+k*.2):i>=2?1:0;
       full+=channelPath([[cd.x+314,205],[cards[k+1].x-6,205]],fixed?C.green:bad?C.amber:C.cyan,q,3);
     }
   });
   // Step 3: Back-trace glowing red arrow from Stage 3 -> Stage 1!
   if(i===3){
     const bp=seg(p,.08,.76);
     full+=channelPath([[976,320],[976,356],[224,356],[224,320]],'#F87171',bp,3)+
       fade(box(430,338,340,34,C.stage,17,'#F87171',1.6)+tx(600,361,'沿数据链回溯：定位第一环听错地名 ✓',15.5,'#FCA5A5',700),bp);
   }else{
     const foot=['后环完全信任前环输出','错误地名已进入流水线','后两环没坏，却照错输入算偏了','','关键地名加人工确认口才能治本 ✓'][i];
     if(foot)full+=box(340,340,520,36,C.card,18,fixed?C.green:C.grid,1.4)+tx(600,364,foot,16.5,fixed?C.green:C.sub,640);
   }
   return {full,panel:full,heading:heads[i],report:'',focus:''}
 },0,5.18);
// Gender Shades (2018), supplementary tables 1 and 2. Aggregate by
// DF, DM, LF, LM, removing undetected images from the classification count.
const shadeResults=[
 {system:'IBM',miss:[0,1,0,1],errors:[94,38,21,1]},
 {system:'Microsoft',miss:[6,18,1,0],errors:[55,18,5,0]},
 {system:'Face++',miss:[13,25,0,1],errors:[89,2,29,3]}
].map(row=>{
 const total=ns=>ns.reduce((a,b)=>a+b,0);
 const n=[271,318,296,385].map((m,j)=>m-row.miss[j]);
 const count=[total(n),...n],wrong=[total(row.errors),...row.errors];
 const v=count.map((m,j)=>Number((100*wrong[j]/m).toFixed(1)));
 return {...row,v,count,wrong}
});
const shadeGroups=['总体','较深肤色女性组','较深肤色男性组','较浅肤色女性组','较浅肤色男性组'];
exhibit('fairness','算法偏见 · 一个总体错误率会掩盖分组悬殊差距',
 '明确范围 计算总体 分组检查 比较差距 核查原因',
 ['2018 年研究评测商业人脸性别分类系统：测的是系统表现，不是人群能力差异。','该系统在 1,270 张照片中检出 1,268 张，分错 154 张，总体错误率约 12.1%。','把同一次测试拆成四组，分别拿各组分错张数除以本组检出张数算错误率。','较深肤色女性组错 94/271（34.7%），较浅肤色男性组错 1/384（0.3%），差 34.4 百分点。','分组悬殊差距提示公平性隐患，仍须深查数据、光照与模型原因，不能推断今日系统。'],
 (i,p,t)=>{
    const set=shadeResults[0],{v,count,wrong}=set,miss=set.miss.reduce((m,n)=>m+n,0);
    const total=count[0]+miss,rate=j=>v[j].toFixed(1)+'%';
    let g='';
    if(i<2){
       if(!i){
          g=tx(350,38,'测试对象：2018 年人脸分类系统（非人群能力）',22,C.sub,560);
          g+=actor(113,162,65,C.blue,total.toLocaleString('en-US'),27)+tag(113,287,'张照片',C.ink,24);
          for(let j=0;j<2;j++){
             const y=j?242:102,c=j?C.amber:C.green,q=seg(p,.22*j,.51+.22*j);
             g+=channelPath([[190,162],[263,162],[315,y],[377,y]],c,q);
             g+=fade(tx(409,y+9,j?'未检出 '+miss+' 张':'检出人脸 '+count[0]+' 张',25,c,600,'start'),q)
          }
       }else{
          const q=seg(p,.06,.58);
          g+=tag(345,51,'只核对检出人脸的 1,268 张照片',C.ink,25);
          g+=box(39,133,616,49,C.track,10)+box(39,133,616*wrong[0]/count[0]*q,49,C.amber,9);
          g+=fade(tx(40,112,'分错 '+wrong[0]+' 张',23,C.amber,590,'start')+tx(654,112,'分对 '+(count[0]-wrong[0])+' 张',23,C.blue,580,'end'),q);
          g+=fade(tx(345,263,wrong[0]+' ÷ '+count[0]+' ≈ '+rate(0),31,C.ink,660),seg(p,.38,.77))
       }
    }else{
       const X=n=>232+318*n/40;
       for(let n=0;n<=40;n+=10){
         const x=X(n);
         g+=ln(x,44,x,307,C.grid,1.1,.69,'3 5')+tag(x,28,n+'%',C.sub,19)
       }
       shadeGroups.forEach((name,j)=>{
          const y=75+54*j,focus=j===1||j===4,c=!j?C.blue:focus&&i===3?C.amber:C.cyan;
          const a=j?seg(t,2+(j-1)*.09,2.42+(j-1)*.09):1;
          g+=tx(15,y+6,name,22,C.ink,550,'start')+ln(X(0),y-2,X(40),y-2,C.grid,1.5,.85);
          g+=fade(ln(X(0),y-2,X(v[j]*a),y-2,c,5.8,.84)+circ(X(v[j]*a),y-2,7,c,1,C.base,2),a);
          const lbl=j===1||j===4?wrong[j]+'/'+count[j]+' '+rate(j):rate(j);
          g+=fade(tx(688,y+6,lbl,j===1||j===4?18.5:21,c,620,'end'),seg(a,.65,1))
       });
       if(i===3){
          const q=seg(p,.06,.68);
          g+=channelPath([[X(v[4]),285],[X(v[4]),257],[X(v[1]),257],[X(v[1]),139]],C.amber,q,1.7);
          g+=fade(light(X(v[1]),127,C.amber,4)+light(X(v[4]),289,C.amber,4),q)
       }
    }
    return {panel:g,heading:'2018 年公开研究 · 人脸分类系统分组错误率',report:['系统测试范围','总体分错比例','深肤色女性组','高低两组相差','测试局限提醒'][i],
      focus:[total.toLocaleString('en-US')+' 张',rate(0),[rate(1),C.amber],(v[1]-v[4]).toFixed(1)+' 个百分点','特定年份与系统'][i],
      note:['各组用分错数除以本组检出数','不计未检出人脸的 2 张',wrong[1]+' / '+count[1]+' 错判',rate(1)+' 减 '+rate(4)+'（均测系统）','须深查数据、光照与模型条件'][i]}
 },3.95,5.3);
function fileGlyph(x,y,s,c=C.cyan,sound=true){
 let h=shape('M-48 -62H9L48 -24V63H-48Z',C.card,c,2.3)+path('M9 -62V-24H48',c,2.3);
 if(sound)h+=[7,16,12,25,8,18,11].map((v,j)=>ln(-30+j*10,16-v,-30+j*10,16+v,c,4)).join('');
 else h+=path('M-28 0H26M-28 20H16M-28 37H19',c,3);
 return put(h,x,y,s)
}
exhibit('copies','数据的去向 · 独立副本不会随原件删除自动消失',
 '本机保存 复制文件 两处独立 删除原件 检查副本',
 ['先把一段录音保存在本机，此时图里只有这一份原始文件。','复制到共享目录后，会在另一处写入一份彼此独立的副本。','本机和共享目录现在各存一份独立文件，两处都要妥善保管。','现在只删除本机那份原件，共享目录里的独立副本仍然完好保留。','清理数据要沿流向逐处核查权限与留存副本；同步目录的删除规则另当别论。'],
 (i,p,t)=>{
  const a=seg(t,1.04,1.68),d=seg(t,3.06,3.45);
  let g='';
  for(let j=0;j<2;j++){
   let x=135+j*423,c=j?C.purple:C.cyan;
   g+=box(x-108,55,216,201,C.card,21,C.grid,1.4);
   g+=tag(x,31,j?'共享目录':'本机文件',C.ink,23)+tag(x,297,j?(i===0?'还没有副本':a<1?'正在写入副本':d<1?'独立副本':'副本仍保留'):(d>=1?'已删除':'原件'),j?C.purple:d>=1?C.sub:C.cyan,22);
  }
  g+=fade(fileGlyph(135,157,1.05),1-d);
  if(i===1)g+=fade(channelPath([[255,159],[442,159]],C.purple,a),1-seg(a,.76,1));
   if(i)g+=fade(fileGlyph(135+423*a,157-56*Math.sin(a*Math.PI),1.05,C.purple),seg(a,0,.21));
   if(i===2)g+=fade(tag(348,143,'分别',C.ink,24)+tag(348,182,'保存',C.ink,24),seg(p,.08,.53));
   if(i===3)g+=fade(tag(345,155,'只删一处',C.amber,23),seg(p,0,.31));
   if(i===4)g+=fade(tag(343,132,'副本仍可',C.amber,24)+tag(343,177,'被访问',C.ink,24),seg(p,.06,.52));
  if(d>=.5)g+=fade(path('M114 135l42 44m0 -44l-42 44',C.sub,3),d);
  if(i===4)g+=fade(box(447,52,222,207,'none',22,C.purple,2.5),seg(p,0,.33));
  return {panel:g,heading:'独立复制 · 不自动同步',report:['可见文件','复制到另一处','两处各一份','图中还剩','核对保留范围'][i],
    focus:['1 份','另存一份','2 份',['还有 1 份',C.purple],'共享目录'][i],note:['不统计其他备份','本机仍有原件','修改一份不会改变另一份','只删了本机文件','先查谁有权限和保留期限'][i]}
 },3.86,4.7);
/* 信息失真：生字听写 APP 宣传缩水现形记（告别数字 2 和 3） */
exhibit('distort','信息失真 · 省掉样本与测试条件，会让局部高分被夸大失真',
 '看原实验 删掉条件 夸大范围 对照原表 补回边界',
 ['生字听写 APP 内部小测：在安静书房里只测 50 个常见熟字，答对 48 个（96%）。','转述宣传时删掉熟字范围和安静环境，只留下一句醒目标语：正确率 96%。','再被层层夸大成任何生僻字、方言口音全都能 96% 听准，远远越过测试边界。','翻出原始测试单逐项对照：这 50 次测试根本没测生僻字，也没在嘈杂教室测过。','补回完整条件：仅在安静环境测 50 个常见熟字答对 48 个，换场景须另行实测。'],
 (i,p,t)=>{
   const heads=[
     '1. 原始实验记录：安静书房 · 50 个小学二年级常见熟字 · 答对 48 个（96%）',
     '2. 海报转述删掉限定条件：只剩孤零零一句正确率 96%，读者看不出测了什么',
     '3. 越界夸大：把局部 96% 吹成所有生僻字和方言口音全拿高分',
     '4. 翻出原实验记录逐行核对：生僻字和嘈杂教室其实压根没测过',
     '5. 恢复完整边界：写清测了什么样本、在什么环境下测，数据才真实可信 ✓'
   ];
   let full=tx(600,38,heads[i],19,C.ink,660);
   const rows=[
     ['测试样本','50 个二年级常见熟字'],
     ['测试环境','安静书房 · 标准普通话'],
     ['实测结果','答对 48 / 50 = 96%']
   ];
   // Left: Three structured condition cards
   rows.forEach(([k,val],idx)=>{
     const yy=104+idx*88;
     const cut=i===1&&idx<2,exag=i===2&&idx<2,ok=i>=3;
     const col=exag?'#F87171':cut?C.amber:ok?C.green:C.cyan;
     const shown=cut?'（宣传中被悄悄删掉）':exag?(idx===0?'夸大为：所有生僻字与难词':'夸大为：任何方言与嘈杂环境'):val;
     const phase=seg(p,.06+idx*.12,.45+idx*.12);
     full+=box(66,yy-32,654,68,exag?'rgba(239,68,68,.14)':C.card,14,col,cut||exag||ok?2:1.4)+
       box(82,yy-16,134,36,col,9,'none',0,.16)+tx(149,yy+8,k,16.5,col,700)+
       fade(tx(236,yy+8,shown,19,cut?C.sub:exag?'#FCA5A5':C.ink,640,'start'),i===0||cut||exag||i===3?phase:1);
     if(cut)full+=ln(234,yy+2,234+360*phase,yy+2,C.amber,2.6,.85);
     if(ok)full+=fade(tx(694,yy+9,'✓',22,C.green,740,'end'),phase);
   });
   // Right verdict card
   const rCol=i===2?'#F87171':i===1?C.amber:i>=3?C.green:C.cyan;
   full+=box(756,72,380,268,C.card,16,rCol,1.9);
   const rLines=[
     ['真实实验结论','48 / 50 = 96%','样本与环境清清楚楚'],
     ['断章取义风险','只剩 96%','看不到测了多少、难不难'],
     ['严重失真 ⚠','证据不足 ×','未测生僻字与真实嘈杂教室'],
     ['核对原件还原','已找回两条边界','明确只代表常见熟字小测'],
     ['规范表述范例 ✓','96%（附完整前提）','安静书房 50 熟字实测结果']
   ][i];
   full+=tx(946,134,rLines[0],20,C.sub,640)+tx(946,208,rLines[1],28,rCol,740)+tx(946,282,rLines[2],17.5,C.ink,580);
   full+=tx(600,374,'看到任何亮眼百分数，务必先核清两项前提：测试样本量与难度、以及真实运行环境',16,C.sub,560);
   return {full,panel:full,heading:heads[i],report:'',focus:''}
 },0,5.0);
function parallelStage(phase,progress){
 const cores=phase===1?1:4;
 const step=phase>=3?3:Math.min(12/cores,Math.floor(seg(progress,.02,.63)*12/cores));
 return {cores,step,done:cores*step}
}
exhibit('parallel','并行计算 · 独立运算可多单元同时做，顺序依赖必须等待',
 '独立任务 逐个计算 同时计算 汇总结果 有先后时',
 ['有 12 组互不依赖的乘法运算，每组耗时相同，先对比串行与并行轮次。','只有一个计算单元时按顺序排队，一次做一组，一共需要 12 轮。','交给四个计算单元同时算，一轮完成四组，暂不计分派汇总只需 3 轮。','各单元算完还要汇总：搬运数据、分派任务和汇总结果都会占额外时间。','如果下一步必须用到上一步算出的数字，前后依赖就必须按顺序等待。'],
 (i,p)=>{
   let g='';const {step,done}=parallelStage(i,p);
   if(!i){
    for(let j=0;j<12;j++){
     const y=62+95*Math.floor(j/4),x=96+j%4*164;
     g+=fade(cardText(x,y,128,(j+1)+' × 2',C.cyan,23,C.grid,57),seg(p,j*.034,.27+j*.034))
    }
   }else if(i===1||i===2){
     const columns=i===1?12:3;
     for(let j=0;j<12;j++){
       const x=i===1?44+j*55:237+j%columns*130,y=i===1?157:64+67*Math.floor(j/columns);
       const hot=j%columns<step;
       const a=i===1?j+1:Math.floor(j/columns)+4*(j%columns)+1;
       g+=cardText(x,y,i===1?49:96,hot?(2*a):a+'×2',hot?C.green:C.sub,i===1?18:22,hot?C.green:C.grid,47);
       if(step>0&&j%columns===step-1)g+=ln(x-(i===1?19:36),y+29,x+(i===1?19:36),y+29,C.green,3.2)
     }
     if(i===2){
       [0,1,2,3].forEach(j=>g+=tx(48,72+j*67,'单元 '+(j+1),22,C.sub,560,'start'));
       for(let j=0;j<3;j++)g+=tx(237+j*130,23,'第 '+(j+1)+' 轮',18,C.sub)
     }else g+=tag(345,79,'按顺序排队：做完上一组再算下一组',C.ink,23)+tag(345,246,step?'第 '+step+' 轮　已算完 '+done+' 组':'每轮只算一组',C.sub,23)
   }else if(i===3){
    for(let j=0;j<4;j++){
     const y=51+72*j;
     g+=cardText(161,y,201,[j+1,j+5,j+9].map(q=>q*2).join('、'),C.green,23)
     +stem(264,y,499,155,seg(p,.07,.64),C.cyan)
    }
    g+=actor(564,155,63,C.cyan,'汇总',23)+fade(tag(493,274,'还要花时间',C.sub,23),seg(p,.53,.76))
   }else{
     g+=tag(342,47,'从 1 开始，每一步都把前一项乘 2',C.ink,23);
     for(let j=0;j<5;j++){
      const q=seg(p,.13*(j-1),.13*j);
      if(j>0)g+=wire(103+142*(j-1),166,164+142*(j-1),166,q);
      g+=actor(62+142*j,166,37,j===0||q===1?C.cyan:C.sub,j===0||q===1?2**j:'?',25)
     }
     g+=tag(341,276,'先有 2，才能算 4',C.sub,22)
   }
   return{panel:g,heading:['每组都算一个数乘以 2','一个单元','四个单元','收回四份结果','有先后顺序的运算'][i],
    report:['互不依赖','完成 '+done+' 组','完成 '+done+' 组','需要考虑的时间','同一条计算链'][i],
    focus:['12 组','已用 '+step+' 轮',['已用 '+step+' 轮',C.green],'额外开销','必须等待'][i],
    note:['每组用时相同','一个单元逐组处理','理想情况不含额外开销','真实设备还要传送数据','有依赖的部分难以并行'][i]}
 },2.87,5,['GPU 擅长让很多计算同时进行。用 12 组乘法看看原理。','把 12 组运算排成一列。','让四个单元各分到三组运算。',null,null])
const kilowatts=[.1,.3],hours=[2,1],kwh=(i,t)=>r2(kilowatts[i]*Math.min(hours[i],t));
exhibit('energy','能耗比较 · 总用电由功率乘以时间决定，更快未必更省电',
 '统一任务 比功率 经过一小时 完成任务 比较总用电',
 ['甲乙两台设备完成同一批图像识别且效果相当，假设甲用 2 小时、乙用 1 小时。','假设功率全程稳定：甲功率 0.1 千瓦，乙功率 0.3 千瓦（为甲的三倍）。','运行 1 小时后，甲耗电 0.1 度、乙耗电 0.3 度，此时乙已经完成任务。','乙停机后，甲继续运行第 2 小时，完工累计耗电 0.2 度。','乙虽然用时减半，总耗电反而比甲多 0.1 度：比较能耗必须合算功率与时间。'],
 (i,p,t)=>{
  const h=Math.round(10*(seg(t,2,2.68)+seg(t,3,3.68)))/10;
    let g='';
    if(!i){
      g=tag(342,42,'相同的工作，做到同样的质量',C.ink,24);
      for(let j=0;j<2;j++){
        const y=118+113*j,c=j?C.amber:C.cyan;
        g+=tag(74,y+8,'设备'+'甲乙'[j],c,25)+ln(165,y,565,y,C.grid,3);
        for(let n=0;n<9;n++){
          const z=seg(p,.045*n,.28+.045*n);
          g+=box(169+44*n,y-20,35,40,C.card,6,c,1,.29+.71*z)+fade(ln(177+44*n,y,195+44*n,y,c,4),z)
        }
        g+=fade(path('M594 '+(y-1)+'l9 10 21 -23',C.green,4),seg(p,.61,.79))
      }
      g+=tag(355,310,'比较整台设备的总用电量',C.sub,22)
    }else{
      const base=232,side=60;
      g+=tag(342,31,i===1?'每列 1 小时，1 千瓦时就是 1 度电':'功率 × 时间 = 用电量　每格 0.1 度',C.ink,23);
      for(let j=0;j<2;j++){
        const x=j?514:161,power=kilowatts[j],c=j?C.amber:C.cyan;
        const duration=Math.min(hours[j],h),sw=i===1?1:duration;
        const blocks=Math.round(power*10);
        const left=x-side*(i===1?1:hours[j])/2;
        g+=tx(x,75,'甲乙'[j]+'　'+power.toFixed(1)+' 千瓦',24,c,610);
        for(let m=0;m<blocks;m++)for(let n=0;n<(i===1?1:hours[j]);n++){
           const l=left+n*side,y=base-44*(m+1);
           g+=box(l+2,y+2,side-4,40,C.card,6,C.grid,1.4);
           const r=i===1?seg(p,.08*m,.3+.08*m):clamp(sw-n);
           if(r>.003){
             g+=box(l+2,y+2,r*(side-4),40,c,6,'none',0,.76)+ln(l+6,y+6,l+6+44*r,y+6,C.ink,1.6,.66)
           }
        }
        if(i>=2){
          g+=tx(x,269,duration.toFixed(2)+' 小时',22,C.sub,540)+tx(x,312,kwh(j,h).toFixed(2)+' 度',27,c,650);
          if(duration>=hours[j]&&i<4)g+=fade(path('M'+(x+91)+' 257l7 7 14 -17',C.green,3.7),seg(p,.60,.85))
        }else g+=tag(x,282,'每小时 '+power.toFixed(1)+' 度',c,24)
      }
      if(i===4){
        const q=seg(p,.04,.63);
        g+=fade(tag(339,159,'乙多用',C.sub,23)+tag(339,206,'0.1 度',C.amber,28),q);
        g+=channelPath([[392,141],[469,120]],C.amber,q)
      }
    }
    return{panel:g,heading:'同一批图像识别任务 · 用电计算题',report:['比较前提','乙的功率','乙完成任务','甲完成任务','乙多用的电'][i],
    focus:['同一任务','甲的 3 倍','0.3 度','0.2 度',['0.1 度',C.amber]][i],note:['质量和测量范围一致','0.3 ÷ 0.1 = 3','0.3 千瓦 × 1 小时','0.1 千瓦 × 2 小时','0.3 − 0.2 = 0.1'][i]}
 },3.93,5.0,['先把要比较的工作和测量范围定下来。','看看每台设备持续运行一小时会用多少电。','现在让两台设备同时开始。','第二小时，只有甲还在工作。','两台都完成了，数一数哪边的格子多。'])

const taskList=[4,7,2],countMatches=k=>taskList.slice(0,k).filter(x=>x>5).length;
exhibit('sequence','顺序、条件与循环 · 按先后、判断与重复规则执行计数',
 '从零开始 读取4 读取7 读取2 结束循环',
 ['依次读取 4、7、2，每遇到一个大于 5 的数就把计数器加 1。','先读第一个数 4，4 不大于 5，计数保持为 0。','再读第二个数 7，7 大于 5 条件成立，计数从 0 变为 1。','最后读第三个数 2，2 不大于 5，保留已有计数 1 而不清零。','列表已无下一个数，循环自动结束，输出最终计数 1。'],
 (i,p)=>{
  let g='';const k=clamp(i-1,0,2),on=i>0&&i<4,step=on?seg(p,.06,.38):0;
  const stop=i===4?3:i===0?0:k+Number(p>.35),total=countMatches(i===4?3:i===0?0:k+Number(p>=.56));
  taskList.forEach((n,j)=>{
    const c=on&&j===k?C.cyan:j<stop?(n>5?C.green:C.sub):C.grid;
    g+=cardText(120+j*120,69,88,n,on&&k===j?C.cyan:C.ink,31,c,70);
    if(j<stop)g+=tag(121+j*120,143,n>5?'加 1':'不加',n>5?C.green:C.sub,21)
  });
  const judged=on&&p>.35;
  g+=cardText(235,231,298,on?'判断：'+taskList[k]+' > 5'+(judged?(taskList[k]>5?' → 是':' → 否'):''):i===0?'判断条件：数 > 5':'列表已全部读完',judged&&taskList[k]>5?C.green:C.ink,23,judged&&taskList[k]>5?C.green:C.blue);
  if(on)g+=channelPath([[121+120*k,155],[121+120*k,196]],C.cyan,step);
  g+=channelPath([[387,231],[496,231]],taskList[k]>5?C.green:C.blue,on?seg(p,.31,.56):i===4?1:0);
  g+=actor(574,229,57,total?C.green:C.blue,total,34)+tag(574,133,'计数',C.sub,22);
  if(on&&i<3)g+=fade(channelPath([[643,229],[676,229],[676,16],[121+120*i,16],[121+120*i,33]],C.blue,seg(p,.59,.9),2.6),seg(p,.5,.62));
  return{panel:g,heading:'顺序取数 → 判断条件 → 循环检查',report:['当前计数','4 没有超过 5','7 超过 5','2 没有超过 5','最后计数'][i],focus:[total+'',[total+'　不加',C.sub],[total+'　加一次',C.green],'1　保留',['1 次',C.green]][i],note:['还有三个数','继续看下一个','只要满足条件就加一','已经没有下一个数','循环到此结束'][i]}
 },2.94,4.55,['在 4、7、2 里，数一数有几个数大于 5。','先看第一个数。','取出第二个数和 5 比较。','最后一个数会改变计数吗？','已经没有下一个数，读出结果。'])
function flowerBallot(k){
 const test=irisMM[90],distances=[];
 for(let j=50;j<150;j++){
   if(j===90)continue;
   const row=irisMM[j],dx=row[2]-test[2],dy=row[1]-test[1];
   distances.push({id:j+1,kind:row[4]===1?'甲':'乙',petal:row[2],sepal:row[1],dx,dy,squared:dx*dx+dy*dy})
 }
 distances.sort((a,b)=>a.squared-b.squared||a.id-b.id);
 const take=distances.slice(0,k),a=take.filter(n=>n.kind==='甲').length;
 return{take,list:distances.slice(0,5),a,b:k-a,guess:2*a>k?'甲':'乙',truth:test[4]===1?'甲':'乙',limit:take[take.length-1].squared,
    petal:test[2],sepal:test[1]}
}
const nearState=(v=4)=>({toA:Math.abs(v-3),toB:Math.abs(v-6),win:v<4.5?'甲':v>4.5?'乙':'同样近'});
function neighbourPanel(i,p){
   const k=[0,1,3,5,5][i],row=flowerBallot(k||1);
   const last=i===0?0:i===1?0:Math.sqrt(flowerBallot(i===2?1:i===3?3:5).limit);
   const t=seg(p,.06,.62),d=k?mix(last,Math.sqrt(row.limit),t):0;
   const x=197,y=152,r=42;
   let g='';
   for(let delta=-3;delta<=3;delta++){
       const X=x+delta*r,Y=y-delta*r;
       g+=ln(X,y-3.17*r,X,y+3.17*r,C.grid,1.3,.93)+ln(x-3.12*r,Y,x+3.12*r,Y,C.grid,1.3,.92);
       if(delta%2===0)g+=tx(X,313,row.petal+delta,21,C.sub,540)+tx(44,Y+8,row.sepal+delta,21,C.sub,540)
   }
   if(k){
      g+=circ(x,y,d*r+1,C.cyan,.068)+circ(x,y,d*r+1,'none',1,C.cyan,2);
   }
   row.list.forEach((v,j)=>{
      const a=x+v.dx*r,b=y-v.dy*r,yes=k&&Math.sqrt(v.squared)<=d+.001,c=v.kind==='甲'?C.cyan:C.purple;
      if(yes)g+=ln(x,y,a,b,c,2.2,.88,'5 5');
      g+=v.kind==='甲'?circ(a,b,9.1,c,!k||yes?1:.3):box(a-9,b-9,18,18,c,2,'none',0,!k||yes?1:.3)
   });
   g+=put(shape('M0 -13L13 0L0 13L-13 0Z',C.ink,C.base,2),x,y);
   g+='<text x="180" y="141" font-size="21" fill="'+C.ink+'" font-weight="625" text-anchor="end" paint-order="stroke" stroke="'+C.stage+'" stroke-width="6" stroke-linejoin="round">待猜</text>';
   g+=tx(514,36,'横轴　花瓣长',24,C.sub,560)+tx(514,78,'纵轴　萼片宽',24,C.sub,560);
   g+=circ(429,125,9,C.cyan)+tag(475,133,'甲种',C.cyan,23)+box(552,116,18,18,C.purple,2)+tag(612,133,'乙种',C.purple,23);
   g+=ln(386,164,667,164,C.grid);
   if(!k){
      g+=tag(521,217,'待猜的鸢尾花',C.ink,25)+tag(521,263,'花瓣长 '+row.petal+' 毫米',C.cyan,24)+tag(521,301,'萼片宽 '+row.sepal+' 毫米',C.ink,24)
   }else if(i===4){
      g+=tag(523,210,'看 1 株 → 乙',C.amber,25)+tag(523,256,'看 3 株 → 甲',C.cyan,25)+tag(523,303,'看 5 株 → 甲',C.cyan,25)
   }else{
      g+=tag(524,210,'最近的 '+k+' 株',C.ink,25)+fade(tag(523,258,'甲 '+row.a+' 票　乙 '+row.b+' 票',C.ink,25)+tag(524,305,'猜'+row.guess,row.guess==='甲'?C.cyan:C.purple,28),seg(p,.62,.81))
   }
   return g
}
/* 最近邻：水果摊脆苹果 vs 香梨二维甜度与脆度邻居投票（彻底告别鸢尾花） */
exhibit('near','最近邻 · 按甜度与脆度请最近 K 颗水果投票',
 '果盘定位 看最近1颗 看最近3颗 看最近5颗 核对真品种',
 ['把已知脆苹果和香梨按甜度与脆度画在二维果盘上，藏起中间白色菱形待猜新果的品种。','K 等于 1：只看离它最近的 1 颗是偏脆的香梨，模型随之猜成香梨。','K 等于 3：把圆圈扩大包进最近 3 颗，里面苹果占 2 票、香梨 1 票，多数票改判苹果。','K 等于 5：继续扩圈看最近 5 颗，苹果 4 票对香梨 1 票，继续稳稳判成苹果。','揭晓真实标签：这颗新果确实是脆苹果；K 值过小易受单个特例干扰，须用验证选定。'],
 (i,p)=>{
   const k=[0,1,3,5,5][i],row=flowerBallot(k||1);
   const last=i<=1?0:Math.sqrt(flowerBallot(i===2?1:i===3?3:5).limit);
   const t=seg(p,.06,.65),d=k?mix(last,Math.sqrt(row.limit),t):0;
   const cx=340,cy=206,r=41;
   const heads=[
     '1. 水果摊二维果盘：按甜度与脆度摆好已知苹果（蓝圆）与香梨（紫方），中间白菱是待猜新果',
     '2. K = 1（只听最近 1 颗）：恰好紧挨着一颗偏脆香梨 → 投票猜成香梨',
     '3. K = 3（扩大到最近 3 颗）：2 颗苹果 vs 1 颗香梨 → 多数票反转改判脆苹果',
     '4. K = 5（扩大到最近 5 颗）：4 颗苹果 vs 1 颗香梨 → 稳稳判成脆苹果',
     '5. 揭晓答案：实为脆苹果 ✓ —— 单个近邻易被特例带偏，选 K 须靠多样本验证'
   ];
   let full=tx(600,38,heads[i],19,C.ink,660);
   full+=box(64,72,562,296,C.card,16,C.grid,1.5);
   for(let dl=-3;dl<=3;dl++){
     const X=cx+dl*r,Y=cy-dl*r;
     full+=ln(X,82,X,332,C.grid,1,.6,'4 5')+ln(206,Y,474,Y,C.grid,1,.6,'4 5');
   }
   full+=tx(340,358,'甜度得分 →',15.5,C.sub,560)+tx(136,206,'↑ 脆度得分',15.5,C.sub,560);
   if(k){
     full+=circ(cx,cy,d*r+2,C.cyan,.09,C.cyan,2.4);
   }
   row.list.forEach(v=>{
     const ax=cx+v.dx*r,ay=cy-v.dy*r,yes=k&&Math.sqrt(v.squared)<=d+.001,isApple=v.kind==='甲',col=isApple?C.cyan:C.purple;
     if(yes)full+=ln(cx,cy,ax,ay,col,2.4,.9,'5 4');
     full+=isApple?circ(ax,ay,10,col,!k||yes?1:.28,'#FFF',yes?1.6:0):box(ax-9.5,ay-9.5,19,19,col,4,'#FFF',yes?1.6:0,!k||yes?1:.28);
   });
   full+=put(shape('M0 -13L13 0L0 13L-13 0Z','#FFF',C.stage,2.2),cx,cy)+tx(cx-18,cy-12,'待猜果',15,'#FFF',700,'end');
   // Right voting card
   full+=box(658,72,480,296,C.card,16,i===4?C.green:C.grid,i===4?2:1.5)+
     circ(736,112,9,C.cyan)+tx(756,118,'脆苹果（已知）',16.5,C.cyan,640,'start')+
     box(938,103,18,18,C.purple,3)+tx(968,118,'香梨（已知）',16.5,C.purple,640,'start')+
     ln(684,142,1112,142,C.grid,1.3);
   if(!k){
     full+=tx(898,208,'按直线距离找最像的邻居',21,C.ink,680)+tx(898,262,'观察邻居数量 K 从 1 → 3 → 5 怎样改写投票',17,C.cyan,600);
   }else if(i===4){
     [['看最近 1 颗','猜香梨 ×',C.amber],['看最近 3 颗','2 ∶ 1 猜脆苹果 ✓',C.cyan],['看最近 5 颗','4 ∶ 1 猜脆苹果 ✓',C.green]].forEach(([a,b,c],j)=>{
       const yy=188+j*54;
       full+=box(696,yy-22,404,40,C.tint,10,c,1.4)+tx(720,yy+5,a,17.5,C.ink,620,'start')+tx(1078,yy+5,b,18,c,700,'end');
     });
   }else{
     const winApple=row.guess==='甲',wCol=winApple?C.cyan:C.purple;
     full+=tx(898,186,'当前圈内最近 '+k+' 颗邻居投票',19,C.sub,620)+
       tx(898,242,'脆苹果 '+row.a+' 票　∶　香梨 '+row.b+' 票',24,C.ink,700)+
       fade(box(768,282,260,46,winApple?'rgba(56,189,248,.18)':'rgba(189,168,255,.18)',23,wCol,2)+tx(898,312,'多数票判定：'+(winApple?'脆苹果':'香梨'),20,wCol,720),seg(p,.48,.82));
   }
   return {full,panel:full,heading:heads[i],report:'',focus:''}
 },0,5.2);
const squareLoss=(guess,truth=6)=>(guess-truth)**2;
// Distance on this ruler and the side of its square use one scale.
function lossPlane(x,y,n,size,phase,color){
 const a=size*n,open=clamp(phase),h=a*open;
 if(!a||!h)return '';
 let g=box(x-a,y,a,h,color,3,'none',0,.09);
 for(let r=0;r<Math.ceil(n);r++)for(let c=0;c<Math.ceil(n);c++){
   const w=Math.min(size,a-c*size),z=Math.min(size,h-r*size);
   if(z<6||w<6)continue;
   const u=x-c*size-w+3,v=y+r*size+3;
   g+=box(u,v,w-6,z-6,color,5,color,1.4,.28)+ln(u+4,v+2,u+w-10,v+2,C.ink,1.8,.62);
   if(w>35&&z>36)g+=tx(u+w/2-3,v+z/2+6,'1',24,C.ink,570,'middle',seg(z,36,51));
 }
 return g+path('M'+(x-a)+' '+y+'v'+r2(h)+'h'+r2(a)+'v-'+r2(h),color,2.3)
}
exhibit('loss','损失函数 · 用误差平方的面积量化预测偏离程度',
 '定目标 量差距 画正方形 改预测 比面积',
 ['真实目标是 6，模型第一次预测 4，先把两个数标在同一把刻度尺上。','4 减 6 得负 2，负号表示猜小了，预测和目标相隔 2 格。','用差距 2 格作边长画正方形，面积占 4 小格，平方损失等于 4。','把预测调到 5，离目标 6 只差 1 格，对应正方形面积立刻缩成 1 格。','差距减半而平方损失降为四分之一；偏得越远惩罚越重（本例为平方损失示意）。'],
 (i,p,t)=>{
   let g='';
   const u=seg(t,3.04,3.66),guess=i<3?4:5,dist=6-guess;
   const color=i<=2?C.cyan:C.green;
   if(i<4){
     const X=j=>53+73*j,y=135,mark=mix(4,5,u),a=X(mark),b=X(6),phase=seg(t,2.04,2.7);
     if(phase>0)g+=lossPlane(b,y+5,6-mark,73,phase,color);
     for(let j=0;j<=8;j++){
       const x=X(j),c=j===6?C.green:Math.abs(j-mark)<.4?C.amber:C.sub;
       g+=ln(x,y-8,x,y+6,c,2.1,.7)+tx(x,y-20,j,23,c,600)
     }
     g+=ln(X(0),y,X(8),y,C.sub,1.9,.64);
     g+=tx(b+31,49,'目标 6',25,C.green,615)+tx(a-33,49,'预测',25,C.amber,620);
     g+=ln(a,59,a,82,C.amber,2.3)+ln(b,59,b,82,C.green,2.3);
     if(i>=1){
       const progress=seg(t,1.03,1.56);
       g+=channelPath([[b,74],[a,74]],C.amber,progress,3.1);
       g+=ln(a,y,b,y,C.amber,4.3,progress);
       const e=seg(t,1.53,1.82)*(i===3?seg(p,.55,.79):1);
       g+=fade(tx(165,216,'相差 '+dist+' 格',28,color,650)+tx(165,272,guess+' − 6 = −'+dist,26,C.ink,535),e);
       if(i>=2)g+=fade(tag(b+83,211,'边长 '+dist,color,22),phase*e)
     }else g+=tx(340,237,'量出预测 4 与目标 6 相隔的格数',26,C.sub,520);
     g+=light(b,y,C.green,5.8)+light(a,y,C.amber,5.8);
   }else{
     const q=seg(p,.08,.55);
     for(let k=0;k<2;k++){
       const x=k?521:176,side=2-k,c=k?C.green:C.cyan;
       g+=tag(x,44,'预测 '+(4+k)+'　差 '+side+' 格',C.ink,24);
       g+=lossPlane(x+32*side,218-64*side,side,64,1,c);
       g+=fade(tx(x,284,side+' × '+side+' = '+squareLoss(4+k),29,c,625),q)
     }
     g+=channelPath([[278,156],[420,156]],C.sub,q);
     g+=fade(tag(348,134,'差距减半',C.sub,22),q)
   }
   return {panel:g,heading:i===4?'每个小格算 1 份损失':'要猜的数是 6',report:['第一次预测','预测减目标','差值乘自己','差值乘自己','平方损失'][i],
    focus:['猜 4','4 − 6 = −2','(−2)² = 4','(−1)² = 1',['4 → 1',C.green]][i],
    note:['稍后用同一把尺再量一次','负号表示预测偏低','看正方形的面积','差距变成 1 格','这种计分会加重较大的错误'][i]}
 },2.96,4.95,['比较两次预测，先看第一次猜得怎样。','从 6 出发，走到 4。','用这 2 格作边长，向下画正方形。','预测点从 4 移到 5。','两个正方形各占多少格？'])

/* 校园气象站 16 小时逐时气温曲线有损压缩（彻底告别“你好”音频 16 峰值） */
function blockAverage(values,size){
 const out=[];for(let i=0;i<values.length;i+=size){const s=values.slice(i,i+size);out.push(s.reduce((a,b)=>a+b,0)/s.length)}
 return out
}
const tempHourly=[21,22,24,25, 27,30,36,31, 29,28,27,26, 24,23,22,21];
const tempBlocks=blockAverage(tempHourly,4);
const soundDetail=tempHourly,soundBlocks=tempBlocks;
exhibit('compress','数据流与有损压缩 · 每四小时只存均值会抹平正午高温尖峰',
 '16小时实测 分成四组 只存均值 展开难复原 高温峰丢失',
 ['校园气象站连续 16 小时逐时记录操场气温，正午 13 点冲到了 36 度高温尖峰。','为节省传输流量，把相邻每 4 小时的温度划成一组，一共分成 4 组。','每组只上传 1 个平均值（16 个数缩成 4 个数，省下四分之三流量）。','展开画回曲线时无法反推原值：27、30、36、31 的均值是 31，四小时全是 31 的均值也是 31。','把原橙色曲线叠上来对比可见：正午 36 度高温预警尖峰被彻底压平丢失。'],
 (i,p,t)=>{
   const heads=[
     '1. 校园气象站连续 16 小时逐时气温：正午出现 36℃ 高温尖峰',
     '2. 为省无线流量，每相邻 4 小时划为一组（共 4 组）',
     '3. 有损压缩：每组只传 1 个平均值，16 个读数缩成 4 个数',
     '4. 展开后猜不回原数：27/30/36/31 与全 31 的均值都是 31.0℃',
     '5. 叠回原橙色曲线对比：正午 36℃ 高温尖峰被均值压平丢失 ⚠'
   ];
   let full=tx(600,38,heads[i],19.5,C.ink,660);
   const X=j=>114+j*44,Y=v=>312-(v-18)*11;
   const q=seg(t,2,2.55);
   const data=tempHourly.map((v,j)=>mix(v,tempBlocks[Math.floor(j/4)],q));
   full+=box(64,74,736,288,C.card,16,C.grid,1.5);
   if(i>=1)for(let k=0;k<4;k++)full+=box(94+k*176,92,168,236,C.tint,10,k===1?C.amber:C.grid,k===1?1.8:1.1,.55)+tx(178+k*176,348,'第 '+(k+1)+' 组（4小时）',14.5,k===1?C.amber:C.sub,600);
   else full+=tx(432,348,'时间从早晨到夜间（每柱代表 1 小时实测气温 ℃）',16,C.sub,560);

   if(i===2){
     tempBlocks.forEach((v,k)=>{
       for(let j=0;j<4;j++){
         const x=mix(X(k*4+j),178+k*176,q),yy=Y(data[k*4+j]);
         full+=ln(x,310,x,yy,C.cyan,4.5)+circ(x,yy,6,C.cyan);
       }
       full+=tx(178+k*176,Y(v)-18,v.toFixed(1)+'℃',19,C.cyan,700,'middle',q);
     });
   }else{
     data.forEach((v,j)=>{
       const raw=i===0?seg(p,.025*j,.35+.025*j):1,shade=i>2?C.cyan:j===6?C.amber:C.blue;
       const x=i===3?mix(178+Math.floor(j/4)*176,X(j),seg(p,.04,.6)):X(j);
       const yy=mix(312,Y(v),raw);
       full+=box(x-7,yy,14,Math.max(2,312-yy),shade,4,'none',0,.36)+circ(x,yy,6.5,shade,raw);
       if(j===6&&i<=1)full+=fade(tx(x,yy-16,'峰值 36℃',15.5,C.amber,720),raw);
     });
     full+=fade(plotLine(data.map((v,j)=>[X(j),Y(v)]),i>2?C.cyan:C.blue,2.8),i===3?seg(p,.48,.75):i===0?seg(p,.55,.85):1);
   }
   if(i===4){
     const ov=seg(p,.08,.65);
     full+=fade(plotLine(tempHourly.map((v,j)=>[X(j),Y(v)]),C.amber,3.2)+circ(X(6),Y(36),9,C.amber,1,'#FFF',2)+
       box(X(6)+22,Y(36)-18,184,30,'rgba(245,158,11,.2)',15,C.amber,1.5)+tx(X(6)+114,Y(36)+3,'原峰值 36℃ 被抹平！',14.5,C.amber,700),ov);
   }
   // Right clear explanation card
   full+=box(826,74,314,288,C.card,16,i===4?C.amber:C.grid,i===4?2:1.5);
   const notes=[
     ['原始采集数据','16 个温度数','正午冲到 36℃ 峰值'],
     ['每 4 小时分组','分成 4 组','准备合并减少传输量'],
     ['只传每组均值','16 数 → 4 数','省下 75% 无线流量'],
     ['无法逆向还原','27/30/36/31 与全 31','算出的均值全是 31.0℃'],
     ['有损压缩代价','尖峰细节丢失 ⚠','精确还原须用无损编码']
   ][i];
   full+=tx(983,144,notes[0],19.5,C.sub,620)+tx(983,218,notes[1],28,i>=3?C.amber:C.cyan,740)+tx(983,294,notes[2],17.5,C.ink,580);
   return {full,panel:full,heading:heads[i],report:'',focus:''}
 },0,4.8);
const taskSaving=(time,recheck)=>time-recheck;
exhibit('ripple','直接和间接影响 · 同日转写省时与下游校对加时须合算净值',
 '明确范围 节省时间 计入校对 计算净值 改变条件',
 ['同一天整理同一段录音，比较手写初稿与自动转写，两份都要校对到同样准确。','假设自动转写让初稿直接省下 20 分钟，这是作用在当前步骤的直接影响。','初稿错字传到同日下游校对，使校对多花 12 分钟，这是传递出的间接影响。','两环节合算净值：直接省 20 分钟减去间接多花 12 分钟，净省 8 分钟。','换条件：初稿仍省 20 分钟，若校对多花 23 分钟，总用时反倒多出 3 分钟。'],
 (i,p,t)=>{
   let g='',recheck=i===4?12+Math.round(11*seg(p,.01,.46)):12;
   let a=20*seg(t,1,1.47),b=recheck*seg(t,2,2.5),saving=taskSaving(20,recheck);
   const O=172,k=17;
   if(i===0){
    g=cardText(159,136,249,'整理出初稿',C.cyan,25)+wire(299,136,391,136,seg(p,0,.38))+cardText(535,136,225,'校对到合格',C.purple,25)+tag(345,259,'转写初稿影响后面的校对量',C.sub,22)
   }else{
    g+=ln(O,34,O,301,C.sub,1.6,.83,'5 5')+tx(O,27,'0',20,C.sub,570);
      g+=tx(624,27,'分钟',22,C.sub,515);
    const named=(x,y,label,n,c,negative=false)=>tx(x,y+8,label,22,C.sub,550,'start')+box(O+(negative?(20-n)*k:Math.min(0,n*k)),y-10,Math.abs(n*k),20,c,7)+tx(667,y+9,(negative||n<0?'−':n>0?'+':'')+Math.abs(Math.round(n)),25,c,670,'end');
    g+=named(7,65,'转写节省',a,C.green);
    if(i>=2)g+=named(7,166,'额外校对',b,C.amber,true)+path('M'+(O+a*k)+' 88V138',C.amber,1.6,.8,'4 4');
    if(i>=3)g+=fade(named(7,268,'净节省',saving,saving<0?C.amber:C.cyan)+ln(O+saving*k,187,O+saving*k,248,C.sub,1.4,.66,'4 4'),i===3?seg(p,0,.58):1)
   }
   return {panel:g,heading:'AI 转写录音 · 用时计算题',report:['统计范围','转写节省','额外校对','净节省','新的净节省'][i],
    focus:['转写和校对','20 分钟','12 分钟',['省 8 分钟',C.green],[(saving>=0?'省 '+saving:'多用 '+(-saving))+' 分钟',saving<0?C.amber:C.green]][i],
    note:['质量相当时才能比较','这是演算，暂不计算其他影响','多出的时间要扣除','20 − 12 = 8','20 − '+recheck+' = '+String(saving).replace('-','−')][i]}
 },3.91,4.9,[null,null,'核对转写错字给下游校对增加的额外用时。','从节省的时间中扣掉多花的时间。','初稿节省不变，拉长额外校对时间观察总用时。'])

/* Prompts name the operation; a result can appear only after the values settle. */
const pendingCaptions={
 fairness:{1:'暂时合在一起，看总体错误率。'},
 distort:{0:'先查原始记录、测试次数与答对次数。',1:'把测试字数和安静环境条件拿掉。',2:'把适用范围夸大成所有语音与场景。',4:'写回测试所用的具体条件。'},
 
 parallel:{3:'各个单元的结果还需要汇总。',4:'如果下一次计算需要上一次的结果呢？'},
 sequence:{1:'从第一个数开始。',3:'再检查最后一个数。'},
 
 loss:{1:'从目标 6 出发，走到预测值 4。'},
 ripple:{0:'先对齐要比较的工作范围。',1:'把写初稿节省的时间画出来。'}
};
for(const [id,more] of Object.entries(pendingCaptions)){
 if(cues[id]==null)cues[id]=Array(scenes[id].steps.length).fill(null);
 const rows=cues[id];
 Object.assign(rows,more)
}

/* The ten storyboard scenes keep their teaching object in the same 694 × 322
   panel on mobile. The wide stage adds a reading of that object at right. */
function storyboard(id,draw){
 const {title,steps,caps}=stageScripts[id];
 exhibit(id,title,steps,caps,(i,p)=>draw(i,p,steps),0,6.4)
}
function lessonChip(x,y,w,h,text,ink=C.ink,fill=C.card,size=23,outline=C.grid){
 return box(x-w/2,y-h/2,w,h,fill,11,outline,1.65)+tx(x,y+size*.345,text,size,ink,610)
}
function tokenVectorBadge(label,vec,x,y,c,active=false){
 let g=box(x-56,y-43,112,86,active?C.tint:C.card,13,c,active?2.2:1.4);
 g+=tx(x,y-13,label,22,active?c:C.ink,650);
 vec.forEach((v,k)=>{
   const bx=x-37+k*20,bh=Math.round(8+19*v);
   g+=box(bx,y+29-bh,13,bh,c,3,'none',0,active?.95:.58)
 });
 return g
}
const attentionShare=[[18,10,72],[76,10,14]];
const tokenVectors=[[0.85,0.35,0.92,0.40],[0.30,0.75,0.28,0.62],[0.42,0.88,0.34,0.95]];
storyboard('attention',(i,p,steps)=>{
 const shift=i===4?seg(p,.06,.45):0;
 const values=attentionShare[0].map((n,j)=>mix(n,attentionShare[1][j],shift));
 const tailWord=i===4?'喵喵叫了':'飞走了';
 const words=['小猫','追着','蝴蝶','它',tailWord];
 const X=[136,336,536,756,994];
 const tones=[C.purple,C.sub,C.green],winner=values[0]>values[2]?0:2;
 const heads=[
   '1. 整句进场：光看它字不知道指谁，必须回头找整句里的上下文线索',
   '2. 给每个词配上特征指纹（向量）：拿它和'+tailWord+'的特征去逐词比对',
   '3. 越契合，发光连线越粗：蝴蝶分得 72% 最高比重，小猫占 18%',
   '4. 发光线索顺着粗连线涌向它字：模型汇总信息，锁定它指蝴蝶',
   '5. 后半句换成喵喵叫了：粗光束瞬间甩向小猫（76%）；右侧附单向遮罩对照'
 ];
 let full=tx(600,38,heads[i],19.5,C.ink,660);

 // Top row of glowing word cards
 full+=tx(648,118,'，',30,C.sub,700);
 words.forEach((s,j)=>{
   const w=j===4?186:j===3?98:124;
   const c=j===3?C.cyan:j===4&&i?C.amber:j===winner&&i>=3?tones[j]:C.ink;
   if(j===3)full+=box(X[j]-w/2-6,76,w+12,68,C.cyan,18,'none',0,.16);
   full+=lessonChip(X[j],110,w,58,s,c,j===3?C.tint:C.card,25,c===C.ink?C.grid:c);
 });

 // Feature fingerprint bars (向量 = 4 个直观线索柱：动物 / 会飞 / 叫声 / 动作)
 const vecRows=[
   [0.92,0.08,0.95,0.22], // 小猫：动物高、会飞低、叫声高
   [0.20,0.30,0.15,0.90], // 追着：动作高
   [0.85,0.96,0.08,0.45]  // 蝴蝶：动物高、会飞超高!
 ];
 const tailVec=i===4?[0.82,0.06,0.96,0.88]:[0.60,0.96,0.08,0.82];
 const dimNames=['动物','会飞','叫声','动作'];

 // Draw glowing arcs + traveling light pulses between "它" (756) and words 0,1,2
 for(let j=0;j<3;j++){
   const q=i===1?seg(p,.05+.18*j,.42+.18*j):i>=2?1:0;
   const v=values[j]/100,ink=tones[j],cy=296-j*44;
   const arc='M756 140 C756 '+cy+' '+X[j]+' '+cy+' '+X[j]+' 140';
   full+=path(arc,C.grid,1.6,.45,'5 5');
   if(q>0){
     full+=path(arc,ink,26*v+4,.16*q)+path(arc,ink,Math.max(2,14*v),q);
     // Flowing luminous pulse bead along the arc on Steps 2,3,4
     if(i>=2){
       const u=clamp((p*1.3+j*.2)%1);
       const bx=(1-u)**3*X[j]+3*(1-u)**2*u*X[j]+3*(1-u)*u**2*756+u**3*756;
       const by=(1-u)**3*140+3*(1-u)**2*u*cy+3*(1-u)*u**2*cy+u**3*140;
       if(j===winner||i===2)full+=light(bx,by,ink,j===winner?6:3.5,q);
     }
   }
   // Vector fingerprint mini-card below each word
   const bx0=X[j]-56,by0=260;
   full+=box(bx0,by0,112,80,C.card,12,j===winner&&i>=2?ink:C.grid,j===winner&&i>=2?2:1.2);
   vecRows[j].forEach((fv,k)=>{
     const bh=Math.round(8+32*fv*(i===0?.4:1));
     full+=box(bx0+13+k*24,by0+46-bh,14,bh,ink,3,'none',0,i>=1?.9:.45)+
       tx(bx0+20+k*24,by0+64,dimNames[k][0],12,C.sub,540);
   });
   // Attention weight pill cleanly separated below fingerprint card
   if(i>=2){
     full+=box(X[j]-42,by0+86,84,26,C.stage,13,ink,1.6)+tx(X[j],by0+104,Math.round(values[j])+'%',16.5,ink,720);
   }
 }

 // Bottom-right contextual card (changes smoothly across steps, zero PPT duplication!)
 if(i===0){
   full+=box(712,262,424,108,C.card,16,C.cyan,1.5)+
     tx(924,302,'孤立看它字，两个动物都像候选',19,C.ink,620)+
     tx(924,340,'下一步：把每个词写成 4 项数值特征（向量）',16.5,C.cyan,600);
 }else if(i===1){
   full+=box(712,256,424,116,C.card,16,C.amber,1.8)+
     tx(838,292,'线索词：'+tailWord,18,C.amber,700)+
     tailVec.map((fv,k)=>{const bh=Math.round(8+34*fv);return box(756+k*36,348-bh,20,bh,C.amber,4)+tx(766+k*36,364,dimNames[k],12,C.sub,540)}).join('')+
     tx(1024,306,'会飞特征超高',18,C.green,680)+tx(1024,338,'与蝴蝶强烈契合',16,C.ink,580);
 }else if(i===2||i===3){
   const winCol=tones[winner];
   full+=box(712,256,424,116,'rgba(16,185,129,.14)',16,winCol,2.1)+
     tx(924,296,'注意力比重汇总（总和 100%）',17.5,C.sub,600)+
     tx(924,334,'它 → '+words[winner]+'（占 '+Math.round(values[winner])+'% 最重）',23,winCol,720)+
     tx(924,360,'比重 = 线索参考分量，由多层多头共同算出',14,C.sub,540);
 }else{
   // Step 4: Live flip to 小猫 76% + frosted unidirectional curtain demo
   full+=box(704,254,242,118,'rgba(189,168,255,.16)',16,C.purple,2)+
     tx(825,292,'换词瞬间转向',17.5,C.purple,680)+
     tx(825,332,'它 → 小猫 76%',23,C.purple,740)+
     tx(825,358,'叫声特征压倒会飞',14.5,C.sub,560);
   // Unidirectional causal mask mini-box
   full+=box(962,254,194,118,C.card,16,C.amber,1.6)+
     tx(1059,288,'对照：单向续写',16.5,C.amber,680)+
     box(982,304,64,30,C.tint,6,C.cyan,1.2)+tx(1014,324,'……它',14,C.cyan,640)+
     box(1054,304,82,30,'#1E293B',6,C.amber,1.3)+tx(1095,324,'遮挡下文',13,C.amber,660)+
     tx(1059,356,'续写时看不到右侧词',13.5,C.sub,540);
 }
 return {full,panel:full,heading:heads[i],report:'',focus:''}
});

const meaningPoints=[[.82,.76],[.86,.80],[.80,-.74]];
storyboard('semantic',(i,p,steps)=>{
 const X=x=>560+x*310,Y=y=>218-y*136;
 const pts=meaningPoints.map(([x,y])=>[X(x),Y(y)]);
 const [a,b,c]=pts;
 const heads=[
   '1. 口语提问：怎么把说的话写下来（整句话里没有语音识别四个字）',
   '2. 传统字面搜索失败：因为字面没重合，漏掉了最对题的语音识别',
   '3. 语义搜索把问题算成意思坐标：光点自动飞到听声音转文字区域',
   '4. 声波雷达由近及远扫描：距离仅 0.06 的语音识别立刻高亮排第一',
   '5. 语音合成虽含语音二字，但方向相反（距 1.50 很远），精准避开干扰'
 ];
 let full=tx(600,38,heads[i],20,C.ink,660);

 // Spacious 2D Meaning Coordinate Map (x=220..920, y=72..370)
 full+=box(220,72,700,300,C.card,16,C.grid,1.4);
 for(let n=-2;n<=2;n++){
   full+=ln(X(n/2),82,X(n/2),362,C.grid,1,.5,'4 6')+ln(232,Y(n/2),908,Y(n/2),C.grid,1,.5,'4 6');
 }
 full+=arrow(232,218,912,218,C.edge,2)+arrow(560,364,560,78,C.edge,2);
 full+=tx(242,246,'← 偏图像画面',16,C.sub,580,'start')+tx(904,246,'偏声音语音 →',16,C.sub,580,'end')+
   tx(546,98,'↑ 识别转写',16,C.green,620,'end')+tx(546,358,'↓ 生成合成',16,C.purple,620,'end');

 // Fixed knowledge base nodes on the map
 full+=light(...b,C.green,6)+tx(b[0]-18,b[1]-14,'语音识别（语音→文字）',18,C.green,680,'end');
 full+=light(...c,C.purple,6)+tx(c[0]-18,c[1]+10,'语音合成（文字→语音）',18,C.purple,680,'end');

 // Query flying beacon!
 const flyP=i===2?seg(p,.08,.74):i>=3?1:0;
 const qx=mix(118,a[0],flyP),qy=mix(196,a[1],flyP);

 // Left query card
 full+=box(28,118,176,162,C.card,16,C.cyan,1.9)+tx(116,154,'用户白话提问',16,C.cyan,660)+
   box(42,174,148,58,C.tint,10,C.cyan,1.3)+tx(116,200,'怎么把说的话',16.5,C.ink,640)+tx(116,222,'写下来',16.5,C.ink,640)+
   tx(116,262,i===1?'字面命中：0 条 ×':i>=2?'已转为意思坐标':'不含专业术语',14.5,i===1?'#F87171':C.cyan,660);

 // Step 1: Red failed literal match laser
 if(i===1){
   const sp=seg(p,.08,.7);
   full+=channelPath([[208,200],[560,148],[b[0]-16,b[1]]],'#F87171',sp,2.6)+
     fade(box(336,112,244,44,'rgba(239,68,68,.18)',12,'#F87171',1.6)+tx(458,140,'字面不含语音识别 → 漏检 ×',16,'#FCA5A5',700),seg(p,.45,.82));
 }
 // Step 2+: Flying query beacon & trail
 if(i>=2){
   if(i===2)full+=channelPath([[206,196],[qx,qy]],C.cyan,flyP,2.4);
   full+=light(qx,qy,C.cyan,6.5)+circ(qx,qy,10,'none',1,C.cyan,2.2)+tx(qx-14,qy+28,'提问光点',17,C.cyan,700,'end');
 }
 // Step 3+: Expanding emerald radar ring locking onto 语音识别!
 if(i>=3){
   const radP=i===3?seg(p,.06,.75):1;
   full+=circ(a[0],a[1],14+38*radP,C.green,.16*(1-radP*.5),C.green,2.4)+ln(...a,...b,C.green,3.4);
 }
 // Step 4: Long dashed purple ruler to 语音合成
 if(i===4){
   const dP=seg(p,.08,.7);
   full+=ln(a[0],a[1],mix(a[0],c[0],dP),mix(a[1],c[1],dP),C.purple,2.8,.92,'7 6');
 }

 // Right live ranked results panel (x=942..1174)
 full+=box(942,72,232,300,C.card,16,C.grid,1.5)+tx(1058,110,'检索结果排序',19,C.ink,680);
 if(i===0){
   full+=tx(1058,196,'等待检索…',18,C.sub,560)+tx(1058,236,'传统引擎只认字面',15.5,C.sub,540)+tx(1058,266,'语义引擎比对意思',15.5,C.cyan,620);
 }else if(i===1){
   full+=box(960,148,196,96,'rgba(239,68,68,.15)',14,'#F87171',1.8)+
     tx(1058,186,'关键词检索结果',16,'#FCA5A5',640)+tx(1058,222,'0 条命中 ×',22,'#F87171',720);
 }else{
   full+=box(960,136,196,86,i>=3?'rgba(16,185,129,.18)':C.tint,14,i>=3?C.green:C.grid,i>=3?2:1.2)+
     tx(1058,166,'#1 语音识别',18,C.green,700)+tx(1058,198,i>=3?'距离 0.06 · 很近 ✓':'计算距离中…',15.5,i>=3?'#6EE7B7':C.sub,620);
   full+=box(960,242,196,86,C.tint,14,i===4?C.purple:C.grid,i===4?1.8:1.2)+
     tx(1058,272,'#2 语音合成',18,C.purple,680)+tx(1058,304,i===4?'距离 1.50 · 方向反':'排在远处',15.5,i===4?C.purple:C.sub,600);
 }
 return {full,panel:full,heading:heads[i],report:'',focus:''}
});

const classScores=[32,36,41,28];
storyboard('multimodal',(i,p,steps)=>{
 const classes=['一班','二班','三班','四班'];
 const baseY=244,scaleY=3.25;
 const growP=i===0?seg(p,.05,.65):1;
 const y=v=>baseY-scaleY*v;
 const heads=[
   '1. 图像和文字同时输入：单看柱状图不知道问什么，单看字找不到分数',
   '2. 视觉和文字各自拆成特征块，同步飞进中央共同语义空间',
   '3. 跨模态精准对齐：文字里的第一发出光束，锁住最高的三班柱条',
   '4. 放大柱顶看细刻度：柱顶只比 40 刻度线高出一丝，纯视觉估读易报成约 40',
   '5. 翻开原始计分表核实：确认三班实得 41 分，关键数字仍须查原表'
 ];
 let full=tx(600,38,heads[i],19.5,C.ink,660);

 // LEFT PANEL: Live Sports Day Bar Chart + User Question (x=36..444)
 full+=box(36,70,408,306,C.card,16,C.grid,1.5)+tx(240,102,'校园运动会四班总分图',19,C.ink,660);
 for(let tk=0;tk<=50;tk+=10){
   const ty=y(tk);
   full+=ln(82,ty,416,ty,tk===40&&i>=3?C.amber:C.grid,tk===40&&i>=3?2:1.1,tk===40&&i>=3?.95:.6,tk===40&&i>=3?'6 4':'')+
     tx(72,ty+5,tk,14.5,tk===40&&i>=3?C.amber:C.sub,560,'end');
 }
 classScores.forEach((v,j)=>{
   const bx=126+j*80,bh=scaleY*v*growP,em=j===2&&i>=2;
   full+=box(bx-20,baseY-bh,40,bh,em?C.green:C.blue,5,'none',0,em||i<2?.95:.42)+
     tx(bx,baseY+24,classes[j],17,em?C.green:C.ink,em?700:580);
 });
 // Scan sweep over bar chart in Step 1!
 if(i===1){
   const sx=84+seg(p,.04,.48)*330;
   full+=box(sx-12,112,24,140,C.cyan,6,'none',0,.2)+ln(sx,112,sx,252,C.cyan,2.4);
 }
 // Question chip at bottom of left panel
 full+=box(58,298,364,56,i>=1?C.tint:C.stage,12,C.cyan,1.8)+
   tx(240,333,'文字提问：哪班第一，得了几分',18.5,C.cyan,680);

 // CENTER CHAMBER (x=478..812): Live Flying Chips & Multimodal Alignment!
 if(i<=2){
   const q=i===0?seg(p,.45,.9):i===1?seg(p,.15,.8):1;
   full+=box(478,70,336,306,C.card,16,i===2?C.green:C.cyan,1.8)+
     tx(646,104,'共同语义空间（跨模态融合舱）',18,i===2?C.green:C.cyan,680);
   full+=channelPath([[444,174],[478,174]],C.blue,q,2.8)+channelPath([[444,326],[478,294]],C.cyan,q,2.8);

   // Visual feature chips flying in from left to top row of chamber
   const chipFly=i===1?seg(p,.18,.78):i===2?1:0;
   if(i===0){
     full+=circ(646,222,68,C.tint,1,C.blue,2)+tx(646,214,'多模态模型',20,C.ink,680)+tx(646,244,'等待图文特征',15.5,C.sub,560);
   }else{
     const vChips=[['一班',32],['二班',36],['三班 ★',41],['四班',28]];
     vChips.forEach(([nm,val],k)=>{
       const tx0=524+k*80,cx=mix(446,tx0,chipFly),cy=166,hot=k===2&&i===2;
       full+=fade(box(cx-33,cy-26,66,52,hot?'rgba(16,185,129,.22)':C.tint,10,hot?C.green:C.blue,hot?2.4:1.4)+
         tx(cx,cy-4,nm,14,hot?C.green:C.ink,700)+tx(cx,cy+17,'高 '+val,13.5,hot?'#6EE7B7':C.blue,620),chipFly);
     });
     // Text feature chips flying into bottom row of chamber
     const tChips=['哪班','第一 ★','几分'];
     tChips.forEach((wd,k)=>{
       const tx0=548+k*98,cx=mix(446,tx0,chipFly),cy=296,hot=k===1&&i===2;
       full+=fade(box(cx-40,cy-22,80,44,hot?'rgba(16,185,129,.22)':C.tint,10,hot?C.green:C.cyan,hot?2.4:1.4)+
         tx(cx,cy+6,wd,16,hot?C.green:C.cyan,700),chipFly);
     });
     // Step 2: Glowing magnetic alignment arc snapping [第一 ★] <-> [三班 ★]!
     if(i===2){
       const snap=seg(p,.08,.68);
       full+=channelPath([[646,272],[684,194]],C.green,snap,4)+
         fade(box(526,214,240,34,'rgba(16,185,129,.2)',17,C.green,1.8)+tx(646,237,'第一 ↔ 最高柱 = 三班 ✓',16.5,'#6EE7B7',700),seg(p,.48,.85));
       // Highlight beam back to chart's bar 3
       full+=circ(286,y(41),26,'none',snap,C.green,2.6);
     }
   }
   // Right live readout panel (x=844..1164)
   full+=box(844,70,320,306,C.card,16,i===2?C.green:C.grid,1.5)+
     tx(1004,114,i===0?'图文缺一不可':i===1?'特征提取中':'对齐锁定目标',20,i===2?C.green:C.ink,680);
   if(i===0){
     full+=box(870,152,268,68,C.tint,12,C.blue,1.3)+tx(1004,182,'视觉输入：四班柱状图',16.5,C.blue,660)+tx(1004,206,'提供柱高与班级坐标',14.5,C.sub,540)+
       box(870,242,268,68,C.tint,12,C.cyan,1.3)+tx(1004,272,'文字输入：哪班第一几分',16.5,C.cyan,660)+tx(1004,296,'明确要查的答案任务',14.5,C.sub,540);
   }else if(i===1){
     full+=tx(1004,186,'视觉块 → 蓝色数字串',18,C.blue,660)+tx(1004,234,'文字块 → 青色数字串',18,C.cyan,660)+tx(1004,292,'两路都变成同一种数学语言',16,C.ink,600);
   }else{
     full+=box(872,158,264,114,'rgba(16,185,129,.16)',16,C.green,2)+
       tx(1004,204,'对齐结果：三班第一',22,C.green,720)+tx(1004,244,'下一步：细看具体分数',17,C.ink,600);
   }
 }else{
   // Step 3 & 4: Moving Optical Magnifying Glass zooming onto Bar 3 top + Official Score Ledger!
   const zoomP=i===3?seg(p,.08,.72):1;
   const bar3X=286,bar3Top=y(41);
   // Magnifier ring sliding right onto Bar 3 top
   const lx=mix(140,bar3X,zoomP),ly=mix(140,bar3Top,zoomP);
   full+=circ(lx,ly,30,'rgba(251,191,36,.12)',1,C.amber,2.6);
   full+=ln(lx+28,ly-12,482,92,C.amber,1.8,.85,'5 4')+ln(lx+28,ly+12,482,340,C.amber,1.8,.85,'5 4');

   // Center Zoom Lens Box (x=482..814) — bar shifted right so 40-line label has clean open margin!
   full+=box(482,70,332,306,C.card,18,i===4?C.green:C.amber,2.2)+
     tx(648,108,'柱顶光学放大镜（10 倍）',19,i===4?C.green:C.amber,680);
   // Zoomed bar top slightly above 40 line
   full+=box(634,178,94,142,C.green,6);
   full+=ln(500,214,792,214,C.amber,2.8,1,'7 5')+tx(504,202,'40 分刻度线',16,C.amber,680,'start');
   full+=ln(626,178,790,178,C.green,1.8,.9,'4 4')+tx(681,164,i===4?'实为 41 分 ✓':'略高于 40',16.5,i===4?C.green:C.amber,700);
   full+=box(508,328,280,36,i===4?'rgba(16,185,129,.2)':'rgba(245,158,11,.2)',18,i===4?C.green:C.amber,1.5)+
     tx(648,352,i===4?'核表确认：41 分 ✓':'纯目测容易粗略报成 40 分 ⚠',16,i===4?'#6EE7B7':C.amber,700);

   // Right Official Score Table (x=844..1164)
   const tabP=i===4?seg(p,.1,.68):0;
   full+=box(844,70,320,306,C.card,16,i===4?C.green:C.grid,i===4?2.2:1.4)+
     tx(1004,108,i===4?'原始计分表（精准核实）':'容易估偏的原因',19,i===4?C.green:C.amber,680);
   if(i===3){
     full+=tx(1004,176,'肉眼和模型看柱图时',18,C.ink,600)+tx(1004,214,'只差 1 格像素刻度',18,C.amber,680)+
       tx(1004,264,'容易四舍五入看成 40',17.5,C.sub,580)+tx(1004,312,'精确数据须翻原表！',18.5,C.cyan,680);
   }else{
     classes.forEach((nm,k)=>{
       const ry=146+k*54,hot=k===2;
       full+=fade(box(868,ry-20,272,42,hot?'rgba(16,185,129,.2)':C.tint,10,hot?C.green:C.grid,hot?2:1.1)+
         tx(892,ry+7,nm,18,hot?C.green:C.ink,680,'start')+tx(1118,ry+7,classScores[k]+' 分'+(hot?' ★':''),19,hot?C.green:C.ink,720,'end'),seg(tabP,k*.15,.45+k*.15));
     });
   }
 }
 return {full,panel:full,heading:heads[i],report:'',focus:''}
});

function topicSymbol(j,x,y,ink,size=1){
 const icons=[
  path('M-5 -18H5M-3 -18V-5L-15 13Q-17 17 -9 17H9Q17 17 15 13L3 -5V-18M-10 6H10',ink,3)+circ(2,11,2,ink),
  circ(0,0,17,'none',1,ink,2.6)+path('M-16 -4Q0 -5 5 -16M-4 16Q-1 0 16 -4M-13 -11L12 12',ink,2.5),
  path('M-8 10V-12L13 -17V6M-6 -6L12 -10',ink,3)+circ(-12,11,5.7,ink)+circ(9,6,5.7,ink),
  path('M-18 2Q-15 17 0 17Q15 17 18 2ZM-12 -4Q-16 -7 -11 -13M0 -4Q-4 -10 1 -17M12 -4Q8 -9 13 -13',ink,2.8)
 ];
 return put(icons[j],x,y,size)
}
const feedTopics=['科普','运动','音乐','美食'];
storyboard('exposure',(i,p,steps)=>{
 const colors=[C.blue,C.green,C.purple,C.amber],counts=[0,0,0,0];
 const hit=i>0&&i<4?Math.sin(Math.PI*seg(p,.01,.28)):0;
 let g=lessonChip(347,30,430,48,i===4?'已切到全部分类目录（原推荐栏未必自动重置）':'全部分类 / 主动搜索',i===4?C.green:C.sub,i===4?C.good:C.card,i===4?18.5:22,i===4?C.green:C.grid);
 if(i===4)g+=circ(520,30,7+20*seg(p,0,.32),'none',1-seg(p,.19,.4),C.green,3.2);
 for(let k=0;k<12;k++){
   const row=Math.floor(k/4),col=k%4;
   const x=92+170*col,y=104+83*row;
   const q=i?seg(p,.24+.038*k,.39+.038*k):1;
   const from=row<(i-1)?0:col,to=i===4?col:row<i?0:col;
   const j=q<.5?from:to,c=colors[j];
   counts[j]++;
   const icon=topicSymbol(j,-37,0,c,1.06)+tx(20,8,feedTopics[j],23,c,620);
   const scale=from===to?1:1-.125*Math.sin(Math.PI*q);
   g+=put(box(-76,-33,152,66,C.card,11,c,1.9)+icon,x,y,scale);
   if(k===0&&hit)g+=circ(x-37,y,22+14*hit,'none',hit,C.blue,3)
 }
 const right=counts.map((n,j)=>{
   const y=50+68*j;
   return tx(10,y+5,feedTopics[j],22,colors[j],590,'start')+
    meter(80,y-7,184,n/12,colors[j],13)+tx(344,y+5,n+' 席',24,C.ink,620,'end')
 }).join('');
 return {panel:g,heading:i===4?'当前页：全部分类目录（四类各 3 席）':'推荐栏 12 个位置（按演示规则演变）',right,report:steps[i],focus:'科普　'+counts[0]+' 席',note:i===4?'切换入口可立见多元，原推荐流未必清零':feedTopics.map((v,j)=>v+' '+counts[j]).join('　')}
});

function populationDiagram(i,p){
 let g=box(7,1,394,125,C.card,12,C.amber,2.1)+tx(204,31,'放学后的篮球场 36 人',22,C.amber,620);
 const sample=i===0?0:i===1?seg(p,.03,.65):1,full=i<=2?0:i===3?seg(p,.06,.7):1;
 for(let j=0;j<36;j++){
   const x=40+j%12*29.8,y=53+28*Math.floor(j/12);
   g+=circ(x,y,8.0,j<16?C.blue:C.edge,1);
   if(j<16&&sample)g+=circ(x,y,11.2,'none',sample,C.blue,1.3)
 }
 g+=box(7,139,394,180,C.card,12,i>=3?C.green:C.grid,1.7)+
   tx(204,171,i<=2?'其余 92 人（尚未调查 · 情况未知）':'补查其余 92 人（达标 0 人）',19.5,i>=3?C.green:C.sub,590);
 for(let j=0;j<92;j++){
   const x=32+j%23*15.5,y=199+31*Math.floor(j/23);
   g+=circ(x,y,5.6,C.edge,i<=2?.28:.42+.58*full);
   if(i===3&&j===Math.floor(full*92))g+=circ(x,y,8.8,C.green,.76)
 }
 if(i<=2)g+=box(144,225,120,38,C.tint,10,C.grid,1.4)+tx(204,251,'未问到',20,C.sub,620);
 return g
}
storyboard('missing',(i,p,steps)=>{
 let g=populationDiagram(i,p);
 const perc=[16/36,16/128],baseY=262,fullH=192;
 [[0,'0%'],[.5,'50%'],[1,'100%']].forEach(([f,lbl])=>{
   const yy=baseY-fullH*f;
   g+=ln(458,yy,688,yy,C.grid,1.1,f===0?.9:.6,f===0?'':'4 5')+tx(452,yy+5,lbl,14,C.sub,540,'end')
 });
 perc.forEach((v,j)=>{
   const x=518+j*118,c=j?C.green:C.blue;
   const growth=j?(i<4?0:seg(p,.02,.58)):(i<2?0:i===2?seg(p,.03,.57):1);
   g+=box(x-31,baseY-fullH,62,fullH,C.track,6,'none',0,.55);
   if(growth)g+=box(x-31,baseY-fullH*v*growth,62,fullH*v*growth,c,6);
   g+=tx(x,46,growth?(100*v).toFixed(1)+'%':'待查',24,c,650)+tx(x,294,j?'全年级真实':'球场样本',19.5,C.ink,580)+
     tx(x,316,j?(i>=4?'16 / 128':''):(i>=2?'16 / 36':''),15.5,C.sub,540)
 });
 const focus=['128 人','16 / 36','44.4%','0 / 92','12.5%'][i];
 return {panel:g,heading:'全年级 128 人 · 口径：每周至少打 3 次篮球（满刻度 100%）',report:steps[i],focus,
   note:['统一标准：每周至少打 3 次','仅问在场 36 人，16 人达标','另 92 人此时尚未问到','补查 92 人，达标 0 人','16 人不变，分母 36 → 128'][i]}
});

const rankSample=[
 {short:'夸张标题快讯',click:9,gain:3},
 {short:'实验慢讲深析',click:5,gain:9},
 {short:'趣味问答合集',click:7,gain:6},
 {short:'校园新闻剪影',click:6,gain:4}
];
function rankCourse(rule){
 return rankSample.map((item,j)=>({...item,j,score:item.click*(rule?1:3)+item.gain*(rule?3:1)})).sort((a,b)=>b.score-a.score)
}
storyboard('sort',(i,p,steps)=>{
 const colors=[C.blue,C.green,C.purple,C.amber];
 const first=rankCourse(0),last=rankCourse(1),rule=i>=3,rows=rule?last:first;
 const pos=(j,list)=>list.findIndex(item=>item.j===j);
 const Y=n=>73+n*70;
 let g=tx(128,25,'四条候选',22,C.sub,590)+tx(296,25,'点击分',21,C.blue,590)+
   tx(382,25,'收获分',21,C.green,590)+tx(618,25,i?rule?'规则乙':'规则甲':'总分',22,C.sub,590);
 for(const [j,item] of rankSample.entries()){
   const c=colors[j],y=Y(j),a=pos(j,first),b=pos(j,last);
   let to=j,x=618;
   if(i===2){
     if(j===1){
       to=mix(1,2,seg(p,.16,.50));
       x=618-104*(seg(p,.04,.14)*(1-seg(p,.52,.64)))
     }else if(j===2){
       to=mix(2,1,seg(p,.16,.50))
     }else to=a
   }else if(i===3){
     to=a
   }else if(i===4){
     if(j===1){
       const down=seg(p,.08,.16),up=seg(p,.45,.68);
       to=2+down-3*up;
       x=618-104*(seg(p,.01,.08)*(1-seg(p,.69,.77)))
     }else if(j===0){
       to=mix(0,2,seg(p,.16,.34));
       x=618-104*(seg(p,.08,.15)*(1-seg(p,.35,.43)))
     }else{
       to=b
     }
   }
   const v=Y(to),score=rows.find(k=>k.j===j).score;
   g+=box(8,y-28,419,56,C.card,10,C.grid,1.5)+tx(40,y+8,'ABCD'[j],25,c,675)+tx(158,y+8,item.short,23,C.ink,595);
   g+=tx(296,y+8,item.click,25,i===1?C.blue:C.ink,640)+tx(382,y+8,item.gain,25,i===3?C.green:C.ink,640);
   g+=path('M427 '+y+'C476 '+y+' 478 '+r2(v)+' '+r2(x-47)+' '+r2(v),c,2.8,.87);
   g+=lessonChip(x,v,92,49,'ABCD'[j]+'  '+(i?score:'—'),c,to===0&&i>1?C.tint:C.card,23,c)
 }
 const win=rows[0];
 const focus=[steps[0],'9 × 3 + 3',first[0].short,'5 + 9 × 3',last[0].short][i];
 return {panel:g,heading:i===0?'四条候选（点击分与收获分为例题假设分）':rule?'规则乙：点击分 + 收获分 × 3（同分按原序）':'规则甲：点击分 × 3 + 收获分',report:steps[i],focus,
  note:i===0?'例题假设分，完播不等同于学会':i===4?'A 与 D 同为 18 分，暂按原序排':win.short+'　'+win.score+' 分'}
});

function lessonBooks(x,y,c,count=4){
 let g='';
 for(let j=count-1;j>=0;j--){
   const off=(j-(count-1)/2)*9;
   g+=box(off-52,off-60,104,120,C.card,8,c,1.8);
   if(j===0){
     g+=ln(off-34,off-36,off+7,off-36,c,6);
     for(let k=0;k<4;k++)g+=ln(off-34,off-11+15*k,off+(k===3?15:35),off-11+15*k,c,3,.69)
   }
 }
 return put(g,x,y)
}
function wordNetwork(x,y,phase,ink){
 let g='';
 const layers=[[[-59,-44],[-59,0],[-59,44]],[[0,-63],[0,-20],[0,20],[0,63]],[[59,-30],[59,30]]];
 for(let l=1;l<3;l++)for(const [x1,y1] of layers[l-1])for(const [x2,y2] of layers[l])
    g+=ln(x1,y1,x2,y2,ink,1.5,.42);
 for(const [j,layer] of layers.entries())for(const [x1,y1] of layer)
    g+=circ(x1,y1,7,ink,1,C.base,1.2);
 if(phase>0)g+=channelPath([[-59,-44],[0,-20],[59,30]],ink,phase,3.2);
 return put(g,x,y)
}
storyboard('generative',(i,p,steps)=>{
 const parts=['春雷','是','春天','云层放电','发出的响声'];
 const cands=[['春雷','打雷','春季'],['是','常在','属于'],['春天','雨季','雷雨'],['云层放电','乌云碰撞','气压变化'],['发出的响声','带来的声音','产生现象']];
 const q=i===3?5*seg(p,.03,.86):i>3?5:0,n=Math.floor(q),cursor=Math.min(4,n);
 const heads=[
   '1. 海量阅读：模型不是死背题库，而是从无数文章里学词语怎么衔接',
   '2. 形成概率网络：记住看到前文后，哪几个词接上去最顺口',
   '3. 收到你的提示：请用一句话向小学生解释春雷，启动候选词打分',
   '4. 逐块概率接龙：每选出高概率词就飞入句子，拼成通顺初稿（标为待核）',
   '5. 查证气象权威资料：补全闪电加热空气迅速膨胀的真实物理因果'
 ];
 let full=tx(600,38,heads[i],19.5,C.ink,660);

 // Top continuous machine pipeline (always in place on Steps 0..3; softly dims in Step 4 while verification card opens!)
 if(i<4){
   full+=put(lessonBooks(0,0,C.blue),134,158,.88)+tx(134,254,'海量文本',19,C.blue,660);
   full+=channelPath([[208,158],[288,158]],C.blue,i?1:seg(p,.06,.66),3);
   full+=wordNetwork(384,158,i===1?seg(p,.06,.72):i>1?1:0,C.purple)+tx(384,254,'语言概率网络',19,C.purple,660);
   full+=channelPath([[476,158],[564,158]],C.purple,i>=2?1:0,3);

   // Right Candidate Probability Picker (x=576..1152)
   full+=box(576,68,576,192,C.card,16,i>=2?C.cyan:C.grid,1.8);
   const rowWords=i<2?['最顺口候选词','次顺口候选词','冷门候选词']:cands[cursor];
   const vals=i<2?[.62,.24,.08]:[.58,.26,.09];
   full+=tx(864,102,i<2?'根据前文给下一块候选词算概率（其余候选共占 6%）':'第 '+(cursor+1)+' 步候选词概率打分（本例按最高分演示接龙）',17.5,i>=2?C.cyan:C.sub,660);
   const barP=i===3?(q-n):seg(p,.1,.65);
   vals.forEach((v,j)=>{
     const ry=138+j*44,hot=j===0&&i>=2;
     full+=tx(602,ry+6,rowWords[j],18,hot?C.green:C.ink,hot?700:560,'start')+
       beamGauge(746,ry,304,v*(.55+.45*seg(barP,.02,.48)),hot?C.green:C.blue,13)+
       tx(1126,ry+6,Math.round(v*100)+'%',18,hot?C.green:C.sub,700,'end');
   });

   // Continuous Bottom Live Writing Canvas (y=286..380)
   full+=box(48,284,1104,96,C.card,16,i===2?C.cyan:i===3?C.green:C.grid,1.8);
   if(i<2){
     full+=tx(600,328,'生成式 AI 的本质：不是查现成答案表，而是算下一段话最可能怎么接',19.5,C.ink,620)+
       tx(600,358,'因此句子往往很通顺，但不自带真假核验功能',16.5,C.amber,620);
   }else if(i===2){
     full+=tx(600,324,'收到用户提问：请用一句话向小学生解释春雷',22,C.cyan,700)+
       tx(600,358,'准备把提问当起点，逐块往后接龙 →',16.5,C.sub,580);
   }else{
     full+=tx(72,338,'现场生成：',18,C.sub,620,'start');
     let sx=174;
     parts.forEach((pt,j)=>{
       const w=pt.length*26+36,done=j<n;
       full+=box(sx,306,w,54,done?'rgba(16,185,129,.18)':C.stage,12,done?C.green:C.grid,done?2:1.2)+
         tx(sx+w/2,341,done?pt:'…',22,done?'#6EE7B7':C.sub,680);
       // Flying token arc from picker down into current slot!
       if(j===n&&n<5){
         const fly=seg(q-n,.15,.85);
         const fx=mix(840,sx+w/2,fly),fy=mix(142,332,fly);
         full+=box(fx-44,fy-20,88,40,'rgba(16,185,129,.28)',10,C.green,2)+tx(fx,fy+7,pt,18,'#FFF',700);
       }
       sx+=w+12;
     });
     if(n>=5){
       full+=box(958,308,176,50,'rgba(245,158,11,.2)',14,C.amber,2)+tx(1046,340,'⚠ 待核实初稿',17.5,C.amber,700);
     }
   }
 }else{
   // Step 4: Continuous bottom sentence rises smoothly to top + Emerald Verification Scanner reveals full physical causality!
   const check=seg(p,.14,.72);
   full+=box(84,74,1032,108,C.card,16,C.amber,2)+
     box(110,94,132,34,'rgba(245,158,11,.2)',17,C.amber,1.6)+tx(176,117,'初稿待核',16.5,C.amber,700)+
     tx(262,117,'通顺但略去了空气受热膨胀的关键物理步骤',17.5,C.sub,580,'start')+
     tx(600,158,'春雷是春天云层放电发出的响声',25,C.ink,660);
   full+=channelPath([[600,184],[600,224]],C.green,check,3.4);
   full+=fade(
     box(84,230,1032,146,'rgba(16,185,129,.14)',16,C.green,2.2)+
     box(110,250,188,34,C.card,17,C.green,1.6)+tx(204,273,'对照权威气象资料 ✓',16,C.green,700)+
     tx(320,273,'补全缺失的物理因果链，修订后定稿',17.5,'#6EE7B7',620,'start')+
     box(134,300,274,52,C.card,12,C.cyan,1.6)+tx(271,333,'1. 闪电瞬间加热空气',18,C.cyan,680)+
     arrow(416,326,464,326,C.green,2.6)+
     box(472,300,274,52,C.card,12,C.green,1.6)+tx(609,333,'2. 空气急剧膨胀挤压',18,C.green,680)+
     arrow(754,326,802,326,C.green,2.6)+
     box(810,300,256,52,C.card,12,C.green,2)+tx(938,333,'3. 震动发出雷声 ✓',18,'#6EE7B7',720),
     check
   );
 }
 return {full,panel:full,heading:heads[i],report:'',focus:''}
});

function teachingRing(x,y,delta){
 let g=circ(x,y,74,C.card,1,delta>.5?C.green:C.blue,2.2)+circ(x,y,50,'none',1,delta>.5?C.green:C.edge,1.4,'4 5');
 for(let j=0;j<12;j++){
   const a=j*Math.PI/6-Math.PI/2,base=[.46,.62,.86,.40,.82,.56][j%6];
   const v=base+delta*(j%2?.22:-.18);
   const c=delta>.35&&j%3!==0?C.green:C.blue;
   g+=ln(x+Math.cos(a)*28,y+Math.sin(a)*28,x+Math.cos(a)*(32+36*v),y+Math.sin(a)*(32+36*v),c,5.2);
   g+=circ(x+Math.cos(a)*74,y+Math.sin(a)*74,5,c,1,'#FFF',1)
 }
 return g+tx(x,y+7,delta>.5?'已改参':'原参数',18,delta>.5?C.green:C.blue,720)
}
storyboard('finetune',(i,p,steps)=>{
 const heads=[
   '1. 通识预训练：博览海量书库，先建成懂识字造句的蓝色通用底座',
   '2. 直接考它给小学三年级讲月亮圆缺：甩出晦涩成人术语，孩子听不懂',
   '3. 专项微调：灌入优秀科学老师示范继续训练，内部参数节点真实变绿改写',
   '4. 参数改好后再问同一道题：自然改用手电筒照橙子的生动实验讲法',
   '5. 关键区别：微调改写了内部参数（持久生效），临时便签一撕就恢复原样'
 ];
 let full=tx(600,38,heads[i],19.5,C.ink,660);

 if(i<4){
   const special=i>=2,delta=i===2?seg(p,.12,.84):i===3?1:0;
   // Left: Training corpus
   full+=box(44,82,256,282,C.card,16,special?C.green:C.blue,1.8)+
     put(lessonBooks(0,0,special?C.green:C.blue,special?3:5),172,188,.84)+
     tx(172,294,special?'科学老师教学示范集':'海量通用书库',19,special?C.green:C.blue,700)+
     tx(172,328,special?'手电筒 · 橙子 · 循循善诱':'百科 · 论文 · 新闻故事',14.5,C.sub,560);
   full+=channelPath([[306,220],[386,220]],special?C.green:C.blue,i===0||i===2?seg(p,.05,.52):1,3.2);

   // Center: Live 12-node Neural Core + 2 Physical Parameter Sliders moving in real time!
   full+=box(394,82,340,282,C.card,16,delta>.4?C.green:C.blue,2)+
     tx(564,114,delta>.5?'微调后模型（内部参数已更新）':'预训练通用底座（内部参数）',17.5,delta>.5?C.green:C.blue,680)+
     teachingRing(564,206,delta);
   // Two visible parameter knobs underneath ring
   [['术语浓度',mix(.88,.18,delta),298,delta>.5?C.green:C.blue],['举例生动度',mix(.22,.92,delta),334,delta>.5?C.green:C.blue]].forEach(([nm,val,yy,col])=>{
     full+=tx(420,yy+5,nm,14.5,C.sub,580,'start')+box(506,yy-4,160,8,C.track,4)+box(506,yy-4,160*val,8,col,4)+circ(506+160*val,yy,7,col,1,'#FFF',1.8)+tx(716,yy+5,Math.round(val*100)+'%',14.5,col,700,'end');
   });

   full+=channelPath([[740,220],[812,220]],delta>.5?C.green:C.blue,i===1||i===3?seg(p,.1,.62):i?1:0,3.2);

   // Right: Live Classroom Blackboard
   full+=box(820,82,336,282,C.card,16,i===1?'#F87171':i===3?C.green:C.grid,2)+
     box(842,102,292,38,C.tint,10,C.cyan,1.3)+tx(988,127,'课堂提问：月亮为什么有圆有缺',16.5,C.cyan,680);
   if(i===0){
     full+=tx(988,204,'通用读写能力就位',20,C.blue,680)+tx(988,244,'能写作文、做摘要、查常识',16.5,C.ink,580)+tx(988,284,'但还没学过怎样给小学生讲课',15.5,C.sub,560);
   }else if(i===1){
     const eP=seg(p,.2,.72);
     full+=fade(box(848,162,280,108,'rgba(239,68,68,.15)',12,'#F87171',1.7)+
       tx(988,198,'朔望月周期约 29.53 天',18,'#FCA5A5',700)+
       tx(988,230,'由日地月黄经差决定相角',16.5,C.ink,580)+
       tx(988,256,'……（满屏枯燥术语）',14.5,C.sub,540)+
       box(886,294,204,40,'rgba(239,68,68,.2)',20,'#F87171',1.6)+tx(988,320,'三年级听不懂 ×',18,'#FCA5A5',700),eP);
   }else if(i===2){
     full+=tx(988,210,'继续训练中…',22,C.green,700)+tx(988,254,'观察中间参数核与两条滑块：',17,C.ink,600)+tx(988,288,'内部参数正在真实改写变绿',17,C.green,660);
   }else{
     const gP=seg(p,.15,.72);
     full+=fade(box(848,162,280,116,'rgba(16,185,129,.16)',12,C.green,1.8)+
       tx(988,196,'拿手电筒当太阳，橙子当月亮',17,'#6EE7B7',700)+
       tx(988,228,'转一圈看看哪边被照亮',17,C.ink,620)+
       tx(988,258,'你看到亮面大小就是月相！',16.5,C.ink,600)+
       box(880,298,216,40,'rgba(16,185,129,.22)',20,C.green,1.8)+tx(988,324,'生动听得懂 ✓',18.5,'#6EE7B7',720),gP);
   }
 }else{
   // Step 4: Split-Screen Visual Contrast — Fine-tune (internal core stays emerald) vs Temp Prompt (sticky note peels off, blue core unchanged!)
   const peel=seg(p,.32,.86);
   // Left Half: Fine-tune
   full+=box(52,78,524,296,'rgba(16,185,129,.08)',18,C.green,2.2)+
     tx(314,116,'微调（Fine-tuning）· 改写内部参数',21,C.green,720)+
     teachingRing(194,230,1)+
     box(306,154,244,152,C.card,14,C.green,1.6)+
     tx(428,192,'无需再贴额外提醒',17.5,C.green,680)+
     tx(428,228,'换新对话框照样用',17,C.ink,600)+
     tx(428,258,'手电筒照橙子讲法 ✓',17,'#6EE7B7',680)+
     tx(314,352,'本质：花算力继续训练，永久改了模型内部旋钮',16,C.green,640);
   // Right Half: Temporary Prompt Sticky Note peeling away!
   full+=box(624,78,524,296,C.card,18,C.amber,2)+
     tx(886,116,'临时提示词 · 外贴一张可撕便签',21,C.amber,720)+
     teachingRing(766,230,0);
   // Peeling yellow sticky note drifting up-right!
   const nx=mix(876,906,peel),ny=mix(142,126,peel),nRot=peel*4,nAlpha=1-peel*.42;
   full+=put(box(0,0,224,108,'rgba(251,191,36,.22)',10,C.amber,2)+
     tx(112,28,'临时便签纸',16,C.amber,700)+tx(112,60,'请用手电筒举例讲',15,C.ink,620)+tx(112,92,peel>.3?'（撕掉 / 换新对话）':'（贴在输入框里）',13,C.amber,620),nx,ny,1,nAlpha,nRot);
   full+=fade(box(880,264,236,48,'rgba(239,68,68,.16)',12,'#F87171',1.6)+tx(998,295,'便签一撕，立刻打回原形 ×',16,'#FCA5A5',680),seg(p,.48,.88));
   full+=tx(886,352,'本质：蓝色内核一分没改，只靠当下输入临时生效',16,C.amber,640);
 }
 return {full,panel:full,heading:heads[i],report:'',focus:''}
});

function forecastIcon(x,y,rain){
 let g='';
 if(rain){
  g+=shape('M-31 8Q-42 8 -42 -4Q-42 -18 -27 -18Q-23 -39 -4 -39Q19 -39 21 -17Q41 -22 42 -6Q44 8 30 8Z',C.tint,C.blue,3);
  for(let j=-1;j<=1;j++)g+=ln(22*j+3,19,22*j-5,33,C.blue,4)
 }else{
  g+=circ(0,0,20,C.amber,.19,C.amber,3);
  for(let j=0;j<8;j++){const a=j*Math.PI/4;g+=ln(29*Math.cos(a),29*Math.sin(a),39*Math.cos(a),39*Math.sin(a),C.amber,3.4)}
 }
 return put(g,x,y)
}
storyboard('agent',(i,p,steps)=>{
 let g=lessonChip(347,28,576,49,i===0?'对照普通对话：输入一句 → 回复一句即结束':'智能体闭环：围绕目标规划、调工具并观察纠偏',i===0?C.sub:C.cyan,C.card,21,i===0?C.grid:C.blue);
 const nodes=[[153,121],[541,121],[541,262],[153,262]];
 const loop=['明确目标','规划步骤','行动/调工具','观察结果'];
 const edges=[[[265,121],[428,121]],[[541,154],[541,227]],[[428,262],[265,262]],[[153,227],[153,154]]];
 const round=i===3?seg(p,.04,.85)*4:0;
 const active=i===3?(3+Math.floor(round))%4:i===4?-1:i;
 nodes.forEach(([x,y],j)=>{
   const on=active===j,c=on?C.green:i===4?C.sub:C.blue;
   const q=i===3&&on?round%1:i<3&&j===i?seg(p,.09,.74):1;
   if(on)g+=box(x-117,y-38,234,76,c,23,'none',0,.1);
   g+=lessonChip(x,y,210,58,loop[j],c,on?C.good:C.card,24,c);
   g+=channelPath(edges[j],on?C.green:C.edge,q,on?3.7:2)
 });
 if(i>=2&&i<=3)g+=forecastIcon(347,192,i===2||p<.57);
 else if(i===4)g+=lessonChip(347,190,222,59,'人工确认',C.amber,C.card,25,C.amber);
 else g+=tx(347,199,i?'排时间表':'运动会日程',24,C.ink,615);
 const lines=[['接收目标','安排本周','运动会日程'],['查天气','核对场地','排时间表'],['查天气','周四下午有雨','室外跑道无法使用'],['室内馆周四已占满','改查周五晴天档期','周五天晴 · 跑道空闲'],['生成备选草案','停在人工确认关口','老师最终拍板确认']][i];
 let right='';
 lines.forEach((s,j)=>{
   const q=i===3?seg(p,.09+j*.22,.25+j*.22):1,c=q===1?C.green:C.sub;
   right+=lessonChip(178,45+102*j,341,61,s,c,C.card,23,j===1?c:C.grid);
   if(j<2)right+=arrow(178,79+102*j,178,112+102*j,C.edge,2)
 });
 return {panel:g,heading:'整理运动会雨天备选日程',right,focus:steps[i],note:lines.join('　')}
});

function recordedPresenter(x,y,t,detail){
 const mouth=3+5*(.5+.5*Math.cos(t*Math.PI*10)),blink=1-.94*Math.sin(Math.PI*seg(t,.22,.29));
 let g=shape('M-92 96Q-89 52 -40 45H40Q89 52 92 96Z',C.tint,C.blue,2.5)+
  shape('M-15 38V53L0 68L15 53V38Z',C.card,C.edge,2.2)+
  shape('M-50 -18Q-50 -72 0 -72Q52 -72 50 -18Q49 42 0 48Q-48 43 -50 -18Z',C.card,C.edge,2.8)+
  shape('M-51 -7Q-66 -83 1 -79Q63 -78 51 -8Q33 -23 22 -48Q-3 -26 -42 -26Z',C.sub);
 for(const a of [-18,18])g+='<g transform="translate('+a+' -7) scale(1 '+r2(blink)+')">'+circ(0,0,4,C.ink)+'</g>';
 g+=path('M-13 18Q0 '+(18+mouth)+' 13 18Q0 '+(15-mouth)+' -13 18',C.sub,2.4);
 if(detail)g+=box(-24,6,48,28,'none',8,C.red,2.5)+path('M49 -18Q49 42 0 48',C.amber,3.8,.96,'7 5')+box(-31,-18,62,22,'none',8,C.amber,1.7);
 return put(g,x,y)
}
storyboard('deepfake',(i,p,steps)=>{
 let g=box(6,2,319,315,C.card,13,C.grid,1.7)+recordedPresenter(166,93,i<2?p:.12,i===1);
 g+=ln(25,194,305,194,C.grid,2)+microform(examples[3],33,222,268,17,C.blue,74);
 g+=tx(165,270,'某校通知停课',22,C.ink,605)+tx(165,300,'改线上收费培训',22,C.red,630);
 if(i===0||i===1){
   const anchors=i?['边缘光影','口型与眨眼异常','发音节奏']:['少量照片','几秒录音','合成视频'];
   anchors.forEach((s,j)=>{
     const y=54+j*103,hot=i===1&&p>=.04+j*.17;
     g+=lessonChip(545,y,267,61,s,hot?C.red:C.ink,C.card,23,hot?C.red:C.grid);
     const xy=i?[[215,64],[190,113],[300,221]][j]:[[258,79],[301,222],[310,282]][j];
     g+=channelPath([[xy[0],xy[1]],[360,xy[1]],[400,y]],hot?C.red:C.edge,i===1?seg(p,.01+j*.18,.31+j*.18):1,2)
   })
 }else{
   const chain=i===2;
   const items=chain?['拍摄原件','AI 音频替换','画面编辑']:i===3?['转存后常丢凭证','无凭证不等于假','改查原始首发出处']:['学校官方通知栏','班主任电话/当面核实','切勿盲目转账'];
   g+=box(351,2,337,315,C.card,13,C.grid,1.7);
   g+=tx(519,39,chain?'情形一：带凭证查签名链':i===3?'情形二：无凭证查首发':'多方独立核实',21,C.ink,645);
   items.forEach((s,j)=>{
     const y=92+j*90,on=j===0||p>.19*j,ink=!on?C.sub:i===4&&j===2?C.red:chain?C.blue:C.green;
     g+=lessonChip(519,y,303,50,s,ink,on&&i===4&&j===2?C.bad:C.card,21.5,ink);
     if(j<2)g+=channelPath([[519,y+26],[519,y+62]],ink,seg(p,.12+j*.19,.24+j*.19))
   })
 }
 return {panel:g,heading:'案例：疑似合成的校园停课收费视频',report:steps[i],focus:['逼真合成','肉眼难辨','查数字签名链','无凭证查首发','切勿转账'][i],
   note:['少量照片加几秒录音即可合成','高水准伪造单靠肉眼很难看穿','看记录的编辑链路，仍须查事实','另种常见情形，与情形一并列','官方渠道或当面独立核实'][i]}
});
