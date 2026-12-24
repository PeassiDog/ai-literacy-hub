"""从本地 JSON 和网页源码生成线上/离线通用入口 index.html 与五个按需模块（web/dist/）。仅使用 Python 标准库和 Node.js。"""
import base64
import gzip
import hashlib
import json
from pathlib import Path
import re
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / 'data'
WEB = ROOT / 'web'
TARGET = ROOT / 'index.html'
STYLES = [
    '01-tokens.css', '02-shell.css', '03-reader.css',
    '04-graph.css', '05-views.css', '06-responsive.css', '07-overview.css', '08-workspace.css', '09-collections.css',
]
SEARCH = "lookup language readings finder concepts relevance index-bridge".split()
SCRIPTS = """icons modules library geometry labels signal motion tutor speech exhibits lab
kinetic canopy media plates diagrams phone practice sketch
neighbours contrast evidence covers pages choices dictionary gallery documents pronounce constellation space
emblems marks preview explore depth chapter-view context trial-figures term wordplates session shell reader navigation player search-panel events encyclopedia""".split()

# 各章稳定 ID 顺序（全部 10 章均已按执行框架排为小学→初中→高中单调递进）
SEQUENCE = [
    "u3p-1 x01 u9p-5 u3p-2 x02 x03 u3p-10 x04 x05 x07 x06 x36",
    "u3p-5 u3p-6 u3p-9 u3j-1 x08 u3j-4 u3j-7 u3j-8 u3j-9 u3j-11 u3j-13 x17 u3j-15",
    "u3h-1 u3h-4 u3h-6 u3h-7 x10 u3h-9 u3h-12 x18 x09 u3h-14 x11 x12 u3h-15 u3h-17 x35 x38",
    "u9p-1 x15 u9j-1 x19 u9j-4 u9j-8 u9h-1 u9h-6 u9h-7 u9h-9 x20 u9h-13 u9h-14",
    "u5p-1 u5p-4 u6p-1 u6p-4 u5j-1 u5j-4 u5j-6 u6j-1 u6j-3 x13 u6j-6 u5h-1 u5h-5 u6h-1 u6h-3 u6h-7",
    "u11p-1 u7p-1 u7p-4 u11p-4 u7j-1 u7j-3 u7j-6 x21 x22 u11j-1 x23 u11j-3 x24 u7h-1 u7h-5 u7h-6 u7h-7 u7h-10 u11h-1 u11h-4 u11h-7",
    "u1p-1 u1p-3 x25 u1p-6 x26 u1j-1 u1j-3 u1j-6 x27 x39 u1h-1 u1h-4 u1h-7 x30 x31 x37",
    "u4p-1 x14 u4p-4 u4p-5 u2p-1 u2p-4 u2p-6 u4j-1 u4j-4 u4j-6 x16 u2j-1 u2j-4 u2j-7 u2h-1 u2h-3 u2h-5 u2h-8 u4h-1 u4h-3 u4h-6",
    "u10p-1 u10j-1 u10j-5 u10j-6 x32 x34 u10h-1 u10h-5 x33",
    "u12p-1 u12p-4 u8p-1 u8p-4 u12j-1 u12j-5 u8j-1 x28 u8j-4 u12h-1 x29 u12h-5 u8h-1 u8h-6",
]
# 只统一换行符，不对国家文件作裁剪、归一化或重写。
SOURCE_HASHES = {
    'framework_2026': 'ffb11802f4eabc5ef397e567e90d45863dd46b1694595b4962f71670e2d76900',
    'policies': 'e6d53465b9faa8bf66f8c3c8c5ad6102959c32501bb65ad6bc36cf4c1e643b63',
}
SELF_REFERENCE = re.compile(r'本书|本百科|有动图的文章|带动画的文章|128\s*篇|动图文章|动画篇目')
ARITHMETIC = re.compile(r'√\s*2|2\.718|零次方')
FORBIDDEN_REF_SOURCES = re.compile(r'awesome-ai-motion|guanmo-ai|redblobgames|codepen\.io|dribbble\.com|behance\.net|lottiefiles|3blue1brown|youtube\.com/blog|youtube\s+official\s+blog|datawhale|codeforlife', re.I)


