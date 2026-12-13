#!/usr/bin/env python3
"""Patikrina sokoladas-web dokumentacijos ir užduočių harness nuoseklumą.

Naudoja tik Python standartinę biblioteką. Paleidimas:

    ./scripts/verify-docs.py
    python3 scripts/verify-docs.py
"""

from __future__ import annotations

import re
import sys
from pathlib import Path
from urllib.parse import unquote

ROOT = Path(__file__).resolve().parent.parent

REQUIRED_FILES = (
    "AGENTS.md",
    "PRODUCT.md",
    "TODO.md",
    "CHANGELOG.md",
    "docs/decisions.md",
    "docs/workflow.md",
    "docs/deployment.md",
    "docs/architecture.md",
    "docs/development.md",
    "docs/research.md",
    "tasks/template.md",
    "scripts/verify-docs.py",
)

REQUIRED_DIRS = (
    "docs",
    "tasks/current",
    "tasks/done",
)

TASK_REQUIRED_HEADINGS = (
    "## Tikslas",
    "## Kontekstas",
    "## Reikalavimai",
    "## Apimtis",
    "## Apribojimai",
    "## Priėmimo kriterijai",
    "## Verifikacija",
    "## Įgyvendinimo rezultatas",
    "## Rizikos ir apribojimai",
    "## Follow-up",
    "## Užbaigimo įrašas",
)

ALLOWED_STATUSES = {
    "PLANNED",
    "IN_PROGRESS",
    "BLOCKED",
    "READY_FOR_HUMAN_REVIEW",
    "DONE / HUMAN_APPROVED",
}

EXCLUDED_DIRS = {
    ".git",
    "node_modules",
    ".next",
    "dist",
    "coverage",
    "test-results",
    "playwright-report",
}

LINK_RE = re.compile(r"(?<!!)\[[^\]]*\]\(([^)\s]+)(?:\s+\"[^\"]*\")?\)")
FENCE_RE = re.compile(r"```.*?```", re.S)
HEADING_RE = re.compile(r"^(#{1,6})\s+(.*?)\s*$", re.M)

errors: list[str] = []


def rel(path: Path) -> str:
    try:
        return path.relative_to(ROOT).as_posix()
    except ValueError:
        return str(path)


def fail(message: str) -> None:
    errors.append(message)


def strip_fences(text: str) -> str:
    return FENCE_RE.sub("", text)


def slugify(heading: str) -> str:
    """Apytikslis GitHub Markdown heading anchor."""
    text = heading.strip().lower()
    text = re.sub(r"[^\w\s-]", "", text, flags=re.UNICODE)
    # GitHub pakeičia kiekvieną tarpą brūkšneliu, nesujungdamas kelių tarpų.
    text = re.sub(r"\s", "-", text)
    return text


def headings(text: str) -> list[str]:
    return [match.group(2) for match in HEADING_RE.finditer(strip_fences(text))]


def check_required_paths() -> None:
    for name in REQUIRED_FILES:
        path = ROOT / name
        if not path.is_file():
            fail(f"trūksta failo: {name}")
        elif path.stat().st_size == 0:
            fail(f"tuščias failas: {name}")

    for name in REQUIRED_DIRS:
        if not (ROOT / name).is_dir():
            fail(f"trūksta katalogo: {name}/")


def check_links() -> int:
    checked = 0
    markdown_files = sorted(
        path
        for path in ROOT.rglob("*.md")
        if not any(part in EXCLUDED_DIRS for part in path.relative_to(ROOT).parts)
    )

    for path in markdown_files:
        text = strip_fences(path.read_text(encoding="utf-8"))
        for match in LINK_RE.finditer(text):
            raw = match.group(1).strip()
            if raw.startswith(("http://", "https://", "mailto:", "tel:")):
                continue

            if raw.startswith("#"):
                target = path
                fragment = raw[1:]
            else:
                target_part, _, fragment = raw.partition("#")
                target_part = unquote(target_part)
                if target_part.startswith("/"):
                    target = ROOT / target_part.lstrip("/")
                else:
                    target = (path.parent / target_part).resolve()

            checked += 1
            if not target.exists():
                fail(f"{rel(path)}: neveikianti nuoroda -> {raw}")
                continue

            if fragment and target.is_file() and target.suffix == ".md":
                anchors = {slugify(heading) for heading in headings(target.read_text(encoding="utf-8"))}
                if unquote(fragment).lower() not in anchors:
                    fail(f"{rel(path)}: nerastas anchor -> {raw}")

    return checked


