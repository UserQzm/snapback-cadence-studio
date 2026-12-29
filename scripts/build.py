#!/usr/bin/env python3
"""Build piano.html and cadence.html from modular src/ files, verify JS syntax
via `node --check`, and cross-check every static DOM ID."""
import os
import re
import subprocess
import sys
import tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC_DIR = os.path.join(ROOT, "src")


def read_text(path):
    with open(path, "r", encoding="utf-8") as f:
        return f.read()


def write_text(path, content):
    with open(path, "w", encoding="utf-8") as f:
        f.write(content)


def build_piano():
    css = read_text(os.path.join(SRC_DIR, "app1_style.css"))
    body = read_text(os.path.join(SRC_DIR, "app1_body.html"))
    data = read_text(os.path.join(SRC_DIR, "app1_data.js"))
    logic = read_text(os.path.join(SRC_DIR, "app1_logic.js"))

    js_bundle = f'(() => {{\n  "use strict";\n{data}\n\n{logic}\n}})();\n'
    html = f"""<!DOCTYPE html>
<html lang="zh-CN" data-theme="glass-light">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="theme-color" content="#C5D7EE" />
  <meta name="description" content="回神 SnapBack · 演奏家级练琴与专注系统（Apple Liquid Glass · 物理建模节拍器 · 起音节奏漂移 · 免费 Gemini Helium 听音导师）" />
  <link rel="manifest" href="./manifest.json" />
  <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 64 64%27%3E%3Crect width=%2764%27 height=%2764%27 rx=%2716%27 fill=%27%230D121C%27/%3E%3Cpath d=%27M24 44V18l22-4v26%27 fill=%27none%27 stroke=%27white%27 stroke-width=%274%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27/%3E%3Ccircle cx=%2718%27 cy=%2744%27 r=%276%27 fill=%27white%27/%3E%3Ccircle cx=%2740%27 cy=%2740%27 r=%276%27 fill=%27white%27/%3E%3C/svg%3E" />
  <title>回神 SnapBack · 演奏家级练琴与专注系统</title>
  <style>
{css}
  </style>
</head>
<body>
{body}

  <script>
{js_bundle}  </script>
</body>
</html>
"""
    return html, js_bundle, body


def build_cadence():
    css = read_text(os.path.join(SRC_DIR, "app2_style.css"))
    body = read_text(os.path.join(SRC_DIR, "app2_body.html"))
    data_files = [
        "app2_data_base.js",
        "app2_extra_listen_comp.js",
        "app2_extra_listen_exams.js",
        "app2_extra_speak.js",
        "app2_extra_rw.js",
        "app2_extra_phrases.js",
    ]
    data_combined = "\n".join(read_text(os.path.join(SRC_DIR, f)) for f in data_files)
    logic = read_text(os.path.join(SRC_DIR, "app2_logic.js"))

    js_bundle = f'(() => {{\n  "use strict";\n{data_combined}\n\n{logic}\n}})();\n'
    html = f"""<!DOCTYPE html>
<html lang="zh-CN" data-theme="glass-light">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="theme-color" content="#C5D7EE" />
  <meta name="description" content="Cadence Studio · 听说读写全维度实战英文工坊（Apple Liquid Glass · 神经真人声缓存 · 免费 Gemini Helium 多模态口语批改）" />
  <link rel="manifest" href="./manifest.json" />
  <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 64 64%27%3E%3Crect width=%2764%27 height=%2764%27 rx=%2716%27 fill=%27%230071E3%27/%3E%3Cpath d=%27M16 32v0M24 22v20M32 14v36M40 20v24M48 28v8%27 stroke=%27white%27 stroke-width=%275%27 stroke-linecap=%27round%27/%3E%3C/svg%3E" />
  <title>Cadence Studio · 听说读写全维度实战英文工坊</title>
  <style>
{css}
  </style>
</head>
<body>
{body}

  <script>
{js_bundle}  </script>
</body>
</html>
"""
    return html, js_bundle, body


def check_js_syntax(name, js_code):
    with tempfile.NamedTemporaryFile("w", suffix=f"_{name}.js", encoding="utf-8", delete=False) as tf:
        tf.write(js_code)
        tmp_path = tf.name
    try:
        proc = subprocess.run(["node", "--check", tmp_path], capture_output=True, text=True)
        if proc.returncode != 0:
            print(f"[FAIL] node --check {name}:\n{proc.stderr}")
            sys.exit(1)
        print(f"[OK] node --check {name} passed ({len(js_code):,} chars)")
    finally:
        if os.path.exists(tmp_path):
            os.remove(tmp_path)


def check_dom_ids(name, html_body, js_code):
    html_ids = set(re.findall(r'\bid="([^"]+)"', html_body))
    dyn_ids = set(re.findall(r"id=['\"]([A-Za-z0-9_-]+)['\"]", js_code))
    all_known = html_ids | dyn_ids
    used = set(re.findall(r"\$\(\s*['\"]([A-Za-z0-9_-]+)['\"]\s*\)", js_code))
    missing = sorted(i for i in used if i not in all_known)
    if missing:
        print(f"[FAIL] {name} missing static DOM IDs: {missing}")
        sys.exit(1)
    print(f"[OK] {name} all {len(used)} static DOM IDs verified present")


def check_corpus_integrity(cadence_js):
    # Ensure no prompt instruction prefix can ever regress into fetchGeminiTtsUrl
    if "Read naturally with authentic native cadence" in cadence_js:
        print("[FAIL] TTS prompt instruction leak detected in cadence.html!")
        sys.exit(1)
    print("[OK] Cadence TTS verbatim check passed (zero prompt leak)")


def main():
    piano_html, piano_js, piano_body = build_piano()
    cadence_html, cadence_js, cadence_body = build_cadence()

    check_js_syntax("piano", piano_js)
    check_js_syntax("cadence", cadence_js)
    check_dom_ids("piano", piano_body, piano_js)
    check_dom_ids("cadence", cadence_body, cadence_js)
    check_corpus_integrity(cadence_js)

    write_text(os.path.join(ROOT, "piano.html"), piano_html)
    write_text(os.path.join(ROOT, "cadence.html"), cadence_html)

    print("\n=== Built Deliverables ===")
    for fn in ["index.html", "piano.html", "cadence.html", "sw.js", "manifest.json"]:
        p = os.path.join(ROOT, fn)
        if os.path.exists(p):
            sz = os.path.getsize(p)
            print(f"  {fn:14s}: {sz:>8,} B ({sz/1024:.1f} KB)")


if __name__ == "__main__":
    main()
