"""Inline the approved wordmark and the selected PPT Master vectors. No paths are drawn at runtime."""
import json
import re
from urllib.parse import quote
from xml.etree import ElementTree as ET

SVG = '{http://www.w3.org/2000/svg}'
def vector(path, view_box):
    root = ET.parse(path).getroot()
    if root.tag != SVG+'svg' or root.get('viewBox') != '0 0 '+view_box:
        raise ValueError(f'Invalid viewBox in {path.name}')
    paths=[]
    for item in root:
        if item.tag != SVG+'path' or len(item) or not set(item.attrib)<= {'d','fill','fill-rule','opacity'}:
            raise ValueError(f'Unexpected shape in {path.name}')
        if not re.fullmatch(r'[MmLlHhVvCcSsQqTtAaZz0-9Ee+.,\s-]+',item.get('d','')):
            raise ValueError(f'Invalid path in {path.name}')
        paths.append(item.attrib)
    if not paths:
        raise ValueError(f'Missing paths in {path.name}')
    return paths

def brand(folder):
    day=vector(folder/'AILiteracyHub_横排组合_小学_E.svg','707 128')
    dark=vector(folder/'AILiteracyHub_横排组合_深底反白.svg','707 128')
    if len(day)!=2 or len(dark)!=2 or [p['d']for p in day]!=[p['d']for p in dark]:
        raise ValueError('Unexpected logo layers')
    for pair,filename in [(day,'AiH_小学雾松青_E.svg'),(dark,'AiH_反白_White.svg')]:
        if vector(folder/filename,'128 128')!=[pair[0]]:
            raise ValueError('Inconsistent compact brand')
        if any(not re.fullmatch('#[A-Fa-f0-9]{6}',p['fill']) or p['fill-rule']!='evenodd' for p in pair):
            raise ValueError('Invalid logo fill')
    # The wordmark starts at x=128 in the same coordinate system as the AiH mark.
    colors=';'.join(f'--{label}-{i}:{p["fill"]}' for label,parts in [('day',day),('night',dark)] for i,p in enumerate(parts))
    group=''.join(f'<svg class="{cls}" viewBox="{box}" aria-hidden="true"><path fill="var(--day-{i})" fill-rule="evenodd" d="{day[i]["d"]}"/></svg>'
                  for i,(cls,box) in enumerate([('logo','0 0 128 128'),('wordmark','128 0 579 128')]))
    return f'<span class="brandLockup" style="{colors}">{group}</span>'

def assemble_icons(folder,articles):
    cat=json.loads((folder/'catalog.json').read_text('utf8'))
    topics=cat.pop('topics')
    if set(topics)!={a['id']for a in articles} or len(cat['chapters'])!=10 or len(cat['stages'])!=3:
        raise ValueError('Incomplete topic or chapter mapping')
    shell={n for group in cat.values() for n in (group.values() if isinstance(group,dict) else group)}
    files=folder/'phosphor-duotone'
    shapes={}
    for name in sorted(shell|set(topics.values())):
        if not re.fullmatch(r'[a-z0-9-]+',name):
            raise ValueError(name)
        layers=vector(files/(name+'.svg'),'256 256')
        for layer in layers:
            if set(layer)-{'d','opacity'} or layer.get('opacity','1') not in {'0.2','1'}:
                raise ValueError(f'Unexpected icon layers in {name}')
        shapes[name]=''.join('<path'+(' opacity="0.2"' if p.get('opacity')=='0.2' else '')+' d="'+p['d']+'"/>' for p in layers)
    notice=(folder/'LICENSE-Phosphor.txt').read_text('utf8').strip()
    if '--' in notice or 'Copyright (c) 2023 Phosphor Icons' not in notice:
        raise ValueError('Missing Phosphor notice')
    symbols=''.join(f'<symbol id="ph-{k}" viewBox="0 0 256 256">{shapes[k]}</symbol>' for k in sorted(shell))
    sprite=f'<!-- Phosphor Icons via PPT Master\n{notice}\n--><svg width="0" height="0" aria-hidden="true" style="position:absolute;pointer-events:none"><defs>{symbols}</defs></svg>'
    # Reuse two library vectors as CSS masks on list pseudo-elements.
    # A dictionary can have 759 rows, so avoid inserting SVG DOM trees per row.
    masks=[]
    for name in ('caret-right','arrow-right'):
        original=(files/(name+'.svg')).read_text('utf8')
        masks.append('--ph-'+name+':url("data:image/svg+xml,'+quote(original,safe='')+'")')
    sprite=sprite.replace(' opacity="0.2"', ' opacity="0.2" style="opacity:var(--ph-tint,.2)"')
    return cat,topics,{k:v for k,v in shapes.items()if k not in shell},sprite,brand(folder/'brand'),';'.join(masks)
