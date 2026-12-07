"""Обложки для карточек портфолио и предпросмотра ссылок."""

from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageOps


ROOT = Path(__file__).resolve().parent
OUT = ROOT / "media"
OUT.mkdir(exist_ok=True)
W, H = 1200, 630
FONT = Path("C:/Windows/Fonts")


def font(size, bold=False, serif=False):
    name = "georgia.ttf" if serif else ("segoeuib.ttf" if bold else "segoeui.ttf")
    return ImageFont.truetype(str(FONT / name), size)


def card(bg, name, category, headline, accent):
    im = Image.new("RGB", (W, H), bg)
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((38, 35, 1162, 595), radius=35, outline=accent, width=2)
    d.text((78, 67), "AMIR KUPZHASSAROV  /  SELECTED WORK", fill=accent, font=font(19, True))
    d.text((78, 424), category.upper(), fill=accent, font=font(17, True))
    d.text((78, 454), name, fill="#18242A", font=font(56, True))
    d.text((79, 526), headline, fill="#4B5A60", font=font(19))
    return im, d


def browser(d, rect, fill="#FAFAF7", bar="#E7E9E5", radius=18):
    x0, y0, x1, y1 = rect
    d.rounded_rectangle(rect, radius=radius, fill=fill, outline="#C7D0CB", width=2)
    d.rounded_rectangle((x0, y0, x1, y0 + 45), radius=radius, fill=bar)
    d.rectangle((x0, y0 + 23, x1, y0 + 45), fill=bar)
    for i in range(3):
        d.ellipse((x0 + 21 + 17 * i, y0 + 18, x0 + 29 + 17 * i, y0 + 26), fill="#AAB5AD")


def save(im, stem):
    im.save(OUT / f"og-{stem}.png", optimize=True)


# Objects: storefront layout and a simple lamp form from the interactive demo.
im, d = card("#E4E8DE", "Objects", "Online store · independent prototype", "Storefront, collection, demo basket", "#2D6652")
browser(d, (576, 95, 1097, 455), fill="#F8F8F3", bar="#E9ECE7")
d.text((603, 159), "everyday objects", fill="#1D302B", font=font(22, True))
d.text((603, 232), "Make room", fill="#1D302B", font=font(43, serif=True))
d.text((603, 279), "for everyday.", fill="#53745B", font=font(39, serif=True))
d.rounded_rectangle((603, 365, 780, 404), radius=5, fill="#1D302B")
d.text((625, 373), "Explore collection", fill="white", font=font(16))
d.ellipse((923, 200, 1058, 320), fill="#335C49")
d.rectangle((980, 305, 997, 396), fill="#335C49")
d.ellipse((942, 389, 1035, 407), fill="#335C49")
d.polygon([(886, 394), (1096, 394), (1096, 453), (886, 453)], fill="#BEAA89")
save(im, "objects")


# Forma: use the same illustrative interior photograph as the prototype.
im, d = card("#EEEAE2", "Forma", "Property catalogue · independent prototype", "Search, compare, property details", "#786750")
photo = Image.open(ROOT / "property-interior.png").convert("RGB")
photo = ImageOps.fit(photo, (495, 362), method=Image.Resampling.LANCZOS)
mask = Image.new("L", photo.size, 0)
ImageDraw.Draw(mask).rounded_rectangle((0, 0, 494, 361), radius=24, fill=255)
im.paste(photo, (588, 93), mask)
d = ImageDraw.Draw(im)
d.rounded_rectangle((616, 357, 1030, 427), radius=15, fill="#FCFAF5")
d.text((637, 372), "More clarity. More room to imagine.", fill="#2A2B28", font=font(20, serif=True))
d.text((637, 401), "Fictional homes · no live listings", fill="#786F64", font=font(14))
save(im, "forma")


# Still: calm shapes that match the design language of the service prototype.
im, d = card("#E9ECE2", "Still", "Service website · independent prototype", "Choose a session, preview a booking", "#476D59")
d.rounded_rectangle((627, 93, 1063, 452), radius=185, fill="#BECDB3")
d.ellipse((863, 128, 1007, 272), fill="#F5ECD0")
d.rounded_rectangle((743, 270, 953, 403), radius=103, fill="#9DAF90")
d.ellipse((716, 352, 972, 417), fill="#D9D5BD")
d.ellipse((765, 303, 938, 353), fill="#E8E5D1")
d.line((1010, 418, 1010, 233), fill="#526F50", width=7)
d.ellipse((994, 254, 1038, 318), fill="#6F8A67")
d.text((632, 112), "still.", fill="#294538", font=font(37, serif=True))
save(im, "still")


