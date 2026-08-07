from PIL import Image
import os

d = r"C:\Users\Anay Shah\OneDrive\Desktop\codes\GujGyani\assets\images"
hero_path = os.path.join(d, "hero.png")
hero = Image.open(hero_path).convert("RGBA")
print("hero", hero.size)


def trim_white(im, thresh=245):
    w, h = im.size
    pixels = im.load()
    minx, miny, maxx, maxy = w, h, 0, 0
    found = False
    for y in range(h):
        for x in range(w):
            r, g, b, a = pixels[x, y]
            if a > 20 and not (r >= thresh and g >= thresh and b >= thresh):
                found = True
                if x < minx:
                    minx = x
                if y < miny:
                    miny = y
                if x > maxx:
                    maxx = x
                if y > maxy:
                    maxy = y
    if not found:
        return im
    pad = 8
    return im.crop(
        (max(0, minx - pad), max(0, miny - pad), min(w, maxx + 1 + pad), min(h, maxy + 1 + pad))
    )


hero_trim = trim_white(hero)
print("trimmed", hero_trim.size)

SKIN = (255, 248, 240, 255)


def fit_on_canvas(src, size, bg=None, scale=0.72):
    canvas = Image.new("RGBA", (size, size), bg if bg else (0, 0, 0, 0))
    max_side = int(size * scale)
    im = src.copy()
    im.thumbnail((max_side, max_side), Image.Resampling.LANCZOS)
    x = (size - im.width) // 2
    y = (size - im.height) // 2
    canvas.paste(im, (x, y), im)
    return canvas


icon = fit_on_canvas(hero_trim, 1024, SKIN, 0.78)
icon.save(os.path.join(d, "icon.png"), optimize=True)
print("icon", os.path.getsize(os.path.join(d, "icon.png")))

fg = fit_on_canvas(hero_trim, 1024, (0, 0, 0, 0), 0.62)
fg.save(os.path.join(d, "android-icon-foreground.png"), optimize=True)

bg = Image.new("RGBA", (1024, 1024), SKIN)
bg.save(os.path.join(d, "android-icon-background.png"), optimize=True)

mono = Image.new("RGBA", (1024, 1024), (0, 0, 0, 0))
sil = fit_on_canvas(hero_trim, 1024, (0, 0, 0, 0), 0.62)
px = sil.load()
out = mono.load()
for y in range(1024):
    for x in range(1024):
        r, g, b, a = px[x, y]
        if a > 40:
            out[x, y] = (0, 0, 0, 255)
mono.save(os.path.join(d, "android-icon-monochrome.png"), optimize=True)

splash = fit_on_canvas(hero_trim, 512, (0, 0, 0, 0), 0.85)
splash.save(os.path.join(d, "splash-icon.png"), optimize=True)

fav = fit_on_canvas(hero_trim, 64, SKIN, 0.9)
fav.save(os.path.join(d, "favicon.png"), optimize=True)

# Profile close-up lives at 4.png; do not regenerate deprecated mascot-face / brand-mark.
print("hero ready", hero_trim.size)
print("done")
