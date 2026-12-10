from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]

SOURCE = ROOT / "assets-original/icons"
OUTPUT = ROOT / "public/assets/icons"

OUTPUT.mkdir(parents=True, exist_ok=True)

ICONS = [
    "inventory",
    "coin",
    "xp-star",
    "luxury",
    "cash",
    "shopper-card",
    "quick-delivery-card",
    "instant-serve-card"
]

created = 0

for name in ICONS:
    source = SOURCE / f"{name}.png"
    destination = OUTPUT / f"{name}.png"

    if not source.exists():
        print(f"Missing: {name}")
        continue

    image = Image.open(source).convert("RGBA")
    image.save(destination)

    created += 1

    print(f"Created: {name}.png ({image.width}x{image.height})")

print(f"\nCompleted: {created}/{len(ICONS)}")
