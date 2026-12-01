"""Checks that every inner-page link from index.html points at a real route in the draft SPA,
and that every referenced asset file exists. Run from the project root."""
import json, os, re, sys
from pathlib import Path

root = Path(__file__).resolve().parent.parent
idx = (root / "index.html").read_text(encoding="utf8")
js = (root / "assets/js/main.js").read_text(encoding="utf8")
spa = (root / "Arcedo Systems.html").read_text(encoding="utf8")

i = spa.index("var PAGES=") + len("var PAGES=")
pages, _ = json.JSONDecoder().raw_decode(spa[i:])
have = {p["route"] for p in pages}
linked = set(re.findall(r'Arcedo%20Systems\.html#(/[^"]*)', idx))
missing = sorted(linked - have)
print(f"{len(linked)} inner-page routes linked; missing: {missing or 'none'}")

refs = set(re.findall(r"assets/[\w/.-]+\.(?:webp|svg|css|js)", idx + js))
refs |= {f"assets/logos/{m}.webp" for m in re.findall(r"\['([\w-]+)', '[^']+'\]", js)}
gone = sorted(r for r in refs if not (root / r).exists())
print(f"{len(refs)} asset references; missing: {gone or 'none'}")
sys.exit(1 if missing or gone else 0)
