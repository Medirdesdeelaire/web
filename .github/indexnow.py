"""Avisa a Bing (IndexNow) de las páginas cambiadas en cada publicación. Bing comparte el aviso con Yandex, Seznam y otros."""
import json, os, re, subprocess, urllib.request
DOM = "https://medirdesdeelaire.com"
KEY = "a07fcb01b8ca5144a7f9166d55898a16"
FUERA = {"404.html", "gracias.html", "confirmado.html"}
def url(p):
    if p in FUERA or p.startswith((".github/", "altura-120/app/")): return None
    if p == "index.html": return DOM + "/"
    if p.endswith("/index.html"): return DOM + "/" + p[:-10]
    return DOM + "/" + p
antes = os.environ.get("BEFORE", "")
if os.environ.get("TODO") == "true" or not antes or set(antes) == {"0"}:
    urls = re.findall(r"<loc>([^<]+)</loc>", open("sitemap.xml").read())
else:
    out = subprocess.run(["git", "diff", "--name-only", "--diff-filter=d", antes, "HEAD", "--", "*.html"], capture_output=True, text=True).stdout
    urls = [u for u in (url(p) for p in out.split()) if u]
urls = sorted(set(urls))[:10000]
print(len(urls), "URL")
if urls:
    body = json.dumps({"host": "medirdesdeelaire.com", "key": KEY, "keyLocation": f"{DOM}/{KEY}.txt", "urlList": urls}).encode()
    req = urllib.request.Request("https://api.indexnow.org/indexnow", data=body, headers={"Content-Type": "application/json; charset=utf-8"})
    try:
        with urllib.request.urlopen(req, timeout=30) as r: print("IndexNow:", r.status)
    except urllib.error.HTTPError as e:
        print("IndexNow:", e.code, e.read()[:300]); raise SystemExit(1 if e.code not in (200, 202) else 0)
