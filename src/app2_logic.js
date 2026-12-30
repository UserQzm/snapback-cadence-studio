    // ===================================================================
    // MERGED FULL EXPANDED CORPUS (100% Original + Expanded High-Value Data)
    // ===================================================================
    const ALL_MATERIALS = [...DEFAULT_MATERIALS, ...EXTRA_MATERIALS_COMP, ...EXTRA_MATERIALS_EXAMS];
    const ALL_PHONETICS = [
      ...PHONETICS_DRILLS.map(d => ({ cat: '辅元连读', ...d })),
      ...EXTRA_PHONETICS
    ];
    const ALL_SCENARIOS = [...SCENARIOS, ...EXTRA_SCENARIOS];
    const ALL_UPGRADES = [...UPGRADE_DRILLS, ...EXTRA_UPGRADES];
    const ALL_CUE_CARDS = [...CUE_CARDS, ...EXTRA_CUE_CARDS];
    const ALL_READINGS = [...READING_PASSAGES, ...EXTRA_READINGS];
    const ALL_WRITINGS = [...WRITING_PROMPTS, ...EXTRA_WRITINGS];
    const ALL_PHRASES = [
      ...DEFAULT_PHRASEBOOK,
      ...EXTRA_PHRASES_RAW.map((row, idx) => ({
        id: 'ph-x-' + (idx + 1),
        text: row[0], phonetic: row[1], meaning: row[2], example: row[3], track: row[4],
        stability: 1, reps: 0, dueAt: nowInit + ((idx % 7) - 1) * DAY, status: 'new'
      }))
    ];

    // ===================================================================
    // STATE, MIGRATION & STORAGE
    // ===================================================================
    const STORAGE_KEY = 'cadence_crystalline_v5_state';
    const LEGACY_KEYS = ['cadence_liquid_v4_state', 'cadence_editorial_v3_state', 'cadence_studio_v2_state'];

    const todayKey = () => {
      const d = new Date();
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    };

    function freshState() {
      return {
        theme: 'glass-light',
        track: 'competition',
        activeTab: 'today',
        materials: ALL_MATERIALS.map(m => ({ ...m })),
        phrases: ALL_PHRASES.map(p => ({ ...p })),
        scores: { listen: 72, speak: 66, read: 75, write: 70 },
        dailyDate: todayKey(),
        daily: { listen: 0, speak: 0, rw: 0, deck: 0 },
        upgradeDrafts: {},
        writingDrafts: {},
        showZh: true,
        ttsEngine: 'auto',
        geminiVoice: 'Kore',
        voiceName: '',
        aiProvider: 'gemini-helium',
        aiKey: '',
        aiModel: 'gemini-helium',
        aiBaseUrl: '',
        thinkingLevel: 'medium',
        autoHarvestPhrases: true,
        firstSeenAt: Date.now(),
        lastBackupAt: 0
      };
    }

    function loadState() {
      const base = freshState();
      try {
        let raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) {
          for (const k of LEGACY_KEYS) { const v = localStorage.getItem(k); if (v) { raw = v; break; } }
        }
        if (raw) {
          const p = JSON.parse(raw);
          const m = { ...base, ...p };
          if (m.theme === 'light') m.theme = 'glass-light';
          if (m.theme === 'dark') m.theme = 'glass-dark';
          // Ensure newly expanded corpus items are merged into older saved states
          const existingMatIds = new Set((m.materials || []).map(x => x.id));
          ALL_MATERIALS.forEach(x => { if (!existingMatIds.has(x.id)) m.materials.push({ ...x }); });
          const existingPhTexts = new Set((m.phrases || []).map(x => String(x.text || '').toLowerCase()));
          ALL_PHRASES.forEach(x => { if (!existingPhTexts.has(x.text.toLowerCase())) m.phrases.push({ ...x }); });
          if (!m.scores) m.scores = base.scores;
          if (!m.daily || m.dailyDate !== todayKey()) { m.daily = { listen: 0, speak: 0, rw: 0, deck: 0 }; m.dailyDate = todayKey(); }
          if (!m.upgradeDrafts) m.upgradeDrafts = {};
          if (!m.writingDrafts) m.writingDrafts = {};
          if (typeof m.showZh !== 'boolean') m.showZh = true;
          if (typeof m.autoHarvestPhrases !== 'boolean') m.autoHarvestPhrases = true;
          if (!m.firstSeenAt) m.firstSeenAt = Date.now();
          if (typeof m.lastBackupAt !== 'number') m.lastBackupAt = 0;
          return m;
        }
      } catch (e) {}
      return base;
    }

    let state = loadState();
    function saveState() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {} }

    const $ = id => document.getElementById(id);
    const esc = s => String(s ?? '').replace(/[&<>"']/g, m => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[m]));
    const fmtSec = s => `${String(Math.floor(Math.max(0, s) / 60)).padStart(2, '0')}:${String(Math.floor(Math.max(0, s) % 60)).padStart(2, '0')}`;
    let toastT = null;
    function showToast(msg) {
      const el = $('toast'); el.textContent = msg; el.classList.add('show');
      clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 2700);
    }

    // ===================================================================
    // REAL GEMINI HELIUM API + OPENAI-COMPATIBLE ENGINE (Not a Stub!)
    // ===================================================================
    function hasLiveAi() {
      return state.aiProvider !== 'local' && Boolean((state.aiKey || '').trim());
    }
    function updateEngineBadge() {
      const el = $('aiEnginePill'), tb = $('tutorModeBadge');
      if (hasLiveAi()) {
        const name = state.aiProvider === 'gemini-helium' ? (state.aiModel || 'gemini-helium') : (state.aiModel || 'OpenAI');
        el.textContent = `Helium · 已连`;
        tb.textContent = `已接入 ${name}（支持深度教学、实时追问与作文逐句升格）`;
      } else {
        el.textContent = 'Helium 助教';
        tb.textContent = '本地 17 条规则模式（设置中填免费 Google AI Studio Key 即刻解锁 Helium）';
      }
      $('ttsBadge').textContent = (state.ttsEngine !== 'browser' && state.aiProvider === 'gemini-helium' && state.aiKey)
        ? `神经人声 · ${state.geminiVoice}` : '精选自然人声';
    }

    async function callByokAi(systemPrompt, userPrompt, temp = 0.6, audioPart = null) {
      const key = (state.aiKey || '').trim();
      if (!key || state.aiProvider === 'local') return null;

      if (state.aiProvider === 'gemini-helium') {
        const model = (state.aiModel || 'gemini-helium').trim();
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
        const parts = [{ text: userPrompt }];
        if (audioPart && audioPart.data) parts.push({ inline_data: audioPart });
        const sendReq = async (includeThinking) => {
          const genCfg = { temperature: temp, maxOutputTokens: audioPart ? 1600 : 1200 };
          if (includeThinking) genCfg.thinkingConfig = { thinkingLevel: state.thinkingLevel || 'medium' };
          return fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
            body: JSON.stringify({
              system_instruction: { parts: [{ text: systemPrompt }] },
              contents: [{ role: 'user', parts }],
              generationConfig: genCfg
            })
          });
        };
        let res = await sendReq(true);
        if (!res.ok && res.status === 400) {
          const errTxt = await res.text().catch(() => '');
          if (/thinking/i.test(errTxt)) res = await sendReq(false);
          else throw new Error(`Helium API 400: ${errTxt.slice(0, 140)}`);
        }
        if (!res.ok) {
          const errTxt = await res.text().catch(() => '');
          throw new Error(`Helium API ${res.status}: ${errTxt.slice(0, 140)}`);
        }
        const data = await res.json();
        const text = (data.candidates?.[0]?.content?.parts || []).filter(p => !p.thought).map(p => p.text || '').join('').trim();
        if (!text) throw new Error('Empty response from Gemini Helium');
        return text;
      } else {
        const base = (state.aiBaseUrl || 'https://api.openai.com/v1').replace(/\/$/, '');
        const model = (state.aiModel || 'gpt-4o-mini').trim();
        const res = await fetch(`${base}/chat/completions`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${key}` },
          body: JSON.stringify({
            model, temperature: temp,
            messages: [{ role: 'system', content: systemPrompt }, { role: 'user', content: userPrompt }]
          })
        });
        if (!res.ok) throw new Error(`API ${res.status}`);
        const data = await res.json();
        return data.choices?.[0]?.message?.content?.trim() || '';
      }
    }

    $('btnTestApi').addEventListener('click', async () => {
      if (!hasLiveAi()) { $('apiTestStatus').textContent = '请先粘贴 API Key'; return; }
      $('apiTestStatus').textContent = '连接测试中…';
      $('apiTestStatus').style.color = 'var(--ink-2)';
      const t0 = performance.now();
      try {
        const reply = await callByokAi('Reply with exactly: OK', 'Ping', 0.1);
        const ms = Math.round(performance.now() - t0);
        $('apiTestStatus').textContent = `连接成功 (${ms}ms)`;
        $('apiTestStatus').style.color = 'var(--green)';
        updateEngineBadge();
        showToast(`API 连接成功：${reply.slice(0, 24)}`);
      } catch (err) {
        $('apiTestStatus').textContent = '失败：' + err.message.slice(0, 56);
        $('apiTestStatus').style.color = 'var(--coral)';
      }
    });

    $('btnSyncSnapKey')?.addEventListener('click', () => {
      try {
        const raw = localStorage.getItem('snapback_crystalline_v5_state');
        if (!raw) return showToast('未在同域浏览器找到回神 SnapBack 的已存 Key');
        const snap = JSON.parse(raw);
        if (!snap?.aiKey) return showToast('回神 SnapBack 中尚未填写 API Key');
        state.aiProvider = snap.aiProvider || 'gemini-helium';
        state.aiKey = snap.aiKey;
        state.aiModel = snap.aiModel || 'gemini-helium';
        state.aiBaseUrl = snap.aiBaseUrl || '';
        state.thinkingLevel = snap.thinkingLevel || 'medium';
        $('selAiProvider').value = state.aiProvider;
        $('inpAiKey').value = state.aiKey;
        $('inpAiModel').value = state.aiModel;
        $('inpAiBase').value = state.aiBaseUrl;
        $('selThinking').value = state.thinkingLevel;
        saveState(); updateEngineBadge(); loadVoices();
        showToast('已从回神 SnapBack 同步 Helium API 配置');
      } catch (e) { showToast('读取同步失败'); }
    });

    // ===================================================================
    // 3-TIER NATURAL HUMAN VOICE ENGINE + INDEXEDDB ZERO-LATENCY CACHE
    // (Clean verbatim TTS input — NEVER leaks prompt instructions aloud!)
    // ===================================================================
    const TTS_IDB_NAME = 'cadence_tts_cache_db';
    const TTS_IDB_STORE = 'clips';
    const TTS_MAX_CLIPS = 300;
    let curatedVoices = [];
    const ttsAudioCache = new Map();
    let activeAudioPlayer = null;
    let listenStepTimer = null;

    function openTtsDb() {
      return new Promise((resolve, reject) => {
        if (!('indexedDB' in window)) return reject(new Error('no idb'));
        const req = indexedDB.open(TTS_IDB_NAME, 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(TTS_IDB_STORE)) db.createObjectStore(TTS_IDB_STORE, { keyPath: 'key' });
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
    }
    async function ttsIdbGet(key) {
      try {
        const db = await openTtsDb();
        return await new Promise(resolve => {
          const tx = db.transaction(TTS_IDB_STORE, 'readonly');
          const r = tx.objectStore(TTS_IDB_STORE).get(key);
          r.onsuccess = () => resolve(r.result?.blob || null);
          r.onerror = () => resolve(null);
        });
      } catch (e) { return null; }
    }
    async function ttsIdbPut(key, blob) {
      try {
        const db = await openTtsDb();
        await new Promise((resolve, reject) => {
          const tx = db.transaction(TTS_IDB_STORE, 'readwrite');
          tx.objectStore(TTS_IDB_STORE).put({ key, blob, createdAt: Date.now() });
          tx.oncomplete = resolve; tx.onerror = reject;
        });
        // Prune oldest clips if cache exceeds cap
        const tx2 = db.transaction(TTS_IDB_STORE, 'readwrite');
        const store = tx2.objectStore(TTS_IDB_STORE);
        const allReq = store.getAll();
        allReq.onsuccess = () => {
          const rows = allReq.result || [];
          if (rows.length > TTS_MAX_CLIPS) {
            rows.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
            rows.slice(0, rows.length - TTS_MAX_CLIPS).forEach(r => store.delete(r.key));
          }
        };
        refreshTtsCacheInfo();
      } catch (e) {}
    }
    async function ttsIdbCount() {
      try {
        const db = await openTtsDb();
        return await new Promise(resolve => {
          const tx = db.transaction(TTS_IDB_STORE, 'readonly');
          const r = tx.objectStore(TTS_IDB_STORE).count();
          r.onsuccess = () => resolve(r.result || 0);
          r.onerror = () => resolve(0);
        });
      } catch (e) { return 0; }
    }
    async function ttsIdbClear() {
      ttsAudioCache.forEach(url => { try { URL.revokeObjectURL(url); } catch (e) {} });
      ttsAudioCache.clear();
      try {
        const db = await openTtsDb();
        await new Promise(resolve => {
          const tx = db.transaction(TTS_IDB_STORE, 'readwrite');
          tx.objectStore(TTS_IDB_STORE).clear();
          tx.oncomplete = resolve; tx.onerror = resolve;
        });
      } catch (e) {}
      refreshTtsCacheInfo();
    }
    async function refreshTtsCacheInfo() {
      const cnt = await ttsIdbCount();
      if ($('ttsCacheInfo')) $('ttsCacheInfo').textContent = `本地真声缓存：${cnt} 条 · 二次播放零延迟、零额度且离线可用`;
    }
    $('btnClearTtsCache')?.addEventListener('click', async () => {
      await ttsIdbClear();
      showToast('已清理本地 TTS 真声音频缓存');
    });

    function scoreVoiceNaturalness(v) {
      const n = (v.name || '').toLowerCase();
      let sc = 0;
      if (/natural|neural|premium|enhanced|online/.test(n)) sc += 50;
      if (/aria|jenny|guy|sonia|ryan|samantha|ava|zoe|daniel|serena|martha|karen/.test(n)) sc += 30;
      if (/google us english|google uk english/.test(n)) sc += 25;
      if (/en-us|en-gb/i.test(v.lang)) sc += 10;
      if (/compact|espeak|festival|robot/i.test(n)) sc -= 40;
      return sc;
    }

    function loadVoices() {
      if (!('speechSynthesis' in window)) {
        $('voiceCountLabel').textContent = '支持接入 Gemini 神经真人声';
        return;
      }
      const allEn = (window.speechSynthesis.getVoices() || []).filter(v => /^en/i.test(v.lang));
      // Keep ONLY top 4 genuinely most natural voices instead of cluttering with 40 robotic voices
      curatedVoices = allEn.sort((a, b) => scoreVoiceNaturalness(b) - scoreVoiceNaturalness(a)).slice(0, 4);
      const sel = $('selVoice');
      if (sel) {
        sel.innerHTML = curatedVoices.length
          ? curatedVoices.map(v => `<option value="${esc(v.name)}">${esc(v.name)} (${esc(v.lang)})</option>`).join('')
          : '<option value="">系统默认英语自然音色</option>';
        if (state.voiceName && curatedVoices.some(v => v.name === state.voiceName)) sel.value = state.voiceName;
      }
      $('voiceCountLabel').textContent = hasLiveAi() && state.aiProvider === 'gemini-helium'
        ? `Gemini 神经真人声 (${state.geminiVoice}) 就绪 · 已开启本地缓存`
        : (curatedVoices.length ? `已自动优选 ${curatedVoices.length} 个高自然度人声` : '精选人声就绪');
    }
    if ('speechSynthesis' in window) window.speechSynthesis.onvoiceschanged = loadVoices;

    function pcmBase64ToWavBlob(b64, mimeType = '') {
      const bin = atob(b64);
      const u8 = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
      // If already encoded WAV/MP3/OGG/MP4 container, serve directly
      if (bin.slice(0, 4) === 'RIFF' || /audio\/(wav|mpeg|mp3|ogg|mp4|webm)/i.test(mimeType)) {
        return new Blob([u8], { type: mimeType || 'audio/wav' });
      }
      const rateMatch = String(mimeType || '').match(/rate=(\d+)/i);
      const sampleRate = rateMatch ? Number(rateMatch[1]) : 24000;
      const pcmLen = u8.length;
      const ab = new ArrayBuffer(44 + pcmLen);
      const dv = new DataView(ab);
      const ws = (o, s) => { for (let i = 0; i < s.length; i++) dv.setUint8(o + i, s.charCodeAt(i)); };
      ws(0, 'RIFF'); dv.setUint32(4, 36 + pcmLen, true); ws(8, 'WAVE'); ws(12, 'fmt ');
      dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true);
      dv.setUint32(24, sampleRate, true); dv.setUint32(28, sampleRate * 2, true);
      dv.setUint16(32, 2, true); dv.setUint16(34, 16, true); ws(36, 'data'); dv.setUint32(40, pcmLen, true);
      new Uint8Array(ab, 44).set(u8);
      return new Blob([ab], { type: 'audio/wav' });
    }

    async function fetchGeminiTtsUrl(text) {
      const voice = state.geminiVoice || 'Kore';
      const cleanText = String(text || '').replace(/\s+/g, ' ').trim();
      if (!cleanText) return null;
      const cacheKey = `${voice}::${cleanText}`;

      // Tier A: Instant in-memory hit
      if (ttsAudioCache.has(cacheKey)) {
        return { url: ttsAudioCache.get(cacheKey), cached: true };
      }
      // Tier B: Persistent IndexedDB hit (works offline & saves API quota!)
      const idbBlob = await ttsIdbGet(cacheKey);
      if (idbBlob) {
        const url = URL.createObjectURL(idbBlob);
        ttsAudioCache.set(cacheKey, url);
        return { url, cached: true };
      }

      const key = (state.aiKey || '').trim();
      if (!key) return null;
      // Send ONLY the clean verbatim target text — NEVER prepend style prompt text that TTS would read aloud!
      const models = ['gemini-2.5-flash-preview-tts', 'gemini-2.5-pro-preview-tts'];
      for (const m of models) {
        try {
          const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
            body: JSON.stringify({
              contents: [{ parts: [{ text: cleanText }] }],
              generationConfig: {
                responseModalities: ['AUDIO'],
                speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } } }
              }
            })
          });
          if (!res.ok) continue;
          const data = await res.json();
          const part = (data.candidates?.[0]?.content?.parts || []).find(p => p.inlineData?.data);
          if (part?.inlineData?.data) {
            const blob = pcmBase64ToWavBlob(part.inlineData.data, part.inlineData.mimeType || '');
            const url = URL.createObjectURL(blob);
            ttsAudioCache.set(cacheKey, url);
            ttsIdbPut(cacheKey, blob);
            return { url, cached: false };
          }
        } catch (e) {}
      }
      return null;
    }

    function stopSpeak() {
      clearTimeout(listenStepTimer); listenStepTimer = null;
      if (activeAudioPlayer) { try { activeAudioPlayer.pause(); activeAudioPlayer = null; } catch (e) {} }
      if ('speechSynthesis' in window) try { window.speechSynthesis.cancel(); } catch (e) {}
    }

    async function speakEn(text, rate = 0.96, onEnd = null) {
      stopSpeak();
      const clean = String(text || '').replace(/\s+/g, ' ').trim();
      if (!clean) { if (onEnd) onEnd(); return; }

      // Tier 1: Studio Gemini Neural TTS (checks local IndexedDB cache first — works offline if cached!)
      const allowGeminiTts = state.ttsEngine !== 'browser';
      if (allowGeminiTts && (state.aiProvider === 'gemini-helium' || ttsAudioCache.size > 0)) {
        const hit = await fetchGeminiTtsUrl(clean);
        if (hit?.url) {
          if ($('ttsBadge')) $('ttsBadge').textContent = hit.cached ? `缓存真声 · ${state.geminiVoice}` : `神经人声 · ${state.geminiVoice}`;
          activeAudioPlayer = new Audio(hit.url);
          activeAudioPlayer.playbackRate = Math.max(0.65, Math.min(1.4, rate));
          activeAudioPlayer.onended = () => { activeAudioPlayer = null; if (onEnd) onEnd(); };
          activeAudioPlayer.onerror = () => { activeAudioPlayer = null; if (onEnd) onEnd(); };
          activeAudioPlayer.play().catch(() => { if (onEnd) onEnd(); });
          return;
        }
      }

      // Tier 2: Curated Natural OS Speech Synthesis with smooth prosody pacing
      if (!('speechSynthesis' in window)) { if (onEnd) onEnd(); return; }
      const u = new SpeechSynthesisUtterance(clean);
      u.lang = 'en-US';
      u.rate = rate;
      u.pitch = 1.0;
      const picked = curatedVoices.find(v => v.name === state.voiceName) || curatedVoices[0];
      if (picked) u.voice = picked;
      let done = false;
      const finish = () => { if (!done) { done = true; if (onEnd) onEnd(); } };
      u.onend = finish;
      u.onerror = finish;
      window.speechSynthesis.speak(u);
    }

    // ===================================================================
    // SHARED MULTIMODAL 16kHz WAV ENCODER & REAL PRONUNCIATION REVIEWER
    // (Reuses SnapBack's compact WAV channel so Helium hears real English!)
    // ===================================================================
    let speakAudioCtx = null;
    function getSpeakAudioCtx() {
      if (!speakAudioCtx) speakAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (speakAudioCtx.state === 'suspended') speakAudioCtx.resume().catch(() => {});
      return speakAudioCtx;
    }

    function encodeMono16kWavBase64(buf, maxSec = 75) {
      const targetSr = 16000;
      const dur = Math.min(buf.duration, maxSec);
      const outLen = Math.max(1, Math.floor(dur * targetSr));
      const ratio = buf.sampleRate / targetSr;
      const numCh = buf.numberOfChannels;
      const chs = Array.from({ length: numCh }, (_, c) => buf.getChannelData(c));
      const mono = new Float32Array(outLen);
      let peak = 0.0001;
      for (let i = 0; i < outLen; i++) {
        const pos = i * ratio;
        const i0 = Math.min(buf.length - 1, Math.floor(pos));
        const i1 = Math.min(buf.length - 1, i0 + 1);
        const frac = pos - i0;
        let sum = 0;
        for (let c = 0; c < numCh; c++) sum += chs[c][i0] * (1 - frac) + chs[c][i1] * frac;
        const v = sum / numCh;
        mono[i] = v;
        if (Math.abs(v) > peak) peak = Math.abs(v);
      }
      const normGain = Math.min(6, 0.90 / peak);
      const ab = new ArrayBuffer(44 + outLen * 2);
      const dv = new DataView(ab);
      const ws = (o, s) => { for (let i = 0; i < s.length; i++) dv.setUint8(o + i, s.charCodeAt(i)); };
      ws(0, 'RIFF'); dv.setUint32(4, 36 + outLen * 2, true); ws(8, 'WAVE'); ws(12, 'fmt ');
      dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true);
      dv.setUint32(24, targetSr, true); dv.setUint32(28, targetSr * 2, true);
      dv.setUint16(32, 2, true); dv.setUint16(34, 16, true); ws(36, 'data'); dv.setUint32(40, outLen * 2, true);
      let off = 44;
      for (let i = 0; i < outLen; i++) {
        const s = Math.max(-1, Math.min(1, mono[i] * normGain));
        dv.setInt16(off, s < 0 ? s * 0x8000 : s * 0x7fff, true);
        off += 2;
      }
      const bytes = new Uint8Array(ab);
      let bin = '';
      for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
      return { base64: btoa(bin), durSec: dur, sizeKb: Math.round(bytes.length / 1024) };
    }

    function analyzeEnglishSpeechLocal(buf, targetText = '') {
      const ch = buf.getChannelData(0), sr = buf.sampleRate, dur = buf.duration;
      const win = Math.max(1, Math.floor(sr * 0.04)); // 40ms frames
      const frames = Math.floor(ch.length / win);
      const rmsArr = [];
      let peak = 0, sq = 0;
      for (let f = 0; f < frames; f++) {
        let s2 = 0;
        for (let i = f * win; i < (f + 1) * win; i++) { const v = ch[i]; s2 += v * v; if (Math.abs(v) > peak) peak = Math.abs(v); }
        const r = Math.sqrt(s2 / win);
        rmsArr.push(r); sq += r * r;
      }
      const meanRms = Math.sqrt(sq / Math.max(1, frames));
      const peakDb = peak > 0 ? 20 * Math.log10(peak) : -90;
      const rmsDb = meanRms > 0 ? 20 * Math.log10(meanRms) : -90;
      const stressContrastDb = Math.max(0, peakDb - rmsDb);
      const thr = Math.max(0.012, meanRms * 0.34);
      let activeFrames = 0, pauses = 0, inPause = false, curPause = 0, bursts = 0, prevUp = false;
      for (let f = 0; f < frames; f++) {
        const isActive = rmsArr[f] > thr;
        if (isActive) {
          activeFrames++;
          if (inPause && curPause >= 6) pauses++; // >= 240ms noticeable pause
          inPause = false; curPause = 0;
        } else {
          inPause = true; curPause++;
        }
        if (f > 0) {
          const rising = rmsArr[f] > rmsArr[f - 1] * 1.35 && rmsArr[f] > thr * 1.4;
          if (rising && !prevUp) bursts++;
          prevUp = rising;
        }
      }
      const activePct = Math.round((activeFrames / Math.max(1, frames)) * 100);
      const burstsPerSec = (bursts / Math.max(0.5, dur)).toFixed(1);
      const targetWords = String(targetText || '').trim().split(/\s+/).filter(Boolean).length;
      const estWpm = targetWords >= 4 && dur >= 1.2 ? Math.round((targetWords / dur) * 60) : null;
      return { dur, peakDb, rmsDb, stressContrastDb, activePct, pauses, burstsPerSec, estWpm };
    }

    async function reviewSpokenAudio({ blob, targetBoxId, modeLabel, targetText = '', extraContext = '' }) {
      const box = $(targetBoxId);
      if (!box) return;
      if (!blob) return showToast('请先完成一段真实录音');
      box.classList.remove('hidden');
      box.textContent = '正在本地提取语音声学特征（重音起伏、气口停顿与语速）…';

      let buf;
      try {
        buf = await getSpeakAudioCtx().decodeAudioData(await blob.arrayBuffer());
      } catch (e) {
        box.textContent = '录音解码失败，请重新录制一次（建议使用 Chrome / Safari 标准麦克风）。';
        return;
      }

      const st = analyzeEnglishSpeechLocal(buf, targetText);
      const localSummary = [
        `【本地语音韵律体检 · ${modeLabel}】`,
        `· 时长 ${st.dur.toFixed(1)}s | 发声占比 ${st.activePct}% | 明显气口/停顿 ${st.pauses} 处 | 音节能量脉冲 ${st.burstsPerSec}/s`,
        `· 重音动态反差 ${st.stressContrastDb.toFixed(1)} dB` + (st.estWpm ? ` | 按目标句估算语速约 ${st.estWpm} WPM` : '')
      ].join('\n');

      if (hasLiveAi() && state.aiProvider === 'gemini-helium') {
        try {
          const wav = encodeMono16kWavBase64(buf, 85);
          box.textContent = `${localSummary}\n\n正在将 ${wav.durSec.toFixed(1)}s 真声 WAV（${wav.sizeKb} KB）发送给 Gemini Helium 亲耳聆听并点评发音、连读与语调…`;
          const sys = 'You are an elite English pronunciation, prosody, and IELTS/competition speaking coach. You are directly listening to the user\'s real spoken audio WAV. Respond in concise, structured Chinese with exact English phonetic examples (IPA or linking underscores). Evaluate: 1) 元音/辅音清晰度与易混音; 2) 连读、弱读与失去爆破; 3) 句子重音起伏与语调; 4) 流利度、停顿节奏与预估口语档位(Band); 5) 立刻能改好的 2 处具体抓手。Never fabricate words the user did not say.';
          const prompt = `训练模式：${modeLabel}\n${targetText ? `参考目标句/题干：${targetText}\n` : ''}${extraContext ? `补充背景：${extraContext}\n` : ''}\n本地声学预检：\n${localSummary}\n\n请直接聆听附带音频并给出精准发音与表达批改：`;
          const reply = await callByokAi(sys, prompt, 0.45, { mime_type: 'audio/wav', data: wav.base64 });
          box.textContent = `${localSummary}\n\n【Gemini Helium 亲耳听音批改】\n${reply}`;
          state.daily.speak = (state.daily.speak || 0) + 1;
          state.scores.speak = Math.min(99, state.scores.speak + 1);
          saveState();
          return;
        } catch (err) {
          box.textContent = `${localSummary}\n\nHelium 多模态听音暂不可用（${err.message}），已切换本地韵律诊断：\n` + buildLocalSpeechTips(st, targetText);
          return;
        }
      }

      box.textContent = `${localSummary}\n\n【本地发音节奏建议】\n${buildLocalSpeechTips(st, targetText)}\n\n提示：在右上角设置中粘贴免费 Google AI Studio Key（gemini-helium），即可让 Helium 真正亲耳聆听你的发音、连读、弱读与语调！`;
    }

    function buildLocalSpeechTips(st, targetText = '') {
      const tips = [];
      if (st.stressContrastDb < 9.5) tips.push('1. 重音起伏偏平（动态反差 < 9.5 dB）：英语是重音计时语言，实词（名词/动词/形容词）要加重拉长，功能词（to/of/for/the）要明显弱读轻带。');
      else tips.push('1. 重音反差健康（>= 9.5 dB）：句子具备清晰的强弱起伏，可重点打磨句尾降调或升调的收束感。');
      if (st.activePct < 55 || st.pauses >= 4) tips.push(`2. 停顿偏多（发声占比 ${st.activePct}%，停顿 ${st.pauses} 处）：尝试按“意群（chunk）”一口气连读 4–6 个词，再在逗号/连接词处自然换气。`);
      else if (st.activePct > 88 && st.dur > 4) tips.push('2. 全程较紧凑、气口偏少：关键转折词前留出 0.3 秒微停顿，会比一口气赶完更有母语者的从容感。');
      else tips.push('2. 语流连贯度良好，呼吸气口分布自然。');
      if (st.estWpm) {
        if (st.estWpm > 175) tips.push(`3. 估算语速偏快（~${st.estWpm} WPM）：容易吞掉尾音和连读，建议压到 135–155 WPM 让每个辅元连读落稳。`);
        else if (st.estWpm < 105) tips.push(`3. 估算语速偏慢（~${st.estWpm} WPM）：逐词朗读感略强，试着把相邻的“辅音+元音”词连成一个整体念出来。`);
        else tips.push(`3. 语速落在实际面试/演讲的黄金区间（~${st.estWpm} WPM）。`);
      } else if (targetText) {
        tips.push('3. 建议对照原声再录一遍，重点听自己是否把弱读介词与连读滑音带出来了。');
      }
      return tips.join('\n');
    }

    $('btnTestVoice').addEventListener('click', () => {
      speakEn('When the cellos take over the lyric theme, feel free to lean slightly into the top of the phrase.', 0.96);
      showToast('正在试听自然连读示范');
    });

    // ===================================================================
    // NAVIGATION & 3-MODE CRYSTALLINE THEME
    // ===================================================================
    const THEMES = ['glass-light', 'glass-dark', 'flat-light'];
    const THEME_META = { 'glass-light': { lbl: '透玻', ico: '#i-layers' }, 'glass-dark': { lbl: '暗玻', ico: '#i-moon' }, 'flat-light': { lbl: '扁平', ico: '#i-sun' } };
    function applyTheme(t) {
      const valid = THEMES.includes(t) ? t : 'glass-light';
      state.theme = valid;
      document.documentElement.setAttribute('data-theme', valid);
      $('themeLabel').textContent = THEME_META[valid].lbl;
      $('themeIco').querySelector('use').setAttribute('href', THEME_META[valid].ico);
      $('themeSegSheet').querySelectorAll('.seg-btn').forEach(b => b.classList.toggle('active', b.dataset.th === valid));
      saveState();
      if (state.activeTab === 'today') drawRadar();
    }
    $('btnTheme').addEventListener('click', () => {
      const next = THEMES[(THEMES.indexOf(state.theme) + 1) % THEMES.length];
      applyTheme(next);
      showToast(`已切换材质：${next === 'glass-light' ? '晨雾透玻' : next === 'glass-dark' ? '曜石暗玻' : '苹果极简扁平'}`);
    });
    $('themeSegSheet').addEventListener('click', e => { const b = e.target.closest('.seg-btn'); if (b) applyTheme(b.dataset.th); });

    function positionNavThumb() {
      const nav = $('mainNav'), thumb = $('navThumb'), active = nav.querySelector('.nav-btn.active');
      if (!active || !thumb) return;
      const nr = nav.getBoundingClientRect(), ar = active.getBoundingClientRect();
      thumb.style.width = `${ar.width}px`; thumb.style.transform = `translateX(${ar.left - nr.left}px)`;
    }
    function switchTab(tab) {
      if (state.activeTab === 'listening' && tab !== 'listening') {
        playingAll = false; stopSpeak();
        $('btnTrPlay').innerHTML = `<svg class="ico ico-sm"><use href="#i-play"/></svg>`;
        try { $('attachedAudioEl').pause(); } catch (e) {}
      }
      state.activeTab = tab;
      document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
      document.querySelectorAll('.view-panel').forEach(p => p.classList.toggle('active', p.id === `tab-${tab}`));
      requestAnimationFrame(positionNavThumb); saveState();
      if (tab === 'today') renderToday();
      if (tab === 'listening') renderListening();
      if (tab === 'speaking') renderSpeaking();
      if (tab === 'rw') renderRW();
      if (tab === 'deck') renderDeck();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    document.querySelectorAll('.nav-btn').forEach(b => b.addEventListener('click', () => switchTab(b.dataset.tab)));
    window.addEventListener('resize', positionNavThumb);

    $('globalTrackSel').addEventListener('change', e => {
      state.track = e.target.value; saveState(); renderToday();
      if (state.activeTab === 'listening') renderListening();
      if (state.activeTab === 'speaking') renderSpeaking();
      showToast(`已切换赛道：${TRACK_META[state.track]?.short || state.track}`);
    });

    // Settings Sheet & Helium AI Tutor Drawer
    $('btnSettings').addEventListener('click', () => { loadVoices(); $('sheetBackdrop').classList.add('open'); });
    $('btnTodayApi').addEventListener('click', () => { loadVoices(); $('sheetBackdrop').classList.add('open'); });
    $('btnCloseSheet').addEventListener('click', () => $('sheetBackdrop').classList.remove('open'));
    $('sheetBackdrop').addEventListener('click', e => { if (e.target === $('sheetBackdrop')) $('sheetBackdrop').classList.remove('open'); });
    $('selTtsEngine').addEventListener('change', e => { state.ttsEngine = e.target.value; saveState(); updateEngineBadge(); });
    $('selGeminiVoice').addEventListener('change', e => { state.geminiVoice = e.target.value; saveState(); updateEngineBadge(); });
    $('selVoice').addEventListener('change', e => { state.voiceName = e.target.value; saveState(); });
    $('selAiProvider').addEventListener('change', e => {
      state.aiProvider = e.target.value;
      if (state.aiProvider === 'gemini-helium' && !state.aiModel) { state.aiModel = 'gemini-helium'; $('inpAiModel').value = 'gemini-helium'; }
      saveState(); updateEngineBadge();
    });
    $('inpAiKey').addEventListener('input', e => { state.aiKey = e.target.value.trim(); saveState(); updateEngineBadge(); });
    $('inpAiModel').addEventListener('input', e => { state.aiModel = e.target.value.trim(); saveState(); updateEngineBadge(); });
    $('inpAiBase').addEventListener('input', e => { state.aiBaseUrl = e.target.value.trim(); saveState(); });
    $('selThinking').addEventListener('change', e => { state.thinkingLevel = e.target.value; saveState(); });

    // Helium AI Tutor Drawer
    let tutorMsgs = [{ role: 'ai', text: '你好！我是你的英文学习助教。配置免费 Google AI Studio Gemini Helium Key 后即可深度解析连读、语法、雅思/六级写作与音乐英文表达；离线时我也可以提供本地技巧解答。' }];
    function renderTutor() {
      $('tutorFeed').innerHTML = tutorMsgs.map(m => `
        <div class="bubble-row ${m.role}" style="max-width:92%;">
          <div class="bubble" style="white-space:pre-wrap;">${esc(m.text)}</div>
        </div>`).join('');
      $('tutorFeed').scrollTop = $('tutorFeed').scrollHeight;
    }
    function openTutorWith(prefill = '') {
      $('tutorBackdrop').classList.add('open');
      renderTutor();
      if (prefill) { $('tutorInput').value = prefill; sendTutor(); }
    }
    async function sendTutor() {
      const q = $('tutorInput').value.trim(); if (!q) return;
      $('tutorInput').value = '';
      tutorMsgs.push({ role: 'user', text: q });
      tutorMsgs.push({ role: 'ai', text: hasLiveAi() ? 'Gemini Helium 思考中…' : '本地引擎分析中…' });
      renderTutor();
      const idx = tutorMsgs.length - 1;
      if (hasLiveAi()) {
        try {
          const ans = await callByokAi(
            'You are an elite English coach for a classical concert pianist preparing for international music competitions, IELTS Band 8+, and CET-6. Reply concisely in Chinese with natural English examples, IPA/connected speech notes when relevant, and zero fluff.',
            q, 0.55
          );
          tutorMsgs[idx].text = ans;
          if (typeof autoHarvestFromAiContext === 'function') autoHarvestFromAiContext('Helium 助教自动沉淀', `问题：${q}\n回答：${ans}`);
        } catch (err) {
          tutorMsgs[idx].text = `Helium API 调用失败（${err.message}）。请检查 Key 或网络。\n\n本地建议：重点抓取句中实词重音，功能词（to/of/for/and）弱读连滑。`;
        }
      } else {
        const localRes = evaluateSpeech(q);
        tutorMsgs[idx].text = `【本地 17 条规则模式 · 尚未配置 Helium Key】\n${localRes.tips.join('\n')}\n\n提示：点右上角设置粘贴免费 Google AI Studio API Key（gemini-helium），即可解锁完整实时 AI 解析、追问与精批！`;
      }
      renderTutor();
    }
    $('btnOpenTutor').addEventListener('click', () => openTutorWith(''));
    $('btnCloseTutor').addEventListener('click', () => $('tutorBackdrop').classList.remove('open'));
    $('tutorBackdrop').addEventListener('click', e => { if (e.target === $('tutorBackdrop')) $('tutorBackdrop').classList.remove('open'); });
    $('btnTutorSend').addEventListener('click', sendTutor);
    $('tutorInput').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendTutor(); } });
    document.querySelectorAll('[data-tquick]').forEach(b => b.addEventListener('click', () => openTutorWith(b.dataset.tquick)));

    // ===================================================================
    // TAB 1: TODAY
    // ===================================================================
    function duePhrases() { const now = Date.now(); return state.phrases.filter(p => (p.dueAt || 0) <= now); }
    function updateRings() {
      const setR = (id, circ, pct) => $(id).setAttribute('stroke-dashoffset', (circ * (1 - Math.max(0.06, Math.min(1, pct)))).toFixed(2));
      setR('ringListen', 452.39, (state.daily.listen || 0) / 3);
      setR('ringSpeak', 358.14, (state.daily.speak || 0) / 3);
      setR('ringRW', 263.89, (state.daily.rw || 0) / 2);
      setR('ringDeck', 169.65, (state.daily.deck || 0) / 8);
    }
    function drawRadar() {
      const c = $('radarCanvas'); if (!c) return;
      const ctx = c.getContext('2d'), dpr = window.devicePixelRatio || 1, w = 290, h = 250;
      c.width = w * dpr; c.height = h * dpr; ctx.scale(dpr, dpr); ctx.clearRect(0, 0, w, h);
      const dark = state.theme === 'glass-dark', cx = w / 2, cy = h / 2 + 2, maxR = 82;
      const labels = ['精听辨音', '口语输出', '深度精读', '写作升格'];
      const vals = [state.scores.listen, state.scores.speak, state.scores.read, state.scores.write].map(v => Math.max(0.15, Math.min(1, v / 100)));
      ctx.strokeStyle = dark ? 'rgba(255,255,255,0.14)' : 'rgba(13,19,30,0.12)'; ctx.lineWidth = 1;
      for (let ring = 1; ring <= 4; ring++) {
        ctx.beginPath();
        for (let i = 0; i < 4; i++) {
          const ang = -Math.PI / 2 + i * (Math.PI / 2), r = maxR * (ring / 4);
          const x = cx + Math.cos(ang) * r, y = cy + Math.sin(ang) * r;
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.closePath(); ctx.stroke();
      }
      ctx.beginPath();
      vals.forEach((v, i) => { const ang = -Math.PI / 2 + i * (Math.PI / 2), x = cx + Math.cos(ang) * maxR * v, y = cy + Math.sin(ang) * maxR * v; if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); });
      ctx.closePath();
      ctx.fillStyle = dark ? 'rgba(56,152,255,0.28)' : 'rgba(0,102,214,0.20)'; ctx.fill();
      ctx.strokeStyle = dark ? '#3898FF' : '#0066D6'; ctx.lineWidth = 2; ctx.stroke();
      ctx.font = '600 12px -apple-system, "PingFang SC", sans-serif'; ctx.textAlign = 'center';
      labels.forEach((lb, i) => {
        const ang = -Math.PI / 2 + i * (Math.PI / 2);
        const px = cx + Math.cos(ang) * maxR * vals[i], py = cy + Math.sin(ang) * maxR * vals[i];
        ctx.fillStyle = dark ? '#3898FF' : '#0066D6'; ctx.beginPath(); ctx.arc(px, py, 4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = dark ? 'rgba(246,249,255,0.88)' : 'rgba(13,19,30,0.85)';
        ctx.fillText(`${lb} ${Math.round(vals[i] * 100)}`, cx + Math.cos(ang) * (maxR + 24), cy + Math.sin(ang) * (maxR + 20) + 4);
      });
    }
    function renderToday() {
      const due = duePhrases().length;
      $('badgeDue').textContent = due;
      $('stMatCount').textContent = state.materials.length;
      $('stScenCount').textContent = ALL_SCENARIOS.length;
      $('stPhraseCount').textContent = state.phrases.length;
      $('stDueCount').textContent = due;
      $('todayTrackKicker').textContent = `${TRACK_META[state.track]?.label || '全赛道'} · 四维闭环`;
      $('globalTrackSel').value = state.track;
      updateRings(); drawRadar(); updateEngineBadge();

      const cms = COUNTERMEASURES[state.track] || COUNTERMEASURES.competition;
      $('countermeasureList').innerHTML = cms.map((c, i) => `
        <div class="inset-row inset-row-col">
          <div style="font-size:14px;font-weight:650;">${esc(c.pain)}</div>
          <div style="font-size:12.5px;color:var(--ink-2);line-height:1.5;">${esc(c.fix)}</div>
          <div><button class="btn btn-xs btn-primary" data-cmidx="${i}" type="button">${esc(c.action)} →</button></div>
        </div>`).join('');

      const steps = [
        { title: '精听辨音 · 盲听 + 逐句跟读 1 篇', sub: '提取生疏连读并一键带入语块去口语实战', tab: 'listening', tag: `${state.daily.listen || 0}/3` },
        { title: '口语输出 · 点亮目标语块或逐句跟读打分', sub: '支持 24 场景对话、60 升格与 24 张即兴题卡', tab: 'speaking', tag: `${state.daily.speak || 0}/3` },
        { title: '读写升格 · 精读同义替换 + 写作弱词雷达', sub: '18 篇深度精读与 18 篇 Band 8.5 范文对照', tab: 'rw', tag: `${state.daily.rw || 0}/2` },
        { title: `语块复习 · 清空待到期卡片 (${due} 张)`, sub: '150 条核心语块 FSRS 间隔复习 + 20 条语法避坑', tab: 'deck', tag: `${state.daily.deck || 0}/8` }
      ];
      $('todayFlowList').innerHTML = steps.map((s, i) => `
        <div class="inset-row clickable" data-gotab="${s.tab}">
          <div style="display:flex;align-items:center;gap:12px;">
            <span style="width:26px;height:26px;border-radius:50%;background:var(--glass-subtle);display:grid;place-items:center;font-size:12px;font-weight:700;">${i + 1}</span>
            <div><div style="font-size:14px;font-weight:630;">${esc(s.title)}</div><div style="font-size:12px;color:var(--ink-3);">${esc(s.sub)}</div></div>
          </div>
          <span class="tag-mini blue tabular">${s.tag}</span>
        </div>`).join('');
    }
    $('btnStartToday').addEventListener('click', () => switchTab('listening'));
    $('btnJumpDue').addEventListener('click', () => switchTab('deck'));
    $('countermeasureList').addEventListener('click', e => {
      const b = e.target.closest('[data-cmidx]'); if (!b) return;
      const cm = (COUNTERMEASURES[state.track] || [])[Number(b.dataset.cmidx)]; if (!cm?.nav) return;
      const nav = cm.nav;
      if (nav.materialId) { curMatId = nav.materialId; curSentIdx = 0; curListenSub = 'materials'; blindPickedIdx = null; blindRevealed = false; }
      if (nav.openPhonetics) { curListenSub = 'phonetics'; }
      if (nav.scenarioId) { curScId = nav.scenarioId; resetScenario(); }
      if (nav.smode) { curSpeakSub = nav.smode === 'upgrade' ? 'upgrades' : nav.smode; }
      if (nav.rwmode) { curRwSub = nav.rwmode; }
      if (nav.writeId) {
        const wIdx = ALL_WRITINGS.findIndex(w => w.id === nav.writeId);
        if (wIdx >= 0) curWrIdx = wIdx;
        curRwSub = 'writing';
      }
      if (nav.readId) {
        const rIdx = ALL_READINGS.findIndex(r => r.id === nav.readId);
        if (rIdx >= 0) curRdIdx = rIdx;
        curRwSub = 'reading';
      }
      const targetTab = (nav.tab === 'reading' || nav.tab === 'writing') ? 'rw' : nav.tab === 'phrasebook' ? 'deck' : nav.tab;
      if (nav.tab === 'reading') curRwSub = 'reading';
      if (nav.tab === 'writing') curRwSub = 'writing';
      switchTab(targetTab);
    });
    $('todayFlowList').addEventListener('click', e => { const r = e.target.closest('[data-gotab]'); if (r) switchTab(r.dataset.gotab); });

    // ===================================================================
    // TAB 2: LISTENING STUDIO (38 Lessons + Toggle Zh + Real Shadow Wave + 40 Phonetics)
    // ===================================================================
    let curMatId = state.materials[0]?.id, curSentIdx = 0, curListenMode = 'sync', curListenSub = 'materials';
    let loopSent = false, playingAll = false, blindRevealed = false, blindPickedIdx = null, phonDone = 0, activePhonCat = '全部';
    let activePopoverPhrase = null, shadowRec = null, shadowStream = null, shadowUrl = null, shadowBlob = null, shadowRaf = null, shadowCtx = null;
    const attachedAudios = {}; // { matId: objectUrl }

    function getMat() { return state.materials.find(m => m.id === curMatId) || state.materials[0]; }
    // Token-protected phrase highlighter (prevents corrupting already-inserted HTML tags)
    function highlightPhrases(text, phrases) {
      let work = String(text || '');
      const tokens = [];
      (phrases || []).forEach((p, idx) => {
        const rawNeedle = String(p.text || '').trim();
        if (!rawNeedle) return;
        const re = new RegExp(rawNeedle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
        work = work.replace(re, m => {
          const tok = `\uE000P${tokens.length}\uE001`;
          tokens.push(`<span class="phrase-hl" data-pidx="${idx}">${esc(m)}</span>`);
          return tok;
        });
      });
      let out = esc(work);
      tokens.forEach((html, i) => { out = out.replace(`\uE000P${i}\uE001`, html); });
      return out;
    }
    // Token-protected cloze builder (prevents blanks colliding with HTML attributes)
    function buildClozeLine(text, blanks) {
      let work = String(text || '');
      const tokens = [];
      (blanks || []).forEach(b => {
        const clean = String(b || '').trim();
        if (!clean) return;
        const re = new RegExp(`\\b${clean.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
        work = work.replace(re, () => {
          const tok = `\uE000C${tokens.length}\uE001`;
          tokens.push(`<input class="cloze-input" data-ans="${esc(clean)}" placeholder="___" />`);
          return tok;
        });
      });
      let out = esc(work);
      tokens.forEach((html, i) => { out = out.replace(`\uE000C${i}\uE001`, html); });
      return out;
    }

    function renderMaterialList() {
      const q = ($('matSearch').value || '').trim().toLowerCase();
      const sorted = [...state.materials]
        .filter(m => !q || m.title.toLowerCase().includes(q) || (m.subtitle || '').toLowerCase().includes(q))
        .sort((a, b) => (a.track === state.track ? -1 : 1) - (b.track === state.track ? -1 : 1));
      $('materialList').innerHTML = sorted.map(m => `
        <div class="inset-row clickable ${m.id === curMatId ? 'selected' : ''}" data-mid="${esc(m.id)}">
          <div style="min-width:0;">
            <div style="font-size:13px;font-weight:630;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(m.title)}</div>
            <div style="font-size:11px;color:var(--ink-3);margin-top:2px;">${esc(TRACK_META[m.track]?.short || m.track)} · ${esc(m.level || '')}</div>
          </div>
        </div>`).join('');
    }
    $('matSearch').addEventListener('input', renderMaterialList);

    function renderListening() {
      $('listenSubTabs').querySelectorAll('.seg-btn').forEach(b => b.classList.toggle('active', b.dataset.lsub === curListenSub));
      $('listenMaterialsPane').classList.toggle('hidden', curListenSub !== 'materials');
      $('listenPhoneticsPane').classList.toggle('hidden', curListenSub !== 'phonetics');
      if (curListenSub === 'phonetics') { renderPhonetics(); return; }

      renderMaterialList();
      const mat = getMat(); if (!mat) return;
      if (curSentIdx >= mat.sentences.length) curSentIdx = 0;
      $('matMeta').textContent = `${TRACK_META[mat.track]?.label || mat.track} · ${mat.level || ''}`;
      $('matTitle').textContent = mat.title;
      $('trLabel').textContent = `第 ${curSentIdx + 1} / ${mat.sentences.length} 句`;
      $('btnToggleZh').textContent = `中文参考：${state.showZh ? '开' : '关'}`;
      $('btnToggleZh').classList.toggle('btn-primary', state.showZh);

      const hasAtt = Boolean(attachedAudios[mat.id]);
      $('attachedAudioBadge').classList.toggle('hidden', !hasAtt);
      $('attachedAudioEl').classList.toggle('hidden', !hasAtt);
      if (hasAtt) {
        if ($('attachedAudioEl').src !== attachedAudios[mat.id]) $('attachedAudioEl').src = attachedAudios[mat.id];
      } else {
        try { $('attachedAudioEl').pause(); } catch (e) {}
      }

      $('blindQuizBox').classList.toggle('hidden', curListenMode !== 'blind');
      $('clozeActions').classList.toggle('hidden', curListenMode !== 'cloze');
      $('shadowBox').classList.toggle('hidden', curListenMode !== 'shadow');
      if (curListenMode === 'blind') {
        $('blindQ').textContent = mat.question || 'Listen carefully and choose the main idea.';
        $('blindOpts').innerHTML = (mat.options || []).map((o, i) => {
          const cls = blindPickedIdx === i ? (i === mat.answerIdx ? 'opt-ok' : 'opt-bad') : (blindRevealed && i === mat.answerIdx ? 'opt-ok' : '');
          return `<div class="inset-row clickable ${cls}" data-bopt="${i}"><span style="font-size:13.5px;">${String.fromCharCode(65 + i)}. ${esc(o)}</span></div>`;
        }).join('');
      }

      $('lyricsBox').innerHTML = mat.sentences.map((s, i) => {
        const enHtml = curListenMode === 'cloze' ? buildClozeLine(s.en, s.blanks) : highlightPhrases(s.en, s.phrases);
        const blurCls = curListenMode === 'blind' && !blindRevealed ? 'blur-blind' : '';
        return `
          <div class="lyrics-line ${i === curSentIdx ? 'active' : 'dim'}" data-sidx="${i}">
            <div class="lyrics-en ${blurCls}">${enHtml}</div>
            ${state.showZh && (curListenMode === 'sync' || curListenMode === 'shadow') ? `<div class="lyrics-zh">${esc(s.zh || '')}</div>` : ''}
            ${s.phonetic && curListenMode !== 'blind' ? `<div class="lyrics-phon">${esc(s.phonetic)}</div>` : ''}
          </div>`;
      }).join('');
    }

    function playCurrentSent() {
      const mat = getMat(); if (!mat) return;
      const sent = mat.sentences[curSentIdx]; if (!sent) return;
      const speed = Number($('selSpeed').value) || 0.96;
      $('btnTrPlay').innerHTML = `<svg class="ico ico-sm"><use href="#i-pause"/></svg>`;
      playingAll = true;
      speakEn(sent.en, speed, () => {
        if (!playingAll) return;
        if (loopSent) {
          listenStepTimer = setTimeout(() => { if (playingAll) playCurrentSent(); }, 360);
          return;
        }
        const gapMs = curListenMode === 'shadow' ? (Number($('selShadowGap').value) || 2500) : 380;
        if (curSentIdx < mat.sentences.length - 1) {
          listenStepTimer = setTimeout(() => {
            if (!playingAll) return;
            curSentIdx++;
            renderListening();
            $('lyricsBox').querySelector('.lyrics-line.active')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            playCurrentSent();
          }, gapMs);
          return;
        }
        playingAll = false; $('btnTrPlay').innerHTML = `<svg class="ico ico-sm"><use href="#i-play"/></svg>`;
        state.daily.listen = (state.daily.listen || 0) + 1; state.scores.listen = Math.min(99, state.scores.listen + 1); saveState();
      });
    }

    $('btnToggleZh').addEventListener('click', () => { state.showZh = !state.showZh; saveState(); renderListening(); });
    $('btnJumpSpeakWithPhrases').addEventListener('click', () => {
      const mat = getMat();
      const collected = [];
      (mat?.sentences || []).forEach(s => (s.phrases || []).forEach(p => collected.push(p.text)));
      if (collected.length) activeMissions = collected.slice(0, 3).map(t => ({ text: t, hit: false }));
      curSpeakSub = 'roleplay'; switchTab('speaking'); renderMissionChips();
      showToast('已将本篇核心语块装填为口语强制输出任务');
    });
    $('btnAttachAudio').addEventListener('click', () => $('attachAudioInput').click());
    $('attachAudioInput').addEventListener('change', e => {
      const f = e.target.files?.[0]; if (!f) return;
      const mat = getMat(); if (!mat) return;
      attachedAudios[mat.id] = URL.createObjectURL(f);
      renderListening(); showToast(`已为本篇绑定真实音频：${f.name}`); e.target.value = '';
    });
    $('btnAskHeliumListen').addEventListener('click', () => {
      const sent = getMat()?.sentences?.[curSentIdx];
      if (!sent) return;
      openTutorWith(`请详细拆解下面这句英语的连读、弱读、重音节奏以及 1 个高级替换表达：\n"${sent.en}"`);
    });

    $('listenSubTabs').addEventListener('click', e => {
      const b = e.target.closest('.seg-btn'); if (!b) return;
      stopSpeak(); playingAll = false; $('btnTrPlay').innerHTML = `<svg class="ico ico-sm"><use href="#i-play"/></svg>`;
      curListenSub = b.dataset.lsub; renderListening();
    });
    $('listenModes').addEventListener('click', e => {
      const b = e.target.closest('.seg-btn'); if (!b) return;
      stopSpeak(); playingAll = false; $('btnTrPlay').innerHTML = `<svg class="ico ico-sm"><use href="#i-play"/></svg>`;
      $('listenModes').querySelectorAll('.seg-btn').forEach(x => x.classList.remove('active'));
      b.classList.add('active'); curListenMode = b.dataset.lmode; blindRevealed = false; blindPickedIdx = null;
      $('blindFeedback').textContent = ''; renderListening();
    });
    $('materialList').addEventListener('click', e => {
      const r = e.target.closest('[data-mid]'); if (!r) return;
      stopSpeak(); playingAll = false; $('btnTrPlay').innerHTML = `<svg class="ico ico-sm"><use href="#i-play"/></svg>`;
      try { $('attachedAudioEl').pause(); } catch (err) {}
      curMatId = r.dataset.mid; curSentIdx = 0; blindRevealed = false; blindPickedIdx = null;
      $('blindFeedback').textContent = ''; renderListening();
    });
    $('lyricsBox').addEventListener('click', e => {
      if (e.target.classList.contains('cloze-input')) return;
      const ph = e.target.closest('.phrase-hl'), line = e.target.closest('[data-sidx]');
      if (ph && line) { const s = getMat().sentences[Number(line.dataset.sidx)]; const p = s.phrases?.[Number(ph.dataset.pidx)]; if (p) openPhrasePopover(p, s.en); return; }
      if (line) { stopSpeak(); curSentIdx = Number(line.dataset.sidx); renderListening(); playCurrentSent(); }
    });
    $('blindOpts').addEventListener('click', e => {
      const r = e.target.closest('[data-bopt]'); if (!r) return;
      const idx = Number(r.dataset.bopt);
      blindPickedIdx = idx;
      const ok = idx === getMat().answerIdx;
      $('blindFeedback').textContent = ok ? '判断正确！已为你揭晓原文' : '再听一遍抓关键词';
      $('blindFeedback').style.color = ok ? 'var(--green)' : 'var(--coral)';
      if (ok) { blindRevealed = true; state.daily.listen = (state.daily.listen || 0) + 1; saveState(); }
      renderListening();
    });
    $('btnRevealBlind').addEventListener('click', () => { blindRevealed = !blindRevealed; renderListening(); });
    $('btnTrPlay').addEventListener('click', () => { if (playingAll) { playingAll = false; stopSpeak(); $('btnTrPlay').innerHTML = `<svg class="ico ico-sm"><use href="#i-play"/></svg>`; } else playCurrentSent(); });
    $('btnTrPrev').addEventListener('click', () => { stopSpeak(); curSentIdx = Math.max(0, curSentIdx - 1); renderListening(); playCurrentSent(); });
    $('btnTrNext').addEventListener('click', () => { stopSpeak(); curSentIdx = Math.min(getMat().sentences.length - 1, curSentIdx + 1); renderListening(); playCurrentSent(); });
    $('btnTrLoop').addEventListener('click', () => { loopSent = !loopSent; $('btnTrLoop').classList.toggle('btn-primary', loopSent); showToast(loopSent ? '单句循环开' : '单句循环关'); });

    $('btnCheckCloze').addEventListener('click', () => {
      const inputs = [...$('lyricsBox').querySelectorAll('.cloze-input')]; let ok = 0;
      inputs.forEach(inp => { const r = inp.value.trim().toLowerCase() === inp.dataset.ans.toLowerCase(); inp.classList.toggle('ok', r); inp.classList.toggle('bad', !r); if (r) ok++; });
      $('clozeScore').textContent = `正确 ${ok} / ${inputs.length}`;
    });
    $('btnHintCloze').addEventListener('click', () => { $('lyricsBox').querySelectorAll('.cloze-input').forEach(inp => { if (!inp.value.trim()) inp.value = inp.dataset.ans.slice(0, 1); }); });
    $('btnHarvestCloze').addEventListener('click', () => {
      let added = 0;
      $('lyricsBox').querySelectorAll('.cloze-input.bad').forEach(inp => {
        const txt = inp.dataset.ans;
        if (txt && !state.phrases.some(p => p.text.toLowerCase() === txt.toLowerCase())) {
          state.phrases.unshift({ id: 'ph_' + Date.now() + added, text: txt, phonetic: '', meaning: '精听错词（待补释义）', example: getMat().title, track: state.track, stability: 1, reps: 0, dueAt: Date.now() - 1000, status: 'new' });
          added++;
        }
      });
      saveState(); showToast(added ? `已收录 ${added} 个错词至语块库` : '没有新的错词');
    });

    // Real AnalyserNode Live Waveform for Shadowing (Restored!)
    function drawShadowWave(analyser) {
      const c = $('shadowWave'); if (!c) return;
      const dpr = window.devicePixelRatio || 1, w = c.clientWidth || 500, h = c.clientHeight || 54;
      c.width = w * dpr; c.height = h * dpr; const ctx = c.getContext('2d'); ctx.scale(dpr, dpr);
      const data = new Uint8Array(analyser.frequencyBinCount);
      const loop = () => {
        if (!shadowRec || shadowRec.state !== 'recording') { ctx.clearRect(0, 0, w, h); return; }
        analyser.getByteTimeDomainData(data); ctx.clearRect(0, 0, w, h);
        ctx.strokeStyle = state.theme === 'glass-dark' ? '#3898FF' : '#0066D6';
        ctx.lineWidth = 2; ctx.beginPath();
        const slice = w / data.length;
        for (let i = 0; i < data.length; i++) {
          const v = (data[i] - 128) / 128, y = h / 2 + v * (h * 0.44);
          if (i === 0) ctx.moveTo(0, y); else ctx.lineTo(i * slice, y);
        }
        ctx.stroke();
        shadowRaf = requestAnimationFrame(loop);
      };
      shadowRaf = requestAnimationFrame(loop);
    }
    $('btnShadowRec').addEventListener('click', async () => {
      if (shadowRec && shadowRec.state === 'recording') {
        shadowRec.stop(); shadowStream?.getTracks().forEach(t => t.stop()); cancelAnimationFrame(shadowRaf);
        $('btnShadowRec').innerHTML = `<svg class="ico ico-sm"><use href="#i-mic"/></svg><span>录跟读并看声波</span>`;
        return;
      }
      if (!navigator.mediaDevices?.getUserMedia) return showToast('无麦克风权限');
      try {
        shadowStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        shadowCtx = shadowCtx || new (window.AudioContext || window.webkitAudioContext)();
        const analyser = shadowCtx.createAnalyser(); analyser.fftSize = 512;
        shadowCtx.createMediaStreamSource(shadowStream).connect(analyser);
        const chunks = []; shadowRec = new MediaRecorder(shadowStream);
        shadowRec.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
        shadowRec.onstop = () => {
          shadowBlob = new Blob(chunks, { type: shadowRec.mimeType || 'audio/webm' });
          shadowUrl = URL.createObjectURL(shadowBlob);
          $('btnShadowPlayMine').classList.remove('hidden');
          $('btnShadowHelium')?.classList.remove('hidden');
          $('shadowReviewBox')?.classList.add('hidden');
          showToast('跟读已录制，可回放对比或点「Helium 听音评发音」');
        };
        shadowRec.start(); drawShadowWave(analyser);
        $('btnShadowRec').innerHTML = `<svg class="ico ico-sm"><use href="#i-pause"/></svg><span>停止录制</span>`;
      } catch (e) { showToast('未获得麦克风权限'); }
    });
    $('btnShadowPlayMine').addEventListener('click', () => { if (shadowUrl) new Audio(shadowUrl).play(); });
    $('btnShadowHelium')?.addEventListener('click', () => {
      const m = getMat(), s = m?.sentences?.[curSentIdx];
      reviewSpokenAudio({
        blob: shadowBlob,
        targetBoxId: 'shadowReviewBox',
        modeLabel: '精听影子跟读',
        targetText: s?.en || '',
        extraContext: s?.link ? `本句重点连读与弱读现象：${s.link}` : ''
      });
    });

    // 40 Categorized Phonetics Drills
    function renderPhonetics() {
      const cats = ['全部', '辅元连读', '弱读缩略', '失去爆破', '音变同化', '美式闪音与吞音'];
      $('phonCatFilters').innerHTML = cats.map(c => `<button class="pill-chip ${activePhonCat === c ? 'active' : ''}" data-pcat="${c}" type="button">${c}</button>`).join('');
      $('phonScore').textContent = `已练 ${phonDone} / ${ALL_PHONETICS.length}`;
      const list = ALL_PHONETICS.filter(d => activePhonCat === '全部' || d.cat === activePhonCat);
      $('phoneticsList').innerHTML = list.map((d, i) => `
        <div class="inset-row inset-row-col">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
            <div>
              <span class="tag-mini teal" style="margin-right:6px;">${esc(d.cat || '连读')}</span>
              <strong style="font-size:14px;">${esc(d.title)}</strong>
              <div style="font-family:var(--font-mono);font-size:12px;color:var(--teal);margin-top:3px;">${esc(d.ipa)}</div>
            </div>
            <div style="display:flex;gap:6px;">
              <button class="btn btn-xs btn-primary" data-pplay="${esc(d.phrase)}" type="button">听自然原速</button>
              <button class="btn btn-xs" data-pslow="${esc(d.phrase)}" type="button">0.76×</button>
              <button class="btn btn-xs" data-prev="${i}" type="button">拆解</button>
            </div>
          </div>
          <div id="phonTip${i}" class="hidden" style="font-size:13px;color:var(--ink-2);line-height:1.55;">
            <strong style="color:var(--ink);">${esc(d.phrase)}</strong> — ${esc(d.tip)}
          </div>
        </div>`).join('');
    }
    $('phonCatFilters').addEventListener('click', e => { const c = e.target.closest('[data-pcat]'); if (!c) return; activePhonCat = c.dataset.pcat; renderPhonetics(); });
    $('phoneticsList').addEventListener('click', e => {
      const p = e.target.closest('[data-pplay]'), s = e.target.closest('[data-pslow]'), r = e.target.closest('[data-prev]');
      if (p) { speakEn(p.dataset.pplay, 0.96); phonDone = Math.min(ALL_PHONETICS.length, phonDone + 1); $('phonScore').textContent = `已练 ${phonDone} / ${ALL_PHONETICS.length}`; }
      else if (s) speakEn(s.dataset.pslow, 0.76);
      else if (r) $(`phonTip${r.dataset.prev}`).classList.toggle('hidden');
    });

    // Phrase Inspector Popover
    function openPhrasePopover(p, example) {
      activePopoverPhrase = { ...p, example };
      $('piText').textContent = p.text; $('piPhon').textContent = p.phonetic || '';
      $('piMean').textContent = p.meaning || ''; $('piTip').textContent = p.tip || '';
      $('phraseBackdrop').classList.add('open');
    }
    $('btnPiClose').addEventListener('click', () => $('phraseBackdrop').classList.remove('open'));
    $('btnPiSpeakSlow').addEventListener('click', () => { if (activePopoverPhrase) speakEn(activePopoverPhrase.text, 0.76); });
    $('btnPiAskAi').addEventListener('click', () => {
      if (!activePopoverPhrase) return;
      $('phraseBackdrop').classList.remove('open');
      openTutorWith(`请解释短语 "${activePopoverPhrase.text}" 的地道使用语境、常见误区，并造 2 个高级例句。`);
    });
    $('btnPiSave').addEventListener('click', () => {
      if (!activePopoverPhrase) return;
      if (!state.phrases.some(x => x.text.toLowerCase() === activePopoverPhrase.text.toLowerCase())) {
        state.phrases.unshift({ id: 'ph_' + Date.now(), text: activePopoverPhrase.text, phonetic: activePopoverPhrase.phonetic || '', meaning: activePopoverPhrase.meaning || '', example: activePopoverPhrase.example || '', track: state.track, stability: 1, reps: 0, dueAt: Date.now() - 1000, status: 'new' });
        saveState(); showToast('已收入 FSRS 语块库');
      } else showToast('语块库中已存在');
      $('phraseBackdrop').classList.remove('open');
    });

    $('btnImportMat').addEventListener('click', () => {
      openGenModal('导入自定义精听语料', `
        <input id="gmTitle" class="input" type="text" placeholder="标题（如：华沙肖邦赛后采访）" />
        <textarea id="gmText" class="textarea" rows="6" placeholder="粘贴英文原文，自动按句切分并生成挖空题…"></textarea>
      `, () => {
        const title = $('gmTitle').value.trim() || '自定义精听材料';
        const lines = $('gmText').value.split(/(?<=[.!?])\s+|\n+/).map(s => s.trim()).filter(s => s.length > 3);
        if (!lines.length) return;
        const m = {
          id: 'mat_c_' + Date.now(), track: state.track, level: 'CUSTOM', title, subtitle: '用户导入',
          question: 'Review the core ideas from your custom material.', options: ['Ready for intensive review'], answerIdx: 0,
          sentences: lines.map(en => { const ws = en.split(/\s+/); return { en, zh: '', phonetic: '', blanks: [ws[Math.min(2, ws.length - 1)].replace(/[^a-zA-Z]/g, '')], phrases: [] }; })
        };
        state.materials.unshift(m); curMatId = m.id; curSentIdx = 0; saveState(); renderListening(); showToast('已导入新语料');
      });
    });

    // ===================================================================
    // TAB 3: SPEAKING ARENA (Roleplay + Mission Chips + Imitation Scorer + 60 Upgrades + 24 Cues)
    // ===================================================================
    let curSpeakSub = 'roleplay', curScId = ALL_SCENARIOS[0]?.id, chatHist = [], turnIdx = 0;
    let activeMissions = [], drillIdx = 0, upFilter = 'all', curCueId = ALL_CUE_CARDS[0]?.id, cueTimer = null, cueRec = null, cueUrl = null, cueBlob = null;
    let drillRec = null, drillStream = null, drillBlob = null, drillUrl = null;

    function getSc() { return ALL_SCENARIOS.find(s => s.id === curScId) || ALL_SCENARIOS[0]; }
    function pickSpeakingMissions() {
      const pool = state.phrases.filter(p => p.track === state.track);
      const src = pool.length >= 3 ? pool : state.phrases;
      const shuffled = [...src].sort(() => Math.random() - 0.5).slice(0, 3);
      activeMissions = shuffled.map(p => ({ text: p.text, hit: false }));
      renderMissionChips();
    }
    function renderMissionChips() {
      if (!activeMissions.length) pickSpeakingMissions();
      $('missionChips').innerHTML = activeMissions.map(m => `
        <span class="mission-chip ${m.hit ? 'hit' : ''}">${m.hit ? '✓ ' : ''}${esc(m.text)}</span>`).join('');
    }
    function checkMissionHits(txt) {
      const low = txt.toLowerCase(); let newly = 0;
      activeMissions.forEach(m => {
        const key = m.text.toLowerCase().split(' ').slice(0, 2).join(' ');
        if (!m.hit && (low.includes(m.text.toLowerCase()) || low.includes(key))) { m.hit = true; newly++; }
      });
      if (newly) { renderMissionChips(); showToast(`成功在实战中点亮 ${newly} 个目标语块！`); }
    }
    $('btnRefreshMissions').addEventListener('click', pickSpeakingMissions);

    // Full 17-Rule Local Linguistic Coach (Restored!)
    function evaluateSpeech(txt) {
      const words = txt.trim().split(/\s+/).filter(Boolean);
      const tips = [];
      if (words.length < 12) tips.push('回答偏短（不足 12 词），建议补一句「具体声学/场景细节 + 原因」。');
      const rules = [
        [/\bvery happy\b/i, '用 "deeply gratified / genuinely moved" 替换 "very happy"。'],
        [/\bvery good\b/i, '用 "remarkable / compelling / resonant" 替代 "very good"。'],
        [/\bvery bad\b/i, '用 "detrimental / counterproductive" 替换 "very bad"。'],
        [/\bvery important\b/i, '用 "pivotal / paramount / indispensable" 升级 "very important"。'],
        [/\bvery nervous\b/i, '可用 "channel the adrenaline into deeper listening" 表达转化紧张。'],
        [/\buh+|\bum+|you know|actually actually\b/i, '检测到口语填充词，句间用 0.4 秒自然停顿会更显从容。'],
        [/\bi think\b/i, '可替换为 "What struck me most is..." 或 "From my perspective..."。'],
        [/\bplay very well\b/i, '更地道说法："deliver a nuanced interpretation"。'],
        [/\bdespite of\b/i, '语法纠错：despite 后不能加 of（写 despite + 名词 或 in spite of）。'],
        [/\bsuggest\s+\w+\s+to\b/i, '语法纠错：suggest 后不加 to do，应接 doing 或 that 从句。'],
        [/\bdiscuss about\b/i, '语法纠错：discuss 是及物动词，直接接宾语不加 about。'],
        [/\balthough\b[\s\S]*\bbut\b/i, '语法纠错：although 与 but 不能连用。'],
        [/\bbecause\b[\s\S]*\bso\b/i, '语法纠错：because 与 so 不能连用。'],
        [/\badvices|feedbacks|informations\b/i, '语法纠错：advice / feedback / information 均为不可数名词。'],
        [/\blisten\s+(the|a|my|his|her|classical|piano)/i, '语法纠错：listen 接对象需带介词 to（listen to）。'],
        [/\bmore and more\b/i, '建议升级为 "progressively" 或 "a growing number of"。'],
        [/\bloud\b/i, '音乐场合描述音量传远可用 "projects effortlessly / resonant"。']
      ];
      rules.forEach(([re, msg]) => { if (re.test(txt)) tips.push(msg); });
      const uniqueRatio = words.length ? new Set(words.map(w => w.toLowerCase())).size / words.length : 0;
      const band = Math.min(8.5, Math.max(5.5, 5.8 + (words.length >= 20 ? 1.0 : 0.3) + (uniqueRatio > 0.72 ? 0.8 : 0.2) - Math.min(1.0, tips.length * 0.25))).toFixed(1);
      return { band, words: words.length, tips: tips.length ? tips : ['表达自然流畅，无常见中式语法陷阱，词句精准度出色！'] };
    }

    function resetScenario() {
      const sc = getSc(); if (!sc) return;
      turnIdx = 0; chatHist = [{ role: 'ai', text: sc.opener }];
      $('coachBox').classList.add('hidden'); $('scHintBox').classList.add('hidden');
      renderChat(); renderMissionChips();
    }
    function renderChat() {
      const sc = getSc(); if (!sc) return;
      $('scTitle').textContent = sc.title; $('scRole').textContent = sc.role;
      $('chatFeed').innerHTML = chatHist.map((m, i) => `
        <div class="bubble-row ${m.role}">
          <div class="bubble">${esc(m.text)}</div>
          <div class="bubble-meta"><span>${m.role === 'ai' ? sc.role : '我'}</span><button class="btn btn-xs" style="height:20px;padding:0 7px;font-size:10.5px;" data-cspeak="${i}" type="button">听</button></div>
        </div>`).join('');
      $('chatFeed').scrollTop = $('chatFeed').scrollHeight;
    }

    async function sendChat() {
      const txt = $('chatInput').value.trim(); if (!txt) return;
      $('chatInput').value = '';
      chatHist.push({ role: 'user', text: txt });
      checkMissionHits(txt);
      renderChat();

      const local = evaluateSpeech(txt);
      $('coachBox').classList.remove('hidden');
      $('coachBox').innerHTML = `<strong>${hasLiveAi() ? 'Gemini Helium 实时点评中…' : `本地 17 规教练 · 预估 Band ${local.band}（${local.words} 词）`}</strong><ul style="margin:6px 0 0;padding-left:18px;">${local.tips.map(t => `<li>${esc(t)}</li>`).join('')}</ul>`;

      const sc = getSc();
      state.daily.speak = (state.daily.speak || 0) + 1; state.scores.speak = Math.min(99, state.scores.speak + 1); saveState();

      if (hasLiveAi()) {
        try {
          const histText = chatHist.slice(-6).map(m => `${m.role === 'ai' ? sc.role : 'Candidate'}: ${m.text}`).join('\n');
          const raw = await callByokAi(
            `You are roleplaying as "${sc.role}" in scenario "${sc.title}". Return strict JSON with keys: "reply" (natural 1-2 sentence conversational follow-up in English), "band" (e.g. "7.5"), "upgrade" (a Band-8.5 native rewrite of the candidate's last sentence), "tip" (concise Chinese coaching note), and "phrases" (array of 1-2 highest-value idiomatic English phrases from your upgrade/reply, each with keys "text","phonetic","meaning","example","exampleZh","collocations","pitfall").`,
            `Conversation:\n${histText}`, 0.65
          );
          const jsonMatch = raw.match(/\{[\s\S]*\}/);
          if (jsonMatch) {
            const obj = JSON.parse(jsonMatch[0]);
            $('coachBox').innerHTML = `<strong>Gemini Helium 教练 · 预估 Band ${esc(obj.band || local.band)}</strong><div style="margin-top:5px;"><strong>地道升格：</strong>${esc(obj.upgrade || '')}</div><div style="margin-top:4px;color:var(--ink-2);">${esc(obj.tip || '')}</div>`;
            if (state.autoHarvestPhrases && Array.isArray(obj.phrases) && obj.phrases.length && typeof upsertPhraseItems === 'function') {
              const res = upsertPhraseItems(obj.phrases.slice(0, 2), '口语实战自动沉淀');
              if (res.added || res.updated) showToast(`✦ AI 已实时更新 ${res.added + res.updated} 条词组入记忆库`);
            }
            const reply = obj.reply || sc.followups?.[turnIdx] || 'Thank you for that thoughtful perspective!';
            turnIdx++; chatHist.push({ role: 'ai', text: reply }); renderChat(); speakEn(reply, 0.96);
            return;
          }
        } catch (err) {
          $('coachBox').innerHTML += `<div style="color:var(--coral);margin-top:4px;">Helium 接口回退本地模式：${esc(err.message)}</div>`;
        }
      }
      const reply = sc.followups?.[turnIdx] || 'Thank you—that was a thoughtful and articulate response! Feel free to reset or try another scenario.';
      turnIdx++;
      setTimeout(() => { chatHist.push({ role: 'ai', text: reply }); renderChat(); speakEn(reply, 0.96); }, 280);
    }

    // Restored Mode 2: Sentence Imitation & Voice Recognition + Helium Multimodal Audio Reviewer
    function resetDrillAudio() {
      if (drillRec && drillRec.state === 'recording') { try { drillRec.stop(); } catch (e) {} }
      drillStream?.getTracks().forEach(t => t.stop()); drillStream = null;
      drillBlob = null; drillUrl = null;
      if ($('btnDrillAudioRec')) $('btnDrillAudioRec').innerHTML = `<svg class="ico ico-sm"><use href="#i-mic"/></svg><span>录制真声</span>`;
      $('btnDrillPlayMine')?.classList.add('hidden');
      $('btnDrillHelium')?.classList.add('hidden');
      $('drillAudioReviewBox')?.classList.add('hidden');
    }
    function renderImitationDrill() {
      const u = ALL_UPGRADES[drillIdx % ALL_UPGRADES.length];
      $('drillIdxLabel').textContent = `${(drillIdx % ALL_UPGRADES.length) + 1} / ${ALL_UPGRADES.length}`;
      $('drillTargetEn').textContent = u.native;
      $('drillTargetZh').textContent = `语块聚焦：${u.chunk} · ${u.why}`;
      $('drillResultBox').classList.add('hidden');
      resetDrillAudio();
    }
    function evaluateDrillAttempt(attempt) {
      const target = ALL_UPGRADES[drillIdx % ALL_UPGRADES.length].native;
      const clean = s => s.toLowerCase().replace(/[^a-z0-9'\s]/g, '').split(/\s+/).filter(Boolean);
      const tw = clean(target), aw = clean(attempt);
      if (!aw.length) return showToast('请先跟读或输入句子');
      const aSet = new Set(aw);
      let hit = 0;
      const html = tw.map(w => { if (aSet.has(w)) { hit++; return `<span style="color:var(--green);font-weight:620;">${esc(w)}</span>`; } return `<span style="color:var(--coral);text-decoration:underline;">${esc(w)}</span>`; }).join(' ');
      const pct = Math.round((hit / Math.max(1, tw.length)) * 100);
      $('drillResultBox').classList.remove('hidden');
      $('drillResultBox').innerHTML = `<div style="font-weight:680;margin-bottom:6px;">逐词准确度：${pct}%（命中 ${hit}/${tw.length} 词）</div><div>${html}</div>`;
      if (pct >= 75) { state.daily.speak = (state.daily.speak || 0) + 1; saveState(); }
    }
    $('btnDrillPrev').addEventListener('click', () => { drillIdx = (drillIdx - 1 + ALL_UPGRADES.length) % ALL_UPGRADES.length; $('drillManualInput').value = ''; renderImitationDrill(); });
    $('btnDrillNext').addEventListener('click', () => { drillIdx = (drillIdx + 1) % ALL_UPGRADES.length; $('drillManualInput').value = ''; renderImitationDrill(); });
    $('btnDrillListen').addEventListener('click', () => speakEn(ALL_UPGRADES[drillIdx % ALL_UPGRADES.length].native, 0.94));
    $('btnDrillScore').addEventListener('click', () => evaluateDrillAttempt($('drillManualInput').value));
    $('btnDrillRecord').addEventListener('click', () => {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SR) return showToast('当前浏览器不支持语音识别，可改用「录制真声」或手动输入比对');
      const r = new SR(); r.lang = 'en-US';
      r.onresult = ev => { const t = ev.results[0][0].transcript; $('drillManualInput').value = t; evaluateDrillAttempt(t); };
      r.onerror = () => showToast('未识别到清晰语音'); r.start(); showToast('请对着麦克风跟读上方句子…');
    });
    $('btnDrillAudioRec')?.addEventListener('click', async () => {
      if (drillRec && drillRec.state === 'recording') {
        drillRec.stop(); drillStream?.getTracks().forEach(t => t.stop()); drillStream = null;
        $('btnDrillAudioRec').innerHTML = `<svg class="ico ico-sm"><use href="#i-mic"/></svg><span>录制真声</span>`;
        return;
      }
      if (!navigator.mediaDevices?.getUserMedia) return showToast('当前环境无麦克风权限');
      try {
        drillStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const chunks = []; drillRec = new MediaRecorder(drillStream);
        drillRec.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
        drillRec.onstop = () => {
          drillBlob = new Blob(chunks, { type: drillRec.mimeType || 'audio/webm' });
          drillUrl = URL.createObjectURL(drillBlob);
          $('btnDrillPlayMine')?.classList.remove('hidden');
          $('btnDrillHelium')?.classList.remove('hidden');
          showToast('真声已录制，可回听或点「Helium 听音评发音」');
        };
        drillRec.start();
        $('btnDrillAudioRec').innerHTML = `<svg class="ico ico-sm"><use href="#i-pause"/></svg><span>停止录音</span>`;
      } catch (e) { showToast('未获得麦克风权限'); }
    });
    $('btnDrillPlayMine')?.addEventListener('click', () => { if (drillUrl) new Audio(drillUrl).play(); });
    $('btnDrillHelium')?.addEventListener('click', () => {
      const u = ALL_UPGRADES[drillIdx % ALL_UPGRADES.length];
      reviewSpokenAudio({
        blob: drillBlob,
        targetBoxId: 'drillAudioReviewBox',
        modeLabel: '逐句跟读真声评测',
        targetText: u.native,
        extraContext: `核心语块：${u.chunk}（原中式表达：${u.chinglish}）`
      });
    });

    function wordDiff(a, b) {
      const wa = a.trim().split(/\s+/).filter(Boolean), wb = b.trim().split(/\s+/).filter(Boolean);
      const m = wa.length, n = wb.length, dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
      for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) dp[i][j] = wa[i-1].toLowerCase() === wb[j-1].toLowerCase() ? dp[i-1][j-1] + 1 : Math.max(dp[i-1][j], dp[i][j-1]);
      let i = m, j = n, out = [];
      while (i > 0 || j > 0) {
        if (i > 0 && j > 0 && wa[i-1].toLowerCase() === wb[j-1].toLowerCase()) { out.unshift(esc(wb[j-1])); i--; j--; }
        else if (j > 0 && (i === 0 || dp[i][j-1] >= dp[i-1][j])) { out.unshift(`<span class="diff-ins">${esc(wb[j-1])}</span>`); j--; }
        else { out.unshift(`<span class="diff-del">${esc(wa[i-1])}</span>`); i--; }
      }
      return out.join(' ');
    }

    function renderSpeaking() {
      $('speakSubTabs').querySelectorAll('.seg-btn').forEach(b => b.classList.toggle('active', b.dataset.ssub === curSpeakSub));
      $('speakRoleplayPane').classList.toggle('hidden', curSpeakSub !== 'roleplay');
      $('speakImitationPane').classList.toggle('hidden', curSpeakSub !== 'imitation');
      $('speakUpgradesPane').classList.toggle('hidden', curSpeakSub !== 'upgrades');
      $('speakCuePane').classList.toggle('hidden', curSpeakSub !== 'cue');

      if (curSpeakSub === 'roleplay') {
        const sorted = [...ALL_SCENARIOS].sort((a, b) => (a.track === state.track ? -1 : 1) - (b.track === state.track ? -1 : 1));
        $('scenarioList').innerHTML = sorted.map(s => `
          <div class="inset-row clickable ${s.id === curScId ? 'selected' : ''}" data-scid="${esc(s.id)}">
            <div><div style="font-size:13px;font-weight:630;">${esc(s.title)}</div><div style="font-size:11px;color:var(--ink-3);">${esc(s.role)}</div></div>
          </div>`).join('');
        if (!chatHist.length) resetScenario(); else { renderChat(); renderMissionChips(); }
      } else if (curSpeakSub === 'imitation') {
        renderImitationDrill();
      } else if (curSpeakSub === 'upgrades') {
        const list = ALL_UPGRADES.filter(u => upFilter === 'all' || u.track === upFilter);
        $('upgradesList').innerHTML = list.map((u, i) => `
          <div class="inset-row inset-row-col">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
              <span class="tag-mini blue">${esc(u.chunk)}</span>
              <button class="btn btn-xs" data-uspeak="${esc(u.native)}" type="button">听自然原声</button>
            </div>
            <div style="font-size:13.5px;color:var(--coral);">原句：${esc(u.chinglish)}</div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <input class="input" data-udraft="${u.id}" placeholder="先试写你的英文升格版…" value="${esc(state.upgradeDrafts[u.id] || '')}" style="flex:1;min-width:220px;" />
              <button class="btn btn-xs btn-dark" data-udiff="${i}" data-uid="${u.id}" type="button">揭晓 LCS 对比</button>
            </div>
            <div id="uRes${i}" class="hidden" style="font-size:13.5px;line-height:1.6;">
              <div><strong>对比：</strong><span id="uDiff${i}"></span></div>
              <div style="color:var(--ink-2);margin-top:4px;">${esc(u.why)}</div>
            </div>
          </div>`).join('');
      } else renderCueCard();
    }

    function renderCueCard() {
      const c = ALL_CUE_CARDS.find(x => x.id === curCueId) || ALL_CUE_CARDS[0];
      $('cueList').innerHTML = ALL_CUE_CARDS.map(x => `
        <div class="inset-row clickable ${x.id === curCueId ? 'selected' : ''}" data-cueid="${x.id}">
          <div><div style="font-size:13px;font-weight:630;">${esc(x.title)}</div><div style="font-size:11px;color:var(--ink-3);">${x.duration}s</div></div>
        </div>`).join('');
      $('cueMeta').textContent = `PREP 15s · SPEAK ${c.duration}s`;
      $('cueTitle').textContent = c.title; $('cuePrompt').textContent = c.prompt;
      $('cueBullets').innerHTML = c.bullets.map(b => `<div class="inset-row" style="font-size:13px;">${esc(b)}</div>`).join('');
      $('cueClock').textContent = fmtSec(c.duration);
    }
    function stopCueActive() {
      clearInterval(cueTimer);
      if (cueRec && cueRec.state === 'recording') { try { cueRec.stop(); } catch (e) {} }
      $('btnCueStop').classList.add('hidden');
    }
    function startCueCountdown(sec, label, onDone) {
      clearInterval(cueTimer); let left = sec; $('cueClock').textContent = fmtSec(left); $('cuePhase').textContent = label; $('btnCueStop').classList.remove('hidden');
      cueTimer = setInterval(() => { left--; $('cueClock').textContent = fmtSec(left); if (left <= 0) { clearInterval(cueTimer); if (onDone) onDone(); } }, 1000);
    }
    async function beginCueSpeaking() {
      const c = ALL_CUE_CARDS.find(x => x.id === curCueId) || ALL_CUE_CARDS[0];
      $('cueReviewBox')?.classList.add('hidden');
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const chunks = []; cueRec = new MediaRecorder(stream);
        cueRec.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
        cueRec.onstop = () => {
          stream.getTracks().forEach(t => t.stop());
          cueBlob = new Blob(chunks, { type: cueRec.mimeType || 'audio/webm' });
          cueUrl = URL.createObjectURL(cueBlob);
          $('btnCuePlay').classList.remove('hidden');
          $('btnCueHelium')?.classList.remove('hidden');
        };
        cueRec.start();
      } catch (e) {}
      startCueCountdown(c.duration, '正在即兴表达中…', () => {
        if (cueRec && cueRec.state === 'recording') cueRec.stop();
        $('btnCueStop').classList.add('hidden'); $('cuePhase').textContent = '本轮已完成！可点击回放或让 Helium 听音批改';
        state.daily.speak = (state.daily.speak || 0) + 1; saveState();
      });
    }

    $('speakSubTabs').addEventListener('click', e => { const b = e.target.closest('.seg-btn'); if (!b) return; curSpeakSub = b.dataset.ssub; renderSpeaking(); });
    $('upTrackFilter').addEventListener('click', e => {
      const b = e.target.closest('.seg-btn'); if (!b) return;
      $('upTrackFilter').querySelectorAll('.seg-btn').forEach(x => x.classList.remove('active'));
      b.classList.add('active'); upFilter = b.dataset.ut; renderSpeaking();
    });
    $('scenarioList').addEventListener('click', e => { const r = e.target.closest('[data-scid]'); if (!r) return; curScId = r.dataset.scid; resetScenario(); renderSpeaking(); });
    $('btnChatSend').addEventListener('click', sendChat);
    $('chatInput').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendChat(); } });
    $('chatFeed').addEventListener('click', e => { const b = e.target.closest('[data-cspeak]'); if (b) speakEn(chatHist[Number(b.dataset.cspeak)]?.text || '', 0.96); });
    $('btnScHint').addEventListener('click', () => { const sc = getSc(); $('scHintBox').textContent = `参考表达：${sc.hints?.[Math.min(turnIdx, sc.hints.length - 1)] || ''}`; $('scHintBox').classList.toggle('hidden'); });
    $('btnScReset').addEventListener('click', resetScenario);
    $('btnChatMic').addEventListener('click', () => {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SR) return showToast('当前浏览器不支持语音输入');
      const r = new SR(); r.lang = 'en-US'; r.onresult = ev => { $('chatInput').value = ev.results[0][0].transcript; }; r.onerror = () => showToast('未识别到清晰语音'); r.start(); showToast('请用英语回答…');
    });
    $('upgradesList').addEventListener('click', e => {
      const s = e.target.closest('[data-uspeak]'), d = e.target.closest('[data-udiff]');
      if (s) speakEn(s.dataset.uspeak, 0.96);
      else if (d) {
        const i = Number(d.dataset.udiff), u = ALL_UPGRADES.find(x => x.id === d.dataset.uid);
        const inp = $('upgradesList').querySelector(`[data-udraft="${u.id}"]`);
        const draft = inp ? inp.value.trim() : ''; state.upgradeDrafts[u.id] = draft; saveState();
        $(`uDiff${i}`).innerHTML = wordDiff(draft || u.chinglish, u.native);
        $(`uRes${i}`).classList.remove('hidden');
      }
    });
    $('cueList').addEventListener('click', e => {
      const r = e.target.closest('[data-cueid]'); if (!r) return;
      stopCueActive(); cueUrl = null; cueBlob = null;
      $('btnCuePlay').classList.add('hidden');
      $('btnCueHelium')?.classList.add('hidden');
      $('cueReviewBox')?.classList.add('hidden');
      $('cuePhase').textContent = '准备就绪';
      curCueId = r.dataset.cueid; renderCueCard();
    });
    $('btnCuePrep').addEventListener('click', () => startCueCountdown(15, '准备时间：快速构思 3 个要点', beginCueSpeaking));
    $('btnCueSpeak').addEventListener('click', beginCueSpeaking);
    $('btnCueStop').addEventListener('click', () => { stopCueActive(); $('cuePhase').textContent = '已提前停止，可回放或点「Helium 听音批改」'; });
    $('btnCuePlay').addEventListener('click', () => { if (cueUrl) new Audio(cueUrl).play(); });
    $('btnCueHelium')?.addEventListener('click', () => {
      const c = ALL_CUE_CARDS.find(x => x.id === curCueId) || ALL_CUE_CARDS[0];
      reviewSpokenAudio({
        blob: cueBlob,
        targetBoxId: 'cueReviewBox',
        modeLabel: '2 分钟即兴题卡实战',
        targetText: `${c.title}: ${c.prompt}`,
        extraContext: `题卡要点：${(c.bullets || []).join('；')}`
      });
    });

    // ===================================================================
    // TAB 4: READING (18 + Paraphrases Table) & WRITING (18 + Suggested Chips + Helium AI)
    // ===================================================================
    let curRwSub = 'reading', curRdIdx = 0, curWrIdx = 0, syntaxOn = false;
    function renderRW() {
      $('rwSubTabs').querySelectorAll('.seg-btn').forEach(b => b.classList.toggle('active', b.dataset.rw === curRwSub));
      $('rwReadingPane').classList.toggle('hidden', curRwSub !== 'reading');
      $('rwWritingPane').classList.toggle('hidden', curRwSub !== 'writing');
      if (curRwSub === 'reading') renderReading(); else renderWriting();
    }
    function renderReading() {
      $('readingList').innerHTML = ALL_READINGS.map((r, i) => `
        <div class="inset-row clickable ${i === curRdIdx ? 'selected' : ''}" data-rdidx="${i}">
          <div><div style="font-size:13px;font-weight:630;">${esc(r.title)}</div><div style="font-size:11px;color:var(--ink-3);">${esc(r.badge || '')}</div></div>
        </div>`).join('');
      const r = ALL_READINGS[curRdIdx]; if (!r) return;
      $('rdMeta').textContent = r.badge || '深度精读'; $('rdTitle').textContent = r.title;
      const body = $('rdBody'); body.classList.toggle('syntax-on', syntaxOn);
      const paras = syntaxOn ? (r.syntaxParagraphs || r.plainParagraphs) : r.plainParagraphs;
      body.innerHTML = (paras || []).map(p => `<p>${syntaxOn ? p : esc(p)}</p>`).join('');

      // Unified Paraphrases Synonym Table (supports both base `exam` & extra `target`/`to`)
      const pps = r.paraphrases || [];
      $('rdParaphrases').innerHTML = pps.length
        ? pps.map((p, idx) => {
          const targetTxt = p.target || p.exam || p.to || '';
          return `
          <div class="inset-row">
            <div style="flex:1;font-size:13px;">
              <strong>${esc(p.orig || p.from || '')}</strong> → <span style="color:var(--blue);font-weight:620;">${esc(targetTxt)}</span>
              ${p.note ? `<div style="font-size:11.5px;color:var(--ink-3);margin-top:2px;">${esc(p.note)}</div>` : ''}
            </div>
            <button class="btn btn-xs" data-ppsave="${idx}" type="button">收语块</button>
          </div>`;
        }).join('')
        : '<div style="padding:12px;font-size:12.5px;color:var(--ink-3);">本篇暂无同义替换条。</div>';

      // Unified Quiz Options (supports both base `opts`/`ans`/`exp` & extra `options`/`answerIdx`/`explain`)
      $('rdQuiz').innerHTML = (r.quiz || []).map((q, qi) => {
        const opts = q.options || q.opts || [];
        return `
        <div style="padding:14px 16px;border-radius:16px;background:var(--glass-inset);" data-qwrap="${qi}">
          <div style="font-size:14px;font-weight:630;margin-bottom:8px;">${qi + 1}. ${esc(q.q || q.question || '')}</div>
          <div class="pill-row">${opts.map((o, oi) => `<button class="btn btn-xs" data-rqa="${qi},${oi}" type="button">${esc(o)}</button>`).join('')}</div>
          <div id="rqFb${qi}" style="font-size:12.5px;margin-top:8px;"></div>
        </div>`;
      }).join('');
    }
    $('rwSubTabs').addEventListener('click', e => { const b = e.target.closest('.seg-btn'); if (!b) return; curRwSub = b.dataset.rw; renderRW(); });
    $('readingList').addEventListener('click', e => { const r = e.target.closest('[data-rdidx]'); if (!r) return; curRdIdx = Number(r.dataset.rdidx); renderReading(); });
    $('btnSyntaxXray').addEventListener('click', () => { syntaxOn = !syntaxOn; $('btnSyntaxXray').classList.toggle('btn-primary', syntaxOn); renderReading(); });
    $('btnAskHeliumRead').addEventListener('click', () => {
      const r = ALL_READINGS[curRdIdx]; if (!r) return;
      openTutorWith(`请帮我拆解这篇精读文章《${r.title}》里最难的一句长难句结构，并提炼 3 个可直接套进雅思/六级写作的高级搭配：\n\n${(r.plainParagraphs || []).join('\n')}`);
    });
    $('rdParaphrases').addEventListener('click', e => {
      const b = e.target.closest('[data-ppsave]'); if (!b) return;
      const p = (ALL_READINGS[curRdIdx]?.paraphrases || [])[Number(b.dataset.ppsave)]; if (!p) return;
      const txt = p.target || p.exam || p.to || p.orig;
      if (!state.phrases.some(x => x.text.toLowerCase() === txt.toLowerCase())) {
        state.phrases.unshift({ id: 'ph_' + Date.now(), text: txt, phonetic: '', meaning: `同义替换：${p.orig || p.from || ''} (${p.note || ''})`, example: ALL_READINGS[curRdIdx].title, track: state.track, stability: 1, reps: 0, dueAt: Date.now() - 1000, status: 'new' });
        saveState(); showToast(`已收录同义替换：${txt}`);
      } else showToast('已在语块库中');
    });
    $('rdQuiz').addEventListener('click', e => {
      const b = e.target.closest('[data-rqa]'); if (!b) return;
      const [qi, oi] = b.dataset.rqa.split(',').map(Number);
      const q = ALL_READINGS[curRdIdx].quiz[qi];
      const ans = q.answerIdx ?? q.ans ?? 0;
      const exp = q.explain || q.exp || '';
      const ok = oi === ans;
      const wrap = b.closest('[data-qwrap]');
      if (wrap) {
        wrap.querySelectorAll('[data-rqa]').forEach(btn => {
          btn.classList.remove('btn-green', 'btn-coral');
          const bi = Number(btn.dataset.rqa.split(',')[1]);
          if (bi === oi) btn.classList.add(ok ? 'btn-green' : 'btn-coral');
          else if (ok === false && bi === ans) btn.classList.add('btn-green');
        });
      }
      $(`rqFb${qi}`).textContent = ok ? `回答正确！${exp}` : `再核对原文段落：${exp}`;
      $(`rqFb${qi}`).style.color = ok ? 'var(--green)' : 'var(--coral)';
      if (ok) { state.daily.rw = (state.daily.rw || 0) + 1; state.scores.read = Math.min(99, state.scores.read + 1); saveState(); }
    });

    function scanWeakWords(text) {
      const src = String(text || '');
      const found = WEAK_WORDS_FULL.filter(w => { w.re.lastIndex = 0; return w.re.test(src); });
      if (!found.length) { $('lexicalRadar').innerHTML = '<span style="color:var(--green);font-weight:620;">用词升格雷达（24 组）：未检测到低阶高频弱词，词汇精准度很稳。</span>'; return; }
      $('lexicalRadar').innerHTML = `<div style="font-weight:650;margin-bottom:8px;">用词升格雷达 · 发现 ${found.length} 处可一键替换为 C1/C2 表达：</div>` +
        found.map(f => `<div style="margin-bottom:6px;display:flex;align-items:center;gap:6px;flex-wrap:wrap;"><span class="tag-mini coral">${esc(f.word)}</span> → ${f.sugg.map(s => `<button class="btn btn-xs" data-wrep="${esc(f.word)}|${esc(s)}" type="button">${esc(s)}</button>`).join('')}</div>`).join('');
    }
    function renderWriting() {
      $('writingList').innerHTML = ALL_WRITINGS.map((w, i) => `
        <div class="inset-row clickable ${i === curWrIdx ? 'selected' : ''}" data-wridx="${i}">
          <div><div style="font-size:13px;font-weight:630;">${esc(w.title)}</div><div style="font-size:11px;color:var(--ink-3);">${esc(w.badge || '')}</div></div>
        </div>`).join('');
      const w = ALL_WRITINGS[curWrIdx]; if (!w) return;
      const tw = String(w.targetWords || '150 词');
      $('wrMeta').textContent = `${w.badge || '写作任务'} · ${tw.includes('建议') ? tw : '建议 ' + tw + (tw.includes('词') ? '' : ' 词')}`;
      $('wrTitle').textContent = w.title; $('wrPrompt').textContent = w.instruction || '';
      $('wrModelBox').textContent = w.model || ''; $('wrModelBox').classList.add('hidden'); $('wrFeedback').classList.add('hidden');
      // Restore per-prompt saved draft
      const savedDraft = (state.writingDrafts && state.writingDrafts[w.id]) || '';
      $('wrInput').value = savedDraft;
      const wc = savedDraft.trim().split(/\s+/).filter(Boolean).length;
      $('wrWordCount').textContent = `${wc} 词`;
      // Restored Clickable Suggested High-Band Phrase Chips!
      $('wrSuggested').innerHTML = (w.suggested || []).map(s => `<button class="pill-chip" data-wsug="${esc(s)}" type="button">+ ${esc(s)}</button>`).join('');
      scanWeakWords(savedDraft);
    }
    $('writingList').addEventListener('click', e => { const r = e.target.closest('[data-wridx]'); if (!r) return; curWrIdx = Number(r.dataset.wridx); renderWriting(); });
    $('wrSuggested').addEventListener('click', e => {
      const b = e.target.closest('[data-wsug]'); if (!b) return;
      const ta = $('wrInput'); ta.value = (ta.value ? ta.value.trimEnd() + ' ' : '') + b.dataset.wsug + ' ';
      ta.focus(); ta.dispatchEvent(new Event('input')); showToast(`已插入：${b.dataset.wsug}`);
    });
    $('wrInput').addEventListener('input', e => {
      const w = ALL_WRITINGS[curWrIdx];
      if (w) { state.writingDrafts = state.writingDrafts || {}; state.writingDrafts[w.id] = e.target.value; saveState(); }
      const wc = e.target.value.trim().split(/\s+/).filter(Boolean).length;
      $('wrWordCount').textContent = `${wc} 词`; scanWeakWords(e.target.value);
    });
    $('lexicalRadar').addEventListener('click', e => {
      const b = e.target.closest('[data-wrep]'); if (!b) return;
      const [from, to] = b.dataset.wrep.split('|');
      $('wrInput').value = $('wrInput').value.replace(new RegExp(`\\b${from.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i'), to);
      $('wrInput').dispatchEvent(new Event('input')); showToast(`已升格为 "${to}"`);
    });
    $('btnWrModel').addEventListener('click', () => $('wrModelBox').classList.toggle('hidden'));
    $('btnWrGrade').addEventListener('click', async () => {
      const txt = $('wrInput').value.trim(), wc = txt.split(/\s+/).filter(Boolean).length;
      if (wc < 15) return showToast('请先写至少 15 个词再诊断');
      const sents = txt.split(/[.!?]+/).filter(Boolean).length || 1, avgLen = (wc / sents).toFixed(1);
      const conn = (txt.match(/\b(however|although|moreover|consequently|nevertheless|while|ultimately|furthermore|yet|whereas)\b/gi) || []).length;
      const score = Math.min(8.5, Math.max(5.5, 5.8 + (wc >= 90 ? 0.8 : 0.3) + (conn >= 2 ? 0.7 : 0.2) + (avgLen >= 13 ? 0.5 : 0))).toFixed(1);
      const localCheck = evaluateSpeech(txt);
      $('wrFeedback').classList.remove('hidden');
      $('wrFeedback').textContent = `【四维本地批改 · 预估 ${score} 分】\n字数：${wc} 词 · 均句长：${avgLen} 词 · 逻辑衔接词：${conn} 个\n建议：\n- ${localCheck.tips.join('\n- ')}`;
      state.daily.rw = (state.daily.rw || 0) + 1; state.scores.write = Math.min(99, state.scores.write + 1); saveState();

      if (hasLiveAi()) {
        $('wrFeedback').textContent += '\n\n正在调用 Gemini Helium 进行深度四维批改与逐句升格…';
        try {
          const w = ALL_WRITINGS[curWrIdx];
          const aiCrit = await callByokAi(
            'You are a strict IELTS Band 9 / conservatory English writing examiner. Grade the draft across Task Response, Coherence, Lexical Resource, and Grammar (give scores + 3 concrete sentence-level upgrades in concise Chinese & English).',
            `Prompt: ${w.title} - ${w.instruction}\n\nStudent Draft:\n${txt}`, 0.45
          );
          $('wrFeedback').textContent = `【Gemini Helium 四维深度精批】\n${aiCrit}`;
          if (typeof autoHarvestFromAiContext === 'function') autoHarvestFromAiContext('写作精批自动沉淀', `题目：${w.title}\n批改升格：${aiCrit}`);
        } catch (err) {
          $('wrFeedback').textContent += `\n（Helium 接口提示：${err.message}）`;
        }
      }
    });

    // ===================================================================
    // TAB 5: 3D-FLIP FSRS + ENRICHED PHRASE LEARNING + AI REAL-TIME PHRASE BANK
    // ===================================================================
    let curDeckSub = 'review', curRevMode = 'classic', reviewIdx = 0, flipped = false, vaultTrack = 'all';
    const nextDays = (st, r) => r === 1 ? 0 : r === 2 ? Math.max(1, Math.round(st * 1.2)) : r === 3 ? Math.max(3, Math.round(st * 2.4)) : Math.max(5, Math.round(st * 3.8));

    // Curated offline high-band expansion phrase bank (used when no API key is configured)
    const OFFLINE_BONUS_PHRASES = [
      { text: 'draw the listener in', phonetic: '/drɔː ðə ˈlɪsənər ɪn/', meaning: '将听众自然引入音乐世界', example: 'Rather than forcing volume, a poised pianissimo can draw the listener in immediately.', exampleZh: '与其硬推音量，沉着笃定的极弱奏更能瞬间将听众带入音乐。', collocations: ['draw the audience in', 'quietly draw listeners in'], pitfall: '避免直译成 pull audience into music', track: 'competition' },
      { text: 'give space to the phrase', phonetic: '/ɡɪv speɪs tə ðə freɪz/', meaning: '为乐句留出呼吸与舒展空间', example: 'In a reverberant hall, I consciously give space to the phrase before resolving the cadence.', exampleZh: '在混响充沛的音乐厅里，我会有意识地在终止式解决前给乐句留出呼吸空间。', collocations: ['give breathing room to', 'let the harmony settle'], pitfall: '不要说 give time to sentence', track: 'competition' },
      { text: 'strike a chord with', phonetic: '/straɪk ə kɔːrd wɪð/', meaning: '引起……的深刻共鸣', example: 'The understated melancholy of the slow movement struck a chord with the jury.', exampleZh: '慢乐章克制而深沉的忧郁感深深打动了评委。', collocations: ['strike an emotional chord', 'resonate deeply with'], pitfall: '介词固定用 with，不用 to', track: 'competition' },
      { text: 'hold the tension', phonetic: '/hoʊld ðə ˈtenʃən/', meaning: '绷住音乐内在张力（不提前泄气）', example: 'The real challenge in the development section is to hold the tension without rushing the pulse.', exampleZh: '展开部真正的难点是在不抢拍的前提下绷住内在张力。', collocations: ['sustain dramatic tension', 'release the tension gradually'], pitfall: '区分 keep nervous（人紧张）与 hold the tension（音乐张力）', track: 'competition' },
      { text: 'project effortlessly', phonetic: '/prəˈdʒekt ˈefərtləsli/', meaning: '音色毫不费力地传到全场后排', example: 'With relaxed arm weight, even a delicate cantabile line projects effortlessly to the balcony.', exampleZh: '借助放松的手臂重量，哪怕细腻的歌唱线条也能轻松传到楼座。', collocations: ['project into the hall', 'carry across the auditorium'], pitfall: '不要用 sound very loud 形容传远度', track: 'competition' },
      { text: 'by the same token', phonetic: '/baɪ ðə seɪm ˈtoʊkən/', meaning: '出于同样道理；同样地', example: 'Remote learning expands access; by the same token, it demands far greater self-discipline.', exampleZh: '远程学习扩大了获取渠道；同理，它对自律提出了高得多的要求。', collocations: ['by the same token, ...', 'in the same vein'], pitfall: '用于引出逻辑平行的另一面，勿与 however 混用', track: 'ielts' },
      { text: 'a double-edged sword', phonetic: '/ə ˌdʌbəl edʒd sɔːrd/', meaning: '一把双刃剑（利弊并存）', example: 'Algorithmic curation has proven to be a double-edged sword for independent musicians.', exampleZh: '事实证明，算法推荐对独立音乐人而言是一把双刃剑。', collocations: ['prove to be a double-edged sword', 'cut both ways'], pitfall: '注意连字符及过去分词 edged', track: 'ielts' },
      { text: 'tip the scales in favor of', phonetic: '/tɪp ðə skeɪlz ɪn ˈfeɪvər əv/', meaning: '使天平倒向……；令某方占据优势', example: 'Sustained public funding can tip the scales in favor of long-term cultural preservation.', exampleZh: '持续的公共资助能够让局面朝长期文化保护的方向倾斜。', collocations: ['tip the balance toward', 'tilt the scales'], pitfall: '美式 favor / 英式 favour，scales 常用复数', track: 'ielts' },
      { text: 'stand the test of time', phonetic: '/stænd ðə test əv taɪm/', meaning: '经得起时间考验', example: 'Architectural spaces designed around human acoustics tend to stand the test of time.', exampleZh: '围绕人耳声学设计的建筑空间往往经得起时间考验。', collocations: ['withstand the test of time', 'enduring relevance'], pitfall: '动词用 stand / withstand，不用 pass', track: 'ielts' },
      { text: 'pave the way for', phonetic: '/peɪv ðə weɪ fɔːr/', meaning: '为……铺平道路、创造条件', example: 'Early phonetic awareness paves the way for effortless listening comprehension later on.', exampleZh: '早期的语音连读意识为日后轻松听懂地道英语铺平道路。', collocations: ['pave the way for reform', 'lay the groundwork for'], pitfall: '介词固定用 for，后接名词或动名词', track: 'ielts' },
      { text: 'give rise to', phonetic: '/ɡɪv raɪz tuː/', meaning: '引发、导致（现象或问题）', example: 'Rapid urban expansion has given rise to heightened concerns over noise pollution.', exampleZh: '城市快速扩张引发了人们对噪声污染的广泛担忧。', collocations: ['give rise to debate', 'give rise to unintended consequences'], pitfall: '正式书面因果表达，替代口语化的 make ... happen', track: 'cet6' },
      { text: 'in light of', phonetic: '/ɪn laɪt əv/', meaning: '鉴于、考虑到（新信息或背景）', example: 'In light of recent acoustic measurements, the rehearsal schedule was adjusted.', exampleZh: '鉴于最新的声学测量结果，排练日程作出了相应调整。', collocations: ['in light of recent findings', 'in light of the fact that'], pitfall: '注意不要漏掉冠词或误写成 in the light of + 动词原形', track: 'cet6' },
      { text: 'spare no effort to', phonetic: '/sper noʊ ˈefərt tuː/', meaning: '不遗余力地去做……', example: 'Conservationists spare no effort to restore historic concert venues faithfully.', exampleZh: '保护工作者不遗余力地原貌修复历史音乐厅。', collocations: ['spare no effort in doing', 'go to great lengths to'], pitfall: '注意 effort 用单数，to 后接动词原形', track: 'cet6' },
      { text: 'fall short of expectations', phonetic: '/fɔːl ʃɔːrt əv ˌekspekˈteɪʃənz/', meaning: '未达到预期；令人失望', example: 'Without deliberate slow practice, rapid passages often fall short of expectations onstage.', exampleZh: '若缺乏有意识的慢练，快速跑动段在台上往往达不到预期。', collocations: ['fall far short of', 'live up to expectations'], pitfall: '不要写成 fail expectations', track: 'cet6' },
      { text: 'take stock of', phonetic: '/teɪk stɑːk əv/', meaning: '全面盘点、冷静评估（现状）', example: 'After each mock run-through, I take stock of where my tempo drifted before touching the keys again.', exampleZh: '每次模拟过曲后，我都会先冷静盘点哪里速度漂移了，再重新上琴。', collocations: ['take stock of one’s progress', 'pause to take stock'], pitfall: 'stock 为不可数，不加复数 s', track: 'competition' },
      { text: 'iron out the kinks', phonetic: '/ˈaɪərn aʊt ðə kɪŋks/', meaning: '理顺小毛病、打磨掉细节瑕疵', example: 'We spent the final dress rehearsal ironing out the kinks in the orchestral transitions.', exampleZh: '我们在最后一次彩排里把乐队衔接处的小瑕疵逐一理顺。', collocations: ['iron out subtle flaws', 'smooth out transitions'], pitfall: '地道口语短语，比 solve small problems 生动得多', track: 'competition' },
      { text: 'boil down to', phonetic: '/bɔɪl daʊn tuː/', meaning: '归根结底在于……', example: 'Consistent stage poise ultimately boils down to trusting your structural memory.', exampleZh: '稳定的舞台定力归根结底在于信任你的结构记忆。', collocations: ['what it boils down to is', 'come down to'], pitfall: '后接名词/动名词/从句，不可直接接动词原形', track: 'ielts' },
      { text: 'zero in on', phonetic: '/ˈzɪroʊ ɪn ɑːn/', meaning: '精准锁定、集中精力攻克', example: 'Instead of repeating the whole movement, zero in on the four measures that feel unsettled.', exampleZh: '别反复通弹整乐章，精准锁定那四个感觉不稳的小节攻克。', collocations: ['zero in on the root cause', 'hone in on'], pitfall: '两个介词 in on 缺一不可', track: 'competition' },
      { text: 'pick up on', phonetic: '/pɪk ʌp ɑːn/', meaning: '敏锐察觉到、捕捉到（细微变化）', example: 'Experienced jurors immediately pick up on whether a pianist is truly listening in real time.', exampleZh: '经验丰富的评委能立刻察觉演奏者是否在实时用心聆听。', collocations: ['pick up on subtle cues', 'pick up on tension'], pitfall: '区别于 pick up（捡起/学会），加 on 表示“察觉/捕捉”', track: 'competition' },
      { text: 'follow through on', phonetic: '/ˈfɑːloʊ θruː ɑːn/', meaning: '贯彻到底、把承诺/计划落到实处', example: 'Setting a practice plan is easy; following through on slow repetition takes real grit.', exampleZh: '定练琴计划很容易，真正把慢练贯彻到底才考验定力。', collocations: ['follow through on a commitment', 'carry through'], pitfall: '后接具体计划或承诺用介词 on/with', track: 'ielts' }
    ];

    const normalizePhraseKey = s => String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();

    function parseJsonLoose(raw) {
      const cleaned = String(raw || '').replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim();
      const arrMatch = cleaned.match(/\[[\s\S]*\]/);
      if (arrMatch) { try { return JSON.parse(arrMatch[0]); } catch (e) {} }
      const objMatch = cleaned.match(/\{[\s\S]*\}/);
      if (objMatch) { try { return JSON.parse(objMatch[0]); } catch (e) {} }
      return null;
    }

    function isPhraseIncomplete(p) {
      if (!p) return false;
      const badMean = !p.meaning || /待补|待完善/.test(p.meaning);
      const noPhon = !p.phonetic || !p.phonetic.trim();
      const noEx = !p.example || p.example.trim().length < 12;
      const noColloc = !Array.isArray(p.collocations) || !p.collocations.length;
      return badMean || noPhon || noEx || noColloc;
    }

    function syncPhraseCounters() {
      const due = duePhrases().length;
      if ($('badgeDue')) $('badgeDue').textContent = due;
      if ($('stPhraseCount')) $('stPhraseCount').textContent = state.phrases.length;
      if ($('stDueCount')) $('stDueCount').textContent = due;
      const vTab = $('deckSubTabs')?.querySelector('[data-dsub="vault"]');
      if (vTab) vTab.textContent = `语块库 (${state.phrases.length})`;
    }

    function upsertPhraseItems(items, sourceLabel = 'AI 实时更新') {
      if (!Array.isArray(items) || !items.length) return { added: 0, updated: 0, firstId: null };
      let added = 0, updated = 0, firstId = null;
      const now = Date.now();
      items.forEach((raw, idx) => {
        const text = String(raw?.text || '').replace(/\s+/g, ' ').trim();
        if (!text || text.length < 2 || text.length > 90) return;
        const key = normalizePhraseKey(text);
        const collocArr = Array.isArray(raw.collocations)
          ? raw.collocations.map(c => String(c || '').trim()).filter(Boolean).slice(0, 4)
          : (typeof raw.collocations === 'string' ? raw.collocations.split(/[，,|/]/).map(s => s.trim()).filter(Boolean).slice(0, 4) : []);
        const validTrack = ['competition', 'ielts', 'cet6'].includes(raw.track) ? raw.track : state.track;
        const existing = state.phrases.find(p => normalizePhraseKey(p.text) === key);
        if (existing) {
          let touched = false;
          if (raw.phonetic && !existing.phonetic) { existing.phonetic = String(raw.phonetic).trim(); touched = true; }
          if (raw.meaning && (!existing.meaning || /待补|待完善/.test(existing.meaning))) { existing.meaning = String(raw.meaning).trim(); touched = true; }
          if (raw.example && (!existing.example || existing.example.length < 12)) { existing.example = String(raw.example).trim(); touched = true; }
          if (raw.exampleZh && !existing.exampleZh) { existing.exampleZh = String(raw.exampleZh).trim(); touched = true; }
          if (collocArr.length && (!Array.isArray(existing.collocations) || !existing.collocations.length)) { existing.collocations = collocArr; touched = true; }
          if (raw.pitfall && !existing.pitfall) { existing.pitfall = String(raw.pitfall).trim(); touched = true; }
          if (raw.note && !existing.note) { existing.note = String(raw.note).trim(); touched = true; }
          if (touched) { existing.updatedAt = now; updated++; if (!firstId) firstId = existing.id; }
        } else {
          const id = 'ph_ai_' + now + '_' + idx + '_' + Math.random().toString(36).slice(2, 5);
          state.phrases.unshift({
            id,
            text,
            phonetic: String(raw.phonetic || '').trim(),
            meaning: String(raw.meaning || '').trim() || '高频地道表达',
            example: String(raw.example || '').trim(),
            exampleZh: String(raw.exampleZh || '').trim(),
            collocations: collocArr,
            pitfall: String(raw.pitfall || '').trim(),
            note: String(raw.note || '').trim(),
            source: sourceLabel,
            track: validTrack,
            stability: 1,
            reps: 0,
            dueAt: now - 1000,
            status: 'new',
            addedAt: now
          });
          added++;
          if (!firstId) firstId = id;
        }
      });
      if (added || updated) {
        saveState();
        syncPhraseCounters();
        if (state.activeTab === 'deck') renderDeck();
        else if (state.activeTab === 'today') renderToday();
      }
      return { added, updated, firstId };
    }

    function localEnrichPhraseObj(p) {
      const words = String(p.text || '').trim().split(/\s+/).filter(Boolean);
      const linked = words.length >= 2 ? words.join('_') : p.text;
      const out = { text: p.text };
      if (!p.phonetic) out.phonetic = `连读节奏：${linked}`;
      if (!p.meaning || /待补|待完善/.test(p.meaning)) out.meaning = '高频实战语块（可配置 Helium Key 获取精确词典释义）';
      if (!p.example || p.example.length < 12) out.example = `In practice, you can naturally weave "${p.text}" into a complete sentence with clear stress on content words.`;
      if (!p.exampleZh) out.exampleZh = `实战记忆提示：将「${p.text}」作为整体意群一口气读出，实词加重、虚词弱读。`;
      if (!Array.isArray(p.collocations) || !p.collocations.length) out.collocations = [`use "${p.text}" in context`, `${words[0] || p.text} + 核心实词`];
      if (!p.pitfall && !p.note) out.pitfall = '建议先点「朗读」听清重音位置，再在「填空默写」里盲打一遍巩固提取。';
      return out;
    }

    function setVaultStatus(msg, isError = false) {
      const el = $('aiVaultStatus');
      if (!el) return;
      if (!msg) { el.classList.add('hidden'); return; }
      el.classList.remove('hidden');
      el.style.color = isError ? 'var(--coral)' : 'var(--blue)';
      el.textContent = msg;
    }

    async function enrichSinglePhrase(phraseId, { silent = false } = {}) {
      const p = state.phrases.find(x => x.id === phraseId);
      if (!p) return;
      if (!silent) setVaultStatus(`正在完善词组「${p.text}」的音标、例句与高频搭配…`);
      if (hasLiveAi()) {
        try {
          const raw = await callByokAi(
            'You are a lexicographer and IELTS Band 9 / conservatory English coach. Return ONLY a strict JSON object with keys: "text" (exact input phrase), "phonetic" (IPA string like /.../), "meaning" (concise accurate Chinese meaning), "example" (1 natural authentic Band-8.5 English sentence using the phrase), "exampleZh" (natural Chinese translation of the example), "collocations" (array of 2-3 high-frequency collocations), "pitfall" (1 concise Chinese usage or Chinglish pitfall tip).',
            `Phrase: "${p.text}"\nCurrent meaning hint: "${p.meaning || ''}"\nTrack: ${p.track || state.track}`,
            0.4
          );
          const obj = parseJsonLoose(raw);
          if (obj && (obj.meaning || obj.example || obj.phonetic)) {
            obj.text = p.text;
            upsertPhraseItems([obj], p.source || 'AI 完善词条');
            setVaultStatus(`✦ Gemini Helium 已完善「${p.text}」的音标、地道例句、译文与搭配`);
            if (!silent) showToast(`已完善词组：${p.text}`);
            return;
          }
        } catch (err) {
          setVaultStatus(`Helium 接口暂不可用（${err.message}），已用本地规则补齐学习框架`, true);
        }
      }
      upsertPhraseItems([localEnrichPhraseObj(p)], p.source || '本地完善');
      if (!hasLiveAi()) setVaultStatus(`已本地补全「${p.text}」记忆框架（配置免费 Helium Key 可实时生成专业音标、例句与避坑解析）`);
      if (!silent) showToast(`已完善学习卡片：${p.text}`);
    }

    async function aiGeneratePhrasesByTopic(rawTopic) {
      const topic = String(rawTopic || $('inpAiPhraseTopic')?.value || '').trim();
      if (!topic) return showToast('请先输入想扩充的词组主题或点击下方快捷主题');
      if ($('btnAiGenPhrases')) $('btnAiGenPhrases').disabled = true;
      setVaultStatus(hasLiveAi() ? `✦ Gemini Helium 正在按「${topic}」实时生成高分词组并写入记忆库…` : `正在从内置精选扩充库按「${topic}」匹配新词组…`);
      try {
        if (hasLiveAi()) {
          const existingSample = state.phrases.slice(0, 60).map(p => p.text).join(', ');
          const raw = await callByokAi(
            'You are an elite English vocabulary & phrase coach for IELTS Band 8+, CET-6, and international classical music competitions. Return ONLY a strict JSON array of 6 idiomatic, high-value English phrases (2-6 words each) that are NOT in the existing list. Each item MUST have: "text", "phonetic" (IPA), "meaning" (concise Chinese), "example" (authentic English sentence), "exampleZh" (Chinese translation), "collocations" (array of 2-3 strings), "pitfall" (1 concise Chinese usage/Chinglish warning), "track" ("competition" | "ielts" | "cet6").',
            `Target topic: ${topic}\nUser track preference: ${state.track}\nAvoid duplicating these existing phrases: ${existingSample}`,
            0.65
          );
          const parsed = parseJsonLoose(raw);
          const arr = Array.isArray(parsed) ? parsed : (Array.isArray(parsed?.phrases) ? parsed.phrases : []);
          if (!arr.length) throw new Error('返回格式未解析出词组数组');
          const res = upsertPhraseItems(arr, `AI 主题生成 · ${topic.slice(0, 12)}`);
          setVaultStatus(`✦ 已通过 Gemini Helium 实时入库 ${res.added} 条新词组（完善 ${res.updated} 条），均已加入今日 FSRS 复习队列！`);
          showToast(`✦ 新增 ${res.added} 条词组入记忆库`);
          return;
        }
        // Offline curated expansion pool match
        const existingKeys = new Set(state.phrases.map(p => normalizePhraseKey(p.text)));
        const wantTrack = /赛事|钢琴|音乐|舞台|大师/.test(topic) ? 'competition' : (/雅思|ielts|论证|因果/i.test(topic) ? 'ielts' : (/六级|cet|翻译/i.test(topic) ? 'cet6' : 'all'));
        const ranked = OFFLINE_BONUS_PHRASES
          .filter(x => !existingKeys.has(normalizePhraseKey(x.text)))
          .sort((a, b) => (a.track === wantTrack ? -1 : 1) - (b.track === wantTrack ? -1 : 1));
        const pick = ranked.slice(0, 5);
        if (!pick.length) {
          setVaultStatus('内置离线扩充词组已全部加入！粘贴免费 Google AI Studio Key（gemini-helium）即可按任意主题无限实时生成新词组。');
          showToast('离线精选词组已全部入库，配置 Helium Key 解锁无限生成');
          return;
        }
        const res = upsertPhraseItems(pick, `精选扩充 · ${topic.slice(0, 10)}`);
        setVaultStatus(`已为「${topic}」入库 ${res.added} 条完整词组（含音标、例句、译文、搭配与避坑）并排入今日复习。配置 Helium Key 可按任意主题无限实时生成！`);
        showToast(`已新增 ${res.added} 条词组入记忆库`);
      } catch (err) {
        setVaultStatus(`AI 生成失败（${err.message}），请检查 API Key 或稍后重试`, true);
        showToast('AI 生成词组失败');
      } finally {
        if ($('btnAiGenPhrases')) $('btnAiGenPhrases').disabled = false;
      }
    }

    async function aiEnrichMissingPhrases() {
      const targets = state.phrases.filter(isPhraseIncomplete).slice(0, 8);
      if (!targets.length) {
        setVaultStatus('当前词组库所有词条均已完整（含音标、释义、例句与高频搭配）！');
        return showToast('词组库已非常完整，暂无残缺词条');
      }
      if ($('btnAiEnrichMissing')) $('btnAiEnrichMissing').disabled = true;
      setVaultStatus(`正在批量完善 ${targets.length} 条待补全词组…`);
      try {
        if (hasLiveAi()) {
          const payload = targets.map(p => ({ text: p.text, meaning: p.meaning || '' }));
          const raw = await callByokAi(
            'You are an English lexicographer. For each input phrase, return ONLY a strict JSON array of objects with exact keys: "text" (must match input), "phonetic" (IPA), "meaning" (concise accurate Chinese), "example" (natural English sentence), "exampleZh" (Chinese translation), "collocations" (array of 2-3 strings), "pitfall" (1 concise Chinese usage/Chinglish tip).',
            `Complete these ${targets.length} phrases:\n${JSON.stringify(payload)}`,
            0.4
          );
          const parsed = parseJsonLoose(raw);
          const arr = Array.isArray(parsed) ? parsed : (Array.isArray(parsed?.phrases) ? parsed.phrases : []);
          if (arr.length) {
            const res = upsertPhraseItems(arr, 'AI 批量完善');
            setVaultStatus(`✦ Gemini Helium 已批量完善 ${res.updated} 条词组（剩余待完善 ${state.phrases.filter(isPhraseIncomplete).length} 条）`);
            showToast(`✦ 已完善 ${res.updated} 条词组详情`);
            return;
          }
        }
        const localBatch = targets.map(localEnrichPhraseObj);
        const res = upsertPhraseItems(localBatch, '本地批量补全');
        setVaultStatus(`已本地补齐 ${res.updated} 条词组学习框架（配置免费 Helium Key 可升级为专业词典级音标与原创例句）`);
        showToast(`已补齐 ${res.updated} 条词组`);
      } catch (err) {
        setVaultStatus(`批量完善失败（${err.message}）`, true);
      } finally {
        if ($('btnAiEnrichMissing')) $('btnAiEnrichMissing').disabled = false;
      }
    }

    let autoHarvestBusy = false;
    async function autoHarvestFromAiContext(sourceLabel, contextText) {
      if (!state.autoHarvestPhrases || !hasLiveAi() || autoHarvestBusy) return;
      if (!contextText || contextText.length < 30) return;
      autoHarvestBusy = true;
      try {
        const existingRecent = state.phrases.slice(0, 40).map(p => p.text).join(', ');
        const raw = await callByokAi(
          'Extract 1-2 highest-value idiomatic English phrases (2-5 words) from the coaching text that are NOT already in the existing list. Return ONLY a strict JSON array where each item has: "text","phonetic","meaning","example","exampleZh","collocations" (2 strings),"pitfall","track" ("competition"|"ielts"|"cet6"). Return [] if none worth saving.',
          `Source: ${sourceLabel}\nExisting sample: ${existingRecent}\n\nText:\n${contextText.slice(0, 1500)}`,
          0.3
        );
        const parsed = parseJsonLoose(raw);
        const arr = Array.isArray(parsed) ? parsed : (Array.isArray(parsed?.phrases) ? parsed.phrases : []);
        if (arr.length) {
          const res = upsertPhraseItems(arr.slice(0, 2), sourceLabel);
          if (res.added || res.updated) showToast(`✦ AI 已实时沉淀 ${res.added + res.updated} 条词组入记忆库`);
        }
      } catch (e) {
      } finally {
        autoHarvestBusy = false;
      }
    }

    function renderDeck() {
      $('deckSubTabs').querySelectorAll('.seg-btn').forEach(b => b.classList.toggle('active', b.dataset.dsub === curDeckSub));
      $('deckReviewPane').classList.toggle('hidden', curDeckSub !== 'review');
      $('deckVaultPane').classList.toggle('hidden', curDeckSub !== 'vault');
      $('deckTrapsPane').classList.toggle('hidden', curDeckSub !== 'traps');
      $('deckCurvePane').classList.toggle('hidden', curDeckSub !== 'curve');
      syncPhraseCounters();
      const due = duePhrases();

      if (curDeckSub === 'review') {
        $('reviewQueueLabel').textContent = `待复习 ${due.length}`;
        if (!due.length) { $('reviewEmpty').classList.remove('hidden'); $('reviewStage').classList.add('hidden'); return; }
        $('reviewEmpty').classList.add('hidden'); $('reviewStage').classList.remove('hidden');
        const p = due[reviewIdx % due.length]; flipped = false; $('flipCard').classList.remove('flipped');
        $('fcTrack').textContent = `${TRACK_META[p.track]?.short || p.track}${p.source ? ' · ' + p.source : ''}`;
        if (curRevMode === 'cloze') {
          $('fcFrontText').textContent = p.meaning || '回忆对应英文表达';
          $('fcPhonetic').textContent = '';
          $('fcClozeWrap').classList.remove('hidden');
          $('fcClozeInput').value = '';
          $('fcClozeFb').innerHTML = '';
        } else {
          $('fcFrontText').textContent = p.text;
          $('fcPhonetic').textContent = p.phonetic || '';
          $('fcClozeWrap').classList.add('hidden');
        }
        $('fcMeaning').textContent = `${p.text} — ${p.meaning || ''}`;
        $('fcExample').textContent = p.example || '';
        if ($('fcExampleZh')) $('fcExampleZh').textContent = p.exampleZh || '';
        const metaBox = $('fcMetaChips');
        if (metaBox) {
          const hasColloc = Array.isArray(p.collocations) && p.collocations.length > 0;
          const noteTxt = p.pitfall || p.note || '';
          if (hasColloc || noteTxt) {
            metaBox.classList.remove('hidden');
            metaBox.innerHTML =
              (hasColloc ? `<div class="colloc-row">${p.collocations.map(c => `<span class="colloc-chip">${esc(c)}</span>`).join('')}</div>` : '')
              + (noteTxt ? `<div class="phrase-note-line">💡 ${esc(noteTxt)}</div>` : '');
          } else {
            metaBox.classList.add('hidden');
            metaBox.innerHTML = '';
          }
        }
        const st = p.stability || 1;
        $('iv1').textContent = '10 分钟'; $('iv2').textContent = `${nextDays(st, 2)} 天`; $('iv3').textContent = `${nextDays(st, 3)} 天`; $('iv4').textContent = `${nextDays(st, 4)} 天`;
      } else if (curDeckSub === 'vault') renderVault();
      else if (curDeckSub === 'traps') renderTraps();
      else renderForecast();
    }

    function checkFcCloze() {
      const due = duePhrases(); if (!due.length) return;
      const p = due[reviewIdx % due.length];
      const norm = s => String(s || '').toLowerCase().replace(/[^a-z0-9'\s-]/g, '').replace(/\s+/g, ' ').trim();
      const got = norm($('fcClozeInput').value), want = norm(p.text);
      if (!got) { $('fcClozeFb').innerHTML = '<span style="color:var(--amber);">请先键入英文语块</span>'; return; }
      if (got === want) {
        $('fcClozeFb').innerHTML = `<span style="color:var(--green);">✓ 完全正确！已为你翻面核对例句</span>`;
        setTimeout(() => { flipped = true; $('flipCard').classList.add('flipped'); }, 350);
      } else {
        $('fcClozeFb').innerHTML = `<span style="color:var(--coral);">偏差对比：</span> ${wordDiff(got, p.text)}`;
      }
    }
    $('btnFcClozeCheck')?.addEventListener('click', e => { e.stopPropagation(); checkFcCloze(); });
    $('btnFcClozeHint')?.addEventListener('click', e => {
      e.stopPropagation();
      const due = duePhrases(); if (!due.length) return;
      const words = due[reviewIdx % due.length].text.split(/\s+/);
      const hint = words.map((w, idx) => idx === 0 ? w : w[0] + '_'.repeat(Math.max(1, w.length - 1))).join(' ');
      $('fcClozeFb').innerHTML = `<span style="color:var(--blue);">首词提示：${esc(hint)}</span>`;
      if (!$('fcClozeInput').value.trim()) $('fcClozeInput').value = words[0] + ' ';
      $('fcClozeInput').focus();
    });
    $('fcClozeInput')?.addEventListener('keydown', e => {
      if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); checkFcCloze(); }
    });

    function rateCard(rating) {
      const due = duePhrases(); if (!due.length) return;
      const real = state.phrases.find(x => x.id === due[reviewIdx % due.length].id); if (!real) return;
      const d = nextDays(real.stability || 1, rating);
      real.reps = (real.reps || 0) + 1; real.stability = rating === 1 ? 1 : Math.max(1.2, d * 0.75);
      real.dueAt = rating === 1 ? Date.now() + 600000 : Date.now() + d * 86400000;
      real.status = rating === 1 ? 'learning' : (real.stability >= 6 ? 'mastered' : 'review');
      state.daily.deck = (state.daily.deck || 0) + 1; saveState(); renderDeck();
    }

    function renderVault() {
      syncPhraseCounters();
      const masteredCnt = state.phrases.filter(p => (p.stability || 0) >= 6 || p.status === 'mastered').length;
      const dueCnt = duePhrases().length;
      const missingCnt = state.phrases.filter(isPhraseIncomplete).length;
      if ($('vaultLiveStats')) {
        $('vaultLiveStats').textContent = `总词组 ${state.phrases.length} · 已掌握 ${masteredCnt} · 今日待复习 ${dueCnt} · 待完善 ${missingCnt}`;
      }
      const q = $('vaultSearch').value.trim().toLowerCase();
      const list = state.phrases.filter(p => {
        if (vaultTrack !== 'all' && p.track !== vaultTrack) return false;
        if (!q) return true;
        const hay = `${p.text} ${p.meaning || ''} ${p.example || ''} ${(p.collocations || []).join(' ')} ${p.pitfall || ''} ${p.source || ''}`.toLowerCase();
        return hay.includes(q);
      });
      $('vaultList').innerHTML = list.map(p => {
        const mCls = (p.stability || 0) >= 6 || p.status === 'mastered' ? 'mastered' : ((p.reps || 0) > 0 ? 'learning' : 'new');
        const mLbl = mCls === 'mastered' ? '已掌握' : (mCls === 'learning' ? `巩固中·${p.reps}次` : '新学');
        const colHtml = Array.isArray(p.collocations) && p.collocations.length
          ? `<div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:5px;">${p.collocations.map(c => `<span class="colloc-chip">${esc(c)}</span>`).join('')}</div>` : '';
        const exHtml = p.example
          ? `<div style="font-size:12px;color:var(--ink-2);margin-top:4px;font-family:var(--font-serif);">${esc(p.example)}${p.exampleZh ? ` <span style="font-family:var(--font-ui);color:var(--ink-3);">（${esc(p.exampleZh)}）</span>` : ''}</div>` : '';
        const noteHtml = (p.pitfall || p.note)
          ? `<div style="font-size:11.5px;color:var(--amber);margin-top:3px;">💡 ${esc(p.pitfall || p.note)}</div>` : '';
        const srcTag = p.source ? `<span style="font-size:10.5px;color:var(--ink-3);margin-left:6px;">· ${esc(p.source)}</span>` : '';
        return `
        <div class="inset-row" style="align-items:flex-start;">
          <div style="flex:1;min-width:0;">
            <div style="font-size:14px;font-weight:640;">
              ${esc(p.text)}
              <span style="font-family:var(--font-mono);font-size:11px;color:var(--teal);font-weight:400;">${esc(p.phonetic || '')}</span>
              <span class="mastery-pill ${mCls}">${mLbl}</span>${srcTag}
            </div>
            <div style="font-size:12.5px;color:var(--ink-2);margin-top:2px;">${esc(p.meaning || '')}</div>
            ${exHtml}${colHtml}${noteHtml}
          </div>
          <div style="display:flex;gap:5px;flex-shrink:0;flex-wrap:wrap;justify-content:flex-end;">
            <button class="btn btn-xs" data-vspeak="${esc(p.text)}" type="button">读</button>
            <button class="btn btn-xs btn-helium" data-venrich="${esc(p.id)}" type="button" title="用 AI 完善音标、例句、译文、搭配与避坑">完善</button>
            <button class="btn btn-xs btn-green" data-vstudy="${esc(p.id)}" type="button" title="立刻加入今日复习队首进行记忆">立即学</button>
            <button class="btn btn-icon btn-xs" data-vdel="${esc(p.id)}" type="button"><svg class="ico ico-sm" style="width:12px;height:12px;"><use href="#i-trash"/></svg></button>
          </div>
        </div>`;
      }).join('');
    }
    function renderTraps() {
      $('trapsList').innerHTML = GRAMMAR_TRAPS.map((g, i) => `
        <div class="inset-row inset-row-col">
          <div style="font-size:14.5px;font-weight:660;">${i + 1}. ${esc(g.title)}</div>
          <div style="font-size:13px;color:var(--coral);">✕ ${esc(g.wrong)}</div>
          <div style="font-size:13.5px;color:var(--green);font-weight:620;">✓ ${esc(g.right)}</div>
          <div style="font-size:12.5px;color:var(--ink-2);">${esc(g.why)}</div>
        </div>`).join('');
    }
    function renderForecast() {
      const now = Date.now(), DAY_MS = 86400000;
      const buckets = Array.from({ length: 7 }, (_, i) => ({
        label: i === 0 ? '今天' : `+${i}天`,
        cnt: state.phrases.filter(p => { const diff = ((p.dueAt || 0) - now) / DAY_MS; return i === 0 ? diff <= 1 : (diff > i && diff <= i + 1); }).length
      }));
      const max = Math.max(4, ...buckets.map(b => b.cnt)), bw = 64, gap = 22, h = 180, w = buckets.length * (bw + gap) + gap;
      const dark = state.theme === 'glass-dark';
      $('forecastSvgWrap').innerHTML = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" style="max-width:100%;height:auto;display:block;margin:0 auto;">${buckets.map((b, i) => {
        const x = gap + i * (bw + gap), bh = Math.max(8, (b.cnt / max) * 120), y = 140 - bh;
        return `<rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="12" fill="${dark ? '#409CFF' : '#0071E3'}" opacity="0.88"/><text x="${x + bw / 2}" y="${y - 8}" text-anchor="middle" font-size="12" font-weight="600" fill="${dark ? '#FFF' : '#0B1220'}">${b.cnt}</text><text x="${x + bw / 2}" y="164" text-anchor="middle" font-size="12" fill="${dark ? 'rgba(255,255,255,0.58)' : 'rgba(11,18,32,0.58)'}">${b.label}</text>`;
      }).join('')}</svg>`;
    }

    $('deckSubTabs').addEventListener('click', e => { const b = e.target.closest('.seg-btn'); if (!b) return; curDeckSub = b.dataset.dsub; renderDeck(); });
    $('reviewModes').addEventListener('click', e => {
      const b = e.target.closest('.seg-btn'); if (!b) return;
      $('reviewModes').querySelectorAll('.seg-btn').forEach(x => x.classList.remove('active'));
      b.classList.add('active'); curRevMode = b.dataset.rmode; renderDeck();
    });
    $('vaultTrackFilter').addEventListener('click', e => {
      const b = e.target.closest('.seg-btn'); if (!b) return;
      $('vaultTrackFilter').querySelectorAll('.seg-btn').forEach(x => x.classList.remove('active'));
      b.classList.add('active'); vaultTrack = b.dataset.vt; renderVault();
    });
    $('btnFcFlip').addEventListener('click', e => { e.stopPropagation(); flipped = true; $('flipCard').classList.add('flipped'); });
    $('btnFcFlipBack').addEventListener('click', e => { e.stopPropagation(); flipped = false; $('flipCard').classList.remove('flipped'); });
    $('flipCard').addEventListener('click', e => { if (e.target.closest('button') || e.target.closest('input') || e.target.closest('#fcClozeWrap')) return; flipped = !flipped; $('flipCard').classList.toggle('flipped', flipped); });
    $('btnFcSpeak').addEventListener('click', e => { e.stopPropagation(); const due = duePhrases(); if (due.length) speakEn(due[reviewIdx % due.length].text, 0.94); });
    $('btnFcSpeakEx')?.addEventListener('click', e => {
      e.stopPropagation();
      const due = duePhrases(); if (!due.length) return;
      const ex = due[reviewIdx % due.length].example || due[reviewIdx % due.length].text;
      speakEn(ex, 0.94);
    });
    $('btnFcEnrich')?.addEventListener('click', async e => {
      e.stopPropagation();
      const due = duePhrases(); if (!due.length) return;
      const p = due[reviewIdx % due.length];
      await enrichSinglePhrase(p.id);
      flipped = true; $('flipCard').classList.add('flipped');
    });
    $('chkAutoHarvestPhrases')?.addEventListener('change', e => {
      state.autoHarvestPhrases = e.target.checked; saveState();
      showToast(state.autoHarvestPhrases ? '已开启：口语/写作/助教实战将自动沉淀新词组入库' : '已关闭实战自动沉淀');
    });
    $('btnAiGenPhrases')?.addEventListener('click', () => aiGeneratePhrasesByTopic($('inpAiPhraseTopic')?.value));
    $('inpAiPhraseTopic')?.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); aiGeneratePhrasesByTopic($('inpAiPhraseTopic')?.value); } });
    $('aiPhraseQuickChips')?.addEventListener('click', e => {
      const b = e.target.closest('[data-ptopic]'); if (!b) return;
      if ($('inpAiPhraseTopic')) $('inpAiPhraseTopic').value = b.dataset.ptopic;
      aiGeneratePhrasesByTopic(b.dataset.ptopic);
    });
    $('btnAiEnrichMissing')?.addEventListener('click', aiEnrichMissingPhrases);
    document.querySelectorAll('.fsrs-btn').forEach(b => b.addEventListener('click', () => rateCard(Number(b.dataset.rate))));
    $('btnPracticeAll').addEventListener('click', () => { state.phrases.forEach(p => { p.dueAt = Date.now() - 1000; }); saveState(); renderDeck(); showToast(`已重排全部 ${state.phrases.length} 条语块供温习`); });
    $('vaultSearch').addEventListener('input', renderVault);
    $('vaultList').addEventListener('click', e => {
      const s = e.target.closest('[data-vspeak]'), d = e.target.closest('[data-vdel]');
      const enr = e.target.closest('[data-venrich]'), st = e.target.closest('[data-vstudy]');
      if (s) speakEn(s.dataset.vspeak, 0.94);
      else if (enr) enrichSinglePhrase(enr.dataset.venrich);
      else if (st) {
        const idx = state.phrases.findIndex(p => p.id === st.dataset.vstudy);
        if (idx >= 0) {
          const [picked] = state.phrases.splice(idx, 1);
          picked.dueAt = Date.now() - 2000;
          state.phrases.unshift(picked);
          reviewIdx = 0; curDeckSub = 'review';
          saveState(); renderDeck();
          showToast(`已将「${picked.text}」置顶进入今日复习`);
        }
      } else if (d) { state.phrases = state.phrases.filter(p => p.id !== d.dataset.vdel); saveState(); renderVault(); }
    });
    $('btnAddPhrase').addEventListener('click', () => {
      openGenModal('新增词组语块（支持 AI 一键补全）', `
        <div style="display:flex;gap:6px;">
          <input id="gpTxt" class="input" type="text" placeholder="英文词组（如 strike a chord with）" style="flex:1;" />
          <button id="btnGpAiFill" class="btn btn-helium btn-sm" type="button" style="white-space:nowrap;">✦ AI 补全</button>
        </div>
        <input id="gpPhon" class="input" type="text" placeholder="音标 / 连读提示（可选，AI 可自动生成）" />
        <input id="gpMean" class="input" type="text" placeholder="中文释义" />
        <input id="gpEx" class="input" type="text" placeholder="地道英文例句" />
        <input id="gpColloc" class="input" type="text" placeholder="高频搭配（逗号分隔，可选）" />
        <input id="gpNote" class="input" type="text" placeholder="用法 / 避坑提示（可选）" />
      `, () => {
        const text = $('gpTxt').value.trim(); if (!text) return;
        const collocs = ($('gpColloc')?.value || '').split(/[，,|/]/).map(s => s.trim()).filter(Boolean);
        upsertPhraseItems([{
          text,
          phonetic: $('gpPhon')?.value.trim() || '',
          meaning: $('gpMean').value.trim() || '自定义语块',
          example: $('gpEx').value.trim(),
          collocations: collocs,
          pitfall: $('gpNote')?.value.trim() || '',
          track: state.track
        }], '手动添加');
        showToast('已添加词组并排入今日复习');
      });
      $('btnGpAiFill')?.addEventListener('click', async () => {
        const txt = $('gpTxt')?.value.trim();
        if (!txt) return showToast('请先输入英文词组');
        $('btnGpAiFill').disabled = true; $('btnGpAiFill').textContent = '补全中…';
        try {
          let obj = null;
          if (hasLiveAi()) {
            const raw = await callByokAi(
              'Return ONLY a strict JSON object with keys: "phonetic","meaning","example","exampleZh","collocations" (array of 2-3),"pitfall" for the given English phrase.',
              `Phrase: "${txt}"`, 0.4
            );
            obj = parseJsonLoose(raw);
          }
          if (!obj) obj = localEnrichPhraseObj({ text: txt });
          if ($('gpPhon') && obj.phonetic) $('gpPhon').value = obj.phonetic;
          if ($('gpMean') && obj.meaning) $('gpMean').value = obj.meaning;
          if ($('gpEx') && obj.example) $('gpEx').value = obj.example;
          if ($('gpColloc') && Array.isArray(obj.collocations)) $('gpColloc').value = obj.collocations.join(' / ');
          if ($('gpNote') && (obj.pitfall || obj.note)) $('gpNote').value = obj.pitfall || obj.note;
          showToast(hasLiveAi() ? '✦ Gemini Helium 已自动补全词条详情' : '已本地补齐词条框架');
        } catch (err) {
          showToast('AI 补全失败：' + err.message.slice(0, 36));
        } finally {
          if ($('btnGpAiFill')) { $('btnGpAiFill').disabled = false; $('btnGpAiFill').textContent = '✦ AI 补全'; }
        }
      });
    });

    // Generic Modal, Backdrop Click Close, Backup & Restored Reset Demo
    let genSaveCb = null;
    function openGenModal(title, html, onSave) { $('genTitle').textContent = title; $('genBody').innerHTML = html; genSaveCb = onSave; $('genBackdrop').classList.add('open'); }
    const closeGen = () => { $('genBackdrop').classList.remove('open'); genSaveCb = null; };
    $('btnGenClose').addEventListener('click', closeGen);
    $('btnGenCancel').addEventListener('click', closeGen);
    $('btnGenSave').addEventListener('click', () => { if (genSaveCb) genSaveCb(); closeGen(); });
    $('genBackdrop').addEventListener('click', e => { if (e.target === $('genBackdrop')) closeGen(); });
    $('phraseBackdrop').addEventListener('click', e => { if (e.target === $('phraseBackdrop')) $('phraseBackdrop').classList.remove('open'); });

    const exportJson = (data, name) => {
      const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
      const a = document.createElement('a'); a.href = url; a.download = name; a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    };
    function updateBackupNudge() {
      const ref = state.lastBackupAt || state.firstSeenAt || Date.now();
      const days = Math.floor((Date.now() - ref) / 86400000);
      const overdue = days >= 7;
      $('backupNudgeDot')?.classList.toggle('hidden', !overdue);
      const lbl = $('backupStatusLabel');
      if (lbl) {
        if (state.lastBackupAt) {
          const d = new Date(state.lastBackupAt);
          const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
          lbl.textContent = overdue ? `已 ${days} 天未备份（上次 ${dateStr}），建议导出防丢` : `上次备份：${dateStr}（状态安全）`;
          lbl.style.color = overdue ? 'var(--coral)' : 'var(--ink-3)';
        } else {
          lbl.textContent = overdue ? `已使用 ${days} 天尚未导出备份，建议导出 JSON` : '建议每 7 天备份一次以防浏览器清缓存';
          lbl.style.color = overdue ? 'var(--coral)' : 'var(--ink-3)';
        }
      }
    }

    $('btnExportPhrases').addEventListener('click', () => exportJson(state.phrases, 'cadence-phrases.json'));
    $('btnExportAll').addEventListener('click', () => {
      exportJson(state, `cadence-backup-${todayKey()}.json`);
      state.lastBackupAt = Date.now();
      saveState();
      updateBackupNudge();
      showToast('全部学习进度已导出备份');
    });
    $('btnImportAll').addEventListener('click', () => $('importAllInput').click());
    $('importAllInput').addEventListener('change', e => {
      const f = e.target.files?.[0]; if (!f) return;
      const r = new FileReader(); r.onload = () => { try { state = { ...freshState(), ...JSON.parse(String(r.result)) }; saveState(); initUI(); showToast('数据已恢复'); } catch (err) { showToast('JSON 无效'); } };
      r.readAsText(f); e.target.value = '';
    });
    $('btnResetDemo').addEventListener('click', () => {
      localStorage.removeItem(STORAGE_KEY);
      state = freshState(); saveState(); initUI();
      $('sheetBackdrop').classList.remove('open');
      showToast('已恢复初始全量题库');
    });

    window.addEventListener('keydown', e => {
      const tag = (document.activeElement?.tagName || '').toLowerCase();
      if (e.key === 'Escape') { $('phraseBackdrop').classList.remove('open'); $('sheetBackdrop').classList.remove('open'); $('tutorBackdrop').classList.remove('open'); closeGen(); return; }
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (state.activeTab === 'deck' && curDeckSub === 'review') {
        if (e.code === 'Space') { e.preventDefault(); flipped = !flipped; $('flipCard').classList.toggle('flipped', flipped); }
        else if (['1','2','3','4'].includes(e.key)) rateCard(Number(e.key));
        else if (e.key === 'a' || e.key === 'A') $('btnFcSpeak').click();
      }
    });

    // Subtle Apple Liquid Glass Specular Pointer Tracking (auto-disabled in flat-light & reduced motion)
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      let gleamRaf = null;
      document.addEventListener('pointermove', e => {
        if (state.theme === 'flat-light' || gleamRaf) return;
        const card = e.target.closest?.('.glass-surface');
        if (!card) return;
        gleamRaf = requestAnimationFrame(() => {
          const r = card.getBoundingClientRect();
          card.style.setProperty('--mx', `${(((e.clientX - r.left) / Math.max(1, r.width)) * 100).toFixed(1)}%`);
          card.style.setProperty('--my', `${(((e.clientY - r.top) / Math.max(1, r.height)) * 100).toFixed(1)}%`);
          gleamRaf = null;
        });
      }, { passive: true });
    }

    function initUI() {
      applyTheme(state.theme || 'glass-light');
      $('selTtsEngine').value = state.ttsEngine || 'auto';
      $('selGeminiVoice').value = state.geminiVoice || 'Kore';
      $('selAiProvider').value = state.aiProvider || 'gemini-helium';
      $('inpAiKey').value = state.aiKey || '';
      $('inpAiModel').value = state.aiModel || 'gemini-helium';
      $('inpAiBase').value = state.aiBaseUrl || '';
      $('selThinking').value = state.thinkingLevel || 'medium';
      if ($('chkAutoHarvestPhrases')) $('chkAutoHarvestPhrases').checked = state.autoHarvestPhrases !== false;
      loadVoices(); updateEngineBadge(); refreshTtsCacheInfo(); updateBackupNudge(); syncPhraseCounters(); renderToday();
      switchTab(state.activeTab || 'today');
      setTimeout(positionNavThumb, 80);
      if ('serviceWorker' in navigator && /^https?:/.test(location.protocol)) {
        navigator.serviceWorker.register('./sw.js').catch(() => {});
      }
    }
    initUI();
