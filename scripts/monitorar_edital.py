#!/usr/bin/env python3
"""Monitora alterações no edital 2027/2 e na lista oficial de editais vigentes do PPGCINF."""
from html.parser import HTMLParser
from urllib.request import Request, urlopen
from urllib.parse import urljoin
from datetime import datetime, timezone
import hashlib
import json
import os
import re

ROOT = "https://ppgcinf.fci.unb.br"
DETAIL_URL = ROOT + "/pt/component/k2/item/4949-edital-de-selecao-de-aluno-regular-mestrado-e-doutorado-2027-2"
LIST_URL = ROOT + "/pt/component/k2/itemlist/category/31-vigente"
STATE_PATH = "monitoramento.json"

class PageParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.anchors = []
        self._anchor = None
        self.text_parts = []
        self._capture = False

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "a":
            self._anchor = {"href": attrs.get("href", ""), "text": []}
        if tag in ("p", "h1", "h2", "h3", "h4", "li"):
            self._capture = True

    def handle_data(self, data):
        value = data.strip()
        if not value:
            return
        if self._anchor is not None:
            self._anchor["text"].append(value)
        if self._capture:
            self.text_parts.append(value)

    def handle_endtag(self, tag):
        if tag == "a" and self._anchor is not None:
            self.anchors.append({
                "href": self._anchor["href"],
                "text": " ".join(self._anchor["text"]).strip()
            })
            self._anchor = None
        if tag in ("p", "h1", "h2", "h3", "h4", "li"):
            self._capture = False

def fetch(url, limit=35_000_000):
    request = Request(url, headers={"User-Agent": "PPGCINF-Edital-Monitor/1.0 (GitHub Actions)"})
    with urlopen(request, timeout=35) as response:
        data = response.read(limit + 1)
        if len(data) > limit:
            raise RuntimeError("Resposta muito grande: " + url)
        final_url = response.geturl()
        return data, final_url, response.headers.get("Last-Modified", "")

def parse_page(raw):
    html = raw.decode("utf-8", errors="replace")
    parser = PageParser()
    parser.feed(html)
    text = re.sub(r"\s+", " ", " ".join(parser.text_parts)).strip()
    anchors = []
    for item in parser.anchors:
        href = item["href"].strip()
        label = re.sub(r"\s+", " ", item["text"]).strip()
        if href and label:
            anchors.append({"text": label, "url": href})
    return text, anchors

def main():
    now = datetime.now(timezone.utc).isoformat(timespec="seconds")
    try:
        detail_raw, detail_final, detail_modified = fetch(DETAIL_URL)
        list_raw, list_final, list_modified = fetch(LIST_URL)
        detail_text, detail_anchors = parse_page(detail_raw)
        list_text, list_anchors = parse_page(list_raw)

        download_url = ""
        for item in detail_anchors:
            if "download" in item["text"].lower():
                download_url = urljoin(detail_final, item["url"])
                break
        if not download_url:
            download_url = ROOT + "/pt/component/k2/item/download/1562_6a48ebbcfa16eb6e27911ef22e0cb113"
        document_hash = ""
        document_modified = ""
        if download_url:
            document_raw, document_final, document_modified = fetch(download_url, limit=60_000_000)
            document_hash = hashlib.sha256(document_raw).hexdigest()
            download_url = document_final

        relevant_entries = []
        for item in list_anchors:
            label = item["text"].lower()
            href = item["url"].lower()
            if any(term in label or term in href for term in ("2027", "retifica", "edital", "mestrado")):
                relevant_entries.append({
                    "text": item["text"],
                    "url": urljoin(list_final, item["url"])
                })
        relevant_entries = sorted(
            {json.dumps(x, ensure_ascii=False, sort_keys=True) for x in relevant_entries}
        )
        relevant_entries = [json.loads(x) for x in relevant_entries]

        signature_payload = {
            "detailText": detail_text,
            "detailLastModified": detail_modified,
            "listingEntries": relevant_entries,
            "listingText": list_text,
            "documentUrl": download_url,
            "documentSha256": document_hash,
            "documentLastModified": document_modified,
        }
        signature = hashlib.sha256(
            json.dumps(signature_payload, ensure_ascii=False, sort_keys=True).encode("utf-8")
        ).hexdigest()

        previous = {}
        if os.path.exists(STATE_PATH):
            with open(STATE_PATH, "r", encoding="utf-8") as f:
                previous = json.load(f)

        latest_change = previous.get("latestChange")
        old_signature = previous.get("signature")
        baseline_at = previous.get("baselineEstablishedAt")
        change_detected = bool(old_signature and old_signature != signature)

        if not old_signature:
            baseline_at = now
        elif change_detected:
            latest_change = {
                "id": now + "-" + signature[:12],
                "detectedAt": now,
                "summary": "O edital ou a listagem oficial de editais vigentes do PPGCINF foi alterado.",
                "previousSignature": old_signature,
                "signature": signature,
                "detailUrl": DETAIL_URL,
                "listingUrl": LIST_URL,
                "documentUrl": download_url,
                "documentChanged": bool(previous.get("documentSha256") and previous.get("documentSha256") != document_hash),
            }

        state = {
            "version": 1,
            "lastCheckedAt": now,
            "checkStatus": "ok",
            "lastError": None,
            "baselineEstablishedAt": baseline_at,
            "signature": signature,
            "documentSha256": document_hash,
            "documentUrl": download_url,
            "detailUrl": DETAIL_URL,
            "listingUrl": LIST_URL,
            "relevantEntries": relevant_entries,
            "latestChange": latest_change,
        }
    except Exception as error:
        previous = {}
        if os.path.exists(STATE_PATH):
            with open(STATE_PATH, "r", encoding="utf-8") as f:
                previous = json.load(f)
        state = dict(previous)
        state.update({
            "version": 1,
            "lastCheckedAt": now,
            "checkStatus": "error",
            "lastError": str(error)[:500],
            "detailUrl": DETAIL_URL,
            "listingUrl": LIST_URL,
        })

    with open(STATE_PATH, "w", encoding="utf-8") as f:
        json.dump(state, f, ensure_ascii=False, indent=2)
        f.write("\n")

    if state.get("checkStatus") == "ok":
        print("Monitoramento concluído:", state.get("lastCheckedAt"))
        print("Alteração nova nesta execução:", bool(state.get("latestChange") and state.get("latestChange", {}).get("detectedAt") == now))
    else:
        print("Falha no monitoramento:", state.get("lastError"))

if __name__ == "__main__":
    main()
