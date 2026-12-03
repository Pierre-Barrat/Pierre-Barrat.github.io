#!/usr/bin/env python3
"""Récupère des flux RSS/Atom et écrit veille.json (articles filtrés par mots-clés).

Pour changer de thème : modifiez FLUX et MOTS_CLES ci-dessous.
Uniquement la bibliothèque standard de Python, rien à installer.
"""
import json, re, sys, urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
from html import unescape

FLUX = [
    ("CERT-FR (alertes)", "https://www.cert.ssi.gouv.fr/alerte/feed/"),
    ("CERT-FR (avis)", "https://www.cert.ssi.gouv.fr/avis/feed/"),
    ("Microsoft Security Response Center", "https://msrc.microsoft.com/blog/feed"),
    ("BleepingComputer", "https://www.bleepingcomputer.com/feed/"),
    ("The Hacker News", "https://feeds.feedburner.com/TheHackersNews"),
]
MOTS_CLES = ["windows server", "hyper-v", "active directory", "powershell", "microsoft",
             "virtualisation", "virtualization", "vmware", "esxi", "ransomware", "rdp", "smb"]
MAX_ARTICLES = 30
NS_ATOM = "{http://www.w3.org/2005/Atom}"

def telecharger(url):
    req = urllib.request.Request(url, headers={"User-Agent": "veille-rss/1.0"})
    with urllib.request.urlopen(req, timeout=20) as r:
        return r.read()

def nettoyer(t):
    return re.sub(r"\s+", " ", unescape(re.sub(r"<[^>]+>", " ", t or ""))).strip()

def date_iso(t):
    if not t: return None
    try:
        d = parsedate_to_datetime(t)
    except Exception:
        try: d = datetime.fromisoformat(t.replace("Z", "+00:00"))
        except Exception: return None
    if d.tzinfo is None: d = d.replace(tzinfo=timezone.utc)
    return d.astimezone(timezone.utc).isoformat()

def articles(source, xml):
    racine = ET.fromstring(xml)
    for it in racine.iter("item"):
        yield source, it.findtext("title"), it.findtext("link"), it.findtext("pubDate"), it.findtext("description")
    for en in racine.iter(NS_ATOM + "entry"):
        lien = next((l.get("href") for l in en.findall(NS_ATOM + "link") if l.get("rel") in (None, "alternate")), None)
        yield source, en.findtext(NS_ATOM + "title"), lien, en.findtext(NS_ATOM + "published") or en.findtext(NS_ATOM + "updated"), en.findtext(NS_ATOM + "summary")

def main():
    trouves = {}
    for nom, url in FLUX:
        try:
            for src, titre, lien, date, resume in articles(nom, telecharger(url)):
                titre, lien = nettoyer(titre), (lien or "").strip()
                if not titre or not lien.startswith(("http://", "https://")): continue
                texte = (titre + " " + nettoyer(resume)).lower()
                if not any(m in texte for m in MOTS_CLES): continue
                trouves[lien] = {"title": titre, "url": lien, "source": src, "date": date_iso(date)}
        except Exception as e:
            print("Flux ignoré :", nom, e, file=sys.stderr)
    try:
        anciens = {a["url"]: a for a in json.load(open("veille.json", encoding="utf-8")).get("items", [])}
    except Exception:
        anciens = {}
    anciens.update(trouves)
    items = sorted(anciens.values(), key=lambda a: a.get("date") or "", reverse=True)[:MAX_ARTICLES]
    sortie = {"updated": datetime.now(timezone.utc).isoformat(), "items": items}
    json.dump(sortie, open("veille.json", "w", encoding="utf-8"), ensure_ascii=False, indent=2)
    print(len(items), "articles")

if __name__ == "__main__":
    main()
