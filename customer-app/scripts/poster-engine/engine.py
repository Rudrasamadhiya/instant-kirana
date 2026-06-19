#!/usr/bin/env python3
import os, math, cairosvg
W,H=1100,560
OUT="/tmp/festivals"; os.makedirs(OUT,exist_ok=True)
FS="DejaVu Sans"
CREAM="#FAF7E8"; INK="#23291F"

def lerp(a,b,t):
    a=a.lstrip('#'); b=b.lstrip('#')
    return '#'+''.join('%02X'%round(int(a[i:i+2],16)+(int(b[i:i+2],16)-int(a[i:i+2],16))*t) for i in (0,2,4))

# ---------- shared chrome ----------
def logo(light=True, accent="#E8B23A"):
    c=CREAM if light else INK
    return f'<g transform="translate(60,62)"><circle r="12" fill="{accent}"/><path d="M-5 1 Q0 -8 5 -3 Q1 4 -5 1Z" fill="{INK if light else CREAM}"/><text x="22" y="6" font-family="{FS}" font-weight="bold" font-size="25" fill="{c}">Instant <tspan fill="{accent}">Kirana</tspan></text></g>'

def pill(x,y,w,t,bg,fg,fs=21):
    return f'<g transform="translate({x},{y})"><rect rx="21" width="{w}" height="42" fill="{bg}"/><text x="{w/2}" y="28" font-family="{FS}" font-weight="bold" font-size="{fs}" fill="{fg}" text-anchor="middle" letter-spacing="2">{t}</text></g>'

def burst(cx,cy,r,fill,n=22):
    p=[]
    for i in range(n*2):
        a=math.pi*i/n; rr=r if i%2==0 else r*0.8
        p.append(f"{cx+rr*math.cos(a):.1f},{cy+rr*math.sin(a):.1f}")
    return f'<polygon points="{" ".join(p)}" fill="{fill}"/>'

# ---------- motif library (hero ~ 850,300) ----------
def m_fireworks(c,a,d):
    out=[f'<circle cx="850" cy="290" r="190" fill="{a}" opacity="0.10"/>']
    import random; random.seed(7)
    for cx,cy,col,rr in [(820,250,a,120),(950,360,CREAM,80),(740,380,a,70)]:
        for k in range(12):
            ang=math.pi*2*k/12
            out.append(f'<line x1="{cx}" y1="{cy}" x2="{cx+rr*math.cos(ang):.0f}" y2="{cy+rr*math.sin(ang):.0f}" stroke="{col}" stroke-width="4" stroke-linecap="round" opacity="0.9"/>')
            out.append(f'<circle cx="{cx+rr*math.cos(ang):.0f}" cy="{cy+rr*math.sin(ang):.0f}" r="5" fill="{col}"/>')
    return "".join(out)

def m_diya(c,a,d):
    s='<g transform="translate(760,250)">'
    for dx in (0,120):
        s+=f'<g transform="translate({dx},0)"><path d="M0 60 Q40 95 80 60 Q70 78 40 80 Q10 78 0 60Z" fill="{a}"/><ellipse cx="40" cy="60" rx="40" ry="9" fill="{d}"/><path d="M40 58 Q34 36 40 24 Q46 36 40 58" fill="#FFD36A"/><path d="M40 40 Q36 30 40 22 Q44 30 40 40" fill="#FF8A3C"/></g>'
    s+=f'<g transform="translate(60,150)"><path d="M0 50 Q50 90 100 50 Q88 72 50 74 Q12 72 0 50Z" fill="{a}"/><path d="M50 48 Q44 24 50 12 Q56 24 50 48" fill="#FFD36A"/></g></g>'
    return s

