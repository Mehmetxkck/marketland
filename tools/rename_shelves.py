from pathlib import Path
import shutil

ROOT = Path(__file__).resolve().parents[1]

FOLDER = ROOT / "assets-original" / "shelves"

MAPPING = {
    "211330": "produce",
    "211335": "books",
    "211340": "grocery",
    "211345": "freezer",
    "211351": "household-essentials",
    "211356": "music-movies",
    "211402": "toys",
    "211407": "beauty",
    "211414": "apparels",
    "211419": "garden",
    "211426": "kitchen-appliances",
    "211431": "sports",
    "211435": "home-improvement",
    "211440": "kitchenware",
    "211446": "shoes",
    "211453": "electronics",
    "211458": "accessories",
    "211502": "home-appliances",
    "211507": "musical-instruments",
    "211513": "fitness",
    "211540": "home-entertainment",
    "211548": "computer",
    "211549": "furniture",
    "211553": "white-goods",
    "211558": "auto",
    "211605": "antiques",
    "211611": "home-luxury",
    "211615": "watercrafts",
    "211621": "exotic-items",
    "211626": "robots",
}


def main():
    FOLDER.mkdir(parents=True, exist_ok=True)

    completed = 0

    for timestamp, name in MAPPING.items():
        source = FOLDER / (
            f"image(20261209-{timestamp}).png"
        )

        destination = FOLDER / f"{name}.png"

        if destination.exists():
            print(f"[EXISTS] {destination.name}")
            completed += 1
            continue

        if not source.exists():
            print(f"[MISSING] {source.name}")
            continue

        shutil.copy2(source, destination)

        print(f"[OK] {destination.name}")

        completed += 1

    print(f"\nCompleted: {completed}/30")


if __name__ == "__main__":
    main()
