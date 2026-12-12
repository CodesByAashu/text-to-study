import sys, io, json, re, uuid, shutil, subprocess, tempfile, urllib.request, urllib.parse, asyncio, hashlib, threading, mimetypes
from collections import Counter
from pathlib import Path
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8765
DATA = Path(__file__).with_name("data") / "docs"
DATA.mkdir(parents=True, exist_ok=True)
AUDIO = DATA.parent / "audio"; AUDIO.mkdir(exist_ok=True)
DIST = Path(__file__).with_name("dist")

BUL = re.compile(r"^(?:[•▪●■◦‣\-–*]|\d{1,2}[.)]|[a-zA-Z][.)])\s+(.*)")
HEAD = re.compile(r"^(?:(?:chapter|unit|module|topic|section|lesson)\b.*|\d+\.\d+(?:\.\d+)*\s+\S.*)$", re.I)

def is_heading(l):
    if len(l) > 90 or len(l) < 3 or l[-1] in ".,;:" or BUL.match(l): return False
    if HEAD.match(l) and len(l.split()) <= 12: return True
    w = l.split()
    return l.isupper() and 1 <= len(w) <= 10 and any(c.isalpha() for c in l)

def stream_to_blocks(stream):
    out = []; buf = ""; kind = "p"; lab = ""; prev_len = 0
    def flush():
        nonlocal buf
        if buf.strip(): out.append((kind, buf.strip(), lab))
        buf = ""
    for l, label in stream:
        l = l.strip()
        if not l: flush(); continue
        if is_heading(l): flush(); out.append(("h", l, label)); prev_len = 0; continue
        m = BUL.match(l)
        if m: flush(); kind, lab, buf = "li", label, m.group(1); prev_len = len(l); continue
        if not buf: kind, lab, buf = "p", label, l
        elif buf.endswith("-") and l[:1].islower(): buf = buf[:-1] + l
        elif kind == "p" and buf[-1] in ".!?:\"”" and prev_len < 45 and l[:1].isupper(): flush(); kind, lab, buf = "p", label, l
        else: buf += " " + l
        prev_len = len(l)
    flush(); return out

def ex_txt(b):
    t = b.decode("utf-8", "ignore").replace("\r", "")
    return stream_to_blocks((l, f"Part {i//60+1}") for i, l in enumerate(t.split("\n")))

def ex_pdf(b):
    from pypdf import PdfReader
    pages = [(pg.extract_text() or "") for pg in PdfReader(io.BytesIO(b)).pages]
    lines = [[l.strip() for l in t.split("\n") if l.strip()] for t in pages]
    norm = lambda l: re.sub(r"\d+", "#", l.lower())
    cnt = Counter(norm(l) for ls in lines for l in set(ls))
    n = len(pages)
    junk = {k for k, v in cnt.items() if n >= 4 and v >= max(3, 0.4 * n) and len(k) < 90}
    pn = re.compile(r"^(?:page\s*)?\d+(?:\s*(?:of|/)\s*\d+)?$", re.I)
    s = ((l, f"Page {i+1}") for i, ls in enumerate(lines) for l in ls if norm(l) not in junk and not pn.match(l))
    return stream_to_blocks(s)

def ex_docx(b):
    import docx
    from docx.table import Table
    from docx.text.paragraph import Paragraph
    d = docx.Document(io.BytesIO(b)); out = []; n = 0
    for ch in d.element.body.iterchildren():
        if ch.tag.endswith("}p"):
            p = Paragraph(ch, d); t = p.text.strip()
            if not t: continue
            st = (p.style.name or "").lower()
            k = "h" if st.startswith(("heading", "title")) else ("li" if "list" in st else "p")
        elif ch.tag.endswith("}tbl"):
            k, t = "t", "\n".join(" | ".join(c.text.strip() for c in r.cells) for r in Table(ch, d).rows)
        else: continue
        n += len(t); out.append((k, t, f"Part {n//3500+1}"))
    return out