def m_rangoli(c,a,d,cx=850,cy=300,R=120):
    s=f'<circle cx="{cx}" cy="{cy}" r="{R}" fill="{a}" opacity="0.16"/>'
    for k in range(12):
        ang=2*math.pi*k/12
        x=cx+R*0.78*math.cos(ang); y=cy+R*0.78*math.sin(ang)
        s+=f'<circle cx="{x:.0f}" cy="{y:.0f}" r="16" fill="{CREAM if k%2 else a}"/>'
    for k in range(8):
        ang=2*math.pi*k/8
        x=cx+R*0.45*math.cos(ang); y=cy+R*0.45*math.sin(ang)
        s+=f'<circle cx="{x:.0f}" cy="{y:.0f}" r="11" fill="{d}"/>'
    s+=f'<circle cx="{cx}" cy="{cy}" r="22" fill="{a}"/><circle cx="{cx}" cy="{cy}" r="9" fill="{CREAM}"/>'
    return s

def m_crescent(c,a,d):
    return f'<circle cx="850" cy="270" r="150" fill="{a}" opacity="0.12"/><path d="M905 180 a110 110 0 1 0 0 200 a86 86 0 1 1 0 -200Z" fill="{a}"/>'+ \
           ''.join(f'<path d="M{x} {y} l8 18 20 2 -15 14 5 21 -18 -10 -18 10 5 -21 -15 -14 20 -2Z" fill="{CREAM}"/>' for x,y in [(720,210),(760,360)])

def m_lantern(c,a,d):
    s=''
    for dx,sc in [(800,1.0),(930,0.8)]:
        s+=f'<g transform="translate({dx},190) scale({sc})"><line x1="20" y1="-20" x2="20" y2="10" stroke="{a}" stroke-width="4"/><rect x="0" y="10" rx="10" width="40" height="60" fill="{a}"/><rect x="6" y="22" width="28" height="36" rx="6" fill="{CREAM}" opacity="0.85"/><path d="M0 70 l20 20 20 -20Z" fill="{d}"/></g>'
    return s

def m_kite_sun(c,a,d):
    s=f'<circle cx="900" cy="220" r="78" fill="{CREAM}"/>'
    for k in range(12):
        ang=2*math.pi*k/12
        s+=f'<line x1="{900+86*math.cos(ang):.0f}" y1="{220+86*math.sin(ang):.0f}" x2="{900+112*math.cos(ang):.0f}" y2="{220+112*math.sin(ang):.0f}" stroke="{CREAM}" stroke-width="6" stroke-linecap="round"/>'
    for dx,dy,col in [(740,330,CREAM),(840,400,d)]:
        s+=f'<g transform="translate({dx},{dy})"><path d="M0 0 L26 26 L0 70 L-26 26Z" fill="{col}"/><path d="M0 0 L0 70 M-26 26 L26 26" stroke="{a}" stroke-width="2"/><path d="M0 70 q10 14 -4 22 q14 6 4 20" stroke="{col}" fill="none" stroke-width="3"/></g>'
    return s

def m_flag(c,a,d):
    s='<g transform="translate(740,170)">'
    s+='<rect x="0" y="0" width="6" height="240" fill="#8A6A2A"/>'
    bands=[("#E0742E",0),(CREAM,46),("#3A7D44",92)]
    for col,y in bands:
        s+=f'<path d="M6 {y} q70 -16 150 0 q70 16 150 0 l0 46 q-80 16 -150 0 q-80 -16 -150 0Z" fill="{col}"/>'
    s+='<circle cx="156" cy="115" r="17" fill="none" stroke="#1A3A8A" stroke-width="3"/>'
    for k in range(24):
        ang=2*math.pi*k/24
        s+=f'<line x1="156" y1="115" x2="{156+17*math.cos(ang):.0f}" y2="{115+17*math.sin(ang):.0f}" stroke="#1A3A8A" stroke-width="1.4"/>'
    s+='</g>'
    return s

def m_hearts(c,a,d):
    s=''
    for dx,dy,sc,col in [(840,250,1.4,a),(960,330,0.9,CREAM),(760,360,0.8,d)]:
        s+=f'<g transform="translate({dx},{dy}) scale({sc})"><path d="M0 18 C-30 -12 -2 -34 0 -8 C2 -34 30 -12 0 18Z" fill="{col}"/></g>'
    return s

def m_rakhi(c,a,d):
    return f'<path d="M700 360 Q850 260 1000 360" stroke="{a}" stroke-width="14" fill="none" stroke-linecap="round"/>'+m_rangoli(c,a,d,850,300,86)

