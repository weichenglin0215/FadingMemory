# 產生吉祥物「舞獅」的遊戲用圖集 img/mascot/lion.png
#   python test/reaction/make_mascot.py
# 來源：img/mascot/記憶模糊表情九宮格.png（864×1152，已去背，3 欄 × 3 列）
# 做的事：把九隻各自切出來 → 頭的中心對齊格子正中間、腳底對齊同一條線（換表情時才不會跳來跳去）→ 排成 3×3、每格 CW×CH
#         → 減成 256 色，檔案變小（原圖 1.9 MB，不讓玩家下載）
# 改了原圖就重跑一次；格子大小有改，js/mascot.js 的 CW、CH 要跟著改。
import os
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
SRC = os.path.join(ROOT, 'img', 'mascot', '記憶模糊表情九宮格.png')
OUT = os.path.join(ROOT, 'img', 'mascot', 'lion.png')
CW, CH = 272, 352                                   # 每格的寬、高
XS = [0, 296, 572, 864]                             # 三欄的切線（切在兩隻中間的空白）
YS = [0, 388, 768, 1152]                            # 三列的切線

im = Image.open(SRC).convert('RGBA')
sheet = Image.new('RGBA', (CW * 3, CH * 3), (0, 0, 0, 0))
for i in range(9):
    c, r = i % 3, i // 3
    cell = im.crop((XS[c], YS[r], XS[c + 1], YS[r + 1]))
    mask = cell.split()[3].point(lambda v: 255 if v > 12 else 0)
    cell = Image.composite(cell, Image.new('RGBA', cell.size, (0, 0, 0, 0)), mask)     # 幾乎透明的雜點清掉
    x0, y0, x1, y1 = mask.getbbox()
    hx0, _, hx1, _ = mask.crop((0, y0 + 80, cell.width, y0 + 160)).getbbox()           # 頭（臉的中段）的左右邊界
    head = (hx0 + hx1) // 2
    left, top = c * CW + CW // 2 - head, r * CH + CH - 4 - y1                          # 頭置中、腳底離格子下緣 4px
    assert head - x0 <= CW // 2 and x1 - head <= CW // 2 and y1 - y0 <= CH - 4, '第 %d 格放不下' % i
    sheet.alpha_composite(cell.crop((x0, y0, x1, y1)), (left + x0, top + y0))
sheet.quantize(256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).save(OUT, optimize=True)
print('已寫入', os.path.normpath(OUT), sheet.size, os.path.getsize(OUT) // 1024, 'KB')
