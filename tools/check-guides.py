"""Check all stroke guide URLs, links and language pairs in an exported release."""
import sys
import xml.etree.ElementTree as ET
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit

root = Path(sys.argv[1])
slugs = ("serve", "forehand", "one-handed-backhand", "two-handed-backhand")
pairs = [("/", "/en/")] + [(f"/{s}/", f"/en/{s}/") for s in slugs]
ns = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9", "x": "http://www.w3.org/1999/xhtml"}
xml = ET.parse(root / "sitemap.xml")
entries = {e.findtext("s:loc", namespaces=ns): {x.attrib["hreflang"]: x.attrib["href"] for x in e.findall("x:link", ns)} for e in xml.findall("s:url", ns)}
first = next(iter(entries))
base = first.rstrip("/")
assert len(entries) == len(pairs) * 2, "Sitemap must list all guide and home pages"

class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.canon = []
        self.alts = {}
        self.links = []
        self.assets = []
        self.h1 = 0
        self.ids = set()
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if "id" in a: self.ids.add(a["id"])
        if tag == "h1": self.h1 += 1
        if tag == "link" and a.get("rel") == "canonical": self.canon.append(a["href"])
        if tag == "link" and a.get("rel") == "alternate": self.alts[a["hreflang"]] = a["href"]
        if tag == "a" and "href" in a: self.links.append(a["href"])
        if tag in ("img", "script") and "src" in a: self.assets.append(a["src"])
        if tag == "link" and a.get("rel") in ("stylesheet", "icon", "apple-touch-icon", "preload"): self.assets.append(a["href"])

for ru, en in pairs:
    expected = {"ru": base + ru, "en": base + en, "x-default": base + ru}
    for path in (ru, en):
        url = base + path
        page = Page()
        page.feed((root / path.lstrip("/") / "index.html").read_text(encoding="utf-8"))
        assert page.canon == [url] and page.alts == entries[url] == expected, f"SEO metadata differs: {path}"
        assert page.h1 == 1, f"Expected one heading: {path}"
        app_links = [href for href in page.links if urlsplit(href).netloc == "apps.apple.com" and "id6836769674" in urlsplit(href).path]
        assert app_links, f"Missing App Store links: {path}"
        for href in app_links:
            assert href == "https://apps.apple.com/app/apple-store/id6836769674?pt=129827055&ct=advantace_website&mt=8", f"An App Store CTA lacks the website campaign: {path}"
        if path in ("/", "/en/"):
            assert all(urljoin(url, s + "/") in [urljoin(url, link) for link in page.links] for s in slugs), f"Missing homepage links: {path}"
            continue
        for href in page.links + page.assets:
            dest = urlsplit(urljoin(url, href))
            if dest.netloc != urlsplit(base).netloc: continue
            local = dest.path.removeprefix(urlsplit(base).path).lstrip("/")
            target = root / local
            if dest.path.endswith("/"): target /= "index.html"
            assert target.is_file(), f"{path}: broken local URL {href}"
            if dest.path == urlsplit(url).path and dest.fragment:
                assert dest.fragment in page.ids, f"{path}: missing anchor {dest.fragment}"
print("All 10 sitemap pages, reciprocal hreflang, navigation, App Store CTAs and guide assets verified.")
