import math,sys
W,H=160,320
def zig(xc,y0,y1,w0,teeth,amp):
  # vertical band centred xc between y0..y1, width varies as diamond, edges comb-toothed
  L=[];R=[]
  n=60
  for i in range(n+1):
    y=y0+(y1-y0)*i/n; t=i/n
    w=w0*math.sin(math.pi*t)
    tooth=amp*(1 if (i//(n//teeth))%2==0 else 0)
    L.append((xc-w-tooth,y));R.append((xc+w+tooth,y))
  pts=L+R[::-1]
  return "M"+" L".join(f"{x:.1f} {y:.1f}" for x,y in pts)+"Z"
def flame(xc,y0,h,w,flip=1):
  # flame tongue pointing up
  return f"M{xc-w} {y0+h} C{xc-w} {y0+h*0.5} {xc-w*0.2} {y0+h*0.35} {xc} {y0} C{xc+w*0.2} {y0+h*0.35} {xc+w} {y0+h*0.5} {xc+w} {y0+h}Z"
red="#b8142f";yel="#f2b705";grn="#14804a";blk="#1a1414";wht="#f6efe2";blu="#1f4fa0"
s=[f'<rect width="{W}" height="{H}" fill="{red}"/>']
# side green bands (seamless across x edges)
for x in (0,W):
  for y0 in (0,H/2):
    s.append(f'<path d="{zig(x,y0-10,y0+H/2+10,30,6,4)}" fill="{blk}"/>')
    s.append(f'<path d="{zig(x,y0,y0+H/2,24,6,4)}" fill="{grn}"/>')
    s.append(f'<path d="{zig(x,y0+30,y0+H/2-30,10,4,3)}" fill="{wht}"/>')
# central yellow lozenges offset half
for y0 in (-H/4,H/4,3*H/4):
  s.append(f'<path d="{zig(W/2,y0,y0+H/2,44,8,5)}" fill="{blk}"/>')
  s.append(f'<path d="{zig(W/2,y0+8,y0+H/2-8,38,8,5)}" fill="{yel}"/>')
  s.append(f'<path d="{zig(W/2,y0+40,y0+H/2-40,18,6,4)}" fill="{red}"/>')
  s.append(f'<path d="{zig(W/2,y0+70,y0+H/2-70,7,2,2)}" fill="{wht}"/>')
# thin flame accents between
for y0 in (0,H/2):
  for x in (W*0.25,W*0.75):
    s.append(f'<path d="{flame(x,y0+H/4-26,52,7)}" fill="{blu}"/>')
    s.append(f'<path d="{flame(x,y0+H/4-14,40,3)}" fill="{wht}"/>')
body="".join(s)
svg=f'''<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">
<defs><filter id="b" x="-5%" y="0" width="110%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.015 0.35" numOctaves="2" seed="4" stitchTiles="stitch" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="9" xChannelSelector="R" yChannelSelector="A"/></filter>
<filter id="t"><feTurbulence type="fractalNoise" baseFrequency="1.4 .08" numOctaves="1" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .16 0"/><feComposite in2="SourceGraphic" operator="in"/></filter></defs>
<g filter="url(#b)">{body}</g><rect width="{W}" height="{H}" filter="url(#t)" fill="#000"/></svg>'''
open("ikat.svg","w").write(svg)
