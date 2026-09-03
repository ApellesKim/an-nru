#!/usr/bin/env python3
"""
원본 사진 → 웹용 이미지(webp + jpg, 4가지 크기) 생성 스크립트.

  1. _originals/ 아래에 원본 사진을 넣습니다.
  2. 아래 M 목록에 (웹이름, 원본경로, 대체텍스트) 를 추가합니다.
  3. python3 tools/build-images.py
  4. HTML 안의 srcset 을 새 이름으로 바꿔주면 끝입니다.

필요 패키지:  pip3 install Pillow
"""
from PIL import Image, ImageOps
import os, json, sys

Image.MAX_IMAGE_PIXELS = None
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "assets/img")
WIDTHS = [480, 900, 1500, 2200]

NV = "_originals/naver"
IG = "_originals/instagram"
KK = "_originals/kakao"

# (웹이름, 원본 경로, 대체 텍스트)
M = [
    ("exterior-lawn",      f"{NV}/nv23.jpg", "잔디 마당과 독채 외관"),
    ("exterior-ring",      f"{NV}/nv03.png", "잔디 마당의 링 조형물과 독채"),
    ("exterior-reservoir", f"{NV}/nv08.jpg", "마당 너머로 보이는 저수지"),
    ("exterior-path",      f"{NV}/nv05.jpg", "돌길로 이어지는 진입로"),
    ("gate",               f"{NV}/nv01.jpg", "안느루 대문"),
    ("gate-night",         f"{NV}/nv21.jpg", "밤의 대문과 조명"),
    ("sign",               f"{NV}/nv06.jpg", "안느루 사이니지"),
    ("living-view",        f"{NV}/nv16.jpg", "폴딩도어 너머 저수지 뷰 거실"),
    ("living-wide",        f"{NV}/nv17.jpg", "넓은 거실 전경"),
    ("living-arch",        f"{NV}/nv19.jpg", "아치 조명이 있는 거실"),
    ("living-powder",      f"{NV}/nv18.jpg", "거실과 파우더존"),
    ("massage-chair",      f"{NV}/nv20.jpg", "폴딩도어 앞 안마의자"),
    ("living-folding",     f"{NV}/nv04.png", "폴딩도어와 안마의자"),
    ("pool-main",          f"{NV}/nv02.jpg", "미온수 실내 수영장"),
    ("pool-square",        f"{NV}/nv27.jpg", "실내 수영장"),
    ("pool-glass",         f"{NV}/nv15.jpg", "유리창 너머 수영장이 보이는 거실"),
    ("bedroom-king",       f"{NV}/nv14.jpg", "킹 침대가 있는 침실"),
    ("bedroom-double",     f"{NV}/nv22.jpg", "더블·싱글 침대 침실"),
    ("kitchen-dining",     f"{NV}/nv12.jpg", "주방과 다이닝 테이블"),
    ("bath",               f"{NV}/nv09.jpg", "욕실"),
    ("firepit-night",      f"{KK}/kk06-firepit-night.jpeg", "밤의 불멍 화로"),
    ("firepit-day",        f"{NV}/nv10.jpg", "야외 화로대와 캠핑 의자"),
    ("deck-sofa",          f"{NV}/nv07.jpg", "야외 데크의 라탄 소파"),
    ("night-lawn",         f"{NV}/nv11.jpg", "조명이 켜진 밤의 잔디 마당"),
    ("night-deck",         f"{NV}/nv25.png", "노을이 지는 데크"),
    ("night-garden",       f"{NV}/nv26.jpg", "밤의 정원과 저수지"),
    ("amenity-airwrap",    f"{IG}/07_airwrap.jpg", "다이슨 에어랩과 어메니티"),
    ("amenity-welcome",    f"{IG}/08_0519.jpg", "웰컴 기프트"),
    ("detail-kitchen",     f"{IG}/04_0810.jpg", "주방 안내"),
    ("detail-powder",      f"{IG}/05_powder.jpg", "파우더존"),
    ("detail-bath",        f"{KK}/kk11-bath-vanity.webp", "욕실 파우더존의 백라이트 거울과 세면대"),
]

os.makedirs(OUT, exist_ok=True)
man = {}
for name, src, alt in M:
    path = os.path.join(ROOT, src)
    if not os.path.exists(path):
        print("건너뜀 (원본 없음):", src, file=sys.stderr)
        continue
    im = ImageOps.exif_transpose(Image.open(path)).convert("RGB")
    w0, h0 = im.size
    sm = im.resize((16, max(1, round(16 * h0 / w0))), Image.LANCZOS)
    px = list(sm.getdata())
    avg = "#%02x%02x%02x" % tuple(round(sum(c[i] for c in px) / len(px)) for i in range(3))
    made = []
    for w in WIDTHS:
        if w > w0 and made:
            continue
        ww = min(w, w0); hh = round(h0 * ww / w0)
        r = im.resize((ww, hh), Image.LANCZOS)
        r.save(f"{OUT}/{name}-{ww}.webp", "WEBP", quality=80, method=6)
        r.save(f"{OUT}/{name}-{ww}.jpg", "JPEG", quality=82, optimize=True, progressive=True)
        made.append(ww)
    man[name] = {"alt": alt, "w": w0, "h": h0, "avg": avg, "widths": made}
    print(f"{name:20s} {w0}x{h0} {avg} {made}")

json.dump(man, open(f"{OUT}/manifest.json", "w"), ensure_ascii=False, indent=1)
print(f"\n완료 — {len(man)}장, {OUT}")
