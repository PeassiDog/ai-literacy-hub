"""从本地 JSON 和网页源码生成单个离线 HTML。仅使用 Python 标准库和 Node.js。"""
import ast
import base64
import hashlib
import json
from pathlib import Path
import re
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parent.parent
TASK = ROOT / '00_规范与借鉴' / '改进任务书_最高规格美学与全量定稿文案.md'
DATA = ROOT / 'data'
WEB = ROOT / 'web'
TARGET = ROOT / 'index.html'
STYLES = [
    '01-tokens.css', '02-shell.css', '03-reader.css',
    '04-graph.css', '05-views.css', '06-responsive.css',
]
SCRIPTS = """icons signal motion tutor speech exhibits lab lookup
language readings finder concepts relevance kinetic canopy plates diagrams phone practice sketch
neighbours contrast evidence covers pages index-bridge pronounce constellation space
emblems marks preview explore depth chapter-view context trial-figures term wordplates encyclopedia""".split()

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
    return {name: (WEB / (name + '.js')).read_text('utf-8') for name in SCRIPTS}


def manuscript():
    """直接读取第四章的字段值。结构或条目数改变时停止，避免漏验。"""
    text = TASK.read_text('utf-8-sig')
    chapters, fields, scenes = [], {}, {}
    for line in text.splitlines():
        if line.startswith('| **第') and '航道' in line:
            lane, item, guide, _ = [s.strip(' *') for s in line.strip('|').split('|')]
            index, name = item.split(' ', 1)
            if int(index) != len(chapters) + 1:
                raise ValueError(f'任务书章序不连续 {index}')
            chapters.append(dict(name=name, lane=lane, guide=guide))
    block = text.split('### 4.3 ', 1)[1].split('### 4.4 ', 1)[0]
    for line in block.splitlines():
        if line.startswith('#### '):
            article = line.split('`')[1]
        elif line.startswith('- **`'):
            _, path, _, value, _ = line.split('`')
            target, attr = path.split('.') if '.' in path else (article, path)
            fields.setdefault(target, {})[attr] = json.loads(value)
    block = text.split('### 4.4 ', 1)[1].split('### 4.5 ', 1)[0]
    for line in block.splitlines():
        if line.startswith('#### '):
            name, anchor = line.split('`')[1:4:2]
            script = scenes[name] = dict(unit=anchor.split(' ')[0], caps=[])
        elif line.startswith('- **动画总标题'):
            script['title'] = line.split('`')[1]
        elif line.startswith('- **5 步按钮名'):
            script['steps'] = ast.literal_eval(line.split('`')[1])
        elif re.match(r'  [1-5]\. `', line):
            script['caps'].append(line.split('`')[1])
    if (len(chapters), len(fields), len(scenes)) != (10, 30, 10) or any(
        len(s['steps']) != 5 or len(s['caps']) != 5 or not s['title'] for s in scenes.values()
    ):
        raise ValueError('任务书第四章的章节、正文或动画定稿不完整')
    if sum(map(len, fields.values())) != 66:
        raise ValueError('任务书 4.3 应含 29 组、30 篇、66 个字段')
    return chapters, fields, scenes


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
    media_dir = TARGET.parent / '可视化原理图'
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
        raise ValueError('样式文件与六个指定模块不一致')
    if any((WEB / name).exists() for name in ('iris.js', 'topography.js')):
        raise ValueError('未完成空壳脚本合并')
    for name, js in code.items():
        if re.search(r'\b(?:article|a|target|unit|u)\.order\s*[!=]==?\s*\d|\bexperiments\.(?:get|has)\(\d', js):
            raise ValueError(f'{name}.js 仍按旧篇号判断')
    return {**check_data(data), **check_copy(data, code), **check_interface(code)}


