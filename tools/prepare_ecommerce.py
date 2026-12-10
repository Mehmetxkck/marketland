from pathlib import Path

from PIL import Image
from rembg import remove, new_session


ROOT = Path(__file__).resolve().parents[1]

SOURCE = (
    ROOT
    / "assets-original"
    / "ecommerce"
    / "machine.png"
)

OUTPUT = (
    ROOT
    / "public"
    / "assets"
    / "ecommerce"
    / "machine.png"
)


def main():
    if not SOURCE.exists():
        print("[MISSING] machine.png")
        return

    OUTPUT.parent.mkdir(
        parents=True,
        exist_ok=True
    )

    original = Image.open(SOURCE).convert("RGBA")

    alpha = original.getchannel("A")

    if alpha.getextrema()[0] < 255:
        result = original.copy()
    else:
        session = new_session("isnet-general-use")

        mask = remove(
            original,
            session=session,
            only_mask=True,
            post_process_mask=False
        ).convert("L")

        result = original.copy()
        result.putalpha(mask)

    bounds = result.getchannel("A").getbbox()

    if bounds is None:
        print("[ERROR] Empty image")
        return

    result = result.crop(bounds)

    padding = 3

    canvas = Image.new(
        "RGBA",
        (
            result.width + padding * 2,
            result.height + padding * 2
        ),
        (0, 0, 0, 0)
    )

    canvas.paste(
        result,
        (padding, padding)
    )

    canvas.save(OUTPUT)

    print("[OK] Original E-Commerce machine")
    print(f"Size: {canvas.width}x{canvas.height}")
    print(f"Output: {OUTPUT}")


if __name__ == "__main__":
    main()
