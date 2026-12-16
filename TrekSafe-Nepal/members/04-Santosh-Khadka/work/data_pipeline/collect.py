"""Step 1 - Collect raw text for every source in sources.json.

Usage:  python collect.py
Output: data/raw/<id>.json  (one file per source) + data/collect_report.txt

Source types:
  wikipedia : Wikipedia / Wikivoyage via the MediaWiki API (clean plain text)
  web       : any web page (requests + BeautifulSoup)
  pdf       : PDF link (downloaded, text via pypdf)
  manual    : file you placed yourself in data/manual/ (.pdf, .txt, .md)
"""
import io, json, time, datetime, pathlib, sys
import requests
from bs4 import BeautifulSoup
from pypdf import PdfReader

ROOT = pathlib.Path(__file__).parent
RAW = ROOT / "data" / "raw"
MANUAL = ROOT / "data" / "manual"
HEADERS = {"User-Agent": "TrekSafeNepal-student-project/1.0 (Code-IT internship; contact: team Group B)"}
DELAY = 1.5  # seconds between requests - be polite to servers


def from_wiki(src):
    host = "en.wikivoyage.org" if src.get("project") == "wikivoyage" else "en.wikipedia.org"
    r = requests.get(f"https://{host}/w/api.php", headers=HEADERS, timeout=30, params={
        "action": "query", "prop": "extracts", "explaintext": 1, "redirects": 1,
        "titles": src["title"], "format": "json"})
    r.raise_for_status()
    page = next(iter(r.json()["query"]["pages"].values()))
    if "missing" in page:
        raise ValueError(f"page '{src['title']}' not found on {host}")
    url = f"https://{host}/wiki/{page['title'].replace(' ', '_')}"
    return page.get("extract", ""), url


def from_web(src):
    r = requests.get(src["url"], headers=HEADERS, timeout=30)
    r.raise_for_status()
    soup = BeautifulSoup(r.text, "html.parser")
    for tag in soup(["script", "style", "nav", "footer", "header", "aside", "form", "noscript"]):
        tag.decompose()
    main = soup.find("main") or soup.find("article") or soup.body or soup
    text = "\n".join(p.get_text(" ", strip=True) for p in main.find_all(["h1", "h2", "h3", "p", "li"]))
    return text, src["url"]


def pdf_text(data):
    reader = PdfReader(io.BytesIO(data))
    return "\n\n".join((pg.extract_text() or "") for pg in reader.pages)


def from_pdf(src):
    r = requests.get(src["url"], headers=HEADERS, timeout=60)
    r.raise_for_status()
    return pdf_text(r.content), src["url"]


def from_manual(src):
    path = MANUAL / src["file"]
    if not path.exists():
        raise FileNotFoundError(f"put the file at {path}")
    if path.suffix.lower() == ".pdf":
        text = pdf_text(path.read_bytes())
    else:
        text = path.read_text(encoding="utf-8")
    return text, src.get("url", "")


HANDLERS = {"wikipedia": from_wiki, "web": from_web, "pdf": from_pdf, "manual": from_manual}


def main():
    RAW.mkdir(parents=True, exist_ok=True)
    sources = json.loads((ROOT / "sources.json").read_text(encoding="utf-8"))
    report = []
    for src in sources:
        try:
            text, url = HANDLERS[src["type"]](src)
            if len(text.split()) < 50:
                raise ValueError("almost no text extracted (blocked page, scanned PDF or JS-only site?)")
            doc = {k: src.get(k, "") for k in ("id", "title", "trek", "topic", "source_name")}
            doc.update(url=url, retrieved=datetime.date.today().isoformat(), text=text)
            (RAW / f"{src['id']}.json").write_text(json.dumps(doc, ensure_ascii=False, indent=1), encoding="utf-8")
            report.append(f"OK    {src['id']:<24} {len(text.split()):>6} words")
        except Exception as e:
            report.append(f"FAIL  {src['id']:<24} {e}")
        print(report[-1])
        if src["type"] != "manual":
            time.sleep(DELAY)
    (ROOT / "data" / "collect_report.txt").write_text("\n".join(report), encoding="utf-8")
    print("\nReport saved to data/collect_report.txt")


if __name__ == "__main__":
    sys.exit(main())