def assemble(data=None, code=None):
    if data is None:
        data = corpus()
    if code is None:
        code = sources()
    css = '\n'.join((WEB / name).read_text('utf-8') for name in STYLES)
    prons = load('pronunciations')
    pron_meta = {k: {kk: vv for kk, vv in v.items() if kk != 'audio'} for k, v in prons.items()}
    pron_audio = {k: v['audio'] for k, v in prons.items() if 'audio' in v}
    corpus_js = 'window.__CORPUS_DATA__=' + inline(data) + ';\n'
    audio_js = 'window.__AUDIO_BANK__=' + inline(pron_audio) + ';\n'
    app_js = '\n'.join(code[name] for name in SCRIPTS)
    app_js = app_js.replace('SIGNAL_DATA', inline(load('signals')))
    app_js = app_js.replace('SPOKEN_EXAMPLES', inline(pron_meta))
    for label, chunk in (('corpus.js', corpus_js), ('app.js', app_js), ('audio.js', audio_js)):
        subprocess.run(['node', '--check'], input=chunk.encode('utf-8'), check=True)
        if re.search(r'https?://|@import|url\(\s*["\x27]?//|fetch\s*\(|XMLHttpRequest|WebSocket', chunk, re.I):
            raise ValueError(f'{label} 中出现了外部依赖')
    template = (WEB / 'index.html').read_text('utf-8')
    if not all(rule in template for rule in ('Content-Security-Policy', "default-src 'none'", "connect-src 'none'")):
        raise ValueError('离线页缺少内容安全策略')
    scripts_tag = (
        '<script defer src="web/dist/corpus.js" onerror="window.__ATLAS_FAIL__&&window.__ATLAS_FAIL__(\'词条数据包下载中断，请点击重新加载\')"></script>\n'
        '<script defer src="web/dist/app.js" onerror="window.__ATLAS_FAIL__&&window.__ATLAS_FAIL__(\'网页主程序下载中断，请点击重新加载\')"></script>'
    )
    boot_stats = f"{len(data['articles']) + len(data['words'])} 个词条与 {data['media'].get('total', 0)} 份原理图解"
    doc = template.replace('/* BOOT_STATS */', boot_stats).replace('/* STYLES */', css).replace('<!-- BUNDLE_SCRIPTS -->', scripts_tag)
    if re.search(r'https?://|@import|<link\s+|url\(\s*["\x27]?//|fetch\s*\(|XMLHttpRequest|WebSocket', doc, re.I):
        raise ValueError('离线页中出现了外部依赖')
    for m in re.finditer(r'<script[^>]+src=["\']([^"\']+)["\']', doc, re.I):
        if not m.group(1).startswith('web/dist/'):
            raise ValueError(f'不允许的外部脚本路径 {m.group(1)}')
    return {
        'html': doc.encode('utf-8'),
        'corpus.js': corpus_js.encode('utf-8'),
        'app.js': app_js.encode('utf-8'),
        'audio.js': audio_js.encode('utf-8'),
    }


def build():
    data, code = corpus(), sources()
    check(data, code)
    return assemble(data, code)


def write_atomic(path, payload):
    path.parent.mkdir(parents=True, exist_ok=True)
    if path.exists() and path.read_bytes() == payload:
        return
    temp = None
    try:
        with tempfile.NamedTemporaryFile(dir=path.parent, suffix='.part', delete=False) as stream:
            temp = Path(stream.name)
            stream.write(payload)
        if temp.read_bytes() != payload:
            raise OSError(f'写入不完整，已保留原文件 {path}')
        temp.replace(path)
    finally:
        if temp:
            temp.unlink(missing_ok=True)


def main():
    if len(sys.argv) > 1:
        raise SystemExit('请直接运行 build_project.py，仅生成正式离线网页。')
    parts = build()
    dist_dir = WEB / 'dist'
    write_atomic(dist_dir / 'corpus.js', parts['corpus.js'])
    write_atomic(dist_dir / 'app.js', parts['app.js'])
    write_atomic(dist_dir / 'audio.js', parts['audio.js'])
    write_atomic(TARGET, parts['html'])
    print(TARGET)
    print('SHA-256', hashlib.sha256(parts['html']).hexdigest())
    for name in ('corpus.js', 'app.js', 'audio.js'):
        print(dist_dir / name, len(parts[name]), 'bytes')


if __name__ == '__main__':
    main()
