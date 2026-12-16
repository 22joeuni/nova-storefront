from PIL import Image, ImageDraw
BG = (247, 245, 240, 255)   # bone
INK = (20, 19, 15, 255)     # NØVA ink
# N mark from the site's own favicon SVG (viewBox 0 0 64 64), bbox x/y 18..46
PATH = [(18,46),(18,18),(23,18),(41,38),(41,18),(46,18),(46,46),(41,46),(23,26),(23,46)]
X0 = min(p[0] for p in PATH); Y0 = min(p[1] for p in PATH)
X1 = max(p[0] for p in PATH); Y1 = max(p[1] for p in PATH)
SS = 8  # supersample factor

def icon(size, shape="rounded", pad=0.20):
    S = size * SS
    img = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    if shape == "circle":
        d.ellipse([0, 0, S-1, S-1], fill=BG)
    elif shape == "square":
        d.rectangle([0, 0, S-1, S-1], fill=BG)
    else:
        d.rounded_rectangle([0, 0, S-1, S-1], radius=int(S*0.22), fill=BG)
    inner = S * (1 - 2*pad)
    off = (S - inner) / 2.0
    sc = inner / float(max(X1-X0, Y1-Y0))
    w = (X1-X0) * sc; h = (Y1-Y0) * sc
    ox = (S - w) / 2.0; oy = (S - h) / 2.0
    pts = [(ox + (x-X0)*sc, oy + (y-Y0)*sc) for x, y in PATH]
    d.polygon(pts, fill=INK)
    return img.resize((size, size), Image.LANCZOS)

dens = {"mdpi":48, "hdpi":72, "xhdpi":96, "xxhdpi":144, "xxxhdpi":192}
base = "/home/sandbox/nova-apk/res"
for name, px in dens.items():
    d = f"{base}/mipmap-{name}"
    import os; os.makedirs(d, exist_ok=True)
    icon(px, "rounded").save(f"{d}/ic_launcher.png", optimize=True)
    icon(px, "circle").save(f"{d}/ic_launcher_round.png", optimize=True)
icon(512, "rounded").save("/home/sandbox/nova-apk/tools/icon-preview-512.png")
# contact sheet: what the launcher actually shows, at real sizes
sheet = Image.new("RGBA", (700, 220), (255, 255, 255, 255))
x = 20
for name, px in dens.items():
    ic = icon(px, "rounded")
    sheet.paste(ic, (x, 20 + (192 - px)//2), ic)
    x += px + 24
sheet.save("/home/sandbox/nova-apk/tools/icon-sheet.png")
print("icons written")
