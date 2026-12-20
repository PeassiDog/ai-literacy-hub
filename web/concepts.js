/* Reader language grouped for retrieval. Groups broaden a search, never change a
   definition and are never presented as synonyms in the encyclopedia. */
const nearPhrases=`
文字 字词 汉字 文本 打字 写字 字符 字眼 字儿 一段字 几个字 短句 一段话 两句话 一句话 这段话
声音 语音 录音 音频 语音条 说话声 人声 嗓音 音色 发音
说话 口述 开口 讲话 说的 嘴说 嘴里说 说了一句 说了句 说出来 讲了句 念出来 说句话
听见 听到 听懂 听明白 听我 记下 说完 说给
念出 读出 朗读 念给 读给 念成 声音读 念一遍 放出声音 发出声音 播报 配音
字幕 转写 听写 转录 听成字 变成字 打出来 把话写下来 语音转文字 说话变字 文字记录
提取 提炼 抠出 取出 抄出 拿出 拷出 变成能改 直接编辑 可编辑 复制下来 复制出来 扫出
识别 认出 辨别 分辨 辨认 认得 认出来 区分 分清 看出 读出 判断出 认作 知道是 怎么认 分得清 识图
图像 照片 图片 相片 图画 画面 头图 头像 图案 图形 相机镜头 画图 影像 截图 图里 图上 这张图 一张图 这幅图 帧图 相册
拍照 照相 相机 拍个 拍了 拍张 拍一张 拍下 镜头 拍摄 拍到 拍完 拍出来 拍的 扫描 照片里 拍花 拍植物 拍题
物体 动物 物品 种类 小狗 小猫 猫狗 鸟类 植物 花草 水果 车子 汽车 车辆 花朵 行人 小动物 袋鼠 兔子
分组 分堆 分类 归类 归堆 分成几堆 一堆 堆在一起 归在 分到 分成 一组一组 凑成 一块 放一起 拆成组 划分
类别 哪一种 哪个类别 哪类 什么品种 是哪种 叫什么花 种类 分类结果 是个什么 看着像 类别名称 物种 哪一类 属于哪
标记 标上 标出 标明 标注 标签 写明 写下 写上 告诉它 正确名字 编号 描一遍 加上名字 画上
圈出 框住 画圈 画框 方框 标框 圈起 圈住 画个框 框中 标出来 标在哪里 框出
位置 在哪里 在哪儿 哪个地方 什么地方 具体在哪 坐标 哪个区域 找出图中 图上哪儿 具体地点 位置在哪 方位
放大 扩大 拉大 拉开 放得大 放到很大 放很大 放大了 拉到最大 放到最大 拉近 放得很大
方块 小格 格子 小点 小方块 小色块 一块一块 一格一格 颗粒 马赛克 一个点 像素点 颜色点
人脸 脸部 面部 刷脸 脸孔 长相 脸庞 脸蛋 对着脸 脸一照 脸一刷 本人的脸
解锁 开锁 解开锁 解不开锁 开门 打开手机 刷开 验证身份 认出我 进校门 门禁 屏幕锁
翻译 转成中文 翻成中文 换成中文 中译英 英译中 变成中文 变成英文 转成英语 切成中文 双语 译文 另一种语言
英语 英文 外语 外文 日语 法语 韩文 英语课 本国语言
中文 汉语 普通话 本国语言 母语
聊天 对话 聊了 聊着 问答 问了 问完 一直问 很多轮 轮流说 接着问 上一句 下一句
模型 大模型 聊天工具 智能助手 聊天软件 机器人回答 生成工具 聊天程序 会聊天的 智能软件 语言模型 聊天机器人
提问 问它 怎么问 怎样问 怎么说 怎么表达 提要求 指令 说要求 告诉它 输入框 提示 说清 问法 开口问 下命令
要求 任务 条件 需求 目标 想要 想让 让它 交代 规定 希望 希望它 得到什么 按照
示例 例子 范例 参考 模板 榜样 仿照 照着 模仿 同样的格式 学着 示范 样例 例句
限制 约束 只能 必须 规定 不准 不许 要求 不超过 至多 最多 上限 最少 指定 固定
补充 增加 添上 加入 再给 补上 补足 补全 额外 加上 添加 更多
修改 修正 改进 改正 调整 修订 纠错 重新做 重写 改掉 改一下 返工 更正 改动 修改后
反馈 指出 纠正 评价 意见 嫌它 不满意 哪里不好 做得不好 需要改 再告诉 说不清
生成 写一段 生成出 做出 创作 制作 写出 创造 编一首 从零编 作曲 自己写 编故事 写故事 创作音乐 新内容
图片生成 画一幅 画出 画张 给我画 作画 绘画 画画 生图 画图 出图 做张图 生成图片 画了 画个
改图 修图 转成画 风格 变成漫画 改成漫画 卡通 水彩 素描 油画 卡通画 动漫 修照片 改背景 旧照片
视频 短片 短视频 录像 影片 动画 视频片段 镜头 直播 影像 视频里
假冒 伪造 冒充 换脸 合成的 假视频 模仿声音 克隆 冒名 像真的 从没说 没有说过 没说过 编出来
推荐 推荐给 推送 猜你喜欢 刷到 首页 老推 总推 挑选 下一条 下一首 一直给 常给 老给 反复推 送来 推给 下一个视频
喜好 偏好 喜欢 兴趣 爱看 喜欢的 爱听 想看 感兴趣 喜爱 合口味 看得多 想买 想听 合我口味 猜中
音乐 一首歌 听歌 歌曲 听音乐 下一首 播放列表 乐曲 曲子
只有 总是 一直 越来越 来来回回 反复 只看 只见 老是 不断 只给 都是 一模一样 一种声音 一样的
观点 看法 意见 角度 立场 观念 想法 另一边 其他声音 另一面 消息 信念 偏向
导航 地图 实时路线 线路 路线 走哪条路 到达时间 哪条路 堵车 路况 绕路 不堵 选路 怎么走 拥堵
行踪 去过 轨迹 路径 住址 位置记录 到过哪里 走过的路 经常去 暴露位置 跟踪 去了哪 住哪 精确地点
辅助阅读 看不清 视力 视障 眼睛不好 盲人 低视力 字很小 辨认不了 太小 老花 看字吃力 看不见
家电 智能灯 音箱 空调 电灯 窗帘 扫地机 家里 电视机 门锁 台灯 暖气 冰箱 风扇 房间
指令 控制 打开 叫它 说一声 喊一声 语音口令 声控 开关 关掉 关闭 说一句 发号施令 让灯
感知 测量 探测 障碍 信息采集 采集 检测到 前方 遇到墙 躲开墙 距离感应 传感 感应
训练 学习 机器学 做练习 练习 学出来 练过 学过 照着学 学本领 练会 学会 学好了 学完 教会 教它 教过 教给
样本 数据 例子 材料 记录 资料 图片 题目 考题 题库 例题 考卷 旧题 练习题 训练题 一批数据 一批题
准确 答对 认对 猜对 判对 分对 说对 做对 正确 对的 没错 判断正确 全对 满分 判断对
错误 出错 误差 错了 错误率 答错 猜错 做错 认错 弄错 分错 误判 算错 变差 做不好 不准确 不准 不会了 不对
检验 测试 考试 验证 测验 最后检查 最终检验 检查效果 考考 考它 试一试 考核 怎么看效果
新题 新样本 没见过 从未见过 遇到新的 从没见 未学过 没学过 没碰过 新数据 陌生 没练过 另一批 换一批 新问题
相似 相像 类似 差不多 同类 相近 最像 很像 近似 一样的 靠近 接近 长得像 相似度
答案 标准答案 正确解 正确类别 正确结果 标签 已经知道 已知 结果是 正确选项 给出答案 真值
没有 不知道 没说 没写 没告诉 不给 没人 不带 未标明 不提供 不先告诉 没现成 未知 没有给
预测 猜测 猜一猜 估计 预计 预报 推算 预测值 猜出 猜对 推测 估算 猜明天 猜结果 判断
数值 多少度 价格 温度 用电量 成绩 房价 气温 长度 钱数 销量 连续的数字 具体数字 分数 数量 连续值
数字 数字组 数 一串数 几个数 数值 数列 一排数 一个数 一组数字 数值组成
分数 信心 把握 概率 多确定 多少把握 自信 置信 几成把握 肯定 可信程度 几成可能
比例 百分比 几成 占多少 占几 百分之 多少个里面 有多少 有几个 多少次 多大部分 多大比例 答对率
总数 全部 一共 总共 所有 合计 总量 整体 总计 加起来 不管哪一类 总体
选中 找到 选出 挑出 报出来 判成 认成 检出 指出 挑了 通知 叫出来 被判为 分到
实际 本来 真正 真的 确实 确实是 应该 原本 实际上 确实有 真实 当中是真的
遗漏 漏掉 没选 没找 没报 没看到 漏了 忽略 没检出 没发现 没认出
高低 大小 变高 变低 太高 增加 减少 放大 缩小 变大 变小 提高 降低 上升 下降 增多 变少
门槛 分界 分数线 临界 超过 低于 多少分 超出 界限 多高 达到多少 超过多少
查询 检索 查找 查资料 搜索 搜出 搜到 找内容 搜出来 找资料 翻资料 先查 搜一搜 找到材料
语义 意思 含义 大意 近义 关键词 同义 说法不同 表达不同 说法不一样 意思相近
特征 关键信息 关键线索 有用信息 特点 特性 轮廓 部分特征
重点 注意 关注 留意 重要的 看重 要看 相关的
前文 上文 上一句 前面 之前 前面的话 前面的 以前说 说过的话 最早 之前聊天 开头 前后
片段 小段 一段 拆成小块 切开 小块 几块 单位 切分 切成 一小块 分成小段 拆分 拼接
接着写 继续写 下一个字 续写 下一个 猜字 下面的字 下一段 后面一个 猜下一个 下个词 接龙
随机 抽取 抽签 随机性 不重复 每次不一样 答案不同 变化多 不同结果 不同答案 同样的问题
凭空 没有根据 虚构 瞎编 编的 捏造 编造 不存在 找不到出处 假的 乱说 乱编 编出来 看着很真
证据 依据 支持 证实 可靠性 凭据 根据 出处 来源 证明 事实 论据 资料
核对 核实 查证 查验 证实 考证 验证真假 真假 确认 查清 检查 复核 复查 比对 对照 再查
个人信息 隐私 个人资料 住址 电话号 身份证 学号 姓名 合照 真实姓名 相片 家庭地址 位置 行踪 个人数据
许可 同意 答应 授权 允许 准许 许可 许可范围 请求同意 随便用 不让 分享 能不能传
分享 发给 上传 交给 转发 公开 放上网 复制 发布 发出去 发到 公开使用 网上发
权利 版权 署名 原作者 作者姓名 作者名字 注明来源 创作者 著作权 作品 有权
作业 家庭作业 练习册 老师留 交作业 交上去 作文 作业本 学校布置 老师布置 小论文 报告 读后感
代写 替我做 帮我写 替我写 帮我做 抄答案 直接交 全部交给 直接用 写完 全做 答案拿来 当作自己的
考试 考场 试卷 小测验 期末考 开卷 闭卷 课堂测验 测验 答题时 测试时 中考 高考
独立 自己做 自己想 自己完成 独自完成 不靠 不用工具 离开它 离开辅助 关了 关掉工具 没有它 不借助
判断 结论 决定 负责 做主 最终 谁来 由谁 最后 人来 自己选 采纳 听它 说了算
老师 教师 教育工作者 任课老师 教学 课堂 学生 小朋友 同学 作业
耗电 电量 能耗 节能 电能 功耗 电力 多少电 用电 费电 耗能 耗多少电 电费
空闲 没用 待机 一直开 永远开 还在等 不用它 不使用 不工作 等待 唤醒 叫它
联网 网络 信号 上网 宽带 网速 没网 断网
网络 神经元 结点 一层层 好多层 多层 很多层 下一层 神经细胞 神经系统
网络节点 网络图 连在一起 节点 用线相连 一层连 多个小单元
使用者 用户 受众 给谁看 谁在用 给谁用 谁来操作 读者 面向谁
表格 表头 列表 表单 按行 分栏 格式 样子 清单 列出 分点
归属 作者 署名 标明出处 标出来源 原创 原作者 作品 版权
手工 人工 人看 人审 由人 自己核对 再看一眼 最后看 还得人 老师来 人确认
拿走 撤去 撤掉 移除 去掉 收起来 关掉 拿掉 离开 没有它
学习困难 薄弱点 薄弱环节 弱项 错题 错过的题 算错的题 针对性 练习题
难点 差异 悬殊 待改进 差距 不公平 公平 机会 相同条件 可比
题型 测验 试卷 考题 做题 练题 题库 题目 解题 试题
改方案 更换模型 换模型 调整模型 选模型 选出 最合适 最好 挑一个 选方案 调参 改参数
可靠 可重复 证实 证据 确定 可信 依据 出处 来源 原文 来历
保密 泄露 敏感 泄漏 风险 保护 隐私 暴露 资料安全
消耗 耗时 能耗 成本 用电 费用 花费 电费 代价 耗费
影响 后果 作用 效果 结果 变化 导致 引起 造成 关系 有关 产生
`.trim().split('\n').map(x=>[...new Set(x.split(' '))]);

