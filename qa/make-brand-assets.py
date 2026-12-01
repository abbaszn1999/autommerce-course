"""Demo brand assets for Lesson 02: the Acme Electronics logo (transparent PNG)."""
from PIL import Image, ImageDraw, ImageFont

NAVY, TEAL = (15, 23, 42, 255), (13, 148, 136, 255)
W, H = 1200, 420
logo = Image.new("RGBA", (W, H), (0, 0, 0, 0))
d = ImageDraw.Draw(logo)

# Mark: a teal rounded square holding a geometric white "A".
d.rounded_rectangle((40, 70, 320, 350), radius=70, fill=TEAL)
d.polygon([(180, 112), (282, 308), (78, 308)], fill=(255, 255, 255, 255))
d.polygon([(180, 200), (226, 290), (134, 290)], fill=TEAL)

bold = ImageFont.truetype("C:/Windows/Fonts/segoeuib.ttf", 190)
light = ImageFont.truetype("C:/Windows/Fonts/segoeui.ttf", 74)
d.text((370, 52), "ACME", font=bold, fill=NAVY)
d.text((378, 262), "ELECTRONICS", font=light, fill=TEAL)
logo = logo.crop(logo.getbbox())
pad = Image.new("RGBA", (logo.width + 60, logo.height + 60), (0, 0, 0, 0))
pad.paste(logo, (30, 30))
pad.save("capture/files/acme-logo.png")
print("logo", pad.size)