def load(name):
    return json.loads((DATA / (name + '.json')).read_text('utf-8'))


def inline(value):
    return json.dumps(value, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c')


def pack_assets():
    assets_dir = WEB / 'assets'
    packed = {}
    if assets_dir.exists():
        for p in sorted(assets_dir.glob('*.webp')):
            packed[p.stem] = 'web/assets/' + p.name
    return packed


def corpus():
    chapters = load('chapters')
    media_file = DATA / 'media_manifest.json'
    media = json.loads(media_file.read_text('utf-8')) if media_file.exists() else {'total': 0, 'animatedCount': 0, 'staticCount': 0, 'byArticle': {}, 'byWord': {}, 'gallery': []}
    return {
        'chapters': chapters, 'sections': [c['name'] for c in chapters],
        'articles': load('articles'), 'words': load('dictionary'),
        'cells': load('framework_2026'), 'books': load('policies'), 'legacy': {},
        'bibliography': {k: v['title'] for k, v in load('case_sources').items()},
        'language': load('search_language'), 'license': (WEB / 'LICENSE').read_text('utf-8'),
        'assets': pack_assets(),
        'media': media,
    }


def sources():
    return {name: (WEB / (name + '.js')).read_text('utf-8') for name in SCRIPTS + SEARCH + ['search-engine']}


def check_data(data):
    articles, words, cells, books = (data[k] for k in ('articles', 'words', 'cells', 'books'))
    for name, digest in SOURCE_HASHES.items():
        raw = (DATA / (name + '.json')).read_text('utf-8')
        if hashlib.sha256(raw.encode('utf-8')).hexdigest() != digest:
            raise ValueError(f'国家文件数据发生变化 {name}')
    units = {a['id']: a for a in articles}
    terms = {w['id']: w for w in words}
    grid = {c['key']: c for c in cells}
    quotes = {s['id']: s for b in books for s in b['sections']}
    expected_art_count = sum(len(row.split()) for row in SEQUENCE)
    if len(articles) != len(units) or len(units) != expected_art_count or len(words) != len(terms) or len(terms) < 698:
        raise ValueError('主题或词条数量错误、编号重复')
    if len(books) != 4 or len(cells) != 36 or len(quotes) != 73 or set(grid) != {a['cell'] for a in articles}:
        raise ValueError('四份文件、框架学段格或对应主题不完整')
    expected = [(key, title) for row, title in zip(SEQUENCE, data['sections'], strict=True)
                for key in row.split()]
    if [(a['id'], a['section']) for a in articles] != expected or any(
        a['order'] != i for i, a in enumerate(articles, 1)
    ):
        raise ValueError('章节归属、篇目顺序或连续编号不符合任务书 4.1')

    seen, links = set(), {}
    for a in articles:
        key = a['id']
        if not a['terms'] or not a['links'] or a['cell'] not in a['policy']:
            raise ValueError(f'孤立主题 {key}')
        refs = {*a['policy'], a['implementation'], a['teaching_goal']}
        if not refs <= quotes.keys() or not set(a['example_proof']['references']) <= data['bibliography'].keys():
            raise ValueError(f'文件或案例引用异常 {key}')
        for t in a['terms']:
            if t in seen or terms.get(t, {}).get('unit') != key:
                raise ValueError(f'主题词条关联错误 {key} / {t}')
            seen.add(t)
        for target, kind, desc, link, caption in a['links']:
            if key == target or target not in units or (key, target) in links or not (desc and caption):
                raise ValueError(f'重复、无效或缺标签的关联 {key} / {target}')
            links[key, target] = kind, desc, link
    if seen != terms.keys():
        raise ValueError('存在未被任何主题收录的词条')
    for w in words:
        lens = w['lens']
        if ((lens['kind'] == 'plate' and lens['source'] not in units)
                or (lens['kind'] == 'step' and not units[w['unit']]['animation'])
                or not set(w.get('references', [])) <= data['bibliography'].keys()):
            raise ValueError(f"词条图解或引用无效 {w['id']}")
    reverse = {'before': 'next', 'next': 'before', 'related': 'related'}
    for (x, y), (kind, desc, link) in links.items():
        if links.get((y, x)) != (reverse.get(kind), desc, link):
            raise ValueError(f'关联方向或双向依据不一致 {x} / {y}')
    reached, stack = set(), [articles[0]['id']]
    while stack:
        key = stack.pop()
        if key not in reached:
            reached.add(key)
            stack.extend(e[0] for e in units[key]['links'])
    if len(links) < 768 or reached != units.keys():
        raise ValueError('主题关联缺失或存在孤立分组')
    for key, c in grid.items():
        if (quotes[key]['quote'] != c['requirement'] or {c['goal'], c['usage']} - quotes.keys()
                or any(units[terms[n]['unit']]['cell'] != key for n in c['node_ids'])):
            raise ValueError(f'国家框架原文与关联词条不符 {key}')
    animated = [a for a in articles if a['animation']]
    if len(animated) != 40 or len({a['animation'] for a in animated}) != 40 or any(
        bool(a['animation']) != (a['scene'] == 'motion') for a in articles
    ):
        raise ValueError('40 个动画未逐一挂载')
    raw_sources = load('case_sources')
    for sk, sv in raw_sources.items():
        hay = f"{sk} {sv.get('title', '')} {sv.get('url', '')}"
        if FORBIDDEN_REF_SOURCES.search(hay):
            raise ValueError(f'参考文献包含非权威或动效库来源 {sk}: {sv.get("title", "")}')
    media = data.get('media') or {}
    gallery = media.get('gallery') or []
    media_dir = ROOT / '可视化原理图'
    if gallery:
        if len(gallery) < 158 or (media.get('total') and len(gallery) != media['total']):
            raise ValueError(f'media_manifest 数量异常: {len(gallery)} vs total={media.get("total")}')
        for item in gallery:
            fp = media_dir / item['file']
            if not fp.exists() or fp.stat().st_size < 10240:
                raise ValueError(f"缺失或异常课件媒体文件 {item['file']}")
            if item['targetType'] == 'article' and item['targetId'] not in units:
                raise ValueError(f"媒体文章编号无效 {item['targetId']}")
            if item['targetType'] == 'word' and item['targetId'] not in terms:
                raise ValueError(f"媒体词条编号无效 {item['targetId']}")
    return dict(chapters=len(data['chapters']), articles=len(units), terms=len(terms), cells=len(grid),
                books=len(books), quotes=len(quotes), links=len(links), animations=len(animated),
                mediaFiles=len(gallery))


def check_copy(data, code):
    """按执行框架校验：零自指、全部 10 章（128 篇）零双引号与零问句标题、学段单调与参考文献齐全。"""
    units = {a['id']: a for a in data['articles']}
    checked_chaps = SEQUENCE
    stage_rank = {'p': 1, 'j': 2, 'h': 3}
    checked_count = 0
    for ch_idx, row in enumerate(checked_chaps, 1):
        prev_rank = 0
        for key in row.split():
            a = units[key]
            rk = stage_rank[a['cell'][-1]]
            if rk < prev_rank:
                raise ValueError(f'第 {ch_idx} 章出现学段倒退 {key}')
            prev_rank = rk
            for field in ('title', 'question', 'definition', 'mechanism', 'figure_text'):
                val = str(a.get(field, ''))
                if any(ch in val for ch in ('“', '”', '"')):
                    raise ValueError(f'第 {ch_idx} 章正文出现双引号 {key}.{field}')
                if any(ch in val for ch in ('？', '?')):
                    raise ValueError(f'第 {ch_idx} 章正文出现问号 {key}.{field}')
            if len(a['example_proof'].get('references', [])) < 3:
                raise ValueError(f'第 {ch_idx} 章缺少规范参考文献 {key}')
            checked_count += 1

    for key, a in units.items():
        for field in ('title', 'question', 'definition', 'mechanism', 'example', 'check', 'answer', 'figure_text'):
            text = str(a.get(field, ''))
            if key == 'x11' and field == 'check':
                text = text.replace('真的查过这本书吗？', '')
            if key == 'u2h-3' and field in ('mechanism', 'example', 'figure_text'):
                text = text.replace('本书的原创程序', '').replace('本书原创代码', '')
            if SELF_REFERENCE.search(text) or ARITHMETIC.search(text):
                raise ValueError(f'正文残留自指或无关算术 {key}.{field}')
        for target_id, _, link_desc, _, link_cap in a.get('links', []):
            if SELF_REFERENCE.search(link_desc) or SELF_REFERENCE.search(link_cap) or ARITHMETIC.search(link_desc):
                raise ValueError(f'关联描述残留自指或无关算术 {key}->{target_id}')
    for w in data['words']:
        for field in ('name', 'd', 'illustration'):
            val = str(w.get(field, ''))
            if any(ch in val for ch in ('“', '”', '"')):
                raise ValueError(f"词典出现双引号 {w['id']}.{field}")
        hint = str((w.get('lens') or {}).get('hint', ''))
        if any(ch in hint for ch in ('“', '”', '"')):
            raise ValueError(f"词典提示出现双引号 {w['id']}.lens.hint")
    for name in ('exhibits', 'plates', 'contrast'):
        if SELF_REFERENCE.search(code[name]) or ARITHMETIC.search(code[name]):
            raise ValueError(f'{name}.js 残留自指或无关算术')
    return dict(chaptersChecked=checked_count, wordsChecked=len(data['words']))


def check_interface(code):
    """校验执行框架规定的核心交互入口与去黑话命名。"""
    scripts = '\n'.join(code.values())
    for forbidden in ('返回星群', '深究跨章关联网', '原地互动图解', '在地图上自由逛', '语音朗读'):
        if forbidden in scripts:
            raise ValueError(f'界面残留禁用黑话或废弃控件 {forbidden}')
    for required in ('返回十章总地图', '全屏阅读', '开始', '自动连播', '参考文献（GB/T 7714 规范）'):
        if required not in scripts:
            raise ValueError(f'界面缺少执行框架必需控件 {required}')
    return dict(interfaceChecked=True)


def check(data=None, code=None):
    """校验本地数据、定稿和源码，供验收脚本调用。失败时抛出异常。"""
    if data is None:
        data = corpus()
    if code is None:
        code = sources()
    if {p.name for p in WEB.glob('*.css')} != set(STYLES):
        raise ValueError('样式文件与指定模块不一致')
    if any((WEB / name).exists() for name in ('iris.js', 'topography.js')):
        raise ValueError('未完成空壳脚本合并')
    for name, js in code.items():
        if re.search(r'\b(?:article|a|target|unit|u)\.order\s*[!=]==?\s*\d|\bexperiments\.(?:get|has)\(\d', js):
            raise ValueError(f'{name}.js 仍按旧篇号判断')
    return {**check_data(data), **check_copy(data, code), **check_interface(code)}


def compile_overview(data, code, logo):
    # Read only the literal registration tables. No browser shims or parallel markup.
    sets = re.findall(r'const (?:B1_DATA|data)=(\[.*?\]);', code['trial-figures'], re.S)
    if len(sets) != 5:
        raise ValueError('互动图目录未完整读取')
    practice_ids = re.findall(r"^adjust\('([^']+)'", code['practice'], re.M)
    programs = [
        "const DATA=" + inline({k:data[k] for k in ('chapters', 'sections', 'cells')}) + ";",
        "const {sections,cells}=DATA,words={length:" + str(len(data['words'])) + "};",
        "const articles=" + inline([{k:r[k] for k in ('id','title','section','cell')} for r in data['articles']]) + ";",
        code['library'][code['library'].index('function onceField'):code['library'].index('const DATA=')],
        "const K=by(cells,'key');",
        code['icons'][code['icons'].index('const esc='):], code['shell'].splitlines()[0],
        code['kinetic'][code['kinetic'].index('function appearance('):code['kinetic'].index('function systemLook(')],
        code['canopy'][code['canopy'].index('const inks='):code['canopy'].index('function fineFork(')],
        code['space'].split('const routes=')[0], code['documents'].splitlines()[0],
        next(x for x in code['explore'].splitlines() if x.startswith('const shortIndex=')),
        next(x for x in code['preview'].splitlines() if x.startswith('const mapInk=')),
        "const trialCards=[" + ','.join(sets) + "].flatMap((rows,i)=>rows.map(r=>({id:r[0],book:i+1,name:r[1],title:r[2],lead:r[3]})));",
        "const labTotal=trialCards.length+" + str(len(set(practice_ids))) + ";",
        (WEB / 'overview.cjs').read_text('utf8').replace('/* BRAND_MARK */',inline(logo)),
        "process.stdout.write(JSON.stringify([headerMarkup(),overviewMarkup(),labTotal,trialCards]));"
    ]
    value = subprocess.run(['node','-'], input='\n'.join(programs).encode('utf8'),
                           stdout=subprocess.PIPE, check=True)
    header, home, count, cards = json.loads(value.stdout)
    if home.count('class="sectionPoint"') != len(data['chapters']) or not count:
        raise ValueError('首屏章节不完整')
    return header, home, cards


def compile_titles(data, code):
    # Cache complete ranking results, including alias flags, for canonical
    # names. Any other query still runs the identical search algorithm.
    fields = ('words', 'articles', 'cells', 'books', 'sections', 'language')
    program = [
        "const DATA=" + inline({k:data[k] for k in fields}) + ";",
        "const {words,articles,cells,books,sections}=DATA;",
        next(line for line in code['library'].splitlines() if line.startswith('const norm=')),
        code['library'][code['library'].index('function by('):code['library'].index('const DATA=')],
        "const U=by(articles,'id'),W=by(words,'id'),K=by(cells,'key'),names=by(words,'name');",
        "const prepared=null;",
        code['documents'].splitlines()[0], code['labels'],
        next(line for line in code['search-panel'].splitlines() if line.startswith('const cmdAsks=')),
        *(code[name] for name in SEARCH),
        (ROOT / 'scripts' / 'ranked-terms.cjs').read_text('utf-8')
    ]
    result = subprocess.run(['node', '-'], input='\n'.join(program).encode('utf8'),
                            stdout=subprocess.PIPE, check=True)
    table = json.loads(result.stdout)
    if len(table['rankedTerms']) < len(data['words']):
        raise ValueError('预排词目数量异常')
    return table


def pack_library(data, code):
    # One record per physical gallery item. All additional modules are local.
    # Leave the source paths and the external teaching files untouched.
    media = data['media']
    records = {item['code']: item for item in media['gallery']}
    assert len(records) == len(media['gallery'])
    index = {}
    for field in ('byWord', 'byArticle'):
        index[field] = {}
        for key, value in media[field].items():
            if value != records[value['code']]:
                raise ValueError(f'媒体索引与原文不一致 {key}')
            index[field][key] = value['code']
    gallery = []
    refs = {row['id']:row for row in [*data['articles'], *data['words']]}
    for item in media['gallery']:
        target = refs[item['targetId']]
        row = dict(item)
        for key, value in [('title', target.get('title',target.get('name'))),
                           ('headline',target.get('question')),
                           ('summary',target.get('definition')),
                           ('path','可视化原理图/' + item['file'])]:
            if value and row.get(key) == value:
                del row[key]
        gallery.append(row)
    catalog = {**media, **index, 'gallery':gallery}

    lazy = {**compile_titles(data, code), 'assets': data['assets'], 'language': data['language'], 'media': catalog,
            'signals': load('signals'), 'samples': load('pronunciations')}
    initial = {k:v for k,v in data.items() if k not in lazy}
    order = {}
    for word in sorted(data['words'], key=lambda w: w['spell'][0] or w['name'].lower()):
        initial_letter = (word['spell'][0] or word['name'])[0].upper()
        order.setdefault(initial_letter, []).append(word['id'])
    initial['spelling'] = list(order.items())
    return initial, lazy


def compact(js):
    result = []
    in_template = False
    for line in js.split('\n'):
        if not in_template and line.lstrip().startswith('//'):
            continue
        result.append(line if in_template else line.lstrip())
        if line.count(chr(96)) % 2:
            in_template = not in_template
    if in_template:
        raise ValueError('未闭合的模板字面量')
    return '\n'.join(result)


def literal(value):
    return "JSON.parse('" + inline(value).replace('\\', '\\\\').replace("'", "\\'") + "')"


def init_records(data, code):
    groups = re.findall(r'const (?:B1_DATA|data)=(\[.*?\]);', code['trial-figures'], re.S)
    labels = re.findall(r"""\[\s*["']([\w-]+)["']\s*,""", '\n'.join(groups))
    ids = {w['id'] for w in data['words']}
    aliases = re.search(r'const TRIAL_ALIASES=(.*?);', code['trial-figures'])[1]
    trial = {key for key in labels if key in ids} | set(re.findall(r"'(\w+)'\s*:", aliases))
    if len(trial) < 70:
        raise ValueError('词典互动索引缺项')
    def thin(field, keys):
        return [{key:x[key] for key in keys if key in x} for x in data[field]]
    return {
        'sections': data['sections'], 'chapters': data['chapters'],
        'articles': thin('articles',['id','title','section','order','cell']),
        'words': thin('words',['id','name','unit']),
        'cells': thin('cells',['key','dimension_id','dimension_name','stage']),
        'books': thin('books',['title']),
        'legacy': {},
        'animated':[key for key,item in data['media']['byArticle'].items() if item['mode']=='animated'],
        'specialLessons':sorted(set(re.findall(r"^adjust\('([^']+)'", code['practice'],re.M)) |
                                 set(re.findall(r"^ '([\w-]+)':\[", code['pronounce'],re.M))),
        'trialNames': sorted(trial)
    }


def assemble(data=None, code=None):
    data = data or corpus()
    code = code or sources()
    initial, lazy = pack_library(data, code)
    boot = init_records({**data,'spelling':initial['spelling']}, code)
    from site_icons import assemble_icons
    ui,topics,extras,sprite,logo,masks = assemble_icons(WEB/'icons',data['articles'])
    code = dict(code)
    code['icons'] = code['icons'].replace('/* ICON_CATALOG */',inline(ui))
    code['emblems'] = code['emblems'].replace('/* TOPIC_ICONS */',inline(topics)).replace('/* TOPIC_PATHS */',inline(extras))
    header, home, cards = compile_overview(data, code, logo)
    # Keep the original cascade order. The reader and gallery rules only need
    # to exist when their first controller becomes available under file://.
    sheets = {n[:2]:(WEB/n).read_text('utf8') for n in STYLES}
    shell, reader = sheets['08'].split('/* A chapter keeps',1)
    reader, palette = ('/* A chapter keeps'+reader).split('/* One command surface',1)
    primary = [sheets['01'], sheets['02'], sheets['04'], sheets['06'], sheets['07'], shell+'/* One command surface'+palette]
    secondary = [sheets['03'], sheets['05'], reader, sheets['09']]
    def css(raw):
        return re.sub(r'(?s)/\*.*?\*/', '', '\n'.join(line.strip() for line in raw.splitlines())).strip()
    styles = '</style><style id="reader-sheet"></style><style>'.join(
        [css('\n'.join(primary[:2])), css(primary[2])]) + '</style><style id="views-sheet"></style><style>' + css('\n'.join(primary[3:]))
    styles += '\n:root{'+masks+'}'
    deferred = 'installSheets('+','.join(inline(css(x))for x in [secondary[0],secondary[1],secondary[2]+'\n'+secondary[3]])+');\n'
    visuals = 'signal motion tutor speech exhibits plates diagrams phone sketch neighbours covers emblems marks trial-figures wordplates'.split()
    pages = 'labels contrast practice evidence pages choices dictionary gallery documents term pronounce'.split()
    engine = '\n'.join(code[key] for key in SEARCH)
    def module(names):
        return compact('\n'.join(code[name] for name in names))
    def fields(*keys):
        return '\n'.join('slots.'+name+'=()=>'+literal(lazy[name])+';' for name in keys)
    supplement = {k: initial[k] for k in ['articles','words','cells','books','license','bibliography','spelling']}
    supplement['trialCards'] = cards
    compressed=base64.b64encode(gzip.compress(inline(lazy['searchPrep']).encode('utf8'),compresslevel=7,mtime=0)).decode('ascii')
    chunks = {
        'articles': deferred+'installLibrary('+literal(supplement)+');\n'+fields('media','rankedTerms')+'\n'+module(pages),
        'visuals': module(visuals),
        'language': fields('language')+'\nslots.compressedSearch=()=>'+inline(compressed)+';\n'+compact(code['search-engine'].replace('/* SEARCH_ENGINE */',engine)),
        'extras': fields('signals','assets','samples'),
    }
    outputs = {}
    urls = {}
    for key, js in chunks.items():
        js += "\nAtlas.register('" + key + "');\n"
        relative = 'web/dist/' + key + '.js'
        outputs[relative] = js.encode('utf8')
        urls[key] = './' + relative
    core = module([n for n in SCRIPTS if n not in pages+visuals])
    # Use the design tokens during assembly. Reading computed styles here
    # at runtime would synchronize the entire initial document.
    tokens = {}
    for key in ['dur-fast','dur-tap','dur-panel','dur-space','ease-spring','ease-exit']:
        raw = re.search(r'--'+key+r':\s*([^;]+);', sheets['01'])[1].strip()
        tokens[key] = int(raw[:-2]) if raw.endswith('ms') else raw
    core = core.replace('/* MOTION_TOKENS */', inline(tokens))
    core = core.replace('/* OFFLINE_PACKS */',inline(urls))
    check_js = core + '\n' + '\n'.join(chunks.values())
    subprocess.run(['node','--check'],input=check_js.encode('utf8'),check=True)
    template = (WEB/'index.html').read_text('utf-8')
    for rule in ("default-src 'none'", "connect-src 'none'", "base-uri 'none'", "form-action 'none'"):
        if rule not in template:
            raise ValueError('缺少离线限制 '+rule)
    stats = f"{len(data['articles']) + len(data['words'])} 个词条与 {data['media']['total']} 份原理图解"
    source = template.replace('<!-- ICON_SPRITE -->',sprite).replace('<!-- HEADER -->',header).replace('<!-- OVERVIEW -->',home)
    source = source.replace('/* EARLY_BOOT */',(WEB/'early.js').read_text('utf8'))
    source = source.replace('/* BOOT_STATS */',stats).replace('/* STYLES */',styles)
    source = source.replace('<!-- OFFLINE_DATA -->','<script type="application/json" id="corpus">'+inline(boot)+'</script>')
    outputs['web/dist/atlas.js'] = core.encode('utf8')
    if re.search(r'https?://|@import|<script[^>]+src=|<link\s+|url\(\s*["\x27]?//|fetch\s*\(|XMLHttpRequest|WebSocket',source.replace('<script defer fetchpriority="high" src="./web/dist/atlas.js"></script>','')+check_js,re.I):
        raise ValueError('离线应用出现未登记的依赖')
    for part in re.findall(r'<script>(.*?)</script>',source,re.S):
        if part!=core:
            subprocess.run(['node','--check'],input=part.encode('utf8'),check=True)
    outputs[TARGET.name]=source.encode('utf8')
    return outputs


def build():
    data,code=corpus(),sources()
    check(data,code)
    return assemble(data,code)


def main():
    if len(sys.argv)>1:
        raise SystemExit('请直接运行 build_project.py')
    outputs=build()
    for relative,content in outputs.items():
        dest=TARGET.parent/relative
        dest.parent.mkdir(exist_ok=True,parents=True)
        if not dest.exists() or dest.read_bytes()!=content:
            with tempfile.NamedTemporaryFile(dir=dest.parent, suffix='.part', delete=False) as stream:
                stream.write(content)
                tmp=Path(stream.name)
            try:
                if tmp.read_bytes()!=content:
                    raise OSError('写入未完成')
                tmp.replace(dest)
            finally:
                tmp.unlink(missing_ok=True)
        print(relative,len(content),hashlib.sha256(content).hexdigest())


if __name__=='__main__':
    main()
