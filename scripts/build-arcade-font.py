"""Original 5×7 block alphabet for English arcade labels; local display asset.
Regenerate with Python + fontTools. All non-ASCII text uses system fonts.
"""
from pathlib import Path
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
# Hand-authored 5-bit rows, no imported font or external data.
rows = {
'A':[14,17,17,31,17,17,17], 'B':[30,17,17,30,17,17,30], 'C':[14,17,16,16,16,17,14],
'D':[30,17,17,17,17,17,30], 'E':[31,16,16,30,16,16,31], 'F':[31,16,16,30,16,16,16],
'G':[14,17,16,23,17,17,15], 'H':[17,17,17,31,17,17,17], 'I':[31,4,4,4,4,4,31],
'J':[7,2,2,2,18,18,12], 'K':[17,18,20,24,20,18,17], 'L':[16,16,16,16,16,16,31],
'M':[17,27,21,21,17,17,17], 'N':[17,25,21,19,17,17,17], 'O':[14,17,17,17,17,17,14],
'P':[30,17,17,30,16,16,16], 'Q':[14,17,17,17,21,18,13], 'R':[30,17,17,30,20,18,17],
'S':[15,16,16,14,1,1,30], 'T':[31,4,4,4,4,4,4], 'U':[17,17,17,17,17,17,14],
'V':[17,17,17,17,17,10,4], 'W':[17,17,17,21,21,27,17], 'X':[17,17,10,4,10,17,17],
'Y':[17,17,10,4,4,4,4], 'Z':[31,1,2,4,8,16,31],
'0':[14,17,19,21,25,17,14], '1':[4,12,4,4,4,4,14], '2':[14,17,1,2,4,8,31],
'3':[30,1,1,14,1,1,30], '4':[2,6,10,18,31,2,2], '5':[31,16,16,30,1,1,30],
'6':[14,16,16,30,17,17,14], '7':[31,1,2,4,8,8,8], '8':[14,17,17,14,17,17,14],
'9':[14,17,17,15,1,1,14],
}
def bitmap(values):
 p=TTGlyphPen(None)
 for y,row in enumerate(values):
  for x in range(5):
   if row & (1<<(4-x)):
    left=50+x*100; bottom=(6-y)*100
    p.moveTo((left,bottom));p.lineTo((left,bottom+100));p.lineTo((left+100,bottom+100));p.lineTo((left+100,bottom));p.closePath()
 return p.glyph()
glyphs={'.notdef':bitmap([31,17,21,21,21,17,31]),'space':bitmap([])}
cmap={32:'space'}
for c,r in rows.items():
 name='uni'+format(ord(c),'04X');glyphs[name]=bitmap(r);cmap[ord(c)]=name
 if c.isalpha():cmap[ord(c.lower())]=name
fb=FontBuilder(800,isTTF=True);fb.setupGlyphOrder(list(glyphs));fb.setupCharacterMap(cmap);fb.setupGlyf(glyphs);fb.setupHorizontalMetrics({n:(600,50 if n!='space' else 0) for n in glyphs});fb.setupHorizontalHeader(ascent=750,descent=-50);fb.setupNameTable({'familyName':'BINIO Arcade Pixel','styleName':'Regular','uniqueFontIdentifier':'BINIO Arcade Pixel 1.0','fullName':'BINIO Arcade Pixel Regular','psName':'BINIOArcadePixel-Regular','version':'Version 1.0','copyright':'Original font created for BINIO STUDIO.'});fb.setupOS2(sTypoAscender=750,sTypoDescender=-50,usWinAscent=750,usWinDescent=50);fb.setupPost();fb.save(Path(__file__).resolve().parents[1]/'public/fonts/binio-arcade-pixel.ttf')
