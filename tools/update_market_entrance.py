from pathlib import Path
import re
import shutil
from datetime import datetime


ROOT = Path(__file__).resolve().parents[1]

BACKUP = (
    ROOT
    / ".entrance-backup"
    / datetime.now().strftime("%Y%m%d-%H%M%S")
)

changes = {}


def read_file(relative):
    return (ROOT / relative).read_text(
        encoding="utf-8"
    )


def replace_once(text, old, new, filename):
    count = text.count(old)

    if count != 1:
        raise RuntimeError(
            f"{filename}: expected 1 match, "
            f"found {count}"
        )

    return text.replace(old, new, 1)


def replace_regex(text, pattern, replacement, filename):
    result, count = re.subn(
        pattern,
        replacement,
        text
    )

    if count != 1:
        raise RuntimeError(
            f"{filename}: expected 1 match, "
            f"found {count}"
        )

    return result


def update_customer_system():
    name = "src/systems/CustomerSystem.js"

    text = read_file(name)

    text = (
        "import { getEntrance } "
        "from '../utils/Isometric.js';\n"
        + text
    )

    text = replace_regex(
        text,
        r"this\.entrance\s*=\s*\{\s*"
        r"x:\s*6,\s*"
        r"y:\s*GameConfig\.mapHeight\s*-\s*1"
        r"\s*\};",
        "this.entrance = getEntrance();",
        name
    )

    changes[name] = text


def update_build_rules():
    name = "src/systems/BuildRules.js"

    text = read_file(name)

    text = (
        "import { isEntranceTile } "
        "from '../utils/Isometric.js';\n"
        + text
    )

    text = replace_regex(
        text,
        r"isEntrance\(x,\s*y\)\s*\{"
        r"\s*return\s*\(\s*"
        r"x\s*===\s*6\s*&&\s*"
        r"y\s*===\s*GameConfig\.mapHeight"
        r"\s*-\s*1\s*\);\s*\}",
        (
            "isEntrance(x, y) {\n"
            "        return isEntranceTile(x, y);\n"
            "    }"
        ),
        name
    )

    changes[name] = text


def update_build_system():
    name = "src/systems/BuildSystem.js"

    text = read_file(name)

    text = (
        "import { getEntrance } "
        "from '../utils/Isometric.js';\n"
        + text
    )

    text = replace_regex(
        text,
        r"this\.customers\.entrance\s*=\s*\{"
        r"\s*x:\s*6,\s*"
        r"y:\s*newHeight\s*-\s*1\s*\};",
        "this.customers.entrance = getEntrance();",
        name
    )

    changes[name] = text


def update_save_system():
    name = "src/systems/SaveSystem.js"

    text = read_file(name)

    text = (
        "import { getEntrance } "
        "from '../utils/Isometric.js';\n"
        + text
    )

    text = replace_regex(
        text,
        r"s\.customerSystem\.entrance\s*=\s*\{"
        r"\s*x:\s*6,\s*"
        r"y:\s*GameConfig\.mapHeight"
        r"\s*-\s*1\s*\};",
        "s.customerSystem.entrance = getEntrance();",
        name
    )

    changes[name] = text


def update_world():
    name = "src/visuals/OriginalWorld.js"

    text = read_file(name)

    text = replace_once(
        text,
        "y > h &&\n                y < h + 4",
        "y >= -3 &&\n                y < 0",
        name
    )

    text = replace_once(
        text,
        "entrance.x - 2,\n        h + 1",
        "entrance.x - 2,\n        -1.5",
        name
    )

    text = replace_once(
        text,
        "entrance.x + 2,\n        h + 1",
        "entrance.x + 2,\n        -1.5",
        name
    )

    changes[name] = text


def update_main():
    name = "src/main.js"

    text = read_file(name)

    imports = """
import {
    installMarketEntrance
} from './visuals/MarketEntrance.js';

import {
    installCustomerEntranceIntegration
} from './visuals/CustomerEntranceIntegration.js';

"""

    text = replace_once(
        text,
        "import './style.css';",
        imports + "import './style.css';",
        name
    )

    text = replace_once(
        text,
        "installDeliveryTruckIntegration();",
        (
            "installDeliveryTruckIntegration();\n"
            "installMarketEntrance();\n"
            "installCustomerEntranceIntegration();"
        ),
        name
    )

    changes[name] = text


def main():
    update_customer_system()
    update_build_rules()
    update_build_system()
    update_save_system()
    update_world()
    update_main()

    # All replacements are validated before writing.
    for name in changes:
        source = ROOT / name
        backup = BACKUP / name

        backup.parent.mkdir(
            parents=True,
            exist_ok=True
        )

        shutil.copy2(source, backup)

    for name, content in changes.items():
        path = ROOT / name

        path.write_text(
            content,
            encoding="utf-8"
        )

        print(f"[OK] {name}")

    print()
    print("Market entrance updated.")
    print(f"Backup: {BACKUP}")


if __name__ == "__main__":
    main()
