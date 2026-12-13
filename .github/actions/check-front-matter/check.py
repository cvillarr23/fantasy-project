#!/usr/bin/env python3
"""Fail when a Markdown page's front matter is missing, isn't valid YAML or lacks required fields."""
import pathlib
import re
import sys

import yaml

REQUIRED = ("title", "description")
FRONT_MATTER = re.compile(r"\A---[ \t]*\r?\n(.*?)\r?\n---[ \t]*(?:\r?\n|\Z)", re.DOTALL)


def check(path):
    text = path.read_text(encoding="utf-8")
    match = FRONT_MATTER.match(text)
    if not match:
        return "missing front matter: start the page with a --- block"
    try:
        data = yaml.safe_load(match.group(1))
    except yaml.YAMLError as error:
        problem = getattr(error, "problem", None) or str(error).splitlines()[0]
        mark = getattr(error, "problem_mark", None)
        where = f" at line {mark.line + 2}" if mark else ""
        return f"invalid YAML front matter{where}: {problem}. Quote values that contain a colon."
    if not isinstance(data, dict):
        return "front matter must be a YAML mapping"
    missing = [key for key in REQUIRED if not data.get(key)]
    if missing:
        return f"front matter is missing: {', '.join(missing)}"
    return None


def main(roots):
    failures = 0
    checked = 0
    for root in roots:
        base = pathlib.Path(root)
        if not base.is_dir():
            print(f"::error::{root} is not a directory")
            return 2
        for path in sorted([*base.rglob("*.md"), *base.rglob("*.mdx")]):
            checked += 1
            problem = check(path)
            if problem:
                failures += 1
                print(f"::error file={path.as_posix()}::{problem}")
    print(f"Checked front matter in {checked} page(s); {failures} problem(s).")
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:] or ["docs"]))