# Canvas Desk: the editor, controls and live page preview.
im, d = card("#E8E5F2", "Canvas Desk", "Web app · independent prototype", "Edit content and see it change", "#5E50B8")
browser(d, (574, 94, 1100, 455), fill="#F9F8FC", bar="#EAE7F5")
d.rectangle((574, 139, 742, 454), fill="#F5F3FA")
d.text((595, 166), "Make it yours.", fill="#29283C", font=font(22, True))
for y, label in [(221, "Site name"), (296, "Headline"), (371, "Introduction")]:
    d.text((596, y), label, fill="#6A687C", font=font(14))
    d.rounded_rectangle((596, y + 23, 720, y + 62), radius=7, fill="white", outline="#D6D2E5", width=1)
d.rounded_rectangle((763, 164, 1078, 424), radius=13, fill="#F7F8F4", outline="#D6D2E5", width=1)
d.text((785, 184), "Studio North", fill="#315343", font=font(20, serif=True))
d.text((785, 247), "Good ideas", fill="#315343", font=font(34, serif=True))
d.text((785, 287), "deserve space.", fill="#315343", font=font(30, serif=True))
d.rounded_rectangle((785, 353, 931, 386), radius=6, fill="#315343")
d.text((800, 362), "Start a conversation", fill="white", font=font(13))
save(im, "canvas")


# The portfolio cover introduces the set rather than implying client launches.
im = Image.new("RGB", (W, H), "#10242B")
d = ImageDraw.Draw(im)
d.text((69, 61), "AMIR KUPZHASSAROV  /  PORTFOLIO", fill="#8DE0C8", font=font(20, True))
d.text((69, 176), "Four ideas.", fill="#F5FAF7", font=font(75, True))
d.text((69, 266), "Four interfaces.", fill="#8DE0C8", font=font(75, True))
d.text((72, 390), "Independent interactive prototypes", fill="#D6E4DF", font=font(26))
d.text((72, 435), "Fictional content · No client launches", fill="#A7BBB4", font=font(20))
for x, y, stem, label in [
    (742, 99, "objects", "Objects"),
    (952, 99, "forma", "Forma"),
    (742, 314, "still", "Still"),
    (952, 314, "canvas", "Canvas")
]:
    source = Image.open(OUT / f"og-{stem}.png").convert("RGB")
    thumb = ImageOps.fit(source.crop((575, 90, 1097, 455)), (184, 181), method=Image.Resampling.LANCZOS)
    tile_mask = Image.new("L", (184, 181), 0)
    ImageDraw.Draw(tile_mask).rounded_rectangle((0, 0, 183, 180), radius=22, fill=255)
    im.paste(thumb, (x, y), tile_mask)
    d.rounded_rectangle((x + 6, y + 131, x + 178, y + 174), radius=14, fill="#10242B")
    d.text((x + 18, y + 136), label, fill="#F5FAF7", font=font(22, True))
save(im, "portfolio")


for html, stem in [
    ("portfolio.html", "portfolio"),
    ("store-refresh.html", "objects"),
    ("property-catalogue.html", "forma"),
    ("wellness-refresh.html", "still"),
    ("site-editor.html", "canvas"),
]:
    page = ROOT / html
    source = page.read_text(encoding="utf-8")
    if 'property="og:image"' not in source:
        tags = (
            '<meta property="og:image" content="https://amirkupzhassarov.github.io/fitting-room-demo/media/og-' + stem + '.png">'
            '<meta property="og:image:width" content="1200">'
            '<meta property="og:image:height" content="630">'
            '<meta name="twitter:card" content="summary_large_image">'
        )
        source = source.replace("</head>", tags + "</head>", 1)
        page.write_text(source, encoding="utf-8")

print("Созданы пять обложек 1200x630 и добавлены метатеги страниц.")
