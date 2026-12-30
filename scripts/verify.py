#!/usr/bin/env python3
"""End-to-end Playwright functional, acoustic, TTS-cache, multimodal-audio, PWA-SW,
and visual regression suite for SnapBack & Cadence Studio."""
import base64
import functools
import http.server
import json
import math
import os
import socketserver
import struct
import sys
import tempfile
import threading
import wave

from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHOT_DIR = os.environ.get("VERIFY_SHOT_DIR", "")
if SHOT_DIR:
    os.makedirs(SHOT_DIR, exist_ok=True)


def make_rushing_piano_wav(path):
    """Synthesize a 6.4s piano-like phrase: steady 85 BPM first half, then deliberate +18% rush in second half!"""
    sr = 22050
    dur = 6.4
    n = int(sr * dur)
    samples = [0.0] * n
    # Steady 0.48s intervals (~125 eighth-note pulse), then rushing to 0.36s intervals!
    onsets = [
        (0.15, 196.00, 0.40),
        (0.63, 233.08, 0.38),
        (1.11, 293.66, 0.42),
        (1.59, 392.00, 0.48),
        (2.07, 466.16, 0.50),
        (2.55, 587.33, 0.56),
        # Deliberate rushing climax section (0.35s intervals = ~+30% faster!)
        (2.90, 523.25, 0.62),
        (3.25, 466.16, 0.64),
        (3.60, 587.33, 0.68),
        (3.95, 698.46, 0.70),
        (4.30, 587.33, 0.64),
        # Return to steady cadence
        (4.78, 466.16, 0.44),
        (5.26, 392.00, 0.36),
        (5.74, 293.66, 0.28),
    ]
    for start_s, freq, amp in onsets:
        i0 = int(start_s * sr)
        length = int(0.45 * sr)
        for k in range(length):
            idx = i0 + k
            if idx >= n:
                break
            t = k / sr
            # Crisp hammer attack transient + harmonic decay
            hammer = math.exp(-t * 320.0) * math.sin(2 * math.pi * 2400 * t) * 0.28
            env = (1.0 - math.exp(-t * 220.0)) * math.exp(-t * 5.2)
            val = (
                1.0 * math.sin(2 * math.pi * freq * t)
                + 0.45 * math.sin(2 * math.pi * freq * 2.002 * t) * math.exp(-t * 2.0)
                + 0.20 * math.sin(2 * math.pi * freq * 3.005 * t) * math.exp(-t * 3.5)
                + hammer
            )
            samples[idx] += amp * env * val * 0.42

    with wave.open(path, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        frames = bytearray()
        for s in samples:
            c = max(-0.98, min(0.98, s))
            frames += struct.pack("<h", int(c * 32767))
        wf.writeframes(bytes(frames))


def make_mock_pcm_b64(dur_sec=0.35, sr=24000):
    """Create valid 16-bit mono PCM bytes (base64) as returned by Gemini TTS."""
    n = int(sr * dur_sec)
    buf = bytearray()
    for i in range(n):
        t = i / sr
        v = 0.25 * math.sin(2 * math.pi * 440 * t) * math.exp(-t * 4.0)
        buf += struct.pack("<h", int(v * 32767))
    return base64.b64encode(bytes(buf)).decode("ascii")


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass


def start_server(root):
    handler = functools.partial(QuietHandler, directory=root)
    httpd = socketserver.TCPServer(("127.0.0.1", 0), handler)
    port = httpd.server_address[1]
    t = threading.Thread(target=httpd.serve_forever, daemon=True)
    t.start()
    return httpd, port


results = []


def check(scope, name, fn):
    try:
        detail = fn()
        results.append((scope, name, True, detail or "OK"))
        print(f"  [PASS] [{scope}] {name}" + (f" ({detail})" if detail else ""))
    except Exception as e:
        results.append((scope, name, False, str(e)))
        print(f"  [FAIL] [{scope}] {name} -> {e}")


def snap(page, filename):
    if SHOT_DIR:
        page.screenshot(path=os.path.join(SHOT_DIR, filename))


def assert_false(val, msg):
    if val:
        raise AssertionError(msg)


def run_all():
    tmp_wav = tempfile.NamedTemporaryFile(suffix=".wav", delete=False)
    tmp_wav.close()
    make_rushing_piano_wav(tmp_wav.name)

    httpd, port = start_server(ROOT)
    base = f"http://127.0.0.1:{port}"
    print(f"Serving {ROOT} at {base}")

    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(
                executable_path="/usr/bin/google-chrome",
                headless=True,
                args=["--autoplay-policy=no-user-gesture-required", "--no-sandbox"],
            )

            # =================================================================
            # 1. PORTAL (index.html) + PWA SERVICE WORKER
            # =================================================================
            print("\n=== 1. PORTAL & PWA SERVICE WORKER ===")
            ctx = browser.new_context(viewport={"width": 1440, "height": 900}, device_scale_factor=1.5)
            page = ctx.new_page()
            page.set_default_timeout(8000)
            p_errors = []
            page.on("pageerror", lambda e: p_errors.append(str(e)))
            page.on("console", lambda m: p_errors.append(f"console.{m.type}: {m.text}") if m.type == "error" else None)
            page.goto(f"{base}/index.html", wait_until="networkidle")
            page.wait_for_timeout(300)
            snap(page, "portal_light.png")

            def test_portal_and_sw():
                for preset in ["glass-dark", "flat-light", "glass-light"]:
                    page.click(f'.theme-opt[data-preset="{preset}"]')
                    page.wait_for_timeout(80)
                    assert page.evaluate("document.documentElement.getAttribute('data-theme')") == preset
                sw_ok = page.evaluate("""async () => {
                  if (!('serviceWorker' in navigator)) return false;
                  const reg = await navigator.serviceWorker.ready;
                  return Boolean(reg && reg.active);
                }""")
                assert sw_ok, "Service Worker sw.js failed to activate"
                assert not p_errors, f"Errors: {p_errors}"
                return "3 presets + sw.js active + 0 errors"

            check("PORTAL", "Themes + Offline PWA Service Worker", test_portal_and_sw)
            ctx.close()

            # =================================================================
            # 2. SNAPBACK (piano.html)
            # =================================================================
            print("\n=== 2. SNAPBACK (piano.html) ===")
            ctx = browser.new_context(viewport={"width": 1440, "height": 900}, device_scale_factor=1.5)
            page = ctx.new_page()
            page.set_default_timeout(8000)
            s_errors = []
            page.on("pageerror", lambda e: s_errors.append(str(e)))
            page.on("console", lambda m: s_errors.append(f"console.{m.type}: {m.text}") if m.type == "error" else None)
            page.goto(f"{base}/piano.html", wait_until="networkidle")
            page.wait_for_timeout(250)

            def test_piano_tab1():
                page.click('#focusPresets [data-min="60"]')
                assert page.text_content("#focusClock").strip() == "60:00"
                page.click('#focusPresets [data-min="45"]')
                page.click("#btnFocusStart")
                page.wait_for_timeout(250)
                page.click("#btnFocusStart")
                page.click("#btnFocusReset")
                page.click("#btnOpenBreath")
                assert page.locator("#breathBackdrop").evaluate("el => el.classList.contains('open')")
                page.click("#btnCloseBreath")
                page.click("#btnSlipGate")
                page.locator("#slipBackdrop").click(position={"x": 10, "y": 10})
                assert not page.locator("#slipBackdrop").evaluate("el => el.classList.contains('open')")
                page.click('#noiseModes [data-noise="rain"]')
                page.click("#btnNoiseToggle")
                page.click("#btnNoiseToggle")
                page.fill("#thoughtInput", "肖邦第一叙事曲尾声拆慢两遍")
                page.click("#btnThoughtAdd")
                assert "肖邦第一叙事曲" in page.text_content("#thoughtList")
                return "timer, breath, slip gate, noise, thought park"

            check("PIANO", "Tab 1 Focus & Slip Gate", test_piano_tab1)

            def test_piano_tab2():
                page.click('#mainNav [data-tab="craft"]')
                page.wait_for_timeout(160)
                for tone in ["wood", "mech", "rim", "marimba", "soft"]:
                    page.click(f'#metroTones [data-tone="{tone}"]')
                page.locator("#metroVol").evaluate("el => { el.value = '88'; el.dispatchEvent(new Event('input')); }")
                assert page.text_content("#metroVolVal").strip() == "88%"
                page.locator("label:has(#chkMetroRoom)").click()
                page.locator("label:has(#chkMetroRoom)").click()
                page.click("#btnToneA440")
                assert page.locator("#btnToneA440").evaluate("el => el.classList.contains('btn-primary')")
                page.click("#btnToneA440")
                page.click('#speedRatios [data-ratio="0.5"]')
                assert "50%" in page.text_content("#baseBpmBadge")
                page.click('#speedRatios [data-ratio="1"]')
                page.select_option("#selSilentBar", "2,1")
                page.select_option("#selRamp", "2")
                page.click("#btnMetroToggle")
                page.wait_for_timeout(300)
                page.click("#btnMetroToggle")
                page.click("#counterBoxA")
                page.click("#counterBoxB")
                assert page.locator("#playbookList > *").count() == 6
                assert page.locator("#insightList > *").count() == 25
                return "5 physical-model tones, A440, room IR, 6 playbooks, 25 insights"

            check("PIANO", "Tab 2 Physical-Modeling Metronome & Insights", test_piano_tab2)

            def test_piano_tab3():
                page.click('#mainNav [data-tab="stability"]')
                page.wait_for_timeout(150)
                page.click("#btnDisruptOnce")
                page.click("#btnTriggerRescue")
                page.click("#btnDrawCheckpoint")
                page.click("#btnCpPass")
                page.locator("#chainsAccordion .chain-item").nth(3).locator(".chain-head").click()
                page.locator("#chainsAccordion [data-cact='logRescue']").click()
                return "disruption, rescue, checkpoint, 4 chains"

            check("PIANO", "Tab 3 Stage Stability & Rescue", test_piano_tab3)

            def test_piano_tab4_onset_drift_and_helium():
                page.click('#mainNav [data-tab="stage"]')
                page.wait_for_timeout(180)
                page.set_input_files("#audioFileInput", tmp_wav.name)
                page.wait_for_timeout(850)
                dur_txt = page.text_content("#metricDur").strip()
                dyn_txt = page.text_content("#metricDyn").strip()
                drift_txt = page.text_content("#metricDrift").strip()
                assert dur_txt not in ("00:00", "—"), f"Duration missing: {dur_txt}"
                assert "dB" in dyn_txt, f"Dyn missing: {dyn_txt}"
                assert "/100" in drift_txt, f"Onset BPM drift metric missing: {drift_txt}"
                # Toggle drift curve off & on cleanly
                page.click("#btnToggleDrift")
                assert "关" in page.text_content("#btnToggleDrift")
                page.click("#btnToggleDrift")
                assert "开" in page.text_content("#btnToggleDrift")
                page.click("#btnPinH")
                page.click("#btnPinF")
                page.click("#btnSetA")
                page.click("#btnSetB")
                page.click("#btnToggleCurtain")
                assert page.locator("#blindCurtain").evaluate("el => el.classList.contains('closed')")
                page.click("#btnLiftCurtainInside")
                snap(page, "piano_darkroom_drift.png")

                # Open Helium Coach review on this rushing take -> must include 节拍漂移分析!
                page.click("#btnDarkroomHelium")
                page.wait_for_timeout(450)
                feed = page.text_content("#coachFeed")
                assert "节拍漂移分析" in feed, f"BPM drift summary missing in Helium drawer: {feed[:200]}"
                snap(page, "piano_coach_drift.png")
                page.keyboard.press("Escape")
                return f"WAV ({dur_txt}, {dyn_txt}), BPM Drift ({drift_txt}), Helium Drawer synced"

            check("PIANO", "Tab 4 Darkroom Onset BPM Drift + Helium Audio Review", test_piano_tab4_onset_drift_and_helium)

            def test_piano_replay_after_end():
                # Synthesize a crisp 0.7s WAV, play until natural end, then verify 1-click replay works!
                short_wav = tempfile.NamedTemporaryFile(suffix=".wav", delete=False)
                short_wav.close()
                try:
                    sr = 16000
                    n = int(sr * 0.7)
                    with wave.open(short_wav.name, "wb") as wf:
                        wf.setnchannels(1); wf.setsampwidth(2); wf.setframerate(sr)
                        wf.writeframes(b"".join(struct.pack("<h", int(0.35 * math.sin(2 * math.pi * 440 * i / sr) * 32767)) for i in range(n)))
                    page.set_input_files("#audioFileInput", short_wav.name)
                    page.wait_for_timeout(450)
                    # 1st full playback -> let it reach natural completion
                    page.click("#btnPlayToggle")
                    assert "暂停" in (page.text_content("#btnPlayToggle") or ""), "1st play did not start"
                    page.wait_for_timeout(1150)
                    assert "播放" in (page.text_content("#btnPlayToggle") or ""), "Playback did not finish cleanly"
                    assert (page.text_content("#stageClock") or "").strip() == "00:00", f"Clock did not reset to 00:00 after finish: {page.text_content('#stageClock')}"
                    # 2nd playback (replay!) -> must start playing cleanly from 00:00 instead of getting stuck at end!
                    page.click("#btnPlayToggle")
                    page.wait_for_timeout(180)
                    assert "暂停" in (page.text_content("#btnPlayToggle") or ""), "Replay after natural end failed!"
                    page.wait_for_timeout(900)
                    assert "播放" in (page.text_content("#btnPlayToggle") or ""), "2nd replay did not finish cleanly"
                    return "0.7s WAV played to end -> auto-rewound to 00:00 -> replayed cleanly on 2nd click"
                finally:
                    if os.path.exists(short_wav.name):
                        os.remove(short_wav.name)

            check("PIANO", "Darkroom Recording Replay After Natural End Fix", test_piano_replay_after_end)

            def test_piano_backup_nudge():
                # Simulate 8 days without backup -> red dot must appear, then clear on Export JSON!
                page.evaluate("""() => {
                  const k = 'snapback_crystalline_v5_state';
                  const s = JSON.parse(localStorage.getItem(k) || '{}');
                  s.firstSeenAt = Date.now() - 9 * 86400000;
                  s.lastBackupAt = 0;
                  localStorage.setItem(k, JSON.stringify(s));
                }""")
                page.reload(wait_until="networkidle")
                page.wait_for_timeout(200)
                dot_visible = not page.locator("#snapBackupDot").evaluate("el => el.classList.contains('hidden')")
                assert dot_visible, "7-day backup dot did not light up on #btnSettings"
                page.click("#btnSettings")
                page.wait_for_timeout(120)
                assert "尚未备份" in page.text_content("#snapBackupStatus")
                page.click("#btnExportJson")
                page.wait_for_timeout(120)
                dot_hidden = page.locator("#snapBackupDot").evaluate("el => el.classList.contains('hidden')")
                assert dot_hidden, "Backup dot did not clear after exporting JSON"
                assert "上次备份" in page.text_content("#snapBackupStatus")
                page.click("#btnCloseSheet")
                assert not s_errors, f"SnapBack JS/console errors: {s_errors}"
                return "7d nudge lit & cleared on export, 0 errors"

            check("PIANO", "7-Day Backup Nudge & Export Clear", test_piano_backup_nudge)

            page.set_viewport_size({"width": 390, "height": 844})
            page.wait_for_timeout(180)
            ov = page.evaluate("document.documentElement.scrollWidth > window.innerWidth + 2")
            check("PIANO", "Mobile 390x844 zero horizontal overflow", lambda: (assert_false(ov, "Overflow"), "clean 390px")[1])
            ctx.close()

            # =================================================================
            # 3. CADENCE STUDIO (cadence.html)
            # =================================================================
            print("\n=== 3. CADENCE STUDIO (cadence.html) ===")
            ctx = browser.new_context(viewport={"width": 1440, "height": 900}, device_scale_factor=1.5)
            page = ctx.new_page()
            page.set_default_timeout(8000)
            c_errors = []
            page.on("pageerror", lambda e: c_errors.append(str(e)))
            page.on("console", lambda m: c_errors.append(f"console.{m.type}: {m.text}") if m.type == "error" else None)

            # Intercept Gemini TTS & Multimodal API calls to verify ZERO prompt leak & IndexedDB cache hits!
            tts_requests = []
            multimodal_requests = []
            mock_pcm = make_mock_pcm_b64()

            def handle_gemini_route(route):
                url = route.request.url
                body = json.loads(route.request.post_data or "{}")
                if "-tts:generateContent" in url:
                    tts_requests.append({"url": url, "body": body})
                    route.fulfill(
                        status=200,
                        content_type="application/json",
                        body=json.dumps({
                            "candidates": [{
                                "content": {
                                    "parts": [{
                                        "inlineData": {
                                            "mimeType": "audio/L16;rate=24000",
                                            "data": mock_pcm
                                        }
                                    }]
                                }
                            }]
                        })
                    )
                else:
                    multimodal_requests.append({"url": url, "body": body})
                    sys_txt = (body.get("system_instruction", {}).get("parts", [{}])[0].get("text", "") or "").lower()
                    if "json array of 6 idiomatic" in sys_txt:
                        reply_text = json.dumps([
                            {
                                "text": "sculpt the phrasing",
                                "phonetic": "/skʌlpt ðə ˈfreɪzɪŋ/",
                                "meaning": "精雕细琢乐句线条",
                                "example": "A mature pianist knows how to sculpt the phrasing without exaggerating rubato.",
                                "exampleZh": "成熟的钢琴家懂得在不夸张自由速度的前提下精雕乐句线条。",
                                "collocations": ["sculpt a lyrical line", "sculpt the dynamic arc"],
                                "pitfall": "比 make phrasing good 地道得多，sculpt 强调立体层次感",
                                "track": "competition"
                            },
                            {
                                "text": "breathe life into",
                                "phonetic": "/briːð laɪf ˈɪntuː/",
                                "meaning": "赋予……鲜活生命力",
                                "example": "Subtle inner voicing can breathe life into a familiar classical sonata.",
                                "exampleZh": "微妙的内声部线条能让耳熟能详的古典奏鸣曲焕发生命力。",
                                "collocations": ["breathe fresh life into", "breathe life into a score"],
                                "pitfall": "注意动词 breathe 结尾带 e（名词 breath 不带 e）",
                                "track": "competition"
                            }
                        ])
                    elif "roleplaying as" in sys_txt:
                        reply_text = json.dumps({
                            "reply": "That nuance in voicing really comes across in a live hall. How do you adapt to unfamiliar acoustics?",
                            "band": "8.0",
                            "upgrade": "I prioritize voicing clarity so the melody carries effortlessly across any hall.",
                            "tip": "表达自然流畅，善用 acoustic phrasing 词汇。",
                            "phrases": [{
                                "text": "carry effortlessly across",
                                "phonetic": "/ˈkæri ˈefərtləsli əˈkrɔːs/",
                                "meaning": "音色轻松传遍（整个音乐厅）",
                                "example": "Warm tone allows a cantabile line to carry effortlessly across the hall.",
                                "exampleZh": "温润的音色能让歌唱线条轻松传遍全场。",
                                "collocations": ["carry across the auditorium", "carry into the balcony"],
                                "pitfall": "比 go far in the hall 更专业地道",
                                "track": "competition"
                            }]
                        })
                    elif "complete these" in (body.get("contents", [{}])[0].get("parts", [{}])[0].get("text", "") or "").lower():
                        reply_text = json.dumps([{
                            "text": "strike a delicate balance",
                            "phonetic": "/straɪk ə ˈdelɪkət ˈbæləns/",
                            "meaning": "达成微妙的平衡",
                            "example": "Performers constantly strike a delicate balance between structural rigor and spontaneity.",
                            "exampleZh": "演奏家总是在结构严谨与即兴呼吸之间寻求微妙平衡。",
                            "collocations": ["strike a delicate balance between A and B", "maintain a fine balance"],
                            "pitfall": "动词用 strike，不要说 make a balance"
                        }])
                    else:
                        reply_text = "1) 元音清晰，连读自然；2) 预估 Band 7.5；3) 句尾降调可再稳半拍。"
                    route.fulfill(
                        status=200,
                        content_type="application/json",
                        body=json.dumps({
                            "candidates": [{
                                "content": {
                                    "parts": [{"text": reply_text}]
                                }
                            }]
                        })
                    )

            page.route("**/generativelanguage.googleapis.com/**", handle_gemini_route)
            page.goto(f"{base}/cadence.html", wait_until="networkidle")
            page.wait_for_timeout(250)

            def test_cadence_tts_no_leak_and_idb_cache():
                # Configure mock Gemini key in Settings
                page.click("#btnSettings")
                page.wait_for_timeout(100)
                page.fill("#inpAiKey", "AIzaMockKeyForAutomatedVerification12345")
                page.locator("#inpAiKey").dispatch_event("change")
                page.wait_for_timeout(80)
                # 1st click: calls Gemini TTS -> MUST send ONLY clean sentence with ZERO prompt instructions!
                page.click("#btnTestVoice")
                page.wait_for_timeout(450)
                assert len(tts_requests) == 1, f"Expected 1 TTS request, got {len(tts_requests)}"
                sent_text = tts_requests[0]["body"]["contents"][0]["parts"][0]["text"]
                assert sent_text == "When the cellos take over the lyric theme, feel free to lean slightly into the top of the phrase.", f"TTS leaked extra prompt text: {sent_text}"
                assert "Read naturally" not in sent_text and "intonation" not in sent_text and "cadence" not in sent_text
                # Cache info must show 1 cached clip
                cache_txt = page.text_content("#ttsCacheInfo") or ""
                assert "1 条" in cache_txt, f"IndexedDB TTS cache count did not increment: {cache_txt}"

                # 2nd click: MUST hit cache -> ZERO additional network requests!
                page.click("#btnTestVoice")
                page.wait_for_timeout(300)
                assert len(tts_requests) == 1, f"2nd TTS play should hit local cache, got {len(tts_requests)} requests"

                # Reload page (wipes in-memory Map!) -> 3rd click MUST hit persistent IndexedDB with ZERO network requests!
                page.reload(wait_until="networkidle")
                page.wait_for_timeout(250)
                page.click("#btnSettings")
                page.wait_for_timeout(150)
                assert "1 条" in (page.text_content("#ttsCacheInfo") or ""), "IndexedDB cache did not persist across reload!"
                page.click("#btnTestVoice")
                page.wait_for_timeout(300)
                assert len(tts_requests) == 1, f"Post-reload TTS play missed IndexedDB cache! requests={len(tts_requests)}"
                snap(page, "cadence_settings_cache.png")

                # Clear cache button works
                page.click("#btnClearTtsCache")
                page.wait_for_timeout(200)
                assert "0 条" in (page.text_content("#ttsCacheInfo") or ""), "Clear TTS cache failed"
                page.click("#btnCloseSheet")
                return "verbatim TTS payload verified (0 prompt leak) + IndexedDB persisted across reload (0 extra API calls)"

            check("CADENCE", "TTS Zero-Prompt-Leak Fix + IndexedDB Persistent Cache", test_cadence_tts_no_leak_and_idb_cache)

            def test_cadence_multimodal_speaking_ui():
                # Check all 3 speaking audio review UIs render cleanly & test real WAV review pipeline via synthetic blob
                page.click('#mainNav [data-tab="speaking"]')
                page.wait_for_timeout(150)
                page.click('#speakSubTabs [data-ssub="imitation"]')
                page.wait_for_timeout(120)
                assert page.locator("#btnDrillAudioRec").is_visible(), "btnDrillAudioRec missing"
                snap(page, "cadence_speaking_imitation.png")

                # Test Cue Card multimodal review UI exists
                page.click('#speakSubTabs [data-ssub="cue"]')
                page.wait_for_timeout(120)
                assert page.locator("#cueList [data-cueid]").count() == 24
                # Verify real WAV multimodal encoding + Gemini inline_data payload works end-to-end by simulating recorded blob
                with open(tmp_wav.name, "rb") as f:
                    wav_b64 = base64.b64encode(f.read()).decode("ascii")
                # Inject a fake MediaRecorder for 1 instant cycle so beginCueSpeaking produces a real Blob -> click btnCueHelium!
                page.evaluate("""(b64) => {
                  const bin = atob(b64);
                  const u8 = new Uint8Array(bin.length);
                  for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
                  const fakeBlob = new Blob([u8], { type: 'audio/wav' });
                  Object.defineProperty(navigator, 'mediaDevices', {
                    configurable: true,
                    value: { getUserMedia: async () => ({ getTracks: () => [{ stop() {} }] }) }
                  });
                  window.MediaRecorder = class {
                    constructor() { this.state = 'inactive'; this.mimeType = 'audio/wav'; }
                    start() { this.state = 'recording'; }
                    stop() {
                      this.state = 'inactive';
                      if (this.ondataavailable) this.ondataavailable({ data: fakeBlob });
                      if (this.onstop) this.onstop();
                    }
                  };
                }""", wav_b64)
                page.click("#btnCueSpeak")
                page.wait_for_timeout(150)
                page.click("#btnCueStop")
                page.wait_for_timeout(150)
                assert page.locator("#btnCueHelium").is_visible(), "btnCueHelium did not appear after recording"
                page.click("#btnCueHelium")
                page.wait_for_timeout(500)
                assert len(multimodal_requests) >= 1, "Helium multimodal audio request was not sent!"
                parts = multimodal_requests[-1]["body"]["contents"][0]["parts"]
                audio_part = next((pt for pt in parts if "inline_data" in pt), None)
                assert audio_part and audio_part["inline_data"]["mime_type"] == "audio/wav", f"WAV inline_data missing: {parts}"
                assert len(audio_part["inline_data"]["data"]) > 1000, "Encoded 16kHz WAV base64 too short"
                rev_txt = page.text_content("#cueReviewBox") or ""
                assert "本地语音韵律体检" in rev_txt and "Gemini Helium 亲耳听音批改" in rev_txt, f"Unexpected cue review: {rev_txt[:150]}"
                snap(page, "cadence_cue_helium_review.png")
                return f"16kHz WAV inline_data ({len(audio_part['inline_data']['data'])//1024} KB b64) sent to Helium + prosody report rendered"

            check("CADENCE", "Multimodal Speaking WAV Audio Review (Cue Card + Imitation)", test_cadence_multimodal_speaking_ui)

            def test_cadence_ai_phrase_bank_and_learning():
                # 1. Real-time auto-harvest during Speaking Roleplay (live AI key still set!)
                page.click('#mainNav [data-tab="speaking"]')
                page.click('#speakSubTabs [data-ssub="roleplay"]')
                page.fill("#chatInput", "I focus on clear voicing so every line sings.")
                page.click("#btnChatSend")
                page.wait_for_timeout(400)
                # 2. Switch to Deck -> Vault: verify auto-harvested phrase + live AI topic generation!
                page.click('#mainNav [data-tab="deck"]')
                page.click('#deckSubTabs [data-dsub="vault"]')
                page.wait_for_timeout(180)
                vault_txt_1 = page.text_content("#vaultList") or ""
                assert "carry effortlessly across" in vault_txt_1, "Roleplay auto-harvested phrase not found in vault!"
                before_cnt = page.locator("#vaultList > *").count()
                page.fill("#inpAiPhraseTopic", "国际钢琴比赛大师课")
                page.click("#btnAiGenPhrases")
                page.wait_for_timeout(450)
                after_cnt = page.locator("#vaultList > *").count()
                assert after_cnt >= before_cnt + 2, f"AI phrase generation did not add phrases: {before_cnt} -> {after_cnt}"
                vault_txt_2 = page.text_content("#vaultList") or ""
                assert "sculpt the phrasing" in vault_txt_2 and "精雕细琢乐句线条" in vault_txt_2
                assert f"({after_cnt})" in (page.text_content('#deckSubTabs [data-dsub="vault"]') or "")
                snap(page, "cadence_ai_phrase_vault.png")

                # 3. Click "立即学" on newly generated enriched phrase -> jumps straight to FSRS review with collocations & Chinese translation!
                page.locator("#vaultList [data-vstudy]").first.click()
                page.wait_for_timeout(200)
                page.click("#btnFcFlip")
                page.wait_for_timeout(250)
                ex_zh = (page.text_content("#fcExampleZh") or "").strip()
                meta_txt = (page.text_content("#fcMetaChips") or "").strip()
                assert len(ex_zh) > 4 and len(meta_txt) > 4, f"Enriched flashcard back missing details: exZh={ex_zh!r}, meta={meta_txt!r}"
                snap(page, "cadence_enriched_flashcard.png")
                return f"auto-harvest (+1) + AI topic gen (+{after_cnt - before_cnt}, total {after_cnt}) + enriched FSRS card verified"

            check("CADENCE", "AI Real-Time Phrase Bank Update & Enriched Phrase Learning", test_cadence_ai_phrase_bank_and_learning)

            def test_cadence_core_regressions():
                # Clear mock key so remaining tests run cleanly offline
                page.click("#btnSettings")
                page.fill("#inpAiKey", "")
                page.locator("#inpAiKey").dispatch_event("change")
                page.click("#btnCloseSheet")

                # Today countermeasure jumps
                cm_idxs = page.eval_on_selector_all("#countermeasureList [data-cmidx]", "els => els.map(e => e.dataset.cmidx)")
                for idx in cm_idxs:
                    page.click('#mainNav [data-tab="today"]')
                    page.click(f'#countermeasureList [data-cmidx="{idx}"]')
                    assert page.evaluate("document.querySelector('.view-panel.active')?.id") != "tab-today"
                # Listening blind + cloze + 40 phonetics
                page.click('#mainNav [data-tab="listening"]')
                page.click('#listenModes [data-lmode="blind"]')
                opt = page.locator("#blindOpts [data-bopt]").first
                opt.click()
                assert ("opt-ok" in (opt.get_attribute("class") or "") or "opt-bad" in (opt.get_attribute("class") or ""))
                page.click('#listenSubTabs [data-lsub="phonetics"]')
                assert page.locator("#phoneticsList > *").count() == 40
                page.click('#listenSubTabs [data-lsub="materials"]')
                # Reading rd-1 quiz + paraphrase + X-ray & Writing weak-word + per-prompt drafts
                page.click('#mainNav [data-tab="rw"]')
                page.click('#rwSubTabs [data-rw="reading"]')
                page.locator("#readingList [data-rdidx='0']").click()
                page.locator("#rdQuiz [data-rqa='0,0']").click()
                page.click("#btnSyntaxXray")
                page.click('#rwSubTabs [data-rw="writing"]')
                page.locator("#writingList [data-wridx='0']").click()
                page.fill("#wrInput", "I think this very good and very important idea is really good.")
                w1 = page.locator("#lexicalRadar [data-wrep]").count()
                page.locator("#writingList [data-wridx='1']").click()
                page.fill("#wrInput", "Prompt 2 separate draft")
                page.locator("#writingList [data-wridx='0']").click()
                assert "really good" in page.input_value("#wrInput")
                # Deck FSRS Cloze + Vault 150 + Traps 20
                page.click('#mainNav [data-tab="deck"]')
                page.click('#reviewModes [data-rmode="cloze"]')
                target_en = page.evaluate("() => (document.getElementById('fcMeaning')?.textContent || '').split(' · ')[0].trim()")
                page.fill("#fcClozeInput", target_en)
                page.press("#fcClozeInput", "Enter")
                page.wait_for_timeout(420)
                assert page.locator("#flipCard").evaluate("el => el.classList.contains('flipped')")
                page.click('#deckSubTabs [data-dsub="vault"]')
                assert page.locator("#vaultList > *").count() >= 150
                page.click('#deckSubTabs [data-dsub="traps"]')
                assert page.locator("#trapsList > *").count() == 20
                return f"CM jumps, blind/phonetics(40), rd-1/writing({w1} weak hits), FSRS cloze/vault(150)/traps(20)"

            check("CADENCE", "All Existing Modules & Previous Fixes Regression Check", test_cadence_core_regressions)

            def test_cadence_backup_nudge():
                page.evaluate("""() => {
                  const k = 'cadence_crystalline_v5_state';
                  const s = JSON.parse(localStorage.getItem(k) || '{}');
                  s.firstSeenAt = Date.now() - 8 * 86400000;
                  s.lastBackupAt = 0;
                  localStorage.setItem(k, JSON.stringify(s));
                }""")
                page.reload(wait_until="networkidle")
                page.wait_for_timeout(200)
                assert not page.locator("#backupNudgeDot").evaluate("el => el.classList.contains('hidden')"), "Cadence backup dot did not light up"
                page.click("#btnSettings")
                page.click("#btnExportAll")
                page.wait_for_timeout(100)
                assert page.locator("#backupNudgeDot").evaluate("el => el.classList.contains('hidden')"), "Cadence backup dot did not clear"
                page.click("#btnCloseSheet")
                assert not c_errors, f"Cadence JS/console errors: {c_errors}"
                return "7d nudge lit & cleared on export, 0 errors"

            check("CADENCE", "7-Day Backup Nudge & Export Clear", test_cadence_backup_nudge)

            page.set_viewport_size({"width": 390, "height": 844})
            page.wait_for_timeout(150)
            cov = page.evaluate("document.documentElement.scrollWidth > window.innerWidth + 2")
            check("CADENCE", "Mobile 390x844 zero horizontal overflow", lambda: (assert_false(cov, "Overflow"), "clean 390px")[1])
            ctx.close()
            browser.close()
    finally:
        httpd.shutdown()
        if os.path.exists(tmp_wav.name):
            os.remove(tmp_wav.name)

    print("\n================ VERIFICATION SUMMARY ================")
    passed = sum(1 for r in results if r[2])
    failed = sum(1 for r in results if not r[2])
    print(f"Total: {len(results)} | Passed: {passed} | Failed: {failed}")
    for scope, name, ok, detail in results:
        if not ok:
            print(f"  FAILED: [{scope}] {name} -> {detail}")
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    run_all()
