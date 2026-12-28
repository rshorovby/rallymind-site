#!/bin/bash
# Публичный набор файлов в dist/.
# Исходники screens/, fonts/, tools/ и неиспользуемый logo-512.png
# в выгрузку не входят: на страницах они не нужны.

set -euo pipefail

cd "$(dirname "$0")/.."

rm -rf dist
mkdir -p dist/en

cp index.html 404.html robots.txt sitemap.xml _headers _redirects dist/
mkdir -p dist/l dist/privacy dist/terms dist/.well-known
cp l/index.html dist/l/index.html
cp privacy/index.html dist/privacy/index.html
cp terms/index.html dist/terms/index.html
cp .well-known/apple-app-site-association dist/.well-known/apple-app-site-association
cp en/index.html dist/en/index.html
for stroke in serve forehand one-handed-backhand two-handed-backhand; do
  for path in "$stroke" "en/$stroke"; do
    mkdir -p "dist/$path"
    cp "$path/index.html" "dist/$path/index.html"
  done
done
rsync -a --exclude '.DS_Store' --exclude 'logo-512.png' assets/ dist/assets/

python3 - <<'PY'
from html.parser import HTMLParser
from pathlib import Path

class Seo(HTMLParser):
    def __init__(self):
        super().__init__()
        self.tags = []

    def handle_starttag(self, tag, attrs):
        d = dict(attrs)
        if tag == "link" and d.get("rel") in ("canonical", "alternate"):
            self.tags.append(d["rel"])
        if tag == "meta" and d.get("property") == "og:image":
            self.tags.append("og:image")

for path in ("dist/index.html", "dist/en/index.html"):
    parser = Seo()
    parser.feed(Path(path).read_text(encoding="utf-8"))
    missing = [name for name in ("canonical", "alternate", "og:image") if name not in parser.tags]
    if missing:
        raise SystemExit(f"{path}: нет тегов {', '.join(missing)}")

root = Path("dist")
banned = [p for p in root.rglob("*") if p.name in {".DS_Store", "logo-512.png"} or p.suffix == ".ttf"]
if banned:
    raise SystemExit("в dist попало лишнее: " + ", ".join(str(p) for p in banned))

# Ссылки привязки из бота (lock #162/#163): AASA должен быть валидным JSON и заявлять только /l/*.
import json
aasa = json.loads(Path("dist/.well-known/apple-app-site-association").read_text(encoding="utf-8"))
details = aasa["applinks"]["details"]
paths = [c["/"] for d in details for c in d["components"]]
if paths != ["/l/*"] or not all(d["appIDs"] for d in details):
    raise SystemExit("AASA: ожидается ровно /l/* и непустой appIDs")
for name in ("_headers", "_redirects", "l/index.html", "privacy/index.html", "terms/index.html"):
    if not (root / name).is_file():
        raise SystemExit(f"в dist нет {name}")
headers = (root / "_headers").read_text(encoding="utf-8")
if "application/json" not in headers:
    raise SystemExit("_headers: нет Content-Type для AASA")
print("dist готов, seo-теги и ссылки привязки на месте")
PY

python3 tools/check-guides.py dist