def ex_pptx(b):
    from pptx import Presentation
    out = []
    for i, s in enumerate(Presentation(io.BytesIO(b)).slides, 1):
        lab = f"Slide {i}"; tt = s.shapes.title.text.strip() if s.shapes.title is not None and s.shapes.title.has_text_frame else ""
        if tt: out.append(("h", tt, lab))
        for sh in s.shapes:
            if sh.has_text_frame:
                for p in sh.text_frame.paragraphs:
                    t = "".join(r.text for r in p.runs).strip()
                    if t and t != tt: out.append(("li" if p.level > 0 or len(sh.text_frame.paragraphs) > 1 else "p", t, lab))
            if getattr(sh, "has_table", False) and sh.has_table:
                out.append(("t", "\n".join(" | ".join(c.text.strip() for c in r.cells) for r in sh.table.rows), lab))
        if s.has_notes_slide and s.notes_slide.notes_text_frame.text.strip():
            out.append(("p", s.notes_slide.notes_text_frame.text.strip(), lab))
    return out

def extract(name, b):
    ext = name.rsplit(".", 1)[-1].lower()
    if ext in ("doc", "ppt"):
        if not shutil.which("soffice"): raise RuntimeError(f".{ext} needs LibreOffice installed, or save the file as .{ext}x")
        with tempfile.TemporaryDirectory() as td:
            src = Path(td) / f"in.{ext}"; src.write_bytes(b)
            subprocess.run(["soffice", "--headless", "--convert-to", ext + "x", "--outdir", td, str(src)], check=True, capture_output=True, timeout=120)
            b = (Path(td) / f"in.{ext}x").read_bytes(); ext += "x"
    fn = {"txt": ex_txt, "pdf": ex_pdf, "docx": ex_docx, "pptx": ex_pptx}.get(ext)
    if not fn: raise RuntimeError("Unsupported file type: ." + ext)
    try: return fn(b)
    except ImportError as e: raise RuntimeError(f"Missing library ({e.name}). Run: pip install pypdf python-docx python-pptx")

def make_topics(blocks, limit=4000):
    T = []; cur = None
    for k, t, l in blocks:
        size = sum(len(x[1]) for x in cur["blocks"]) if cur else 0
        if cur is None or (k == "h" and size > 600) or size > limit:
            cur = {"head": k == "h", "title": t if k == "h" else "", "blocks": [], "labels": [l]}; T.append(cur)
        cur["blocks"].append([k, t])
        if l not in cur["labels"]: cur["labels"].append(l)
    for c in T:
        rng = c["labels"][0] if len(c["labels"]) == 1 else f'{c["labels"][0]} to {c["labels"][-1]}'
        c["title"] = f'{c["title"]} ({rng})' if c["head"] else rng
        c.pop("head"); c.pop("labels")
    return T

def load(i):
    p = DATA / f"{re.sub('[^a-f0-9]', '', i)}.json"
    return json.loads(p.read_text()) if p.exists() else None

VOICES = {"en": {"f": "en-IN-NeerjaNeural", "m": "en-IN-PrabhatNeural"},
          "hi": {"f": "hi-IN-SwaraNeural", "m": "hi-IN-MadhurNeural"},
          "ur": {"f": "ur-PK-UzmaNeural", "m": "ur-PK-AsadNeural"}}
_xl, _xl_fail, _xl_cache, _xl_lock = {}, set(), {}, threading.Lock()

def guess_lang(topics):
    t = " ".join(b[1] for tp in topics[:3] for b in tp["blocks"])[:5000]
    dev, ara = len(re.findall(r"[\u0900-\u097F]", t)), len(re.findall(r"[\u0600-\u06FF]", t))
    return "hi" if dev > 50 and dev >= ara else "ur" if ara > 50 else "en"

def xlit(text, lang):
    if lang in _xl_fail: return None
    if (lang, text) in _xl_cache: return _xl_cache[(lang, text)]
    try:
        with _xl_lock:
            if lang not in _xl:
                from ai4bharat.transliteration import XlitEngine
                _xl[lang] = XlitEngine(lang, beam_width=6, src_script_type="en")
            r = _xl[lang].translit_sentence(text)
        out = r[lang] if isinstance(r, dict) else r
        _xl_cache[(lang, text)] = out; return out
    except Exception as e:
        _xl_fail.add(lang); print("Roman->script transliteration unavailable:", e); return None

