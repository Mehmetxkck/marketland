from pathlib import Path

from PIL import Image
from rembg import remove, new_session

ROOT = Path(__file__).resolve().parents[1]

FOLDERS = [
    (
        ROOT / "assets-original" / "shelves",
        ROOT / "public" / "assets" / "shelves",
    ),
    (
        ROOT / "assets-original" / "products",
        ROOT / "public" / "assets" / "products",
    ),
]

EXTENSIONS = {".png", ".jpg", ".jpeg", ".webp"}


def prepare_image(source, destination, session):
    try:
        original = Image.open(source).convert("RGBA")

        alpha = original.getchannel("A")

        if alpha.getextrema()[0] == 0:
            result = original.copy()
        else:
            mask = remove(
                original,
                session=session,
                only_mask=True,
                post_process_mask=False,
            ).convert("L")

            result = original.copy()
            result.putalpha(mask)

        bounds = result.getchannel("A").getbbox()

        if bounds is None:
            print(f"[ERROR] Empty image: {source.name}")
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
            f"[OK] {destination.name} "
            f"({canvas.width}x{canvas.height})"
        )

        return True

    except Exception as error:
        print(f"[ERROR] {source.name}: {error}")
        return False


def main():
    session = new_session("isnet-general-use")

    total = 0
    completed = 0

    for source_folder, output_folder in FOLDERS:
        source_folder.mkdir(parents=True, exist_ok=True)
        output_folder.mkdir(parents=True, exist_ok=True)

        images = sorted(
            path
            for path in source_folder.iterdir()
            if path.is_file()
            and path.suffix.lower() in EXTENSIONS
        )

        print(f"\nProcessing: {source_folder.name}")

        for source in images:
            total += 1

            destination = (
                output_folder / f"{source.stem}.png"
            )

            if prepare_image(
                source,
                destination,
                session,
            ):
                completed += 1

    print(f"\nCompleted: {completed}/{total}")

    if total == 0:
        print("No source images found.")


if __name__ == "__main__":
    main()
