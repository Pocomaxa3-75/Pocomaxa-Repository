# Render the website's nondestructive photographic composition: original image + generated background.
# Original files are read-only. Mask applied as a display clipping path, not generative reconstruction.
import json, pathlib, subprocess, base64, tempfile, io, sys
from PIL import Image
from xml.sax.saxutils import escape
root=pathlib.Path(__file__).parent
items=json.loads((root/'hero-pairs.json').read_text())
assets=root/'assets'
def dataurl(p):
    buf=io.BytesIO(); Image.open(p).convert('RGB').save(buf,format='PNG'); return 'data:image/png;base64,'+base64.b64encode(buf.getvalue()).decode()
for name,p in items.items():
    if len(sys.argv)>1 and name not in sys.argv[1:]: continue
    src=assets/p['original']; bg=assets/f"hero-bg-v11-{p['background']}.webp"
    iw,ih=Image.open(src).size; crop=p.get('crop',[0,0,iw,ih])
    scale=600/(crop[2]-crop[0]); x,y=-crop[0]*scale,-crop[1]*scale
    l,t,r,b=p['bbox']; w,h=r-l,b-t
    q=min(1170/w,480/h); ow,oh=q*w,q*h
    tx=800-ow/2-l*q; ty=396-oh/2-t*q
    svg=f"""<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1600" height="900" viewBox="0 0 1600 900">
    <defs><clipPath id="object"><path d="{escape(p['mask'])}" clip-rule="evenodd"/></clipPath>
    <filter id="shadow" x="-20%" y="-40%" width="140%" height="180%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="4.5" result="blur"/><feOffset in="blur" dx="5" dy="7" result="offset"/><feFlood flood-color="#0a0807" flood-opacity=".68"/><feComposite in2="offset" operator="in"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
    <image x="0" y="0" width="1600" height="900" preserveAspectRatio="xMidYMid slice" xlink:href="{dataurl(bg)}"/>
    <g transform="translate({tx} {ty}) scale({q})"><g filter="url(#shadow)"><image x="{x}" y="{y}" width="{iw*scale}" height="{ih*scale}" preserveAspectRatio="none" xlink:href="{dataurl(src)}" clip-path="url(#object)"/></g></g></svg>"""
    with tempfile.TemporaryDirectory() as td:
        path=pathlib.Path(td)/'scene.svg'; path.write_text(svg); dest=pathlib.Path(td)/'scene.png'
        subprocess.run(['inkscape',str(path),'--export-filename='+str(dest)],check=True,capture_output=True)
        im=Image.open(dest).convert('RGB'); im.thumbnail((1400,1050)); im.save(assets/p['processed'],quality=84,method=6)
    print(name,flush=True)
