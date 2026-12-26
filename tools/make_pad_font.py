"""Draws the four PlayStation button shapes as a tiny font, so they look the same on every device.
Needs fonttools and brotli. Run from the repository root; writes assets/ui/pad.woff2."""
import math
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

MID, W, STROKE = 345, 860, 112  # middle of a capital letter, width, thickness of a line


def shape(*contours):
    pen = TTGlyphPen(None)
    for points in contours:
        pen.moveTo(points[0])
        for p in points[1:]:
            pen.lineTo(p)
        pen.closePath()
    return pen.glyph()


def ring(r, n, turn=0.0):
    return [(round(W / 2 + r * math.sin(turn + i * 2 * math.pi / n)), round(MID + r * math.cos(turn + i * 2 * math.pi / n))) for i in range(n)]


def outline(r, n, turn=0.0, drop=0):
    inner = r - STROKE / math.cos(math.pi / n)
    out, hole = ring(r, n, turn), ring(inner, n, turn)[::-1]
    return shape(*[[(x, y - drop) for x, y in c] for c in (out, hole)])


def cross():
    d, t = 300, STROKE / math.sqrt(2)
    c = [(0, t), (d - t, d), (d, d - t), (t, 0), (d, t - d), (d - t, -d), (0, -t), (t - d, -d), (-d, t - d), (-t, 0), (-d, d - t), (t - d, d)]
    return shape([(round(W / 2 + x), round(MID + y)) for x, y in c])


glyphs = {".notdef": shape(ring(10, 4)), "cross": cross(), "circle": outline(350, 48), "square": outline(425, 4, math.pi / 4), "triangle": outline(430, 3, 0, 75)}
fb = FontBuilder(1000, isTTF=True)
fb.setupGlyphOrder(list(glyphs))
fb.setupCharacterMap({0x2715: "cross", 0x25CB: "circle", 0x25A1: "square", 0x25B3: "triangle"})
fb.setupGlyf(glyphs)
fb.setupHorizontalMetrics({n: (W, fb.font["glyf"][n].xMin) for n in glyphs})
fb.setupHorizontalHeader(ascent=880, descent=-210)
fb.setupNameTable({"familyName": "Kavkaz Pad", "styleName": "Regular"})
fb.setupOS2(sTypoAscender=880, sTypoDescender=-210, usWinAscent=880, usWinDescent=210)
fb.setupPost()
fb.font.flavor = "woff2"
fb.save("assets/ui/pad.woff2")
