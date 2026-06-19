import os, cairosvg
from festivals import poster, OUT

# c1,c2 = bg gradient; accent; deep(shade); light=text light?
OCC = [
 dict(id="new-year", date="01-01", tag="NEW YEAR SALE", greet="Happy New", greet2="YEAR 2026", sub="Fresh deals to start the year", cta="GRAB OFFERS  >", c1="#1B2A4A",c2="#0D1730",accent="#E8B23A",deep="#9C7415",motif="fireworks"),
 dict(id="sankranti", date="01-14", tag="PONGAL / SANKRANTI", greet="Happy", greet2="MAKAR SANKRANTI", sub="Til-gud sweetness & kite-high savings", cta="SHOP NOW  >", c1="#E0742E",c2="#A8501A",accent="#FFD36A",deep="#8A3F12",motif="kitesun", strip=1),
 dict(id="republic-day", date="01-26", tag="REPUBLIC DAY", greet="Happy", greet2="REPUBLIC DAY", sub="Celebrate India with 26% off staples", cta="SHOP DEALS  >", c1="#FBF8EC",c2="#EFE7D0",accent="#E0742E",deep="#3A7D44",motif="flag", light=False, cta_fg="#FAF7E8"),
 dict(id="valentines", date="02-14", tag="VALENTINE'S WEEK", greet="Love is in", greet2="THE CART", sub="Sweet treats for your sweetheart", cta="SHOP GIFTS  >", c1="#C2334D",c2="#86142C",accent="#F2A9BC",deep="#7E1230",motif="hearts"),
 dict(id="womens-day", date="03-08", tag="WOMEN'S DAY", greet="Her Day,", greet2="HER SAVINGS", sub="Specials to celebrate the women in your life", cta="EXPLORE  >", c1="#6A4DB3",c2="#43308C",accent="#E8B23A",deep="#2E2068",motif="flowers"),
 dict(id="holi", date="03-17", tag="HOLI HAI!", greet="Happy", greet2="HOLI", sub="Rang barse, daam barse — colour-full deals", cta="SHOP COLOURS  >", c1="#FFFFFF",c2="#F0F0F0",accent="#C2334D",deep="#2E8FA8",motif="confetti", light=False, cta_fg="#FAF7E8"),
 dict(id="april-fool", date="04-01", tag="APRIL FOOL", greet="No-Joke", greet2="PRICES!", sub="Prank? Nope. These deals are real", cta="SEE THE CATCH  >", c1="#2E8FA8",c2="#17566B",accent="#F2A9BC",deep="#0E3A49",motif="confetti"),
 dict(id="baisakhi", date="04-13", tag="BAISAKHI", greet="Happy", greet2="BAISAKHI", sub="Harvest-fresh savings on every basket", cta="SHOP FRESH  >", c1="#E0A12E",c2="#A8701A",accent="#FFE08A",deep="#7E520F",motif="kitesun"),
 dict(id="eid-fitr", date="03-20", tag="EID MUBARAK", greet="Eid", greet2="MUBARAK", sub="Festive feasts, blessed savings", cta="SHOP EID  >", c1="#1E6E50",c2="#0E3D2C",accent="#E8C268",deep="#0A2C20",motif="crescent", strip=1),
 dict(id="akshaya-tritiya", date="04-30", tag="AKSHAYA TRITIYA", greet="Shubh", greet2="AKSHAYA TRITIYA", sub="An auspicious day to stock up & save", cta="SHOP NOW  >", c1="#C99A2E",c2="#9C7415",accent="#FFE08A",deep="#6E5210",motif="coins"),
 dict(id="mothers-day", date="MAY-SUN-2", tag="MOTHER'S DAY", greet="For the", greet2="BEST MAA", sub="Pamper her with her favourites", cta="SHOP GIFTS  >", c1="#D98CA8",c2="#B05E80",accent="#FBF1D6",deep="#8A4360",motif="flowers", cta_fg="#7E1230"),
 dict(id="fathers-day", date="JUN-SUN-3", tag="FATHER'S DAY", greet="For the", greet2="BEST PAPA", sub="Treats for the man who does it all", cta="SHOP NOW  >", c1="#3A4F6B",c2="#22344C",accent="#E8B23A",deep="#16263A",motif="tie"),
 dict(id="yoga-day", date="06-21", tag="YOGA DAY", greet="Healthy", greet2="& HAPPY", sub="Wholesome picks for a mindful day", cta="SHOP HEALTHY  >", c1="#2E8F7A",c2="#175A4C",accent="#E8C268",deep="#0E3A30",motif="lotus"),
 dict(id="eid-adha", date="05-27", tag="BAKRID", greet="Eid-ul-Adha", greet2="MUBARAK", sub="Blessings & bargains for the family feast", cta="SHOP EID  >", c1="#1E5E6E",c2="#0E3A45",accent="#E8C268",deep="#0A2A33",motif="crescent", strip=1),
 dict(id="friendship-day", date="AUG-SUN-1", tag="FRIENDSHIP DAY", greet="Dosti +", greet2="BACHAT", sub="Share the cart, share the savings", cta="SHOP TOGETHER  >", c1="#2E8FA8",c2="#1A5E72",accent="#F2C14E",deep="#0E3A49",motif="rakhi"),
 dict(id="raksha-bandhan", date="08-28", tag="RAKHI SPECIAL", greet="Happy", greet2="RAKSHA BANDHAN", sub="Sweeten the bond with festive treats", cta="SHOP RAKHI  >", c1="#C2456E",c2="#8E2C50",accent="#E8B23A",deep="#6E1E3C",motif="rakhi", strip=1),
 dict(id="independence-day", date="08-15", tag="INDEPENDENCE DAY", greet="Happy", greet2="INDEPENDENCE DAY", sub="Freedom from high prices — 15% off", cta="SHOP DEALS  >", c1="#E0742E",c2="#A8501A",accent="#FBF8EC",deep="#3A7D44",motif="flag", strip=1),
 dict(id="janmashtami", date="09-04", tag="JANMASHTAMI", greet="Happy", greet2="JANMASHTAMI", sub="Makhan-mishri & dahi-handi savings", cta="SHOP NOW  >", c1="#2E5AA8",c2="#1A356B",accent="#E8C268",deep="#102348",motif="peacock", strip=1),
 dict(id="ganesh-chaturthi", date="09-14", tag="GANESH UTSAV", greet="Ganpati", greet2="BAPPA MORYA", sub="Modak-sweet deals to welcome Bappa", cta="SHOP UTSAV  >", c1="#E0742E",c2="#A8501A",accent="#FFE08A",deep="#7E3A12",motif="modak", strip=1),
 dict(id="onam", date="09-06", tag="ONAM", greet="Happy", greet2="ONAM", sub="Sadhya-ready essentials at festive prices", cta="SHOP ONAM  >", c1="#2E7D4F",c2="#1B5235",accent="#E8C268",deep="#0E3A24",motif="boat", strip=1),
 dict(id="navratri", date="10-12", tag="NAVRATRI", greet="Happy", greet2="NAVRATRI", sub="Nine nights of garba & great deals", cta="SHOP NOW  >", c1="#C2347A",c2="#7E1E50",accent="#F2C14E",deep="#5A123A",motif="dandiya", strip=1),
 dict(id="gandhi-jayanti", date="10-02", tag="GANDHI JAYANTI", greet="Honouring", greet2="THE MAHATMA", sub="Simple living, smart savings", cta="SHOP LOCAL  >", c1="#F1EAD6",c2="#E0D6BC",accent="#7E6A3A",deep="#4D6650", light=False, motif="charkha", cta_fg="#FAF7E8"),
 dict(id="dussehra", date="10-20", tag="DUSSEHRA", greet="Happy", greet2="DUSSEHRA", sub="Victory-day deals on all you need", cta="SHOP NOW  >", c1="#C24A2E",c2="#8E2C18",accent="#F2C14E",deep="#6E1E10",motif="bow", strip=1),
 dict(id="karwa-chauth", date="11-08", tag="KARWA CHAUTH", greet="Happy", greet2="KARWA CHAUTH", sub="Sargi to feast — everything in one cart", cta="SHOP NOW  >", c1="#7E2438",c2="#511527",accent="#E8B23A",deep="#3A0E1B",motif="moonsieve", strip=1),
 dict(id="dhanteras", date="11-07", tag="DHANTERAS", greet="Shubh", greet2="DHANTERAS", sub="Buy more, save more on this golden day", cta="SHOP GOLD DEALS  >", c1="#D9A82E",c2="#A57B14",accent="#FFE08A",deep="#7E5C0F",motif="coins", cta_fg="#5A4209"),
 dict(id="diwali", date="11-08", tag="HAPPY DIWALI", greet="Happy", greet2="DIWALI", sub="Light up savings — up to 50% off", cta="SHOP DIWALI  >", c1="#3A1F5C",c2="#1E0F33",accent="#E8B23A",deep="#120A22",motif="diya", strip=1, gs=70),
 dict(id="bhai-dooj", date="11-10", tag="BHAI DOOJ", greet="Happy", greet2="BHAI DOOJ", sub="Celebrate the bond with sweet deals", cta="SHOP NOW  >", c1="#B0457A",c2="#7E2C56",accent="#F2C14E",deep="#5A1E3C",motif="rangoli"),
 dict(id="childrens-day", date="11-14", tag="CHILDREN'S DAY", greet="Little Hearts,", greet2="BIG TREATS", sub="Snacks & goodies the kids will love", cta="SHOP TREATS  >", c1="#2E8FA8",c2="#1A5E72",accent="#F2C14E",deep="#0E3A49",motif="balloons"),
 dict(id="christmas", date="12-25", tag="MERRY CHRISTMAS", greet="Merry", greet2="CHRISTMAS", sub="Ho-ho-whole-lotta savings this season", cta="SHOP XMAS  >", c1="#B5322E",c2="#7E1E1C",accent="#E8C268",deep="#5A1412",motif="xmas", strip=1),
 dict(id="weekend-bachat", date="GENERIC", tag="WEEKEND BACHAT", greet="Weekend", greet2="BACHAT", sub="Stock up & save big, every weekend", cta="SHOP NOW  >", c1="#4D6650",c2="#2A3D2E",accent="#E8B23A",deep="#1E2D20",motif="basket"),
]

import festivals
def _esc(v): return v.replace('&','&amp;').replace('<','&lt;').replace('>','&gt;') if isinstance(v,str) else v
for o in OCC:
    for k in ("tag","greet","greet2","sub","cta"):
        if k in o: o[k]=_esc(o[k])
for o in OCC:
    cairosvg.svg2png(bytestring=poster(o).encode(), write_to=os.path.join(OUT,f"{o['id']}.png"), output_width=1100, output_height=560)
print("rendered", len(OCC), "->", OUT)
# write order file for montage (calendar order)
open("/tmp/order.txt","w").write("\n".join(os.path.join(OUT,o["id"]+".png") for o in OCC))
