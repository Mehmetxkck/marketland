from pathlib import Path

from PIL import Image
from rembg import remove, new_session


ROOT = Path(__file__).resolve().parents[1]

SOURCE = ROOT / "assets-original" / "customers"
OUTPUT = ROOT / "public" / "assets" / "customers"

CUSTOMERS = [
    "daily",
    "student",
    "sporty",
    "fashionista",
    "homelover",
    "tourist",
    "clubber",
    "geek",
    "hobbyist",
    "celebrity",
    "tycoon",
    "royal",
]

OUTPUT.mkdir(parents=True, exist_ok=True)


def prepare_customer(name, session):
    source = SOURCE / f"{name}.png"
    destination = OUTPUT / f"{name}.png"

    if not source.exists():
        print(f"[MISSING] {source.name}")
        return False

    try:
        original = Image.open(source).convert("RGBA")

        mask = remove(
            original,
            session=session,
            only_mask=True,
            post_process_mask=False,
        ).convert("L")

        result = original.copy()
        result.putalpha(mask)

        bounds = mask.getbbox()

        if bounds is None:
            print(f"[ERROR] Empty character: {name}")
            return False

        result = result.crop(bounds)

        padding = 3

        canvas = Image.new(
            "RGBA",
            (
                result.width + padding * 2,
                result.height + padding * 2,
            ),
            (0, 0, 0, 0),
        )

        canvas.paste(result, (padding, padding))

        canvas.save(destination)

        print(
            f"[OK] {name}.png "
            f"({canvas.width}x{canvas.height})"
        )

        return True

    except Exception as error:
        print(f"[ERROR] {name}: {error}")
        return False


def main():
    print("Preparing original Marketland customers...")

    session = new_session("isnet-general-use")

    completed = 0

    for name in CUSTOMERS:
        if prepare_customer(name, session):
            completed += 1

    print()
    print(f"Completed: {completed}/{len(CUSTOMERS)}")
    print(f"Output: {OUTPUT}")


if __name__ == "__main__":
    main()