def tts(text, lang, g):
    try: import edge_tts
    except ImportError: raise RuntimeError("edge-tts not installed (pip install edge-tts)")
    text = " ".join(text.split())[:1200]; vl = lang if lang in VOICES else "en"; spoken = text
    if vl in ("hi", "ur"):
        dev, ara, lat = (len(re.findall(r, text)) for r in (r"[\u0900-\u097F]", r"[\u0600-\u06FF]", r"[A-Za-z]"))
        if lat > dev + ara:
            x = xlit(text, vl)
            if x: spoken = x
            else: vl = "en"
    voice = VOICES[vl]["m" if g == "m" else "f"]
    f = AUDIO / (hashlib.md5(f"{voice}|{spoken}".encode()).hexdigest() + ".mp3")
    if f.exists(): return f.read_bytes()
    async def run():
        out = bytearray()
        async for ch in edge_tts.Communicate(spoken, voice).stream():
            if ch["type"] == "audio": out.extend(ch["data"])
        return bytes(out)
    try: b = asyncio.run(run())
    except Exception as e: raise RuntimeError("Voice service unreachable - check your internet connection")
    if not b: raise RuntimeError("No audio returned")
    f.write_bytes(b); return b

class H(BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def send(self, code, body, ct="application/json"):
        body = json.dumps(body).encode() if isinstance(body, (dict, list)) else body.encode() if isinstance(body, str) else body
        self.send_response(code); self.send_header("Content-Type", ct); self.send_header("Content-Length", str(len(body))); self.end_headers(); self.wfile.write(body)
    def do_GET(self):
        if self.path == "/api/docs":
            ds = [json.loads(p.read_text()) for p in sorted(DATA.glob("*.json"), key=lambda p: p.stat().st_mtime)]
            return self.send(200, [{"id": d["id"], "name": d["name"], "lang": d.get("lang", "en"), "topics": [t["title"] for t in d["topics"]]} for d in ds])
        path = urllib.parse.urlparse(self.path).path
        target = (DIST / path.lstrip("/")).resolve()
        if path == "/" or not target.is_file() or DIST.resolve() not in target.parents:
            target = DIST / "index.html"
        if not target.is_file():
            return self.send(503, "Frontend not built. Run: npm install && npm run build", "text/plain; charset=utf-8")
        self.send(200, target.read_bytes(), mimetypes.guess_type(str(target))[0] or "application/octet-stream")
    def do_POST(self):
        try:
            raw = self.rfile.read(int(self.headers.get("Content-Length", 0)))
            if self.path == "/api/upload":
                name = urllib.request.unquote(self.headers.get("X-Filename", "file.txt"))
                topics = make_topics(extract(name, raw))
                if not topics: raise RuntimeError("No readable text found (scanned/image-only files need OCR, not supported).")
                d = {"id": uuid.uuid4().hex[:12], "name": name, "lang": guess_lang(topics), "topics": topics}
                (DATA / f"{d['id']}.json").write_text(json.dumps(d)); return self.send(200, {"id": d["id"]})
            j = json.loads(raw or b"{}")
            if self.path == "/api/delete":
                p = DATA / f"{re.sub('[^a-f0-9]', '', j['id'])}.json"; p.exists() and p.unlink(); return self.send(200, {"ok": 1})
            if self.path == "/api/topic":
                return self.send(200, {"blocks": load(j["doc"])["topics"][j["ti"]]["blocks"]})
            if self.path == "/api/tts": return self.send(200, tts(j["text"], j.get("lang", "en"), j.get("g", "f")), "audio/mpeg")
            self.send(404, {"error": "not found"})
        except Exception as e:
            self.send(500, {"error": str(e)})

if __name__ == "__main__":
    print(f"Text To Study running at http://localhost:{PORT}")
    try: ThreadingHTTPServer(("127.0.0.1", PORT), H).serve_forever()
    except KeyboardInterrupt: pass