def m_xmas(c,a,d):
    s='<g transform="translate(790,170)">'
    for i,(w,y) in enumerate([(150,120),(120,180),(90,230)]):
        s+=f'<path d="M{75-w/2} {y} L75 {y-70} L{75+w/2} {y}Z" fill="#2E7D44"/>'
    s+='<rect x="62" y="300" width="26" height="30" fill="#8A5A2A"/>'
    s+=f'<path d="M75 40 l9 20 22 2 -16 15 5 22 -20 -11 -20 11 5 -22 -16 -15 22 -2Z" fill="{a}"/>'
    for bx,by,col in [(50,150,a),(95,200,CREAM),(60,250,a),(100,270,d)]:
        s+=f'<circle cx="{bx}" cy="{by}" r="7" fill="{col}"/>'
    s+='</g>'+''.join(f'<circle cx="{x}" cy="{y}" r="3.5" fill="{CREAM}"/>' for x,y in [(720,120),(1000,160),(960,420),(700,300)])
    return s

def m_balloons(c,a,d):
    s=''
    for dx,dy,col in [(820,230,a),(900,200,CREAM),(870,280,d),(960,260,a)]:
        s+=f'<g><ellipse cx="{dx}" cy="{dy}" rx="40" ry="50" fill="{col}"/><path d="M{dx} {dy+50} q6 20 0 40" stroke="{col}" fill="none" stroke-width="2"/></g>'
    return s

def m_peacock(c,a,d):
    s=f'<g transform="translate(850,300)"><ellipse rx="60" ry="150" fill="{a}" transform="rotate(20)"/><ellipse rx="30" ry="110" fill="{CREAM}" transform="rotate(20)"/><circle cx="20" cy="-130" r="26" fill="#1A356B"/><circle cx="20" cy="-130" r="13" fill="{a}"/></g>'
    return s

def m_modak(c,a,d):
    return f'<g transform="translate(850,300)"><path d="M0 -90 Q70 30 60 60 Q0 78 -60 60 Q-70 30 0 -90Z" fill="{CREAM}"/><path d="M0 -90 Q70 30 60 60 Q0 78 -60 60 Q-70 30 0 -90Z" fill="none" stroke="{a}" stroke-width="4"/><circle cy="-92" r="12" fill="{d}"/><path d="M-30 30 h60 M-40 50 h80" stroke="{a}" stroke-width="3"/></g>'

def m_coins(c,a,d):
    s='<g transform="translate(800,300)">'
    for i in range(5):
        y=120-i*34
        s+=f'<ellipse cx="0" cy="{y}" rx="62" ry="20" fill="{a}"/><ellipse cx="0" cy="{y-6}" rx="62" ry="20" fill="{lerp(a,CREAM,0.25)}"/>'
    s+=f'<text x="0" y="14" font-family="{FS}" font-weight="bold" font-size="34" fill="{d}" text-anchor="middle">₹</text></g>'
    s+=f'<g transform="translate(970,360)"><path d="M0 30 Q35 55 70 30 Q60 48 35 50 Q10 48 0 30Z" fill="{a}"/><path d="M35 28 Q30 10 35 0 Q40 10 35 28" fill="#FFD36A"/></g>'
    return s

def m_moon_sieve(c,a,d):
    s=f'<path d="M930 180 a100 100 0 1 0 0 190 a78 78 0 1 1 0 -190Z" fill="{CREAM}"/>'
    s+=f'<g transform="translate(800,330)"><circle r="80" fill="none" stroke="{a}" stroke-width="10"/>'
    for gx in range(-60,61,18):
        s+=f'<line x1="{gx}" y1="-78" x2="{gx}" y2="78" stroke="{a}" stroke-width="2" opacity="0.7"/>'
        s+=f'<line x1="-78" y1="{gx}" x2="78" y2="{gx}" stroke="{a}" stroke-width="2" opacity="0.7"/>'
    s+='</g>'
    return s

