from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]

SOURCE = ROOT / "assets-original/suppliers/characters.png"
OUTPUT = ROOT / "public/assets/suppliers"

OUTPUT.mkdir(parents=True, exist_ok=True)

image = Image.open(SOURCE).convert("RGBA")

CHARACTERS = {
    "laura": (0, 0, 100, 125),
    "bernard": (100, 0, 210, 125),
    "rupert": (210, 0, 305, 125),
    "character-04": (305, 0, 379, 125),
    "eric": (0, 125, 80, 239),
    "janice": (80, 125, 175, 239)
}

for name, coordinates in CHARACTERS.items():

    character = image.crop(coordinates)

    bounds = character.getchannel("A").getbbox()

    if bounds is None:
        continue

    character = character.crop(bounds)

    result = Image.new(
        "RGBA",
        (
            character.width + 6,
            character.height + 6
        ),
        (0, 0, 0, 0)
    )

    result.paste(character, (3, 3))

    result.save(OUTPUT / f"{name}.png")

    print(f"Created: {name}.png")

print("Supplier characters ready.")
