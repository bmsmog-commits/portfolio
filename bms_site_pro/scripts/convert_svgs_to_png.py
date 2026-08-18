"""
Convert SVG placeholders to PNG using CairoSVG. Run locally.
Usage:
  pip install cairosvg
  python scripts/convert_svgs_to_png.py --src ../assets --pattern "**/*.svg" --out ../assets
"""
import os,glob,argparse
try:
    from cairosvg import svg2png
except Exception:
    svg2png=None

p = argparse.ArgumentParser()
p.add_argument('--src', default=os.path.join('..','assets'))
p.add_argument('--pattern', default='**/*.svg')
p.add_argument('--out', default=None)
p.add_argument('--width', type=int, default=1200)
p.add_argument('--height', type=int, default=630)
args = p.parse_args()

src = os.path.abspath(args.src)
out = os.path.abspath(args.out) if args.out else src
pattern = os.path.join(src, args.pattern)
files = glob.glob(pattern, recursive=True)
if not files:
    print('No SVG files found')
    exit(0)
for f in files:
    rel = os.path.relpath(f, src)
    base = os.path.splitext(rel)[0]
    pngpath = os.path.join(out, base + '.png')
    os.makedirs(os.path.dirname(pngpath), exist_ok=True)
    print('Converting', f, '->', pngpath)
    if svg2png:
        svg2png(url=f, write_to=pngpath, output_width=args.width, output_height=args.height)
    else:
        print('CairoSVG not installed — install with pip install cairosvg')