def m_charkha(c,a,d):
    s=f'<g transform="translate(850,300)"><circle r="100" fill="none" stroke="{a}" stroke-width="8"/>'
    for k in range(16):
        ang=2*math.pi*k/16
        s+=f'<line x1="0" y1="0" x2="{100*math.cos(ang):.0f}" y2="{100*math.sin(ang):.0f}" stroke="{a}" stroke-width="3"/>'
    s+=f'<circle r="14" fill="{d}"/><rect x="-110" y="100" width="220" height="10" rx="4" fill="{a}"/></g>'
    return s

def m_bow(c,a,d):
    return f'<g transform="translate(850,300)"><path d="M40 -130 Q-90 0 40 130" fill="none" stroke="{a}" stroke-width="12"/><line x1="40" y1="-130" x2="40" y2="130" stroke="{CREAM}" stroke-width="3"/><line x1="-100" y1="0" x2="120" y2="0" stroke="{d}" stroke-width="6"/><path d="M120 0 l-22 -12 0 24Z" fill="{d}"/><path d="M-100 0 l14 -10 0 20Z" fill="{a}"/></g>'

def m_confetti(c,a,d):
    s=f'<g transform="translate(840,250)"><path d="M-60 30 L60 30 L0 -90Z" fill="{a}"/><path d="M-60 30 q60 24 120 0" fill="{d}"/><circle cy="-90" r="14" fill="{CREAM}"/></g>'
    import random; random.seed(3)
    for _ in range(26):
        x=random.randint(700,1040); y=random.randint(120,460); col=random.choice([a,CREAM,d,"#FFFFFF"])
        s+=f'<rect x="{x}" y="{y}" width="12" height="8" rx="2" fill="{col}" transform="rotate({random.randint(0,90)} {x} {y})"/>'
    return s

def m_flowers(c,a,d):
    s=''
    for dx,dy,sc,col in [(850,280,1.0,a),(950,350,0.7,CREAM),(760,360,0.7,d)]:
        g=f'<g transform="translate({dx},{dy}) scale({sc})">'
        for k in range(6):
            ang=2*math.pi*k/6
            g+=f'<ellipse cx="{38*math.cos(ang):.0f}" cy="{38*math.sin(ang):.0f}" rx="22" ry="34" fill="{col}" transform="rotate({k*60} {38*math.cos(ang):.0f} {38*math.sin(ang):.0f})"/>'
        g+=f'<circle r="20" fill="{d}"/></g>'
        s+=g
    return s

def m_tie(c,a,d):
    return f'<g transform="translate(850,300)"><path d="M-70 -120 q70 30 140 0 l-10 30 q-60 22 -120 0Z" fill="{CREAM}"/><path d="M0 -96 l24 30 -24 150 -24 -150Z" fill="{a}"/><path d="M-22 -70 h44 l-22 26Z" fill="{d}"/><path d="M-150 60 q-10 -30 30 -30 m240 0 q40 0 30 30" stroke="{CREAM}" fill="none" stroke-width="6"/></g>'

def m_dandiya(c,a,d):
    s='<g transform="translate(850,300)">'
    for ang in (-28,28):
        s+=f'<g transform="rotate({ang})"><rect x="-8" y="-130" width="16" height="260" rx="8" fill="{a}"/>'
        for yy in range(-110,111,28):
            s+=f'<rect x="-8" y="{yy}" width="16" height="9" fill="{d}"/>'
        s+=f'<circle cy="-130" r="14" fill="{CREAM}"/><circle cy="130" r="14" fill="{CREAM}"/></g>'
    s+='</g>'
    return s

def m_boat(c,a,d):  # Onam pookalam + vallam
    s=m_rangoli(c,a,d,860,250,92)
    s+=f'<g transform="translate(770,400)"><path d="M0 0 Q120 40 240 0 L210 40 Q120 64 30 40Z" fill="{d}"/><path d="M30 -2 q90 -60 180 0" fill="none" stroke="{a}" stroke-width="5"/></g>'
    return s

def m_lotus(c,a,d):  # yoga / buddha
    s=f'<g transform="translate(850,330)">'
    for ang in (-50,-25,0,25,50):
        s+=f'<path d="M0 0 Q-26 -90 0 -150 Q26 -90 0 0Z" fill="{lerp(a,CREAM,0.15)}" transform="rotate({ang})"/>'
    s+=f'<circle cx="0" cy="-150" r="0"/></g>'
    s+=f'<circle cx="850" cy="170" r="30" fill="{a}" opacity="0.5"/>'
    return s

