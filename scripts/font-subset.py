"""포시즌 사이트용 한글 폰트 서브셋 만들기.
포함: KS X 1001 한글 2350자 + 사이트 파일(html/js/css/txt)에 쓰인 모든 글자 + 라틴·숫자·기호 범위.
사용: python scripts/font-subset.py <public 경로> <원본.woff2> <출력.woff2>
"""
import pathlib, sys
from fontTools import subset

root, src, dst = sys.argv[1:4]
chars = set()
# KS X 1001 완성형 한글 2350자 (euc_kr 로 인코딩되는 음절만)
for cp in range(0xAC00, 0xD7A4):
    try:
        if len(chr(cp).encode('euc_kr')) == 2: chars.add(cp)
    except UnicodeEncodeError:
        pass
ks = len(chars)
# 사이트 파일에 실제로 쓰인 글자
for p in pathlib.Path(root).rglob('*'):
    if p.suffix.lower() in {'.html', '.js', '.css', '.txt', '.json', '.svg'} and p.is_file():
        chars.update(ord(c) for c in p.read_text(encoding='utf-8', errors='ignore'))
# 자주 쓰는 범위: 라틴, 문장부호, 화살표·도형, 원문자, CJK 기호, 한글 자모, 전각
ranges = [(0x20,0x7E),(0xA0,0xFF),(0x2000,0x206F),(0x20A9,0x20A9),(0x2100,0x214F),(0x2190,0x21FF),
          (0x2460,0x24FF),(0x25A0,0x25FF),(0x2600,0x26FF),(0x3000,0x303F),(0x3131,0x318E),(0x3200,0x32FF),(0xFF01,0xFF5E)]
for a,b in ranges: chars.update(range(a,b+1))
opts = subset.Options()
opts.flavor = 'woff2'
opts.layout_features = ['*']
opts.name_IDs = ['*']
opts.notdef_outline = True
font = subset.load_font(src, opts)
cmap = font.getBestCmap()
keep = sorted(c for c in chars if c in cmap)
sub = subset.Subsetter(opts); sub.populate(unicodes=keep); sub.subset(font)
subset.save_font(font, dst, opts)
hangul = sum(1 for c in keep if 0xAC00 <= c <= 0xD7A3)
print(f'{pathlib.Path(src).name}: KS X 1001 {ks}자 + 사이트 글자 → 한글 {hangul}자, 전체 {len(keep)}자')