const neutralConcepts=new Set(('发生 得到 事情 知道 先后 效果 什么 变化 到底 一次 时候 觉得 能不能 一直 这样 如何 能用 是否 程序 可以 很多 电脑 机器 问题 一种 新的 有人 这个 有关 真的 代表 出现 结果 给我 资料 情况 东西 一个 为什么 影响 学校 模型 学习 计算 就是 工作 孩子 同学 人物 自己 正确 上面 里面 文字 以前 只有 有的 可以 一样 什么意思 使用 技术 方面 的人 到了 需要 没有 对象 过程 直接 高中 初中 学生 小学 每个 方法 到底 可以 怎样 有什么 为什么 现在 起来 不同 地方 意思 哪种 最后 判断 计算机 之后 老师 内容 有些 信息 发现 下一步 人工智能 知道 能够 第一 几个 还有 提高 上面 对应 是不是 说明 可能 同时 看看 当前 确定 其他 不能 直接 别人').split(' '));
const conceptCatalog=new Map();
for(const [index,forms]of nearPhrases.entries()){
 for(const item of forms){
   const tags=conceptCatalog.get(item)||[];
   tags.push(':'+index);conceptCatalog.set(item,tags)
 }
}
const entrySignals=/(?:ai|电脑|软件|终端|系统|公式|分类|生成|程序|自动|功能|题库|编程|语音|文字|图像|识别|推荐|学习|应用|助手|人脸|手机|机器|预测|把握|判断|原理|聊天|上网|网络|位置|导航|地图|隐私|安全|使用|伦理|责任|算法|输入|输出|样本|概率|得分|计算|模型|联网|角度|上传|声音|资料|比较|证据|说的话|授权|假的|翻译|视频|原创|模仿|开源|实际|真伪|真假|真实|原图|画画|照片|图片|图片|图里|分组|信息|同意|许可|聊天|校验|引用|版权|班级|作业|老师|批改|影响|有没有用|给它|教它|智能|让它|听我|做题|显示|图中|贴标签|分堆|学会|证实|数据|分数|按一下|网页|数学|总结|回答|考试|换题|数字|录音|做错|能力|通讯录|账号|权限|点击|开灯|电量|结果|证实|区分|对比|验证|区分|真假|理解|多媒体|扫地|哪些|操作|处理|成绩|辅助|翻译|隐私|学到|答对|课程|摄像|理解|学过|什么技术|什么词|叫什么|是哪种|怎么算|前文|网络|分割|公开|链接|专业|接着|工具|复核|量化|几成|视力|软件|词义|原因|手机|扫描|视频|编造|辨认|题目|标签|卡片|画图|失真|换一个|相似|设置|比例|耗电|费电|电力|电量|费用|效率|改善|训练|分数|猜错|识图|规则|证据|校验|纠错|方法|错题|能耗|写字|整批|哪个步骤|著作|考题|贴上|常见|文本|输出|例子|内容|证据|找资料|追问|多个设备|查找|信号|上次|需要核实)/;
const commonOnly=new Set('真的 为什么 一点 一些 一下 一点点 一起 没有 一直 大家 自己 知道 自己跑 出来 是谁 一般 需要 判断 一条 使用 出现 一种 有人 哪种 听说 现在 第一 可能 同一个 作者 时间 本来 上来 合适 一件 每天 一次 先做 如何 不同 喜欢 需要 可以 这些 他们 使用 怎么 那个 信息 结果 是否 得到 两种 现在 最近 确定 这是 觉得 我们 只能 这样 怎样 就是 做到 帮我'.split(' '));
const clueSkip=/^(?:[a-z]|\d+|的.|是.|了.|和.|有.|一个|可以|什么|为什|怎么|怎样|不一|没有|知道|使用|自己|学习)$/;
let contextIndex;
function clueText(s){
 return modernize(s).replaceAll('人工智能','ai')
     .replace(/(怎么知道自己|知道自己|怎么做|要怎么|怎么|该怎么|什么叫|是什么|能否|这个词|那种|难道|这件|有时候|怎么回事|请问|请教|机器到底|有没有|为什么|说的是|有句话|原来是|怎么理解)/g,' ')
    .replace(/[的地得了着们我它他们你您呀呢吗吧啊么耶哎]/g,'')
}
function* constructContext(){
 // Keep one searchable stream and a compact field table. Only score the
 // fragments in the current question. Adjacent fields never share a word.
 const all=[],names=new Map(),parts=[],weights=[],ids=[],short=new Map();
 const topic=key=>{
   if(names.has(key))return names.get(key);
   const row={name:key,id:all.length,groups:[],_rules:null};
   all.push(row);names.set(key,row);return row
 };
 const append=(row,t,w)=>{
   if(!t||t.length<2)return;
   parts.push(t);weights.push(w);ids.push(row.id)
 };
 const mention=(row,t,w)=>{
   if(!t||t.length<2)return;
   if(t.length<=6){
     let a=short.get(t);
     if(!a)short.set(t,a=[]);
     a.push([row.id,w])
   }
   append(row,t,w*.84)
 };
 let seq=0;
 for(const v of variants){
   if(++seq%35===0)yield;
   const row=topic(v.name);
   mention(row,norm(v.name),1.4);
   for(const line of v.ways)append(row,line,1.08);
   for(const rule of v.pairs){
     for(const block of rule)for(const k of block)mention(row,k,1.13);
     row.groups.push(rule)
   }
 }
 for(const w of words){
   if(++seq%78===0)yield;
   const row=topic(w.name);mention(row,norm(w.name),1.5);
   for(const k of w.a)mention(row,norm(k),1.1);
   append(row,w.d,.82);append(row,w.illustration,.69)
 }
 for(const a of articles){
    const row=topic(a.title);mention(row,norm(a.title),1.36);
    append(row,a.definition,.73);append(row,a.question,1);
    append(row,a.mechanism,.46);append(row,a.check,.65);append(row,a.answer,.47);
    for(const k of a.example)append(row,k,.47)
 }
 yield;
 const stream=clueText(parts.join('\x01'));
 const owners=new Uint16Array(stream.length);
 let start=0;
 for(let j=0;j<parts.length;j++){
   const end=j===parts.length-1?stream.length:stream.indexOf('\x01',start);
   owners.fill(j,start,end);start=end+1
 }
 const recent=new Map(),maxWeight=new Float32Array(all.length);
 function forText(k,accept){
   if(k.length<2||k.length>7||k.includes(' '))return;
   for(let a=stream.indexOf(k);a!==-1;a=stream.indexOf(k,a+1)){
     const i=owners[a];accept(ids[i],weights[i])
   }
 }
 function get(k){
    if(recent.has(k))return recent.get(k);
    const tag=k.startsWith(':'),active=[];
    if(!tag&&(clueSkip.test(k)||stopChunks.has(k)||/^([0-9]+|[a-z]{1,2})$/.test(k)))return null;
    function take(id,weight){
       if(!maxWeight[id])active.push(id);
       if(weight>maxWeight[id])maxWeight[id]=weight
    }
    if(tag){
      for(const s of nearPhrases[Number(k.slice(1))]){
        const w=conceptCatalog.get(s).length>1?.7:.89;
        forText(s,(i,v)=>take(i,v*w))
      }
    }else{
      for(const [i,v]of short.get(k)||[])take(i,v);
      if(k.length<=3)forText(k,(i,v)=>take(i,v*(k.length===3?1.08:1)))
    }
    const mod=neutralConcepts.has(k)?.35:1;
    const items=active.map(i=>{const a=maxWeight[i]*mod;maxWeight[i]=0;return [i,a]});
    const idf=Math.min(5.1,Math.log(1+(all.length+.5)/(items.length+.5)))*(tag?.89:1);
    const result=items.length?{items,idf,key:k}:null;
    if(recent.size>=6600)recent.delete(recent.keys().next().value);
    recent.set(k,result);return result
 }
 return contextIndex={dict:{get},all}
}
function phraseRules(row){
 if(row._rules)return row._rules;
 return row._rules=row.groups.map(g=>g.map(block=>{
   const all=new Set();
   for(const key of block)if(key.length>=2){all.add(key);const tags=conceptCatalog.get(key);if(tags)for(const t of tags)all.add(t)}
   return all
 }))
}
let contextIterator=null;
function constructSlice(budget=Infinity){
 if(contextIndex)return;
 if(contextIterator==null)contextIterator=constructContext();
 let limit=performance.now()+budget;
 do{
   for(let i=0;i<5;i++)if(contextIterator.next().done){contextIterator=null;return}
 }while(performance.now()<limit)
}
function semanticIndex(){
 if(!contextIndex)constructSlice();return contextIndex
}
let lookupInProgress=false;
function prepareLookup(){
 if(lookupInProgress||document.hidden)return;
 lookupInProgress=true;
 const idle=typeof requestIdleCallback==='function'?requestIdleCallback:fn=>setTimeout(fn,20);
 const step=deadline=>{
   if(document.hidden){lookupInProgress=false;return}
   const budget=deadline?Math.min(3,Math.max(.7,deadline.timeRemaining()*.65)):2;
   if(!termIndex)promptMatches('','');
   else if(!contextIndex)constructSlice(budget);
   else if(!reverseIndex)buildReverse(budget);
   else if(!neighboursByGram)languageMap(budget);
   if(!neighboursByGram||!reverseIndex||!contextIndex)idle(step);else lookupInProgress=false
 };
 step()
}
function contextFind(sentence,rank){
 if(sentence.length<5||sentence.length>71||!/[一-龥]/.test(sentence)||!/[^\x00-\x7f]/.test(sentence))return;
 const topical=entrySignals.test(sentence);
 if(!topical&&sentence.length<8||/(?:音量|闹钟|显示器|屏幕|通知).*(调大|调小|调低|调高|换铃声|换背景|关静音)/.test(sentence))return;
 if(typeof termIndex!=='undefined'&&termIndex?.map.has(sentence))return;
 const raw=clueText(sentence);
 const {dict,all}=semanticIndex();
 const postings=new Map(),hits=new Map();
 const accept=(key,position,n,weight)=>{
    const entry=dict.get(key);
    if(!entry||entry.idf<.88||postings.has(key))return;
    postings.set(key,{position,n,scale:weight});
    for(const [id,w] of entry.items){
       let list=hits.get(id);
       if(!list)hits.set(id,list=[]);
       const points=entry.idf*w*weight*Math.sqrt(Math.min(4,n)/2);
       list.push({k:key,x:position,e:position+n,n,p:points})
    }
 };
 for(let pos=0;pos<raw.length;pos++){
   for(let n=2;n<=7&&pos+n<=raw.length;n++){
     const key=raw.slice(pos,pos+n);if(key.includes(' '))break;
     accept(key,pos,n,1);
     const group=conceptCatalog.get(key);if(group)for(const k of group)accept(k,pos,n,group.length>1?.77:1)
   }
 }
 if(hits.size===0)return;
 const found=[];
 for(const [id,row]of hits){
   if(row.length<2)continue;
   row.sort((a,b)=>b.p-a.p||b.n-a.n);
   let positions=[],mass=0,focus=0,literal=0,areas=[],confirmed=0;
   const quant=all[id];
   for(const hit of row){
     let points=hit.p,surface=hit.k[0]!==':',over=0;
     for(const used of areas)over=Math.max(over,Math.min(used.e,hit.e)-Math.max(used.x,hit.x));
     const unused=1-over/hit.n;
     if(unused<.5||commonOnly.has(hit.k))continue;
     areas.push(hit);
     const value=points*unused;
     positions.push(hit.k);
     if(surface)literal+=hit.n-over;
     mass+=value;
     focus+=hit.n-over;
     if(value>=2.75)confirmed++
   }
   const fraction=focus/raw.replaceAll(' ','').length;
   if(focus<4||areas.length<2||mass<3.6)continue;
   let linked=0;
   for(const rule of phraseRules(quant)){
     const used=[];
     for(const concept of rule){
       let best=null;
       for(const hit of row){
         if(!concept.has(hit.k))continue;
         if(used.some(other=>hit.x<other.e&&other.x<hit.e))continue;
         best=hit;break
       }
       if(best)used.push(best)
     }
     if(used.length>=2)linked=Math.max(linked,used.length+(used.length===rule.length?1.4:0))
   }
   if(!linked&&confirmed===0&&literal<4)continue;
   if(!topical&&(linked<3.4||literal<2||focus<5))continue;
   const score=mass+Math.min(2.5,fraction*3.3)+Math.min(confirmed*.6,2)+linked*1.08;
   found.push({name:quant.name,score,linked,mass,focus,literal,areas})
 }
 if(!found.length)return;
 found.sort((a,b)=>b.score-a.score);
 const threshold=found[0].score;
 for(const row of found.slice(0,6)){
    if(row.score<Math.max(9.8,threshold*.64)||!row.linked&&row.literal<3&&row.score<11.8)continue;
    const certainty=row.linked>=3.4&&row.focus>=5&&row.score>=12;
    const score=certainty?Math.min(168.6,156+row.score*.68):Math.min(158,106+row.score*2.61);
    rank(row.name,score)
 }
 return found
}