def m_basket(c,a,d):
    return f'<g transform="translate(770,250)"><path d="M10 80 L210 80 L190 210 Q188 226 172 226 L48 226 Q32 226 30 210Z" fill="{a}"/><path d="M10 80 L210 80 L206 104 L14 104Z" fill="{d}"/><path d="M44 80 Q60 24 110 24 Q160 24 176 80" fill="none" stroke="{CREAM}" stroke-width="9"/><circle cx="80" cy="64" r="22" fill="{lerp(a,CREAM,0.3)}"/><circle cx="135" cy="60" r="20" fill="{d}"/></g>'

def m_tag(c,a,d):
    return f'<g transform="translate(820,300) rotate(-12)"><path d="M0 0 L150 0 L210 70 L150 140 L0 140Z" fill="{a}"/><circle cx="40" cy="70" r="18" fill="{CREAM}"/><text x="118" y="86" font-family="{FS}" font-weight="bold" font-size="40" fill="{CREAM}" text-anchor="middle">%</text></g>'

MOTIF={"fireworks":m_fireworks,"diya":m_diya,"rangoli":m_rangoli,"crescent":m_crescent,"lantern":m_lantern,
"kitesun":m_kite_sun,"flag":m_flag,"hearts":m_hearts,"rakhi":m_rakhi,"xmas":m_xmas,"balloons":m_balloons,
"peacock":m_peacock,"modak":m_modak,"coins":m_coins,"moonsieve":m_moon_sieve,"charkha":m_charkha,"bow":m_bow,
"confetti":m_confetti,"flowers":m_flowers,"tie":m_tie,"dandiya":m_dandiya,"boat":m_boat,"lotus":m_lotus,
"basket":m_basket,"tag":m_tag}

def diya_strip(a):  # festive bottom border
    s='<g>'
    for x in range(40,1080,72):
        s+=f'<path d="M{x} 540 Q{x+18} 556 {x+36} 540 Q{x+30} 550 {x+18} 551 Q{x+6} 550 {x} 540Z" fill="{a}" opacity="0.9"/><path d="M{x+18} 539 q-4 -10 0 -16 q4 6 0 16" fill="#FFD36A"/>'
    return s+'</g>'

def poster(o):
    light=o.get("light",True)
    tcol=CREAM if light else INK
    sub_col="rgba(250,247,232,0.82)" if light else "rgba(35,41,31,0.72)"
    pill_bg="rgba(250,247,232,0.18)" if light else "rgba(35,41,31,0.10)"
    a=o["accent"]; d=o["deep"]
    motif=MOTIF[o["motif"]](o["c1"],a,d)
    strip=diya_strip(a) if o.get("strip") else ""
    cta_bg=a; cta_fg=o.get("cta_fg",INK)
    body=f'''
  <rect width="{W}" height="{H}" fill="url(#g)"/>
  <circle cx="980" cy="-40" r="180" fill="{a}" opacity="0.10"/>
  {motif}{strip}
  {logo(light, a)}
  {pill(60,108,o.get("pillw",300),o["tag"],pill_bg,tcol,20)}
  <text x="60" y="232" font-family="{FS}" font-weight="bold" font-size="{o.get('gs',66)}" fill="{tcol}">{o['greet']}</text>
  {f'<text x="62" y="284" font-family="{FS}" font-weight="bold" font-size="34" fill="{a}">{o["greet2"]}</text>' if o.get('greet2') else ''}
  <text x="62" y="{o.get('suby',340)}" font-family="{FS}" font-size="25" fill="{sub_col}">{o['sub']}</text>
  {pill(62,o.get('ctay',386),o.get('ctaw',240),o['cta'],cta_bg,cta_fg,23)}'''
    svg=f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{o["c1"]}"/><stop offset="1" stop-color="{o["c2"]}"/></linearGradient></defs>{body}</svg>'
    return svg

print("engine loaded")