def check_tasks() -> tuple[int, int]:
    task_files = sorted((ROOT / "tasks").glob("**/SW-*.md"))
    task_ids: dict[str, Path] = {}

    for path in task_files:
        text = path.read_text(encoding="utf-8")
        filename_match = re.fullmatch(
            r"(SW-\d{3})-[a-z0-9]+(?:-[a-z0-9]+)*\.md", path.name
        )
        if not filename_match:
            fail(f"{rel(path)}: netinkamas failo pavadinimas")
            continue

        filename_id = filename_match.group(1)
        h1_match = re.search(r"^#\s+(SW-\d{3})\b", text, re.M)
        if not h1_match:
            fail(f"{rel(path)}: trūksta H1 su užduoties ID")
            continue

        task_id = h1_match.group(1)
        if task_id != filename_id:
            fail(
                f"{rel(path)}: H1 ID {task_id} neatitinka failo pavadinimo "
                f"{filename_id}"
            )
        if task_id in task_ids:
            fail(
                f"dubliuojamas užduoties ID {task_id}: "
                f"{rel(task_ids[task_id])} ir {rel(path)}"
            )
        task_ids[task_id] = path

        for heading in TASK_REQUIRED_HEADINGS:
            if not re.search(rf"^{re.escape(heading)}\s*$", text, re.M):
                fail(f"{rel(path)}: trūksta sekcijos '{heading}'")

        status_match = re.search(
            r"^-\s+\*\*Statusas:\*\*\s*`?([^`\n]+?)`?\s*$", text, re.M
        )
        if not status_match:
            fail(f"{rel(path)}: trūksta statuso eilutės")
            continue

        status = status_match.group(1).strip()
        if status not in ALLOWED_STATUSES:
            fail(f"{rel(path)}: neleistinas statusas '{status}'")

        if path.parent.name == "done" and status != "DONE / HUMAN_APPROVED":
            fail(
                f"{rel(path)}: tasks/done/ užduotis turi būti "
                "'DONE / HUMAN_APPROVED'"
            )
        if path.parent.name == "current" and status == "DONE / HUMAN_APPROVED":
            fail(
                f"{rel(path)}: patvirtinta užduotis turi būti "
                "perkelta į tasks/done/"
            )

    active_tasks = sorted((ROOT / "tasks/current").glob("*.md"))
    if len(active_tasks) > 1:
        names = ", ".join(rel(path) for path in active_tasks)
        fail(f"daugiau kaip viena aktyvi užduotis: {names}")

    return len(task_files), len(active_tasks)


def check_decisions() -> tuple[int, int]:
    path = ROOT / "docs/decisions.md"
    text = strip_fences(path.read_text(encoding="utf-8"))

    decision_ids = re.findall(r"^###\s+(D-\d{3})\b", text, re.M)
    open_ids = re.findall(r"^###\s+(O-\d{3})\b", text, re.M)

    for label, ids in (("sprendimo", decision_ids), ("atviro sprendimo", open_ids)):
        seen: set[str] = set()
        for item in ids:
            if item in seen:
                fail(f"dubliuojamas {label} ID {item}")
            seen.add(item)

    return len(decision_ids), len(open_ids)


def main() -> int:
    check_required_paths()
    link_count = check_links()
    task_count, active_count = check_tasks()
    decision_count, open_count = check_decisions()

    if errors:
        print("Dokumentacijos patikra: KLAIDA", file=sys.stderr)
        for error in errors:
            print(f"  - {error}", file=sys.stderr)
        print(f"\nRasta klaidų: {len(errors)}", file=sys.stderr)
        return 1

    print("Dokumentacijos patikra: OK")
    print(f"  - patikrinti failai: {len(REQUIRED_FILES)}")
    print(f"  - patikrintos vietinės nuorodos: {link_count}")
    print(f"  - užduotys: {task_count} (aktyvios: {active_count})")
    print(f"  - sprendimai: {decision_count} patvirtinti, {open_count} atviri")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
