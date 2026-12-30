    // ===================================================================
    // STATE & MIGRATION
    // ===================================================================
    const STORAGE_KEY = 'snapback_crystalline_v5_state';
    const LEGACY_KEYS = ['snapback_liquid_v4_state', 'snapback_atelier_v3_state', 'snapback_pro_v2_state'];
    const IDB_NAME = 'snapback_atelier_audio_db';
    const IDB_STORE = 'takes';

    const todayKey = (offsetDays = 0) => {
      const d = new Date();
      d.setDate(d.getDate() - offsetDays);
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    };

    function freshState() {
      return {
        theme: 'glass-light',
        activeTab: 'focus',
        focusDurationMin: 45,
        focusMinutesTotal: 0,
        focusSessionsDate: todayKey(0),
        focusSessionsToday: 0,
        interceptsTotal: 0,
        rescuesTotal: 0,
        heatmap24: new Array(24).fill(0),
        dailyLog: {},
        pieceMinutes: {},
        urgeStats: {},
        thoughts: [],
        bpm: 76,
        baseBpm: 76,
        metroTone: 'wood',
        metroBeats: 4,
        metroAccents: [2, 1, 1, 1],
        metroSubdiv: 1,
        metroSilentBar: '0,0',
        metroRamp: 0,
        metroVol: 82,
        metroRoom: true,
        aiProvider: 'gemini-helium',
        aiKey: '',
        aiModel: 'gemini-helium',
        aiBaseUrl: '',
        thinkingLevel: 'medium',
        counters: { nameA: '总遍数', nameB: '连续全对', valA: 0, valB: 0, targetB: 5 },
        routine: DEFAULT_ROUTINE.map(r => ({ ...r })),
        insights: DEFAULT_INSIGHTS.map(i => ({ ...i, pinned: false })),
        spotlightIdx: 0,
        disruptions: [...DISRUPTION_PROMPTS],
        repertoire: DEFAULT_REPERTOIRE.map(r => ({ ...r, currentBpm: 72, targetBpm: 112, cpStats: {} })),
        selectedPieceId: 'rep_1',
        roles: DEFAULT_ROLES.map(r => ({ ...r })),
        takesMeta: [],
        pins: {},
        firstSeenAt: Date.now(),
        lastBackupAt: 0
      };
    }

    function loadState() {
      const base = freshState();
      try {
        let raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) {
          for (const k of LEGACY_KEYS) {
            const v = localStorage.getItem(k);
            if (v) { raw = v; break; }
          }
        }
        if (raw) {
          const parsed = JSON.parse(raw);
          const m = { ...base, ...parsed };
          if (m.theme === 'light') m.theme = 'glass-light';
          if (m.theme === 'dark') m.theme = 'glass-dark';
          if (m.focusSessionsDate !== todayKey(0)) { m.focusSessionsDate = todayKey(0); m.focusSessionsToday = 0; }
          if (!Array.isArray(m.heatmap24) || m.heatmap24.length !== 24) {
            m.heatmap24 = Array.isArray(parsed.heatmap) && parsed.heatmap.length === 24 ? parsed.heatmap : base.heatmap24;
          }
          if (!Array.isArray(m.insights) || !m.insights.length) m.insights = base.insights;
          if (!Array.isArray(m.repertoire) || !m.repertoire.length) m.repertoire = base.repertoire;
          if (!Array.isArray(m.roles)) m.roles = base.roles;
          if (!Array.isArray(m.disruptions) || !m.disruptions.length) m.disruptions = base.disruptions;
          if (!Array.isArray(m.routine) || !m.routine.length) m.routine = base.routine;
          if (!m.counters || typeof m.counters !== 'object') m.counters = base.counters;
          if (!m.dailyLog || typeof m.dailyLog !== 'object') m.dailyLog = {};
          if (!m.pieceMinutes || typeof m.pieceMinutes !== 'object') m.pieceMinutes = {};
          if (!m.pins || typeof m.pins !== 'object') m.pins = {};
          if (typeof m.metroVol !== 'number') m.metroVol = 82;
          if (typeof m.metroRoom !== 'boolean') m.metroRoom = true;
          if (!m.metroSilentBar) m.metroSilentBar = '0,0';
          if (typeof m.metroRamp !== 'number') m.metroRamp = 0;
          if (!m.firstSeenAt) m.firstSeenAt = Date.now();
          if (typeof m.lastBackupAt !== 'number') m.lastBackupAt = 0;
          m.takesMeta = Array.isArray(m.takesMeta) ? m.takesMeta.filter(t => !t.isDemo) : [];
          return m;
        }
      } catch (e) {}
      return base;
    }

    let state = loadState();
    function saveState() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {} }

    const $ = id => document.getElementById(id);
    const esc = s => String(s ?? '').replace(/[&<>"']/g, m => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[m]));
    const fmtTime = sec => {
      const s = Math.max(0, Math.floor(sec));
      return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
    };
    let toastTimer = null;
    function showToast(msg) {
      const el = $('toast'); el.textContent = msg; el.classList.add('show');
      clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
    }
    function setLiveStatus(text, mode = '') {
      $('liveStatus').textContent = text;
      $('liveDot').className = 'live-dot' + (mode ? ' ' + mode : '');
    }
    function getSelectedPiece() {
      return state.repertoire.find(p => p.id === state.selectedPieceId) || state.repertoire[0] || null;
    }

    let audioCtx = null;
    function ensureAudioCtx() {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
      return audioCtx;
    }

    // ===================================================================
    // WAKELOCK & 3-MODE LIQUID GLASS THEME & NAV
    // ===================================================================
    let wakeLockSentinel = null;
    async function setWakeLock(enable) {
      if (!('wakeLock' in navigator)) {
        showToast('当前浏览器不支持 WakeLock 屏幕常亮 API');
        return;
      }
      try {
        if (enable) {
          wakeLockSentinel = await navigator.wakeLock.request('screen');
          $('btnWakeLock').classList.add('on');
          $('wakeLockLabel').textContent = '常亮开';
          showToast('已开启屏幕常亮，放谱架练琴不会息屏');
          wakeLockSentinel.addEventListener('release', () => {
            $('btnWakeLock').classList.remove('on');
            $('wakeLockLabel').textContent = '常亮关';
            wakeLockSentinel = null;
          });
        } else if (wakeLockSentinel) {
          await wakeLockSentinel.release();
          wakeLockSentinel = null;
          $('btnWakeLock').classList.remove('on');
          $('wakeLockLabel').textContent = '常亮关';
        }
      } catch (e) {
        showToast('未能开启常亮，请保持页面在前台');
      }
    }
    $('btnWakeLock').addEventListener('click', () => setWakeLock(!wakeLockSentinel));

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
      if (state.activeTab === 'stage') drawCurveCanvas();
    }
    $('btnTheme').addEventListener('click', () => {
      const next = THEMES[(THEMES.indexOf(state.theme) + 1) % THEMES.length];
      applyTheme(next);
      showToast(`已切换材质：${next === 'glass-light' ? '晨雾透玻' : next === 'glass-dark' ? '曜石暗玻' : '苹果极简扁平'}`);
    });
    $('themeSegSheet').addEventListener('click', e => {
      const b = e.target.closest('.seg-btn'); if (!b) return;
      applyTheme(b.dataset.th);
    });

    function positionNavThumb() {
      const nav = $('mainNav'), thumb = $('navThumb'), active = nav.querySelector('.nav-btn.active');
      if (!active || !thumb) return;
      const nr = nav.getBoundingClientRect(), ar = active.getBoundingClientRect();
      thumb.style.width = `${ar.width}px`;
      thumb.style.transform = `translateX(${ar.left - nr.left}px)`;
    }
    function switchTab(tab) {
      state.activeTab = tab;
      document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
      document.querySelectorAll('.view-panel').forEach(p => p.classList.toggle('active', p.id === `tab-${tab}`));
      requestAnimationFrame(positionNavThumb);
      updateMiniPill(); saveState();
      if (tab === 'roles') { renderHeatmap(); renderBars7d(); renderRepertoire(); renderRoles(); }
      if (tab === 'stage') { drawCurveCanvas(); renderTakes(); renderPins(); }
      if (tab === 'craft') { renderInsights(); renderRoutine(); renderCounters(); renderPlaybook(); }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    document.querySelectorAll('.nav-btn').forEach(b => b.addEventListener('click', () => switchTab(b.dataset.tab)));
    window.addEventListener('resize', () => { positionNavThumb(); if (state.activeTab === 'stage') drawCurveCanvas(); });

    $('btnZen').addEventListener('click', () => {
      document.body.classList.toggle('zen-mode');
      showToast(document.body.classList.contains('zen-mode') ? '已进入禅定专注模式' : '已退出禅定模式');
    });
    function syncGray(on) {
      document.body.classList.toggle('grayscale-mode', on);
      $('chkGrayscale').checked = on; $('chkGraySheet').checked = on;
    }
    $('chkGrayscale').addEventListener('change', e => syncGray(e.target.checked));
    $('chkGraySheet').addEventListener('change', e => syncGray(e.target.checked));
    $('btnSettings').addEventListener('click', () => $('sheetBackdrop').classList.add('open'));
    $('btnCloseSheet').addEventListener('click', () => $('sheetBackdrop').classList.remove('open'));
    $('sheetBackdrop').addEventListener('click', e => { if (e.target === $('sheetBackdrop')) $('sheetBackdrop').classList.remove('open'); });

    function syncPieceSelectors() {
      const html = state.repertoire.map(p => `<option value="${esc(p.id)}">${esc(p.title)}</option>`).join('');
      ['focusPieceSel', 'craftPieceSel', 'stagePieceSel'].forEach(id => {
        const el = $(id); if (!el) return;
        el.innerHTML = html; el.value = state.selectedPieceId;
      });
      $('badgePieces').textContent = state.repertoire.length;
      const p = getSelectedPiece();
      if (p) {
        $('stagePieceTitle').textContent = p.title;
        $('stagePieceSub').textContent = p.section || '无压缩原始麦克风采集 · 或导入本地真实音频';
        $('stagePieceRole').textContent = p.role ? `舞台定位：${p.role}` : '';
        $('stageCheckpointsRow').innerHTML = (p.checkpoints || []).map(cp => `<span class="tag-mini">${esc(cp)}</span>`).join('');
        $('immPieceTitle').textContent = p.title;
        $('immPieceRole').textContent = p.role || '';
        $('immCheckpoints').innerHTML = (p.checkpoints || []).map(cp => `<span class="tag-mini" style="background:rgba(255,255,255,0.12);color:rgba(255,255,255,0.85);">${esc(cp)}</span>`).join('');
      }
      if (typeof refreshCoachContext === 'function') refreshCoachContext();
    }
    ['focusPieceSel', 'craftPieceSel', 'stagePieceSel'].forEach(id => {
      $(id).addEventListener('change', e => { state.selectedPieceId = e.target.value; syncPieceSelectors(); saveState(); });
    });

    // ===================================================================
    // TAB 1: FOCUS TIMER (rAF + Background Heartbeat), 5s HOLD GATE + 60s MICRO-REST
    // ===================================================================
    const DIAL_CIRC = 2 * Math.PI * 131;
    let focusRunning = false, focusIsRest = false, focusRemainingSec = state.focusDurationMin * 60, focusTotalSec = focusRemainingSec, focusEndAt = 0, focusTickRaf = null, focusBgInterval = null;

    function updateFocusDisplay() {
      $('focusClock').textContent = fmtTime(Math.ceil(focusRemainingSec));
      const frac = focusTotalSec > 0 ? Math.max(0, Math.min(1, 1 - focusRemainingSec / focusTotalSec)) : 0;
      const prog = $('dialProgress');
      prog.setAttribute('stroke-dashoffset', (DIAL_CIRC * frac).toFixed(2));
      prog.classList.toggle('rest', focusIsRest);
      $('dialModeLabel').textContent = focusIsRest ? '休整缓冲' : '深度练琴';
      $('dialSub').textContent = focusRunning ? (focusIsRest ? '远离琴键，放松双肩' : '专注托管运行中') : '点击下方开始';
      $('btnFocusStart').innerHTML = focusRunning
        ? `<svg class="ico ico-sm"><use href="#i-pause"/></svg><span>暂停</span>`
        : `<svg class="ico ico-sm"><use href="#i-play"/></svg><span>${focusRemainingSec < focusTotalSec && focusRemainingSec > 0 ? '继续专注' : '开始专注托管'}</span>`;
      updateMiniPill();
    }
    function updateMiniPill() {
      const pill = $('miniPill');
      if (focusRunning && state.activeTab !== 'focus') {
        pill.classList.remove('hidden'); $('miniPillText').textContent = `专注 ${fmtTime(Math.ceil(focusRemainingSec))}`;
        pill.onclick = () => switchTab('focus');
      } else if (metroRunning && state.activeTab !== 'craft') {
        pill.classList.remove('hidden'); $('miniPillText').textContent = `节拍 ${state.bpm} BPM`;
        pill.onclick = () => switchTab('craft');
      } else pill.classList.add('hidden');
    }
    $('miniPill').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $('miniPill').click(); } });

    function stopFocusLoops() {
      cancelAnimationFrame(focusTickRaf); focusTickRaf = null;
      clearInterval(focusBgInterval); focusBgInterval = null;
    }

    function checkFocusTick() {
      if (!focusRunning) return;
      focusRemainingSec = Math.max(0, (focusEndAt - Date.now()) / 1000);
      if (focusRemainingSec <= 0) {
        focusRunning = false; stopFocusLoops(); playSoftChime();
        if (!focusIsRest) {
          const mins = Math.max(1, Math.round(focusTotalSec / 60));
          const tk = todayKey(0), hr = new Date().getHours();
          if (state.focusSessionsDate !== tk) { state.focusSessionsDate = tk; state.focusSessionsToday = 0; }
          state.dailyLog[tk] = (state.dailyLog[tk] || 0) + mins;
          state.heatmap24[hr] = (state.heatmap24[hr] || 0) + mins;
          state.focusMinutesTotal += mins;
          state.focusSessionsToday += 1;
          const p = getSelectedPiece();
          if (p) state.pieceMinutes[p.id] = (state.pieceMinutes[p.id] || 0) + mins;
          saveState(); renderFocusStats(); showToast(`已完成 ${mins} 分钟深度专注`);
          if ($('chkPomodoro').checked) {
            focusIsRest = true; focusTotalSec = 300; focusRemainingSec = 300; focusEndAt = Date.now() + 300000;
            focusRunning = true; setLiveStatus('休整 5:00', 'active');
            startFocusLoops(); updateFocusDisplay(); return;
          }
        } else {
          focusIsRest = false; focusTotalSec = state.focusDurationMin * 60; focusRemainingSec = focusTotalSec;
          showToast('休整结束，准备下一轮');
        }
        setLiveStatus('待命'); updateFocusDisplay(); return;
      }
      updateFocusDisplay();
    }

    function startFocusLoops() {
      stopFocusLoops();
      const rafStep = () => {
        if (!focusRunning) return;
        checkFocusTick();
        if (focusRunning) focusTickRaf = requestAnimationFrame(rafStep);
      };
      focusTickRaf = requestAnimationFrame(rafStep);
      focusBgInterval = setInterval(checkFocusTick, 1000);
    }

    $('btnFocusStart').addEventListener('click', () => {
      if (focusRunning) { focusRunning = false; stopFocusLoops(); setLiveStatus('已暂停'); updateFocusDisplay(); }
      else {
        if (focusRemainingSec <= 0) { focusRemainingSec = state.focusDurationMin * 60; focusTotalSec = focusRemainingSec; }
        focusEndAt = Date.now() + focusRemainingSec * 1000; focusRunning = true;
        setLiveStatus(focusIsRest ? '休整中' : '专注中', 'active'); updateFocusDisplay();
        startFocusLoops();
      }
    });
    $('btnFocusReset').addEventListener('click', () => {
      focusRunning = false; focusIsRest = false; stopFocusLoops();
      focusTotalSec = state.focusDurationMin * 60; focusRemainingSec = focusTotalSec;
      setLiveStatus('待命'); updateFocusDisplay();
    });
    $('focusPresets').addEventListener('click', e => {
      const btn = e.target.closest('.seg-btn'); if (!btn) return;
      $('focusPresets').querySelectorAll('.seg-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active'); state.focusDurationMin = Number(btn.dataset.min);
      if (!focusRunning) { focusIsRest = false; focusTotalSec = state.focusDurationMin * 60; focusRemainingSec = focusTotalSec; updateFocusDisplay(); }
      saveState();
    });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && focusRunning) checkFocusTick();
      if (!document.hidden && focusRunning && !focusIsRest && $('chkTabWatch').checked) {
        $('focusWhisper').textContent = '欢迎回来。先吐一口气，重新把注意力放回指尖与耳朵。';
        showToast('已切回专注空间，深呼吸继续');
      }
    });

    // Restored 5-Second Hold Gate + 60-Second Grayscale Micro-Rest
    let gateRaf = null, gateStart = 0, gateUnlocked = false, microRestTimer = null;
    const GATE_MS = 5000, GATE_CIRC = 2 * Math.PI * 70;
    function resetHoldGateModal() {
      cancelAnimationFrame(gateRaf); clearInterval(microRestTimer);
      gateUnlocked = false;
      $('holdGateArc').setAttribute('stroke-dashoffset', GATE_CIRC.toFixed(2));
      $('holdGateLabel').innerHTML = '长按 5 秒<br/>稳住呼吸再决定';
      $('btnGateRest').disabled = true;
      $('microRestBanner').classList.add('hidden');
    }
    $('btnSlipGate').addEventListener('click', () => {
      resetHoldGateModal();
      $('slipBackdrop').classList.add('open');
    });
    $('slipBackdrop').addEventListener('click', e => {
      if (e.target === $('slipBackdrop')) { resetHoldGateModal(); $('slipBackdrop').classList.remove('open'); }
    });
    function startHoldGate() {
      if (gateUnlocked) return;
      gateStart = performance.now();
      const step = now => {
        const el = now - gateStart;
        const p = Math.min(1, el / GATE_MS);
        $('holdGateArc').setAttribute('stroke-dashoffset', (GATE_CIRC * (1 - p)).toFixed(1));
        const rem = Math.max(0, Math.ceil((GATE_MS - el) / 1000));
        $('holdGateLabel').innerHTML = p >= 1 ? '已稳住呼吸<br/>可选回神或微休' : `继续按住 ${rem} 秒<br/>慢呼气`;
        if (p >= 1) {
          gateUnlocked = true;
          $('btnGateRest').disabled = false;
          playSoftChime();
          return;
        }
        gateRaf = requestAnimationFrame(step);
      };
      gateRaf = requestAnimationFrame(step);
    }
    function endHoldGate() {
      if (gateUnlocked) return;
      cancelAnimationFrame(gateRaf);
      $('holdGateArc').setAttribute('stroke-dashoffset', GATE_CIRC.toFixed(2));
      $('holdGateLabel').innerHTML = '长按 5 秒<br/>稳住呼吸再决定';
    }
    const holdGateBtn = $('btnHoldGate');
    holdGateBtn.addEventListener('pointerdown', startHoldGate);
    holdGateBtn.addEventListener('pointerup', endHoldGate);
    holdGateBtn.addEventListener('pointerleave', endHoldGate);
    holdGateBtn.addEventListener('pointercancel', endHoldGate);
    holdGateBtn.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); startHoldGate(); } });
    holdGateBtn.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') endHoldGate(); });
    $('urgeTags').addEventListener('click', e => {
      const c = e.target.closest('.pill-chip'); if (!c) return;
      c.classList.toggle('active');
      if (c.classList.contains('active')) { state.urgeStats[c.dataset.urge] = (state.urgeStats[c.dataset.urge] || 0) + 1; saveState(); }
    });
    $('btnGateBack').addEventListener('click', () => {
      clearInterval(microRestTimer);
      state.interceptsTotal += 1; saveState(); renderFocusStats();
      $('slipBackdrop').classList.remove('open');
      $('urgeTags').querySelectorAll('.pill-chip').forEach(c => c.classList.remove('active'));
      $('focusWhisper').textContent = '好样的！成功刹住一次手滑，现在只弹 30 秒慢速大架子。';
      showToast('成功回神 +1，继续稳住');
    });
    $('btnGateRest').addEventListener('click', () => {
      syncGray(true);
      let left = 60;
      $('microRestBanner').classList.remove('hidden');
      $('microRestBanner').textContent = `60 秒灰度微休息中：${left}s（远离多巴胺刺激）`;
      clearInterval(microRestTimer);
      microRestTimer = setInterval(() => {
        left--;
        if (left <= 0) {
          clearInterval(microRestTimer); playSoftChime();
          $('microRestBanner').textContent = '60 秒微休息已结束，点击上方「我回神了，继续练」';
        } else $('microRestBanner').textContent = `60 秒灰度微休息中：${left}s（远离多巴胺刺激）`;
      }, 1000);
    });

    function computeStreak() {
      let d = 0;
      for (let i = 0; i < 365; i++) { if ((state.dailyLog[todayKey(i)] || 0) > 0) d++; else if (i > 0) break; }
      return d;
    }
    function renderFocusStats() {
      $('statFocusMin').textContent = state.dailyLog[todayKey(0)] || 0;
      $('statFocusSessions').textContent = state.focusSessionsToday || 0;
      $('statIntercepts').textContent = state.interceptsTotal || 0;
      $('statStreakDays').textContent = computeStreak();

      // 24-hour distribution
      const maxH = Math.max(15, ...state.heatmap24);
      $('hours24Grid').innerHTML = state.heatmap24.map((v, h) => `
        <div class="h24-col" title="${h}:00 — ${v} 分钟">
          <div class="h24-bar" style="height:${Math.max(6, Math.round((v / maxH) * 100))}%;opacity:${v > 0 ? 0.88 : 0.18};"></div>
          <span class="h24-lbl">${h % 3 === 0 ? h : ''}</span>
        </div>`).join('');

      const entries = state.repertoire.map(p => ({ title: p.title, min: state.pieceMinutes[p.id] || 0 }));
      const maxM = Math.max(1, ...entries.map(e => e.min));
      $('pieceBars').innerHTML = entries.some(e => e.min > 0)
        ? entries.map((e, i) => `
          <div style="display:grid;grid-template-columns:minmax(0,180px) 1fr 56px;align-items:center;gap:12px;font-size:12.5px;">
            <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--ink-2);">${esc(e.title)}</span>
            <div class="bar-track"><div class="bar-fill ${i % 2 ? 'brass' : ''}" style="width:${Math.round((e.min / maxM) * 100)}%"></div></div>
            <span class="tabular" style="text-align:right;font-weight:620;">${e.min} 分</span>
          </div>`).join('')
        : '<div style="font-size:12.5px;color:var(--ink-3);">完成一轮专注后，这里将按曲目展示累计投入时间。</div>';
    }

    // Breathing Modal
    let breathMode = 'box', breathTimer = null, breathRunning = false;
    const BREATH_SEQS = {
      box: [{ label: '吸气', sec: 4, scale: 1.55 }, { label: '屏住', sec: 4, scale: 1.55 }, { label: '呼气', sec: 4, scale: 0.92 }, { label: '空歇', sec: 4, scale: 0.92 }],
      '478': [{ label: '鼻吸', sec: 4, scale: 1.55 }, { label: '轻屏', sec: 7, scale: 1.55 }, { label: '缓呼', sec: 8, scale: 0.90 }]
    };
    function positionPetals(scale) {
      const dist = 26 * (scale - 0.55);
      $('bp1').style.transform = `translate(0, ${-dist}px) scale(${scale})`;
      $('bp2').style.transform = `translate(${dist * 0.88}px, ${dist * 0.55}px) scale(${scale})`;
      $('bp3').style.transform = `translate(${-dist * 0.88}px, ${dist * 0.55}px) scale(${scale})`;
    }
    positionPetals(1);
    function stopBreath() { breathRunning = false; clearInterval(breathTimer); $('btnBreathStart').textContent = '开始呼吸引导'; $('breathPhase').textContent = '准备'; $('breathCount').textContent = '4'; positionPetals(1); }
    $('btnOpenBreath').addEventListener('click', () => $('breathBackdrop').classList.add('open'));
    $('btnCloseBreath').addEventListener('click', () => { stopBreath(); $('breathBackdrop').classList.remove('open'); });
    $('breathBackdrop').addEventListener('click', e => { if (e.target === $('breathBackdrop')) { stopBreath(); $('breathBackdrop').classList.remove('open'); } });
    $('breathModes').addEventListener('click', e => {
      const b = e.target.closest('.seg-btn'); if (!b) return;
      $('breathModes').querySelectorAll('.seg-btn').forEach(x => x.classList.remove('active'));
      b.classList.add('active'); breathMode = b.dataset.bmode; stopBreath();
    });
    $('btnBreathStart').addEventListener('click', () => {
      if (breathRunning) { stopBreath(); return; }
      breathRunning = true; $('btnBreathStart').textContent = '停止引导';
      const seq = BREATH_SEQS[breathMode]; let idx = 0, left = seq[0].sec;
      const paint = () => {
        const s = seq[idx]; $('breathPhase').textContent = s.label; $('breathCount').textContent = left;
        [$('bp1'), $('bp2'), $('bp3')].forEach(el => { el.style.transitionDuration = `${s.sec}s`; });
        positionPetals(s.scale);
      };
      paint();
      breathTimer = setInterval(() => { left--; if (left <= 0) { idx = (idx + 1) % seq.length; left = seq[idx].sec; paint(); } else $('breathCount').textContent = left; }, 1000);
    });

    // Ambient Noise
    let noiseActive = false, noiseMode = 'brown', noiseNode = null, noiseGain = null;
    function buildNoiseBuffer(ctx, mode) {
      const len = ctx.sampleRate * 3, buf = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const out = buf.getChannelData(ch); let last = 0, b0 = 0, b1 = 0, b2 = 0;
        for (let i = 0; i < len; i++) {
          const w = Math.random() * 2 - 1;
          if (mode === 'brown' || mode === 'hall') { last = (last + 0.02 * w) / 1.02; out[i] = last * 2.8; }
          else if (mode === 'rain') { b0 = 0.997 * b0 + w * 0.029; b1 = 0.985 * b1 + w * 0.032; b2 = 0.950 * b2 + w * 0.048; out[i] = (b0 + b1 + b2 + w * 0.06) * 0.7; }
          else { last = (last + 0.014 * w) / 1.014; out[i] = last * 2.2 + (Math.random() < 0.0003 ? Math.random() * 0.14 : 0); }
        }
      }
      return buf;
    }
    function startNoise() {
      const ctx = ensureAudioCtx(); stopNoise();
      noiseNode = ctx.createBufferSource(); noiseNode.buffer = buildNoiseBuffer(ctx, noiseMode); noiseNode.loop = true;
      const filt = ctx.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = noiseMode === 'hall' ? 260 : noiseMode === 'rain' ? 1450 : 520;
      noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0.001, ctx.currentTime);
      noiseGain.gain.exponentialRampToValueAtTime(Math.max(0.001, (Number($('noiseVol').value) / 100) * 0.42), ctx.currentTime + 0.4);
      noiseNode.connect(filt).connect(noiseGain).connect(ctx.destination); noiseNode.start();
      noiseActive = true; $('btnNoiseToggle').textContent = '关闭环境音'; $('btnNoiseToggle').classList.add('btn-primary');
    }
    function stopNoise() {
      if (noiseNode) { try { noiseNode.stop(); noiseNode.disconnect(); } catch (e) {} noiseNode = null; }
      noiseActive = false; $('btnNoiseToggle').textContent = '开启环境音'; $('btnNoiseToggle').classList.remove('btn-primary');
    }
    $('btnNoiseToggle').addEventListener('click', () => noiseActive ? stopNoise() : startNoise());
    $('noiseModes').addEventListener('click', e => {
      const c = e.target.closest('.pill-chip'); if (!c) return;
      $('noiseModes').querySelectorAll('.pill-chip').forEach(x => x.classList.remove('active'));
      c.classList.add('active'); noiseMode = c.dataset.noise; if (noiseActive) startNoise();
    });
    $('noiseVol').addEventListener('input', e => {
      const v = Number(e.target.value); $('noiseVolVal').textContent = `${v}%`;
      if (noiseGain && audioCtx) noiseGain.gain.setTargetAtTime((v / 100) * 0.42, audioCtx.currentTime, 0.08);
    });
    function playSoftChime() {
      const ctx = ensureAudioCtx(), now = ctx.currentTime;
      [523.25, 659.25].forEach((freq, idx) => {
        const osc = ctx.createOscillator(), g = ctx.createGain();
        osc.type = 'sine'; osc.frequency.setValueAtTime(freq, now + idx * 0.14);
        g.gain.setValueAtTime(0.0001, now + idx * 0.14);
        g.gain.exponentialRampToValueAtTime(0.08, now + idx * 0.14 + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.14 + 0.72);
        osc.connect(g).connect(ctx.destination); osc.start(now + idx * 0.14); osc.stop(now + idx * 0.14 + 0.78);
      });
    }

    // Thought Inbox
    function renderThoughts() {
      const box = $('thoughtList');
      if (!state.thoughts.length) { box.innerHTML = '<div style="padding:16px;font-size:13px;color:var(--ink-3);text-align:center;">暂无暂存念头，专注练琴吧。</div>'; return; }
      box.innerHTML = state.thoughts.map((t, i) => `
        <div class="inset-row">
          <span style="font-size:13.5px;flex:1;line-height:1.45;">${esc(t.text)}</span>
          <div style="display:flex;gap:4px;">
            <button class="btn btn-xs" data-promote="${i}" type="button">转心得</button>
            <button class="btn btn-icon btn-xs" data-delth="${i}" type="button"><svg class="ico ico-sm" style="width:12px;height:12px;"><use href="#i-x"/></svg></button>
          </div>
        </div>`).join('');
    }
    function addThought() {
      const val = $('thoughtInput').value.trim(); if (!val) return;
      state.thoughts.unshift({ text: val, ts: Date.now() }); $('thoughtInput').value = '';
      saveState(); renderThoughts(); showToast('已暂存念头，回到琴键上');
    }
    $('btnThoughtAdd').addEventListener('click', addThought);
    $('thoughtInput').addEventListener('keydown', e => { if (e.key === 'Enter') addThought(); });
    $('btnThoughtClear').addEventListener('click', () => { state.thoughts = []; saveState(); renderThoughts(); });
    $('thoughtList').addEventListener('click', e => {
      const pr = e.target.closest('[data-promote]'), dl = e.target.closest('[data-delth]');
      if (pr) { const item = state.thoughts.splice(Number(pr.dataset.promote), 1)[0]; if (item) state.insights.unshift({ id: 'ins_' + Date.now(), text: item.text, tags: ['暂存升格'], pinned: false }); saveState(); renderThoughts(); renderInsights(); showToast('已升格至练琴心得'); }
      else if (dl) { state.thoughts.splice(Number(dl.dataset.delth), 1); saveState(); renderThoughts(); }
    });
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    let thoughtListening = false;
    $('btnThoughtMic').addEventListener('click', () => {
      if (!SpeechRec) return showToast('当前浏览器不支持语音口述');
      if (thoughtListening) return;
      thoughtListening = true;
      $('btnThoughtMic').classList.add('btn-primary');
      const rec = new SpeechRec(); rec.lang = 'zh-CN'; rec.interimResults = false;
      const done = () => { thoughtListening = false; $('btnThoughtMic').classList.remove('btn-primary'); };
      rec.onresult = ev => { $('thoughtInput').value = ev.results[0][0].transcript; addThought(); done(); };
      rec.onerror = () => { showToast('未能识别语音'); done(); };
      rec.onend = done;
      try { rec.start(); showToast('请口述念头…'); } catch (e) { done(); }
    });

    // ===================================================================
    // TAB 2: STUDIO PHYSICAL-MODELING ACOUSTIC METRONOME + A440 + DUAL COUNTERS
    // ===================================================================
    let metroRunning = false, metroTimer = null, nextNoteTime = 0, currentStep = 0, barCount = 0, pendDir = 1, tapTimes = [];
    let metroUiTimers = [];
    let metroBus = null, metroBankCache = null;
    let a440Nodes = null, a440AutoTimer = null;

    function tempoMarking(bpm) {
      if (bpm < 50) return 'Largo · 广板'; if (bpm < 66) return 'Adagio · 柔板'; if (bpm < 80) return 'Andante · 行板';
      if (bpm < 104) return 'Moderato · 中板'; if (bpm < 124) return 'Allegretto · 小快板'; if (bpm < 156) return 'Allegro · 快板';
      if (bpm < 178) return 'Vivace · 急促'; return 'Presto · 急板';
    }

    // Build Studio Master Bus: Dry + Subtle Wooden Practice-Room Early Reflections -> Soft Limiter -> Master Gain
    function ensureMetroBus(ctx) {
      if (metroBus && metroBus.ctx === ctx) {
        const vol = Math.max(0.1, Math.min(1.0, (state.metroVol || 82) / 100));
        metroBus.masterGain.gain.setTargetAtTime(vol * 0.92, ctx.currentTime, 0.02);
        metroBus.wetGain.gain.setTargetAtTime(state.metroRoom ? 0.19 : 0.0, ctx.currentTime, 0.03);
        return metroBus;
      }
      const input = ctx.createGain();
      const dryGain = ctx.createGain(); dryGain.gain.value = 0.92;
      const wetGain = ctx.createGain(); wetGain.gain.value = state.metroRoom ? 0.19 : 0.0;

      // Subtle 165ms wooden conservatory studio early-reflection IR
      const sr = ctx.sampleRate, irLen = Math.floor(sr * 0.165);
      const ir = ctx.createBuffer(2, irLen, sr);
      const taps = [[0.008, 0.55], [0.015, -0.42], [0.024, 0.36], [0.037, -0.28], [0.052, 0.22], [0.074, -0.15]];
      for (let ch = 0; ch < 2; ch++) {
        const d = ir.getChannelData(ch);
        let lp = 0;
        taps.forEach(([tSec, amp], ti) => {
          const idx = Math.floor((tSec + (ch ? 0.0018 * (ti + 1) : 0)) * sr);
          if (idx < irLen) d[idx] += amp * (ch ? 0.94 : 1.0);
        });
        for (let i = Math.floor(sr * 0.012); i < irLen; i++) {
          const env = Math.pow(1 - i / irLen, 3.2) * 0.16;
          const white = (Math.random() * 2 - 1) * env;
          lp = lp * 0.72 + white * 0.28; // warm wooden absorption
          d[i] += lp;
        }
      }
      const conv = ctx.createConvolver(); conv.buffer = ir;
      const roomLp = ctx.createBiquadFilter(); roomLp.type = 'lowpass'; roomLp.frequency.value = 3200;

      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -10; comp.knee.value = 12; comp.ratio.value = 4; comp.attack.value = 0.002; comp.release.value = 0.06;

      const masterGain = ctx.createGain();
      masterGain.gain.value = Math.max(0.1, Math.min(1.0, (state.metroVol || 82) / 100)) * 0.92;

      input.connect(dryGain).connect(comp);
      input.connect(conv).connect(roomLp).connect(wetGain).connect(comp);
      comp.connect(masterGain).connect(ctx.destination);
      metroBus = { ctx, input, dryGain, wetGain, masterGain };
      return metroBus;
    }

    // Pre-Render High-Resolution Physical-Modeling Acoustic Buffers (zero runtime CPU spikes!)
    function synthAcousticClick(ctx, tone, tier) {
      const sr = ctx.sampleRate;
      const dur = tone === 'marimba' ? 0.26 : tone === 'mech' && tier === 'accent' ? 0.19 : 0.11;
      const len = Math.floor(sr * dur);
      const buf = ctx.createBuffer(1, len, sr);
      const out = buf.getChannelData(0);
      const isAcc = tier === 'accent', isSub = tier === 'sub';
      const gainScale = isAcc ? 1.0 : isSub ? 0.42 : 0.76;

      // Deterministic pseudo-random noise so acoustic clicks are crisp & consistent
      let seed = (tone.charCodeAt(0) * 9301 + (isAcc ? 7 : isSub ? 3 : 5) * 49297) % 233280;
      const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return (seed / 233280) * 2 - 1; };

      if (tone === 'wood') {
        // Carved Burmese Rosewood Temple Block (5 inharmonic wood modes + mallet impact + hollow air cavity)
        const f0 = isAcc ? 1020 : isSub ? 1280 : 770;
        const modes = [
          [0.51, 0.16, 46],   // hollow cavity thump
          [1.00, 1.00, 38],   // fundamental wood shell
          [1.49, 0.56, 62],   // asymmetric carve overtone
          [2.34, 0.34, 98],   // upper woody ring
          [3.41, 0.18, 155],  // bright strike partial
          [4.78, 0.09, 230]   // transient edge snap
        ];
        let lpN = 0, hpN = 0, prevN = 0;
        for (let i = 0; i < len; i++) {
          const t = i / sr;
          const pitchEnv = 1 + 0.075 * Math.exp(-t * 360);
          const atk = 1 - Math.exp(-t * 2800);
          let sum = 0;
          for (let m = 0; m < modes.length; m++) {
            const [ratio, amp, decay] = modes[m];
            const phase = 2 * Math.PI * f0 * ratio * (t + (0.075 / 360) * (1 - Math.exp(-t * 360)));
            sum += amp * Math.sin(phase) * Math.exp(-t * decay * (isSub ? 1.45 : 1.0));
          }
          // Band-shaped wooden mallet impact (2.5ms)
          const w = rnd();
          lpN = lpN * 0.55 + w * 0.45;
          hpN = lpN - prevN; prevN = lpN;
          const mallet = hpN * 0.52 * Math.exp(-t * 420);
          out[i] = Math.tanh((sum * 0.48 + mallet) * atk * gainScale);
        }
      } else if (tone === 'mech') {
        // Wittner German Mechanical Mahogany Pyramid Metronome (+ authentic Beat-1 brass bell ping!)
        const bodyF = isAcc ? 1220 : isSub ? 1680 : 980;
        let lp = 0, prev = 0;
        for (let i = 0; i < len; i++) {
          const t = i / sr;
          // Double-impulse anchor escapement transient (release at 0ms + pallet catch at 1.4ms)
          const n = rnd();
          lp = lp * 0.48 + n * 0.52;
          const bp = lp - prev * 0.72; prev = lp;
          const imp1 = Math.exp(-t * 950);
          const imp2 = t > 0.0014 ? 0.65 * Math.exp(-(t - 0.0014) * 1100) : 0;
          const escapement = bp * (imp1 + imp2) * 0.95;

          // Hollow mahogany pyramid box resonance
          const box =
            0.55 * Math.sin(2 * Math.PI * bodyF * 0.58 * t) * Math.exp(-t * 68) +
            0.78 * Math.sin(2 * Math.PI * bodyF * t) * Math.exp(-t * 88) +
            0.42 * Math.sin(2 * Math.PI * bodyF * 1.86 * t) * Math.exp(-t * 145) +
            0.20 * Math.sin(2 * Math.PI * bodyF * 3.12 * t) * Math.exp(-t * 240);

          // Delicate Wittner brass bell ping on accented downbeat
          let bell = 0;
          if (isAcc) {
            const bAtk = 1 - Math.exp(-t * 2200);
            bell = bAtk * (
              0.28 * Math.sin(2 * Math.PI * 3136 * t) * Math.exp(-t * 22) +
              0.12 * Math.sin(2 * Math.PI * 6240 * t) * Math.exp(-t * 38) +
              0.05 * Math.sin(2 * Math.PI * 9120 * t) * Math.exp(-t * 64)
            );
          }
          const atk = 1 - Math.exp(-t * 4500);
          out[i] = Math.tanh((escapement * 0.72 + box * 0.44 + bell) * atk * gainScale);
        }
      } else if (tone === 'rim') {
        // Studio Maple Cross-Stick Rimshot (crisp snare hoop + shell body + damped snare air)
        const shellF = isAcc ? 520 : isSub ? 760 : 430;
        let hp = 0, prev = 0;
        for (let i = 0; i < len; i++) {
          const t = i / sr;
          const atk = 1 - Math.exp(-t * 5200);
          const n = rnd(); hp = n - prev * 0.84; prev = n;
          const stick = hp * 0.72 * Math.exp(-t * 640);
          const shell =
            0.68 * Math.sin(2 * Math.PI * shellF * t) * Math.exp(-t * 58) +
            0.54 * Math.sin(2 * Math.PI * shellF * 2.52 * t) * Math.exp(-t * 115) +
            0.30 * Math.sin(2 * Math.PI * shellF * 5.65 * t) * Math.exp(-t * 210);
          const wireAir = hp * 0.14 * Math.exp(-t * 180);
          out[i] = Math.tanh((stick + shell * 0.52 + wireAir) * atk * gainScale);
        }
      } else if (tone === 'marimba') {
        // Concert Rosewood Marimba (authentic 1 : 3.98 : 9.8 tuned bar overtones + yarn mallet warmth)
        const f0 = isAcc ? 1046.5 : isSub ? 659.25 : 783.99; // C6 / G5 / E5
        let lp = 0;
        for (let i = 0; i < len; i++) {
          const t = i / sr;
          const atk = 1 - Math.exp(-t * 950);
          const bar =
            1.00 * Math.sin(2 * Math.PI * f0 * t) * Math.exp(-t * (isSub ? 28 : 16)) +
            0.30 * Math.sin(2 * Math.PI * (f0 * 3.98) * t) * Math.exp(-t * 48) +
            0.09 * Math.sin(2 * Math.PI * (f0 * 9.82) * t) * Math.exp(-t * 120);
          lp = lp * 0.82 + rnd() * 0.18;
          const yarn = lp * 0.24 * Math.exp(-t * 260);
          out[i] = Math.tanh((bar * 0.62 + yarn) * atk * gainScale);
        }
      } else {
        // Warm Damped Felt Pulse (gentle late-night practice)
        const f0 = isAcc ? 460 : isSub ? 580 : 340;
        for (let i = 0; i < len; i++) {
          const t = i / sr;
          const atk = 1 - Math.exp(-t * 680);
          const sig =
            0.90 * Math.sin(2 * Math.PI * f0 * t) * Math.exp(-t * 42) +
            0.22 * Math.sin(2 * Math.PI * f0 * 2.02 * t) * Math.exp(-t * 95);
          out[i] = Math.tanh(sig * 0.65 * atk * gainScale);
        }
      }
      return buf;
    }

    function getMetroBuffer(ctx, tone, tier) {
      if (!metroBankCache || metroBankCache.ctx !== ctx) metroBankCache = { ctx, map: {} };
      const key = `${tone}::${tier}`;
      if (!metroBankCache.map[key]) metroBankCache.map[key] = synthAcousticClick(ctx, tone, tier);
      return metroBankCache.map[key];
    }

    function playClickSound(ctx, time, level, isSub) {
      const bus = ensureMetroBus(ctx);
      const tone = state.metroTone || 'wood';
      const tier = isSub ? 'sub' : level === 2 ? 'accent' : 'beat';
      const src = ctx.createBufferSource();
      src.buffer = getMetroBuffer(ctx, tone, tier);
      src.connect(bus.input);
      src.start(time);
    }

    // Steinway A440 Tuning Fork Reference Tone
    function stopA440() {
      clearTimeout(a440AutoTimer); a440AutoTimer = null;
      if (a440Nodes) {
        const { ctx, g, oscs } = a440Nodes;
        try {
          g.gain.cancelScheduledValues(ctx.currentTime);
          g.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.04);
          oscs.forEach(o => o.stop(ctx.currentTime + 0.18));
        } catch (e) {}
        a440Nodes = null;
      }
      $('btnToneA440')?.classList.remove('btn-primary');
      if ($('btnToneA440')) $('btnToneA440').textContent = 'A440 音叉';
    }
    $('btnToneA440')?.addEventListener('click', () => {
      if (a440Nodes) { stopA440(); return; }
      const ctx = ensureAudioCtx(), now = ctx.currentTime;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(0.18, now + 0.04);
      g.gain.exponentialRampToValueAtTime(0.06, now + 5.8);
      g.connect(ctx.destination);
      const oscs = [[440, 1.0], [880, 0.14], [1320, 0.04]].map(([f, amp]) => {
        const o = ctx.createOscillator(), og = ctx.createGain();
        o.type = 'sine'; o.frequency.value = f; og.gain.value = amp;
        o.connect(og).connect(g); o.start(now); return o;
      });
      a440Nodes = { ctx, g, oscs };
      $('btnToneA440').classList.add('btn-primary');
      $('btnToneA440').textContent = '停止 A440';
      a440AutoTimer = setTimeout(stopA440, 6000);
    });

    function renderBeatMatrix() {
      const box = $('beatMatrix'); box.innerHTML = '';
      for (let i = 0; i < state.metroBeats; i++) {
        const lvl = state.metroAccents[i] ?? (i === 0 ? 2 : 1);
        const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'beat-node'; btn.dataset.lvl = lvl; btn.dataset.beat = i;
        btn.innerHTML = `<span class="tabular">${i + 1}</span><span class="b-pip"></span>`;
        btn.addEventListener('click', () => { state.metroAccents[i] = ((state.metroAccents[i] ?? 1) + 1) % 3; renderBeatMatrix(); saveState(); });
        box.appendChild(btn);
      }
    }
    function syncRatioChips() {
      const ratio = state.baseBpm ? state.bpm / state.baseBpm : 1;
      $('speedRatios').querySelectorAll('.pill-chip').forEach(c => {
        const r = Number(c.dataset.ratio);
        c.classList.toggle('active', Math.abs(ratio - r) < 0.025);
      });
      if ($('baseBpmBadge')) {
        $('baseBpmBadge').textContent = state.bpm !== state.baseBpm ? `基准原速 ${state.baseBpm} BPM (${Math.round(ratio * 100)}%)` : '';
      }
    }
    function setBpm(val, isBase = false) {
      const c = Math.max(36, Math.min(220, Math.round(val)));
      state.bpm = c; if (isBase) state.baseBpm = c;
      $('metroBpmVal').textContent = c; $('metroSlider').value = c; $('metroTempoWord').textContent = tempoMarking(c);
      syncRatioChips();
      if (metroRunning) setLiveStatus(`节拍 ${c}`, 'active');
      updateMiniPill(); saveState();
    }
    function clearMetroUiTimers() {
      metroUiTimers.forEach(id => clearTimeout(id));
      metroUiTimers = [];
    }
    function scheduler() {
      if (!metroRunning) return;
      const ctx = ensureAudioCtx(), sub = state.metroSubdiv, secPerStep = (60.0 / state.bpm) / sub;
      const [playBars, muteBars] = ($('selSilentBar').value || '0,0').split(',').map(Number), cycleLen = playBars + muteBars;
      while (nextNoteTime < ctx.currentTime + 0.1) {
        const beatIdx = Math.floor(currentStep / sub) % state.metroBeats, isSub = (currentStep % sub) !== 0;
        const isSilent = cycleLen > 0 && (barCount % cycleLen) >= playBars;
        const level = state.metroAccents[beatIdx] ?? (beatIdx === 0 ? 2 : 1);
        if (!isSilent && level > 0) playClickSound(ctx, nextNoteTime, level, isSub);
        const delayMs = Math.max(0, (nextNoteTime - ctx.currentTime) * 1000);
        const sB = beatIdx, sS = isSub, sSi = isSilent, sLvl = level;
        const tid = setTimeout(() => {
          metroUiTimers = metroUiTimers.filter(x => x !== tid);
          if (!metroRunning || sS) return;
          $('beatMatrix').querySelectorAll('.beat-node').forEach(el => { el.classList.toggle('now', Number(el.dataset.beat) === sB); el.classList.toggle('silent-bar', sSi); });
          pendDir = -pendDir;
          const arm = $('pendulumArm');
          arm.style.transform = `rotate(${pendDir * 25}deg)`;
          arm.classList.toggle('accent-hit', !sSi && sLvl === 2);
          arm.classList.toggle('silent-hit', sSi);
          $('silentBarStatus').textContent = sSi ? '静音小节（内在默数）' : '';
        }, delayMs);
        metroUiTimers.push(tid);
        currentStep++;
        if (currentStep >= state.metroBeats * sub) {
          currentStep = 0; barCount++;
          const ramp = Number($('selRamp').value);
          if (ramp > 0 && barCount % (ramp === 5 ? 8 : 4) === 0 && state.bpm < 220) setBpm(Math.min(220, state.bpm + ramp), false);
        }
        nextNoteTime += secPerStep;
      }
      metroTimer = setTimeout(scheduler, 25);
    }
    function startMetro() {
      const ctx = ensureAudioCtx();
      clearMetroUiTimers();
      metroRunning = true; currentStep = 0; barCount = 0; nextNoteTime = ctx.currentTime + 0.05;
      $('btnMetroToggle').innerHTML = `<svg class="ico ico-sm"><use href="#i-stop"/></svg><span>停止节拍器</span>`;
      $('btnMetroToggle').classList.add('btn-danger');
      $('btnMetroToggle').classList.remove('btn-primary');
      setLiveStatus(`节拍 ${state.bpm}`, 'active'); updateMiniPill(); scheduler();
    }
    function stopMetro() {
      metroRunning = false; clearTimeout(metroTimer); clearMetroUiTimers();
      $('btnMetroToggle').innerHTML = `<svg class="ico ico-sm"><use href="#i-play"/></svg><span>启动节拍器</span>`;
      $('btnMetroToggle').classList.remove('btn-danger');
      $('btnMetroToggle').classList.add('btn-primary');
      $('beatMatrix').querySelectorAll('.beat-node').forEach(el => el.classList.remove('now', 'silent-bar'));
      $('pendulumArm').style.transform = 'rotate(0deg)';
      $('pendulumArm').classList.remove('accent-hit', 'silent-hit');
      $('silentBarStatus').textContent = '';
      if (!focusRunning) setLiveStatus('待命'); updateMiniPill();
    }
    $('btnMetroToggle').addEventListener('click', () => metroRunning ? stopMetro() : startMetro());
    $('btnBpmDown').addEventListener('click', () => setBpm(state.bpm - 1, true));
    $('btnBpmUp').addEventListener('click', () => setBpm(state.bpm + 1, true));
    $('metroSlider').addEventListener('input', e => setBpm(Number(e.target.value), true));
    $('btnTapTempo').addEventListener('click', () => {
      const now = performance.now(); tapTimes = tapTimes.filter(t => now - t < 3000); tapTimes.push(now);
      if (tapTimes.length >= 2) setBpm(60000 / ((tapTimes[tapTimes.length - 1] - tapTimes[0]) / (tapTimes.length - 1)), true);
    });
    $('metroTones').addEventListener('click', e => {
      const b = e.target.closest('.seg-btn'); if (!b) return;
      $('metroTones').querySelectorAll('.seg-btn').forEach(x => x.classList.remove('active'));
      b.classList.add('active'); state.metroTone = b.dataset.tone; saveState();
      // Instant acoustic timbre preview when not running
      if (!metroRunning) { try { const ctx = ensureAudioCtx(); playClickSound(ctx, ctx.currentTime + 0.01, 2, false); } catch (err) {} }
    });
    $('metroVol')?.addEventListener('input', e => {
      state.metroVol = Number(e.target.value);
      $('metroVolVal').textContent = `${state.metroVol}%`;
      if (audioCtx) ensureMetroBus(audioCtx);
      saveState();
    });
    $('chkMetroRoom')?.addEventListener('change', e => {
      state.metroRoom = e.target.checked;
      if (audioCtx) ensureMetroBus(audioCtx);
      saveState();
    });
    $('speedRatios').addEventListener('click', e => {
      const c = e.target.closest('.pill-chip'); if (!c) return;
      setBpm(state.baseBpm * Number(c.dataset.ratio), false);
    });
    $('selTimeSig').addEventListener('change', e => {
      state.metroBeats = Number(e.target.value);
      state.metroAccents = Array.from({ length: state.metroBeats }, (_, i) => i === 0 ? 2 : 1);
      renderBeatMatrix(); saveState();
    });
    $('selSubdiv').addEventListener('change', e => { state.metroSubdiv = Number(e.target.value); saveState(); });
    $('selSilentBar').addEventListener('change', e => { state.metroSilentBar = e.target.value; saveState(); });
    $('selRamp').addEventListener('change', e => { state.metroRamp = Number(e.target.value) || 0; saveState(); });

    // Dual Customizable Counters (+ Keyboard Accessibility)
    function renderCounters() {
      const c = state.counters;
      $('inpNameA').value = c.nameA || '总遍数';
      $('inpNameB').value = c.nameB || '连续全对';
      $('counterValA').textContent = c.valA || 0;
      $('counterValB').textContent = c.valB || 0;
      $('targetNumLabel').textContent = c.targetB || 5;
      $('counterTargetSub').textContent = `目标 ${c.targetB || 5} 遍 · 点按 +1`;
      const pct = Math.min(100, Math.round(((c.valB || 0) / Math.max(1, c.targetB || 5)) * 100));
      $('counterBarFill').style.width = `${pct}%`;
    }
    $('inpNameA').addEventListener('input', e => { state.counters.nameA = e.target.value; saveState(); });
    $('inpNameB').addEventListener('input', e => { state.counters.nameB = e.target.value; saveState(); });
    $('inpNameA').addEventListener('click', e => e.stopPropagation());
    $('inpNameB').addEventListener('click', e => e.stopPropagation());
    const incCounterA = () => { state.counters.valA++; saveState(); renderCounters(); };
    const incCounterB = () => {
      state.counters.valA++; state.counters.valB++;
      if (state.counters.valB >= state.counters.targetB) { playSoftChime(); showToast(`达成连续 ${state.counters.targetB} 遍零失误！`); }
      saveState(); renderCounters();
    };
    $('counterBoxA').addEventListener('click', incCounterA);
    $('counterBoxB').addEventListener('click', incCounterB);
    $('counterBoxA').addEventListener('keydown', e => { if (e.target === $('counterBoxA') && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); incCounterA(); } });
    $('counterBoxB').addEventListener('keydown', e => { if (e.target === $('counterBoxB') && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); incCounterB(); } });
    $('btnStreakMistake').addEventListener('click', () => {
      state.counters.valA++; state.counters.valB = 0; saveState(); renderCounters();
      showToast('已清零连对并记入总遍数，放慢呼吸再来');
    });
    $('btnTargetMinus').addEventListener('click', () => { state.counters.targetB = Math.max(2, (state.counters.targetB || 5) - 1); saveState(); renderCounters(); });
    $('btnTargetPlus').addEventListener('click', () => { state.counters.targetB = Math.min(20, (state.counters.targetB || 5) + 1); saveState(); renderCounters(); });
    $('btnCounterResetAll').addEventListener('click', () => { state.counters.valA = 0; state.counters.valB = 0; saveState(); renderCounters(); });

    // Practice Routine & 6 Technique Playbooks
    function renderRoutine() {
      const done = state.routine.filter(r => r.done).length;
      const mins = state.routine.reduce((a, r) => a + (Number(r.minutes) || 0), 0);
      $('routineSummary').textContent = `${done} / ${state.routine.length} 步完成 · 预计 ${mins} 分钟`;
      $('routineBar').style.width = state.routine.length ? `${Math.round((done / state.routine.length) * 100)}%` : '0%';
      $('routineList').innerHTML = state.routine.map((r, i) => `
        <div class="inset-row">
          <button class="routine-check ${r.done ? 'done' : ''}" data-rtog="${i}" type="button">${r.done ? '<svg class="ico ico-sm" style="width:12px;height:12px;"><use href="#i-check"/></svg>' : ''}</button>
          <span class="routine-title ${r.done ? 'done' : ''}">${esc(r.title)}</span>
          <span class="tag-mini tabular">${r.minutes} 分</span>
          <button class="btn btn-icon btn-xs" data-rdel="${i}" type="button"><svg class="ico ico-sm" style="width:12px;height:12px;"><use href="#i-x"/></svg></button>
        </div>`).join('');
    }
    $('routineList').addEventListener('click', e => {
      const t = e.target.closest('[data-rtog]'), d = e.target.closest('[data-rdel]');
      if (t) { state.routine[Number(t.dataset.rtog)].done = !state.routine[Number(t.dataset.rtog)].done; saveState(); renderRoutine(); }
      else if (d) { state.routine.splice(Number(d.dataset.rdel), 1); saveState(); renderRoutine(); }
    });
    $('btnRoutineAdd').addEventListener('click', () => {
      const txt = $('routineInput').value.trim(); if (!txt) return;
      state.routine.push({ id: 'rt_' + Date.now(), title: txt, minutes: Number($('routineMin').value) || 5, done: false });
      $('routineInput').value = ''; saveState(); renderRoutine();
    });
    $('btnRoutineReset').addEventListener('click', () => { state.routine.forEach(r => r.done = false); saveState(); renderRoutine(); });

    function renderPlaybook() {
      $('playbookList').innerHTML = TECHNIQUE_PLAYBOOK.map(pb => `
        <div class="inset-row inset-row-col chain-item">
          <button class="chain-head" type="button">
            <div style="flex:1;"><div style="font-size:14px;font-weight:640;">${esc(pb.symptom)}</div><div style="font-size:12px;color:var(--ink-2);margin-top:2px;">${esc(pb.root)}</div></div>
            <svg class="ico ico-sm chev"><use href="#i-chev"/></svg>
          </button>
          <div class="chain-body" style="padding-left:0;">
            <ol class="chain-fix-list">${pb.protocol.map(s => `<li>${esc(s)}</li>`).join('')}</ol>
          </div>
        </div>`).join('');
    }
    $('playbookList').addEventListener('click', e => {
      const h = e.target.closest('.chain-head'); if (h) h.closest('.chain-item').classList.toggle('open');
    });

    // 25 Verbatim Insights + Restored Voice Symptom Diagnosis
    let activeInsightTag = '全部';
    function renderInsights() {
      const tags = ['全部', '置顶', '节奏', '抢拍', '触键', '呼吸', '背谱', '录音', '肖邦', '踏板'];
      $('insightTagFilters').innerHTML = tags.map(t => `<button class="pill-chip ${activeInsightTag === t ? 'active' : ''}" data-itag="${t}" type="button">${t}</button>`).join('');
      const idx = state.spotlightIdx % Math.max(1, state.insights.length);
      $('spotlightText').textContent = state.insights[idx]?.text || '';
      const q = $('insightSearch').value.trim().toLowerCase();
      const terms = q.split(/\s+/).filter(Boolean);
      const filtered = state.insights
        .map((item, origIdx) => ({ ...item, origIdx }))
        .filter(item => {
          if (activeInsightTag === '置顶' && !item.pinned) return false;
          if (activeInsightTag !== '全部' && activeInsightTag !== '置顶') {
            if (!((item.tags || []).some(t => t.includes(activeInsightTag)) || item.text.includes(activeInsightTag))) return false;
          }
          if (terms.length) {
            const hay = (item.text + ' ' + (item.tags || []).join(' ')).toLowerCase();
            if (!terms.some(t => hay.includes(t))) return false;
          }
          return true;
        })
        .sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));
      const box = $('insightList');
      if (!filtered.length) { box.innerHTML = '<div style="padding:20px;text-align:center;color:var(--ink-3);font-size:13px;">未匹配到相关心得，点「全部显示」重置。</div>'; return; }
      box.innerHTML = filtered.map(item => `
        <div class="inset-row inset-row-col">
          <div style="font-size:14px;line-height:1.6;">${esc(item.text)}</div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
            <div class="pill-row">
              ${item.pinned ? '<span class="tag-mini pin">置顶</span>' : ''}
              ${(item.tags || []).map(t => `<span class="tag-mini">${esc(t)}</span>`).join('')}
            </div>
            <div style="display:flex;gap:4px;">
              <button class="btn btn-xs ${item.pinned ? 'btn-brass' : ''}" data-ipin="${item.origIdx}" type="button">${item.pinned ? '取消置顶' : '置顶'}</button>
              <button class="btn btn-xs" data-iedit="${item.origIdx}" type="button">编辑</button>
              <button class="btn btn-xs" data-idel="${item.origIdx}" type="button">删除</button>
            </div>
          </div>
        </div>`).join('');
    }
    $('insightTagFilters').addEventListener('click', e => { const c = e.target.closest('[data-itag]'); if (!c) return; activeInsightTag = c.dataset.itag; renderInsights(); });
    $('insightSearch').addEventListener('input', renderInsights);
    $('btnClearDiag').addEventListener('click', () => { activeInsightTag = '全部'; $('insightSearch').value = ''; renderInsights(); });
    let voiceDiagListening = false;
    $('btnVoiceDiag').addEventListener('click', () => {
      if (!SpeechRec) return showToast('当前浏览器不支持语音诊断，请直接输入症状关键词');
      if (voiceDiagListening) return;
      voiceDiagListening = true;
      $('btnVoiceDiag').classList.add('btn-primary');
      const rec = new SpeechRec(); rec.lang = 'zh-CN'; rec.interimResults = false;
      const done = () => { voiceDiagListening = false; $('btnVoiceDiag').classList.remove('btn-primary'); };
      rec.onresult = ev => {
        const spoken = ev.results[0][0].transcript;
        const kws = ['抢拍', '手僵', '发紧', '弱奏', '发飘', '踏板', '背谱', '节奏', '呼吸', '砸琴', '肖邦', '重音', '手腕', '溜神', '句尾'];
        const hits = kws.filter(k => spoken.includes(k));
        $('insightSearch').value = hits.length ? hits.join(' ') : spoken;
        activeInsightTag = '全部'; renderInsights();
        showToast(`语音诊断已匹配：${spoken}`);
        done();
      };
      rec.onerror = () => { showToast('未识别到语音'); done(); };
      rec.onend = done;
      try { rec.start(); showToast('请说出当前练琴问题（如：有点抢拍、弱奏发飘）…'); } catch (e) { done(); }
    });
    $('btnNextSpotlight').addEventListener('click', () => { state.spotlightIdx = (state.spotlightIdx + 1) % Math.max(1, state.insights.length); saveState(); renderInsights(); });
    $('insightList').addEventListener('click', e => {
      const pin = e.target.closest('[data-ipin]'), ed = e.target.closest('[data-iedit]'), dl = e.target.closest('[data-idel]');
      if (pin) { state.insights[Number(pin.dataset.ipin)].pinned = !state.insights[Number(pin.dataset.ipin)].pinned; saveState(); renderInsights(); }
      else if (dl) { state.insights.splice(Number(dl.dataset.idel), 1); saveState(); renderInsights(); }
      else if (ed) openInsightEditor(Number(ed.dataset.iedit));
    });
    $('btnAddInsight').addEventListener('click', () => openInsightEditor(-1));

    // ===================================================================
    // TAB 3: STAGE RESILIENCE
    // ===================================================================
    $('coreMantraText').textContent = CORE_MANTRA;
    let disruptTimer = null, disruptRunning = false, lastCheckpoint = null;
    function fireDisruption() {
      const txt = state.disruptions[Math.floor(Math.random() * state.disruptions.length)] || '突然压成极弱 pp！';
      const screen = $('disruptScreen'); screen.textContent = txt; screen.classList.add('flash');
      setTimeout(() => screen.classList.remove('flash'), 700);
      const mode = $('selDisruptMode').value;
      if (mode === 'chime') playSoftChime();
      else if (mode === 'tts' && 'speechSynthesis' in window) {
        try { window.speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(txt); u.lang = 'zh-CN'; u.rate = 1.05; window.speechSynthesis.speak(u); } catch (e) {}
      }
    }
    $('btnDisruptOnce').addEventListener('click', fireDisruption);
    $('btnDisruptToggle').addEventListener('click', () => {
      if (disruptRunning) { disruptRunning = false; clearInterval(disruptTimer); $('btnDisruptToggle').textContent = '启动捣乱'; }
      else { disruptRunning = true; fireDisruption(); disruptTimer = setInterval(fireDisruption, Number($('selDisruptSec').value) * 1000); $('btnDisruptToggle').textContent = '停止捣乱'; }
    });
    $('btnManageDisrupt').addEventListener('click', () => {
      openModal('管理反惯性指令', `<textarea id="mDisruptTa" class="textarea" rows="8">${esc(state.disruptions.join('\n'))}</textarea>`, () => {
        const lines = $('mDisruptTa').value.split('\n').map(s => s.trim()).filter(Boolean);
        if (lines.length) state.disruptions = lines; saveState(); showToast('指令列表已更新');
      });
    });

    function syncRescuePill() { $('rescueCountPill').textContent = `已救场 ${state.rescuesTotal || 0}`; }
    $('btnTriggerRescue').addEventListener('click', () => {
      const sc = $('rescueScreen'); sc.classList.add('alert'); sc.textContent = '① 立刻吐气！松开肩膀与下巴';
      setTimeout(() => { sc.textContent = '② 下一拍沉重心进琴键底，不回头挑刺'; }, 900);
      setTimeout(() => { sc.classList.remove('alert'); sc.classList.add('flash'); sc.textContent = '③ 速度微拉慢 5%，眼睛直奔下一个歇脚点'; state.rescuesTotal = (state.rescuesTotal || 0) + 1; saveState(); syncRescuePill(); }, 1900);
      setTimeout(() => sc.classList.remove('flash'), 3400);
    });

    function drawCheckpoint() {
      const p = getSelectedPiece();
      if (!p || !p.checkpoints || !p.checkpoints.length) { $('checkpointScreen').textContent = '请先为当前曲目添加歇脚点'; return; }
      if (!p.cpStats) p.cpStats = {};
      const weights = p.checkpoints.map(cp => { const st = p.cpStats[cp] || { ok: 0, fail: 0 }; return Math.max(1, 3 + st.fail * 2 - st.ok * 0.6); });
      let r = Math.random() * weights.reduce((a, b) => a + b, 0), picked = p.checkpoints[0];
      for (let i = 0; i < p.checkpoints.length; i++) { r -= weights[i]; if (r <= 0) { picked = p.checkpoints[i]; break; } }
      lastCheckpoint = { pieceId: p.id, name: picked };
      const st = p.cpStats[picked] || { ok: 0, fail: 0 };
      $('checkpointScreen').innerHTML = `<div><div style="font-size:12px;color:var(--ink-3);">${esc(p.title)}</div><strong style="font-size:16.5px;">从「${esc(picked)}」直接起手</strong><div style="font-size:11.5px;color:var(--ink-2);margin-top:4px;">历史：稳住 ${st.ok} · 卡壳 ${st.fail}</div></div>`;
      $('btnCpPass').classList.remove('hidden'); $('btnCpFail').classList.remove('hidden');
    }
    $('btnDrawCheckpoint').addEventListener('click', drawCheckpoint);
    $('btnCpPass').addEventListener('click', () => { if (!lastCheckpoint) return; const p = state.repertoire.find(x => x.id === lastCheckpoint.pieceId); if (p) { p.cpStats = p.cpStats || {}; p.cpStats[lastCheckpoint.name] = p.cpStats[lastCheckpoint.name] || { ok: 0, fail: 0 }; p.cpStats[lastCheckpoint.name].ok++; saveState(); } showToast('已记为稳住'); drawCheckpoint(); });
    $('btnCpFail').addEventListener('click', () => { if (!lastCheckpoint) return; const p = state.repertoire.find(x => x.id === lastCheckpoint.pieceId); if (p) { p.cpStats = p.cpStats || {}; p.cpStats[lastCheckpoint.name] = p.cpStats[lastCheckpoint.name] || { ok: 0, fail: 0 }; p.cpStats[lastCheckpoint.name].fail++; saveState(); } showToast('已加权标记为薄弱点'); drawCheckpoint(); });

    function renderChains() {
      $('chainsAccordion').innerHTML = STAGE_CHAINS.map((c, idx) => `
        <div class="inset-row inset-row-col chain-item ${idx === 0 ? 'open' : ''}">
          <button class="chain-head" type="button">
            <span class="chain-badge">${c.num}</span>
            <div style="flex:1;"><div style="font-size:15px;font-weight:650;">${esc(c.title)}</div><div style="font-size:12.5px;color:var(--ink-2);margin-top:2px;">现象：${esc(c.phenom)}</div></div>
            <svg class="ico ico-sm chev"><use href="#i-chev"/></svg>
          </button>
          <div class="chain-body">
            <div><strong style="color:var(--ink);">根因：</strong>${esc(c.cause)}</div>
            <ol class="chain-fix-list">${c.fixes.map(f => `<li>${esc(f)}</li>`).join('')}</ol>
            <div class="pill-row">${c.actions.map(a => `<button class="btn btn-xs btn-brass" data-cact="${a.type}" type="button">${esc(a.label)}</button>`).join('')}</div>
          </div>
        </div>`).join('');
    }
    $('chainsAccordion').addEventListener('click', e => {
      const h = e.target.closest('.chain-head'); if (h) { h.closest('.chain-item').classList.toggle('open'); return; }
      const act = e.target.closest('[data-cact]'); if (!act) return;
      const t = act.dataset.cact;
      if (t === 'metro50') { switchTab('craft'); setBpm(state.baseBpm * 0.5, false); if (!metroRunning) startMetro(); showToast('已切至 ×50% 破惯性'); }
      else if (t === 'breathe') $('breathBackdrop').classList.add('open');
      else if (t === 'checkpoint') { drawCheckpoint(); $('checkpointScreen').scrollIntoView({ behavior: 'smooth', block: 'center' }); }
      else if (t === 'disrupt') fireDisruption();
      else if (t === 'rescue') $('btnTriggerRescue').click();
      else if (t === 'silentBar') { switchTab('craft'); state.metroSilentBar = '2,1'; $('selSilentBar').value = '2,1'; saveState(); if (!metroRunning) startMetro(); showToast('已开启 响 2 静 1 训练'); }
      else if (t === 'darkroomHall') { switchTab('stage'); activeMirror = 'hall'; $('mirrorModes').querySelectorAll('.pill-chip').forEach(x => x.classList.toggle('active', x.dataset.mirror === 'hall')); applyMirrorLabel(); showToast('已切换音乐厅远场声镜'); }
      else if (t === 'logRescue') { state.rescuesTotal = (state.rescuesTotal || 0) + 1; saveState(); syncRescuePill(); showToast('已记录一次稳住救场'); }
    });

    // ===================================================================
    // TAB 4: STAGE & ACOUSTIC DARKROOM (Cached Hall IR, Safe Ritual, Helium Audio Link)
    // ===================================================================
    let idb = null;
    function openIdb() {
      return new Promise(res => {
        if (idb) return res(idb);
        const req = indexedDB.open(IDB_NAME, 1);
        req.onupgradeneeded = e => { if (!e.target.result.objectStoreNames.contains(IDB_STORE)) e.target.result.createObjectStore(IDB_STORE, { keyPath: 'id' }); };
        req.onsuccess = e => { idb = e.target.result; res(idb); };
        req.onerror = () => res(null);
      });
    }
    const idbPut = async (id, blob) => { const db = await openIdb(); if (!db) return; return new Promise(r => { const tx = db.transaction(IDB_STORE, 'readwrite'); tx.objectStore(IDB_STORE).put({ id, blob }); tx.oncomplete = r; tx.onerror = r; }); };
    const idbGet = async id => { const db = await openIdb(); if (!db) return null; return new Promise(r => { const tx = db.transaction(IDB_STORE, 'readonly'); const req = tx.objectStore(IDB_STORE).get(id); req.onsuccess = () => r(req.result?.blob || null); req.onerror = () => r(null); }); };
    const idbDel = async id => { const db = await openIdb(); if (!db) return; return new Promise(r => { const tx = db.transaction(IDB_STORE, 'readwrite'); tx.objectStore(IDB_STORE).delete(id); tx.oncomplete = r; tx.onerror = r; }); };

    let mediaRecorder = null, recStream = null, recChunks = [], recRunning = false, recStartTs = 0, recTimer = null, vuRaf = null, ritualTimer = null;
    let currentTakeId = null, currentBuffer = null, srcNode = null, isPlaying = false, playOffset = 0, playStartCtx = 0, playRaf = null;
    let loopA = null, loopB = null, activeMirror = 'dry', stopAtSec = null;
    let wavePeaks = [], rmsCurve = [], driftCurve = [], driftAnalysis = null, showCurve = true, showDrift = true, curtainClosed = false;
    let hallIrCache = null;

    const MIRROR_LABELS = { dry: '原声直出', hall: '音乐厅远场', bass: '低音声部', melody: '旋律清晰', detail: '指尖细节放大' };
    function applyMirrorLabel() { $('mirrorLabel').textContent = MIRROR_LABELS[activeMirror] || '原声直出'; }

    function cancelRitualCountdown() {
      if (ritualTimer) { clearInterval(ritualTimer); ritualTimer = null; }
    }

    // Cold-Hand Random Piece Draw
    $('btnStageDraw').addEventListener('click', () => {
      if (!state.repertoire.length) return;
      const pick = state.repertoire[Math.floor(Math.random() * state.repertoire.length)];
      state.selectedPieceId = pick.id; syncPieceSelectors(); saveState();
      showToast(`冷手盲抽曲目：${pick.title}`);
    });

    // Pure-Black Stage Immersion Mode
    $('btnImmersion').addEventListener('click', () => { $('stageImmersion').classList.add('open'); });
    $('btnImmExit').addEventListener('click', () => { cancelRitualCountdown(); $('stageImmersion').classList.remove('open'); });
    $('btnImmRec').addEventListener('click', () => {
      if (recRunning) { stopRecording(); $('immRitual').textContent = '录制完成，已进入暗房。'; }
      else startRitualRec(3, true);
    });

    // Blind-Listen Curtain
    function setCurtain(closed) {
      curtainClosed = closed;
      $('blindCurtain').classList.toggle('closed', closed);
      $('btnToggleCurtain').classList.toggle('btn-primary', closed);
    }
    $('btnToggleCurtain').addEventListener('click', () => setCurtain(!curtainClosed));
    $('btnLiftCurtainInside').addEventListener('click', () => setCurtain(false));
    $('btnToggleCurve').addEventListener('click', () => {
      showCurve = !showCurve;
      $('btnToggleCurve').textContent = `张力曲线：${showCurve ? '开' : '关'}`;
      $('btnToggleCurve').classList.toggle('btn-brass', showCurve);
      drawCurveCanvas();
    });
    $('btnToggleDrift')?.addEventListener('click', () => {
      showDrift = !showDrift;
      $('btnToggleDrift').textContent = `节奏漂移：${showDrift ? '开' : '关'}`;
      $('btnToggleDrift').classList.toggle('btn-teal', showDrift);
      drawCurveCanvas();
    });

    // Pure-frontend Piano Onset Detector + Local Tempo/BPM Drift Analyzer
    function analyzeTempoDrift(buf) {
      const ch = buf.getChannelData(0), sr = buf.sampleRate, dur = buf.duration;
      const hop = Math.max(1, Math.floor(sr * 0.01));      // 10ms hop
      const win = Math.max(2, Math.floor(sr * 0.02));      // 20ms frame
      const nFrames = Math.floor((ch.length - win) / hop);
      if (nFrames < 25 || dur < 1.0) {
        return { curve: [], onsets: [], stability: null, rushSpots: [], dragSpots: [], label: '片段过短', summary: '录音过短，暂未提取局部节拍漂移' };
      }
      // Pre-emphasized transient energy emphasizes piano hammer attacks even under sustain pedal
      const env = new Float32Array(nFrames);
      for (let f = 0; f < nFrames; f++) {
        let sum = 0;
        const base = f * hop;
        const st = Math.max(1, Math.floor(win / 96));
        for (let i = 1; i < win; i += st) {
          const diff = ch[base + i] - 0.85 * ch[base + i - 1];
          sum += diff * diff;
        }
        env[f] = Math.sqrt(sum / Math.max(1, Math.floor(win / st)));
      }
      const flux = new Float32Array(nFrames);
      let meanFlux = 0;
      for (let f = 1; f < nFrames; f++) {
        const d = env[f] - env[f - 1];
        flux[f] = d > 0 ? d : 0;
        meanFlux += flux[f];
      }
      meanFlux /= Math.max(1, nFrames);

      // Adaptive local threshold peak picking with 110ms debounce
      const onsets = [];
      const minGapFrames = 11; // 110ms
      let lastOnset = -minGapFrames;
      for (let f = 2; f < nFrames - 2; f++) {
        if (f - lastOnset < minGapFrames) continue;
        if (flux[f] <= flux[f - 1] || flux[f] < flux[f + 1]) continue;
        let locSum = 0, locCnt = 0;
        for (let k = Math.max(0, f - 24); k <= Math.min(nFrames - 1, f + 24); k++) { locSum += flux[k]; locCnt++; }
        const thr = Math.max(meanFlux * 1.45, (locSum / Math.max(1, locCnt)) * 1.85);
        if (flux[f] > thr) {
          onsets.push((f * hop) / sr);
          lastOnset = f;
        }
      }
      if (onsets.length < 5) {
        return { curve: [], onsets, stability: null, rushSpots: [], dragSpots: [], label: '起音不足', summary: `仅检测到 ${onsets.length} 个有效起音，难以计算局部 BPM 漂移` };
      }

      // Compute valid inter-onset intervals (0.11s .. 1.6s) and robust median anchor
      const rawPairs = [];
      for (let i = 1; i < onsets.length; i++) {
        const ioi = onsets[i] - onsets[i - 1];
        if (ioi >= 0.11 && ioi <= 1.6) rawPairs.push({ t: (onsets[i] + onsets[i - 1]) * 0.5, ioi });
      }
      if (rawPairs.length < 4) {
        return { curve: [], onsets, stability: null, rushSpots: [], dragSpots: [], label: '律动稀疏', summary: '有效音符间距不足，暂未计算速度漂移' };
      }
      const sortedIoi = rawPairs.map(p => p.ioi).sort((a, b) => a - b);
      const baseIoi = sortedIoi[Math.floor(sortedIoi.length * 0.5)];
      const anchorBpm = Math.round(Math.max(40, Math.min(200, 60 / baseIoi)));

      // Fold octave multiples (e.g. half-note vs quarter-note) onto anchor pulse to isolate real rushing/dragging
      const points = rawPairs.map(p => {
        let folded = p.ioi;
        while (folded > baseIoi * 1.42) folded *= 0.5;
        while (folded < baseIoi * 0.70) folded *= 2.0;
        const pct = Math.max(-28, Math.min(28, ((baseIoi / Math.max(0.05, folded)) - 1) * 100));
        return { t: p.t, pct };
      });
      // Smooth local drift curve (5-point window)
      const smoothPts = points.map((p, i) => {
        let s = 0, c = 0;
        for (let k = Math.max(0, i - 2); k <= Math.min(points.length - 1, i + 2); k++) { s += points[k].pct; c++; }
        return { t: p.t, pct: s / c };
      });

      // Resample onto 120 uniform timeline bins for clean canvas rendering
      const bins = 120;
      const curve = new Array(bins).fill(0);
      for (let b = 0; b < bins; b++) {
        const tb = ((b + 0.5) / bins) * dur;
        let best = smoothPts[0], bestD = Math.abs(tb - best.t);
        for (let j = 1; j < smoothPts.length; j++) {
          const d = Math.abs(tb - smoothPts[j].t);
          if (d < bestD) { bestD = d; best = smoothPts[j]; }
        }
        curve[b] = bestD <= Math.max(1.2, dur * 0.14) ? best.pct : 0;
      }

      // Compute overall stability score (0..100) and top rush/drag hotspots (>= 7% deviation)
      const absMean = smoothPts.reduce((a, p) => a + Math.abs(p.pct), 0) / smoothPts.length;
      const stability = Math.max(25, Math.min(100, Math.round(100 - absMean * 3.1)));
      const pickHotspots = (filterFn, sortDesc) => {
        const cands = smoothPts.filter(filterFn).sort((a, b) => sortDesc ? (b.pct - a.pct) : (a.pct - b.pct));
        const chosen = [];
        for (const p of cands) {
          if (chosen.every(c => Math.abs(c.t - p.t) >= Math.max(1.5, dur * 0.08))) chosen.push(p);
          if (chosen.length >= 3) break;
        }
        return chosen.sort((a, b) => a.t - b.t);
      };
      const rushSpots = pickHotspots(p => p.pct >= 7, true);
      const dragSpots = pickHotspots(p => p.pct <= -7, false);

      const topRush = rushSpots[0];
      const label = topRush
        ? `${stability}/100 · 抢拍 +${Math.round(topRush.pct)}% @ ${fmtTime(topRush.t)}`
        : (dragSpots[0] ? `${stability}/100 · 偏慢 ${Math.round(dragSpots[0].pct)}% @ ${fmtTime(dragSpots[0].t)}` : `${stability}/100 · 律动稳定`);
      const parts = [`起音检测 ${onsets.length} 处（参考脉冲约 ${anchorBpm} BPM），局部节拍稳度 ${stability}/100`];
      if (rushSpots.length) parts.push(`疑似抢拍热点：${rushSpots.map(r => `${fmtTime(r.t)}(+${Math.round(r.pct)}%)`).join('、')}`);
      if (dragSpots.length) parts.push(`疑似拖拍/拉宽处：${dragSpots.map(d => `${fmtTime(d.t)}(${Math.round(d.pct)}%)`).join('、')}`);
      if (!rushSpots.length && !dragSpots.length) parts.push('全段未出现超过 ±7% 的异常抢拍或拖拍，脉冲稳定度优秀');
      return { curve, onsets, stability, anchorBpm, rushSpots, dragSpots, label, summary: parts.join('；') };
    }

    function analyzeBuffer(buf) {
      const ch = buf.getChannelData(0);
      let peak = 0, sq = 0, n = 0;
      const step = Math.max(1, Math.floor(ch.length / 80000));
      for (let i = 0; i < ch.length; i += step) { const a = Math.abs(ch[i]); if (a > peak) peak = a; sq += ch[i] * ch[i]; n++; }
      const rms = Math.sqrt(sq / Math.max(1, n));
      const peakDb = peak > 0 ? 20 * Math.log10(peak) : -90;
      const rmsDb = rms > 0 ? 20 * Math.log10(rms) : -90;
      $('metricDur').textContent = fmtTime(buf.duration);
      $('metricPeak').textContent = `${peakDb.toFixed(1)} dB`;
      $('metricRms').textContent = `${rmsDb.toFixed(1)} dB`;
      $('metricDyn').textContent = `${Math.max(0, peakDb - rmsDb).toFixed(1)} dB`;

      driftAnalysis = analyzeTempoDrift(buf);
      driftCurve = driftAnalysis.curve || [];
      if ($('metricDrift')) $('metricDrift').textContent = driftAnalysis.label || '—';

      const bins = 240, block = Math.max(1, Math.floor(ch.length / bins));
      wavePeaks = new Array(bins).fill(0); rmsCurve = new Array(bins).fill(0);
      let maxRms = 0.001;
      for (let b = 0; b < bins; b++) {
        let m = 0, s2 = 0, c = 0;
        const start = b * block, end = Math.min(ch.length, start + block);
        const st = Math.max(1, Math.floor(block / 64));
        for (let i = start; i < end; i += st) { const v = ch[i], a = Math.abs(v); if (a > m) m = a; s2 += v * v; c++; }
        wavePeaks[b] = m;
        rmsCurve[b] = Math.sqrt(s2 / Math.max(1, c));
        if (rmsCurve[b] > maxRms) maxRms = rmsCurve[b];
      }
      rmsCurve = rmsCurve.map((_, i, arr) => {
        let sum = 0, cnt = 0;
        for (let k = -2; k <= 2; k++) { if (arr[i + k] !== undefined) { sum += arr[i + k]; cnt++; } }
        return (sum / cnt) / maxRms;
      });
    }

    function drawCurveCanvas() {
      const box = $('waveformBox'), canvas = $('waveformCanvas');
      if (!box || !canvas) return;
      const dpr = window.devicePixelRatio || 1, w = box.clientWidth || 600, h = box.clientHeight || 188;
      canvas.width = w * dpr; canvas.height = h * dpr;
      const ctx = canvas.getContext('2d'); ctx.scale(dpr, dpr); ctx.clearRect(0, 0, w, h);
      const dark = state.theme === 'glass-dark';
      if (!wavePeaks.length || !currentBuffer) {
        ctx.fillStyle = dark ? 'rgba(255,255,255,0.44)' : 'rgba(11,18,32,0.46)';
        ctx.font = '13px -apple-system, "PingFang SC", sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('请先开始无压缩录制，或拖拽导入你的真实演奏音频文件', w / 2, h / 2 + 4);
        return;
      }
      if (loopA !== null && loopB !== null && loopB > loopA) {
        const ax = (loopA / currentBuffer.duration) * w, bx = (loopB / currentBuffer.duration) * w;
        ctx.fillStyle = dark ? 'rgba(64,156,255,0.22)' : 'rgba(0,113,227,0.14)';
        ctx.fillRect(ax, 0, bx - ax, h);
      }
      const barW = w / wavePeaks.length, mid = h / 2, maxH = h * 0.40;
      const prog = Math.min(1, playOffset / currentBuffer.duration);
      for (let i = 0; i < wavePeaks.length; i++) {
        const bh = Math.max(3, wavePeaks[i] * maxH * 2);
        const passed = i / wavePeaks.length <= prog;
        ctx.fillStyle = passed ? (dark ? '#409CFF' : '#0071E3') : (dark ? 'rgba(255,255,255,0.22)' : 'rgba(11,18,32,0.18)');
        ctx.fillRect(i * barW + 0.5, mid - bh / 2, Math.max(1.4, barW - 1.5), bh);
      }
      if (showCurve && rmsCurve.length) {
        ctx.beginPath();
        rmsCurve.forEach((v, i) => {
          const x = (i / (rmsCurve.length - 1)) * w;
          const y = h - 14 - v * (h - 32);
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        });
        ctx.strokeStyle = dark ? '#E8BC68' : '#A06C10';
        ctx.lineWidth = 2; ctx.stroke();
      }
      // Local Tempo / BPM Drift Curve Overlay (above center = rushing, below = dragging)
      if (showDrift && driftCurve.length > 2) {
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = dark ? 'rgba(90,200,250,0.34)' : 'rgba(11,122,138,0.26)';
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(0, mid); ctx.lineTo(w, mid); ctx.stroke();
        ctx.setLineDash([]);
        for (let i = 1; i < driftCurve.length; i++) {
          const x0 = ((i - 1) / (driftCurve.length - 1)) * w;
          const x1 = (i / (driftCurve.length - 1)) * w;
          const v0 = driftCurve[i - 1], v1 = driftCurve[i];
          const y0 = mid - (v0 / 28) * (h * 0.36);
          const y1 = mid - (v1 / 28) * (h * 0.36);
          const avg = (v0 + v1) * 0.5;
          ctx.strokeStyle = avg >= 7
            ? (dark ? '#FF5B52' : '#D93025')
            : (avg <= -7 ? (dark ? '#FFB340' : '#A96206') : (dark ? '#5AC8FA' : '#0B7A8A'));
          ctx.lineWidth = 2.1;
          ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
        }
        // Highlight detected rush hotspots
        (driftAnalysis?.rushSpots || []).forEach(r => {
          const rx = (r.t / currentBuffer.duration) * w;
          const ry = mid - (r.pct / 28) * (h * 0.36);
          ctx.fillStyle = dark ? '#FF5B52' : '#D93025';
          ctx.beginPath(); ctx.arc(rx, ry, 3.8, 0, Math.PI * 2); ctx.fill();
        });
        ctx.restore();
      }
      (state.pins[currentTakeId] || []).forEach(p => {
        const px = (p.time / currentBuffer.duration) * w;
        ctx.fillStyle = p.type === 'H' ? (dark ? '#32D75E' : '#168046') : (dark ? '#FF5B52' : '#D93025');
        ctx.fillRect(px - 1, 0, 2, h);
        ctx.beginPath(); ctx.arc(px, 10, 4.5, 0, Math.PI * 2); ctx.fill();
      });
      const x = prog * w;
      ctx.fillStyle = dark ? '#FFFFFF' : '#0B1220';
      ctx.fillRect(x - 1, 0, 2, h);
    }

    function stopPlayback() {
      const node = srcNode;
      srcNode = null;
      isPlaying = false; stopAtSec = null; cancelAnimationFrame(playRaf);
      if (node) { try { node.onended = null; node.stop(); node.disconnect(); } catch (e) {} }
      $('btnPlayToggle').innerHTML = `<svg class="ico ico-sm"><use href="#i-play"/></svg><span>播放</span>`;
    }
    function getHallIr(ctx) {
      if (hallIrCache && hallIrCache.ctx === ctx) return hallIrCache.ir;
      // Rich Vienna-shoebox concert hall IR with early lateral reflections + warm diffuse tail (cached!)
      const sr = ctx.sampleRate, irLen = Math.floor(sr * 1.85), ir = ctx.createBuffer(2, irLen, sr);
      const early = [[0.018, 0.52], [0.029, -0.44], [0.041, 0.36], [0.056, -0.28], [0.073, 0.22]];
      for (let c = 0; c < 2; c++) {
        const d = ir.getChannelData(c);
        early.forEach(([t, a], idx) => {
          const pos = Math.floor((t + (c ? 0.0045 * (idx + 1) : 0)) * sr);
          if (pos < irLen) d[pos] += a * (c ? 0.92 : 1.0);
        });
        let lp = 0;
        for (let i = Math.floor(sr * 0.025); i < irLen; i++) {
          const env = Math.pow(1 - i / irLen, 2.75);
          const w = (Math.random() * 2 - 1) * env;
          lp = lp * 0.62 + w * 0.38;
          d[i] += lp * 0.65;
        }
      }
      hallIrCache = { ctx, ir };
      return ir;
    }
    function connectMirrorChain(ctx, source, mode) {
      if (mode === 'dry') { source.connect(ctx.destination); return; }
      if (mode === 'bass') { const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 340; const g = ctx.createGain(); g.gain.value = 1.65; source.connect(lp).connect(g).connect(ctx.destination); }
      else if (mode === 'melody') { const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 620; const pk = ctx.createBiquadFilter(); pk.type = 'peaking'; pk.frequency.value = 2100; pk.gain.value = 6; source.connect(hp).connect(pk).connect(ctx.destination); }
      else if (mode === 'detail') { const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 180; const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -32; comp.ratio.value = 8; const g = ctx.createGain(); g.gain.value = 1.5; source.connect(hp).connect(comp).connect(g).connect(ctx.destination); }
      else if (mode === 'hall') {
        const conv = ctx.createConvolver(); conv.buffer = getHallIr(ctx);
        const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3400;
        const dryG = ctx.createGain(); dryG.gain.value = 0.58; const wetG = ctx.createGain(); wetG.gain.value = 0.44;
        source.connect(dryG).connect(ctx.destination); source.connect(lp).connect(conv).connect(wetG).connect(ctx.destination);
      }
    }
    function startPlayback(fromSec = playOffset, limitSec = null) {
      if (!currentBuffer) return showToast('请先录制或导入本地真实音频');
      stopPlayback();
      const ctx = ensureAudioCtx(), speed = Number($('selPlaySpeed').value) || 1;
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      const dur = currentBuffer.duration;
      let startSec = Number.isFinite(fromSec) ? fromSec : 0;
      // Auto-rewind cleanly when replaying after finishing the track or reaching A-B loop end
      if (limitSec === null && loopA !== null && loopB !== null && loopB > loopA && (startSec >= loopB - 0.08 || startSec >= dur - 0.08)) {
        startSec = loopA;
      } else if (startSec >= dur - 0.08 || startSec < 0) {
        startSec = 0;
      }
      playOffset = Math.max(0, Math.min(Math.max(0, dur - 0.02), startSec));
      stopAtSec = limitSec ? Math.min(dur, playOffset + limitSec) : null;
      const node = ctx.createBufferSource();
      node.buffer = currentBuffer;
      node.playbackRate.value = speed;
      connectMirrorChain(ctx, node, activeMirror);
      srcNode = node;
      playStartCtx = ctx.currentTime;
      const startOff = playOffset;
      isPlaying = true;
      // Reliable end handler even if tab is backgrounded and requestAnimationFrame pauses
      node.onended = () => {
        if (srcNode !== node || !isPlaying) return;
        const resetTo = (stopAtSec === null && loopA !== null && loopB !== null && loopB > loopA) ? loopA : 0;
        playOffset = resetTo;
        $('stageClock').textContent = fmtTime(resetTo);
        stopPlayback();
        drawCurveCanvas();
      };
      node.start(0, startOff);
      $('btnPlayToggle').innerHTML = `<svg class="ico ico-sm"><use href="#i-pause"/></svg><span>暂停</span>`;
      const tick = () => {
        if (!isPlaying || srcNode !== node) return;
        playOffset = startOff + (ctx.currentTime - playStartCtx) * speed;
        $('stageClock').textContent = fmtTime(Math.min(dur, playOffset));
        // Only apply A-B loop during normal playback (not during Jury 90s / Random 30s audition)
        if (stopAtSec === null && loopA !== null && loopB !== null && loopB > loopA && playOffset >= loopB) { startPlayback(loopA); return; }
        if (stopAtSec !== null && playOffset >= stopAtSec) {
          playOffset = playOffset >= dur - 0.08 ? 0 : stopAtSec;
          $('stageClock').textContent = fmtTime(playOffset);
          stopPlayback(); drawCurveCanvas(); return;
        }
        if (playOffset >= dur) {
          playOffset = 0;
          $('stageClock').textContent = fmtTime(0);
          stopPlayback(); drawCurveCanvas(); return;
        }
        drawCurveCanvas();
        playRaf = requestAnimationFrame(tick);
      };
      playRaf = requestAnimationFrame(tick);
    }

    $('btnPlayToggle').addEventListener('click', () => {
      if (isPlaying) { stopPlayback(); drawCurveCanvas(); return; }
      const atEnd = currentBuffer && playOffset >= currentBuffer.duration - 0.08;
      startPlayback(atEnd ? 0 : playOffset);
    });
    $('btnPlay90').addEventListener('click', () => {
      if (!currentBuffer) return showToast('请先录制或导入音频');
      showToast('评委视角：试听前 90 秒'); startPlayback(0, 90);
    });
    $('btnPlayRand30').addEventListener('click', () => {
      if (!currentBuffer) return showToast('请先录制或导入音频');
      const start = currentBuffer.duration > 32 ? Math.random() * (currentBuffer.duration - 30) : 0;
      showToast(`评委抽听：从 ${fmtTime(start)} 起 30 秒`); startPlayback(start, 30);
    });
    $('selPlaySpeed').addEventListener('change', () => { if (isPlaying) startPlayback(playOffset); });
    $('mirrorModes').addEventListener('click', e => {
      const c = e.target.closest('.pill-chip'); if (!c) return;
      $('mirrorModes').querySelectorAll('.pill-chip').forEach(x => x.classList.remove('active'));
      c.classList.add('active'); activeMirror = c.dataset.mirror; applyMirrorLabel();
      if (isPlaying) startPlayback(playOffset);
    });
    $('waveformBox').addEventListener('click', e => {
      if (!currentBuffer || curtainClosed) return;
      const r = $('waveformBox').getBoundingClientRect();
      playOffset = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * currentBuffer.duration;
      $('stageClock').textContent = fmtTime(playOffset); drawCurveCanvas();
      if (isPlaying) startPlayback(playOffset);
    });
    $('btnSetA').addEventListener('click', () => { if (!currentBuffer) return; loopA = playOffset; drawCurveCanvas(); showToast(`已设 A 点 ${fmtTime(loopA)}`); });
    $('btnSetB').addEventListener('click', () => { if (!currentBuffer) return; loopB = playOffset; drawCurveCanvas(); showToast(`已设 B 点 ${fmtTime(loopB)}`); });
    $('btnClearAB').addEventListener('click', () => { loopA = null; loopB = null; drawCurveCanvas(); });

    function addPin(type) {
      if (!currentTakeId || !currentBuffer) return showToast('请先加载一条录音');
      state.pins[currentTakeId] = state.pins[currentTakeId] || [];
      state.pins[currentTakeId].push({ id: 'p_' + Date.now(), time: playOffset, type, note: type === 'H' ? '抓人（有钩子）' : '平了 / 气断了' });
      state.pins[currentTakeId].sort((a, b) => a.time - b.time);
      saveState(); renderPins(); drawCurveCanvas();
      showToast(`已在 ${fmtTime(playOffset)} 标记 ${type}`);
    }
    $('btnPinH').addEventListener('click', () => addPin('H'));
    $('btnPinF').addEventListener('click', () => addPin('F'));
    function renderPins() {
      const box = $('pinsList'), list = state.pins[currentTakeId] || [];
      if (!list.length) { box.innerHTML = '<div style="padding:14px;font-size:12.5px;color:var(--ink-3);text-align:center;">盲听或回放时按 H 标抓人、按 F 标平了/气断。</div>'; return; }
      box.innerHTML = list.map((p, i) => `
        <div class="inset-row">
          <button class="btn btn-xs ${p.type === 'H' ? 'btn-green' : 'btn-danger'}" data-pjump="${p.time}" type="button">${p.type} · ${fmtTime(p.time)}</button>
          <span style="flex:1;font-size:13px;">${esc(p.note)}</span>
          <button class="btn btn-icon btn-xs" data-pdel="${i}" type="button"><svg class="ico ico-sm" style="width:12px;height:12px;"><use href="#i-x"/></svg></button>
        </div>`).join('');
    }
    $('pinsList').addEventListener('click', e => {
      const j = e.target.closest('[data-pjump]'), d = e.target.closest('[data-pdel]');
      if (j) { playOffset = Number(j.dataset.pjump); startPlayback(playOffset); }
      else if (d) { state.pins[currentTakeId].splice(Number(d.dataset.pdel), 1); saveState(); renderPins(); drawCurveCanvas(); }
    });

    async function saveAndLoadTake(blob, title, duration, isImport = false, preDecodedBuf = null) {
      const id = 'take_' + Date.now(); await idbPut(id, blob);
      const p = getSelectedPiece();
      state.takesMeta.unshift({ id, title: title || (p ? p.title : '现场录音'), createdAt: new Date().toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }), duration: duration || 0, isImport });
      saveState(); await loadTake(id, preDecodedBuf); renderTakes();
    }
    async function loadTake(id, preDecodedBuf = null) {
      stopPlayback();
      let buf = preDecodedBuf;
      if (!buf) {
        const blob = await idbGet(id);
        if (!blob) { showToast('未找到本地音频缓存（可能来自跨设备 JSON 备份）'); return false; }
        try {
          buf = await ensureAudioCtx().decodeAudioData(await blob.arrayBuffer());
        } catch (e) { showToast('音频解码失败，请使用 WAV/MP3/M4A'); return false; }
      }
      currentBuffer = buf;
      currentTakeId = id; playOffset = 0; loopA = null; loopB = null;
      analyzeBuffer(currentBuffer); $('stageClock').textContent = '00:00'; drawCurveCanvas(); renderPins(); renderTakes();
      if (typeof syncCoachTakesDropdown === 'function') syncCoachTakesDropdown();
      return true;
    }
    function renderTakes() {
      $('badgeTakes').textContent = state.takesMeta.length;
      const box = $('takesList');
      if (!state.takesMeta.length) {
        box.innerHTML = '<div style="padding:18px;font-size:13px;color:var(--ink-3);text-align:center;">暂无录音，点击上方开录或导入你的本地真实音频。</div>';
      } else {
        box.innerHTML = state.takesMeta.map(t => `
          <div class="inset-row" style="${t.id === currentTakeId ? 'background:var(--accent-soft);' : ''}">
            <div style="flex:1;min-width:0;cursor:pointer;" data-tload="${t.id}">
              <div style="font-size:13.5px;font-weight:620;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(t.title)}</div>
              <div style="font-size:11.5px;color:var(--ink-3);margin-top:2px;">${esc(t.createdAt)} · ${t.isImport ? '本地导入' : '麦克风录制'} · ${fmtTime(t.duration)}</div>
            </div>
            <button class="btn btn-icon btn-xs" data-tdel="${t.id}" type="button"><svg class="ico ico-sm" style="width:12px;height:12px;"><use href="#i-trash"/></svg></button>
          </div>`).join('');
      }
      if (typeof syncCoachTakesDropdown === 'function') syncCoachTakesDropdown();
    }
    $('takesList').addEventListener('click', async e => {
      const ld = e.target.closest('[data-tload]'), dl = e.target.closest('[data-tdel]');
      if (ld) await loadTake(ld.dataset.tload);
      else if (dl) {
        const id = dl.dataset.tdel; await idbDel(id);
        state.takesMeta = state.takesMeta.filter(x => x.id !== id); delete state.pins[id];
        if (currentTakeId === id) { stopPlayback(); currentTakeId = null; currentBuffer = null; wavePeaks = []; rmsCurve = []; drawCurveCanvas(); }
        saveState(); renderTakes(); renderPins();
      }
    });
    $('btnCompareTakes').addEventListener('click', () => {
      if (state.takesMeta.length < 2) return showToast('至少需要两条录音才能 A/B 切换');
      const idx = state.takesMeta.findIndex(t => t.id === currentTakeId);
      const next = state.takesMeta[(idx + 1) % state.takesMeta.length];
      loadTake(next.id).then(ok => { if (ok) showToast(`已切至：${next.title}`); });
    });

    function drawVu(analyser) {
      const c = $('vuCanvas'), dpr = window.devicePixelRatio || 1, w = c.clientWidth || 500, h = c.clientHeight || 50;
      c.width = w * dpr; c.height = h * dpr; const ctx = c.getContext('2d'); ctx.scale(dpr, dpr);
      const data = new Uint8Array(analyser.frequencyBinCount);
      const loop = () => {
        if (!recRunning) { ctx.clearRect(0, 0, w, h); return; }
        analyser.getByteFrequencyData(data); ctx.clearRect(0, 0, w, h);
        const bars = 48, bw = w / bars; ctx.fillStyle = state.theme === 'glass-dark' ? '#FF5B52' : '#D93025';
        for (let i = 0; i < bars; i++) {
          const val = data[Math.floor((i / bars) * data.length * 0.6)] / 255, bh = Math.max(3, val * (h - 8));
          ctx.fillRect(i * bw + 1.5, (h - bh) / 2, Math.max(2, bw - 3), bh);
        }
        vuRaf = requestAnimationFrame(loop);
      };
      vuRaf = requestAnimationFrame(loop);
    }
    async function startRecording() {
      cancelRitualCountdown();
      if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') return showToast('无麦克风权限，可直接导入本地真实音频');
      try {
        recStream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
        const actx = ensureAudioCtx(), analyser = actx.createAnalyser(); analyser.fftSize = 256;
        actx.createMediaStreamSource(recStream).connect(analyser);
        recChunks = []; mediaRecorder = new MediaRecorder(recStream);
        mediaRecorder.ondataavailable = e => { if (e.data.size > 0) recChunks.push(e.data); };
        mediaRecorder.onstop = async () => {
          const blob = new Blob(recChunks, { type: mediaRecorder.mimeType || 'audio/webm' });
          let dur = (Date.now() - recStartTs) / 1000, decoded = null;
          try { decoded = await ensureAudioCtx().decodeAudioData(await blob.slice(0).arrayBuffer()); dur = decoded.duration; } catch (e) {}
          const p = getSelectedPiece();
          await saveAndLoadTake(blob, p ? `${p.title} · 现场` : '现场录音', dur, false, decoded);
          setCurtain(true); showToast('录音已入暗房，并自动拉上盲听幕布');
        };
        mediaRecorder.start(); recRunning = true; recStartTs = Date.now();
        $('btnRecToggle').innerHTML = `<svg class="ico ico-sm"><use href="#i-stop"/></svg><span>结束并进暗房</span>`;
        setLiveStatus('录音中', 'rec');
        recTimer = setInterval(() => {
          const t = fmtTime((Date.now() - recStartTs) / 1000);
          $('stageClock').textContent = t; $('immClock').textContent = t;
        }, 250);
        drawVu(analyser);
      } catch (e) { showToast('麦克风未授权，可直接拖拽本地音频导入暗房'); }
    }
    function stopRecording() {
      cancelRitualCountdown();
      if (!recRunning) return;
      recRunning = false; clearInterval(recTimer); cancelAnimationFrame(vuRaf);
      try { mediaRecorder.stop(); } catch (e) {}
      if (recStream) { recStream.getTracks().forEach(t => t.stop()); recStream = null; }
      $('btnRecToggle').innerHTML = `<svg class="ico ico-sm"><use href="#i-mic"/></svg><span>无压缩开录</span>`;
      if (!focusRunning) setLiveStatus('待命');
    }
    function startRitualRec(sec, inImm = false) {
      if (recRunning) return;
      cancelRitualCountdown();
      let left = sec;
      const setMsg = m => { $('ritualBanner').textContent = m; if (inImm) $('immRitual').textContent = m; };
      setMsg(`落手仪式 ${left} 秒：双手放腿上，按偏沉速度默数两小节…`);
      ritualTimer = setInterval(() => {
        left--;
        if (left <= 0) { cancelRitualCountdown(); setMsg('允许小瑕疵，死守大结构——开始。'); startRecording(); }
        else setMsg(`落手仪式 ${left} 秒：沉肩吐气，稳住前 4–8 小节…`);
      }, 1000);
    }
    $('btnRecToggle').addEventListener('click', () => recRunning ? stopRecording() : startRecording());
    $('btnStageRecord').addEventListener('click', () => startRitualRec(3, false));
    $('btnWalkonRec').addEventListener('click', () => startRitualRec(5, false));

    async function handleAudioFile(file) {
      if (!file) return;
      showToast(`正在本地解码：${file.name}`);
      try {
        const decoded = await ensureAudioCtx().decodeAudioData(await file.slice(0).arrayBuffer());
        await saveAndLoadTake(file, file.name.replace(/\.[^/.]+$/, ''), decoded.duration, true, decoded);
        showToast('真实音频已导入暗房');
      } catch (e) { showToast('该音频暂不支持浏览器解码，请转为 WAV/MP3/M4A'); }
    }
    const dz = $('importDropzone');
    dz.addEventListener('click', () => $('audioFileInput').click());
    dz.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $('audioFileInput').click(); } });
    dz.addEventListener('dragover', e => { e.preventDefault(); dz.classList.add('dragover'); });
    dz.addEventListener('dragleave', () => dz.classList.remove('dragover'));
    dz.addEventListener('drop', e => { e.preventDefault(); dz.classList.remove('dragover'); handleAudioFile(e.dataTransfer?.files?.[0]); });
    $('audioFileInput').addEventListener('change', e => { handleAudioFile(e.target.files?.[0]); e.target.value = ''; });

    function encodeWav(audioBuf) {
      const ch = audioBuf.numberOfChannels, sr = audioBuf.sampleRate, len = audioBuf.length, bytes = len * ch * 2;
      const ab = new ArrayBuffer(44 + bytes), dv = new DataView(ab);
      const ws = (o, s) => { for (let i = 0; i < s.length; i++) dv.setUint8(o + i, s.charCodeAt(i)); };
      ws(0, 'RIFF'); dv.setUint32(4, 36 + bytes, true); ws(8, 'WAVE'); ws(12, 'fmt '); dv.setUint32(16, 16, true);
      dv.setUint16(20, 1, true); dv.setUint16(22, ch, true); dv.setUint32(24, sr, true); dv.setUint32(28, sr * ch * 2, true);
      dv.setUint16(32, ch * 2, true); dv.setUint16(34, 16, true); ws(36, 'data'); dv.setUint32(40, bytes, true);
      const chans = Array.from({ length: ch }, (_, i) => audioBuf.getChannelData(i));
      let pos = 44;
      for (let i = 0; i < len; i++) for (let c = 0; c < ch; c++) { const s = Math.max(-1, Math.min(1, chans[c][i])); dv.setInt16(pos, s < 0 ? s * 0x8000 : s * 0x7FFF, true); pos += 2; }
      return new Blob([ab], { type: 'audio/wav' });
    }
    $('btnExportWav').addEventListener('click', () => {
      if (!currentBuffer) return showToast('请先录制或导入音频');
      const url = URL.createObjectURL(encodeWav(currentBuffer));
      const a = document.createElement('a'); a.href = url; a.download = `${currentTakeId || 'take'}.wav`; a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });

    // ===================================================================
    // TAB 5: HEATMAP, 7D BARS, REPERTOIRE (+ 12 TEMPLATES) & ROLES (+ MASTERS)
    // ===================================================================
    function renderHeatmap() {
      const cols = [];
      for (let w = 11; w >= 0; w--) {
        const cells = [];
        for (let d = 6; d >= 0; d--) {
          const key = todayKey(w * 7 + d), min = state.dailyLog[key] || 0;
          const lvl = min >= 90 ? 'l4' : min >= 50 ? 'l3' : min >= 25 ? 'l2' : min > 0 ? 'l1' : '';
          cells.push(`<div class="hm-cell ${lvl}" title="${key}：${min} 分钟"></div>`);
        }
        cols.push(`<div class="hm-col">${cells.join('')}</div>`);
      }
      $('heatmapGrid').innerHTML = cols.join('');
    }
    function renderBars7d() {
      const vals = Array.from({ length: 7 }, (_, i) => {
        const off = 6 - i, dt = new Date(); dt.setDate(dt.getDate() - off);
        return { label: `${dt.getMonth() + 1}/${dt.getDate()}`, min: state.dailyLog[todayKey(off)] || 0 };
      });
      const max = Math.max(30, ...vals.map(v => v.min));
      $('bars7d').innerHTML = vals.map(v => `<div class="bar-col"><span class="bar-col-val">${v.min > 0 ? v.min : ''}</span><div class="bar-col-fill" style="height:${Math.max(4, Math.round((v.min / max) * 100))}%"></div><span class="bar-col-label">${v.label}</span></div>`).join('');
    }
    function renderRepertoire() {
      $('repertoireList').innerHTML = state.repertoire.map((p, i) => {
        const cur = Number(p.currentBpm) || 0, tgt = Math.max(1, Number(p.targetBpm) || 100), pct = Math.min(100, Math.round((cur / tgt) * 100));
        return `
          <div class="inset-row inset-row-col">
            <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap;">
              <div>
                <div style="font-size:15px;font-weight:660;">${esc(p.title)}</div>
                <div style="font-size:12.5px;color:var(--ink-2);margin-top:2px;">${esc(p.section || '')}</div>
                ${p.role ? `<div style="font-size:12.5px;color:var(--brass);margin-top:3px;font-weight:560;">舞台定位：${esc(p.role)}</div>` : ''}
              </div>
              <div style="display:flex;gap:6px;align-items:center;">
                <span class="tag-mini tabular">${cur} / ${tgt} BPM · ${pct}%</span>
                <button class="btn btn-xs" data-pedit="${i}" type="button">编辑</button>
                <button class="btn btn-xs" data-pdel="${i}" type="button">删除</button>
              </div>
            </div>
            <div class="bar-track"><div class="bar-fill ${pct >= 95 ? 'green' : ''}" style="width:${pct}%;"></div></div>
            <div class="pill-row">${(p.checkpoints || []).map(cp => `<span class="tag-mini">${esc(cp)}</span>`).join('')}</div>
          </div>`;
      }).join('');
    }
    $('repertoireList').addEventListener('click', e => {
      const ed = e.target.closest('[data-pedit]'), dl = e.target.closest('[data-pdel]');
      if (ed) openPieceEditor(Number(ed.dataset.pedit));
      else if (dl) { if (state.repertoire.length <= 1) return showToast('请至少保留一首曲目'); state.repertoire.splice(Number(dl.dataset.pdel), 1); state.selectedPieceId = state.repertoire[0].id; syncPieceSelectors(); renderRepertoire(); saveState(); }
    });
    $('btnAddPiece').addEventListener('click', () => openPieceEditor(-1));
    $('btnTemplateLib').addEventListener('click', () => {
      openModal('一键选用经典曲目模板（12 首）', `
        <div class="inset-list" style="max-height:54vh;overflow-y:auto;">
          ${REPERTOIRE_TEMPLATES.map((t, i) => `
            <div class="inset-row">
              <div style="min-width:0;flex:1;">
                <div style="font-size:13.5px;font-weight:640;">${esc(t.title)}</div>
                <div style="font-size:11.5px;color:var(--ink-2);margin-top:2px;">${esc(t.section)}</div>
              </div>
              <button class="btn btn-xs btn-primary" data-addtpl="${i}" type="button">加入</button>
            </div>`).join('')}
        </div>`, null, true);
      $('editModalBody').onclick = e => {
        const b = e.target.closest('[data-addtpl]'); if (!b) return;
        const tpl = REPERTOIRE_TEMPLATES[Number(b.dataset.addtpl)];
        const obj = { ...tpl, id: 'rep_' + Date.now(), cpStats: {} };
        state.repertoire.push(obj); state.selectedPieceId = obj.id;
        saveState(); syncPieceSelectors(); renderRepertoire(); showToast(`已加入：${tpl.title}`);
        closeModal();
      };
    });

    function renderRoles() {
      const box = $('rolesList');
      if (!state.roles.length) { box.innerHTML = '<div style="padding:18px;text-align:center;color:var(--ink-3);font-size:13px;">暂无角色对照卡。</div>'; return; }
      box.innerHTML = state.roles.map((r, i) => `
        <div class="inset-row inset-row-col">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;">
            <div>
              <div style="font-size:15px;font-weight:660;">${esc(r.piece)}</div>
              <div style="font-size:12px;color:var(--brass);font-weight:580;margin-top:2px;">${esc(r.loc)}</div>
            </div>
            <div style="display:flex;gap:4px;">
              <button class="btn btn-xs" data-roedit="${i}" type="button">编辑</button>
              <button class="btn btn-xs" data-rodel="${i}" type="button">删除</button>
            </div>
          </div>
          <div style="font-size:13.5px;line-height:1.55;"><strong>艺术形象：</strong>${esc(r.image)}</div>
          <div style="font-size:13px;line-height:1.55;color:var(--ink-2);"><strong>核心主张：</strong>${esc(r.claim)}</div>
          ${r.masters ? `<div style="font-size:12.5px;line-height:1.55;color:var(--accent);"><strong>大师对照：</strong>${esc(r.masters)}</div>` : ''}
        </div>`).join('');
    }
    $('rolesList').addEventListener('click', e => {
      const ed = e.target.closest('[data-roedit]'), dl = e.target.closest('[data-rodel]');
      if (ed) openRoleEditor(Number(ed.dataset.roedit));
      else if (dl) { state.roles.splice(Number(dl.dataset.rodel), 1); saveState(); renderRoles(); }
    });
    $('btnAddRole').addEventListener('click', () => openRoleEditor(-1));

    $('btnCopySummary').addEventListener('click', () => {
      const s = [
        `【回神 SnapBack 练琴复盘 · ${todayKey(0)}】`,
        `今日专注：${state.dailyLog[todayKey(0)] || 0} 分钟 · 连续：${computeStreak()} 天`,
        `回神拦截：${state.interceptsTotal || 0} 次 · 救场演练：${state.rescuesTotal || 0} 次`,
        `双计数器：${state.counters.nameA}=${state.counters.valA}，${state.counters.nameB}=${state.counters.valB}/${state.counters.targetB}`,
        `曲目池：${state.repertoire.map(p => `${p.title} (${p.currentBpm || 0}/${p.targetBpm || 0} BPM)`).join('、')}`
      ].join('\n');
      navigator.clipboard?.writeText(s).then(() => showToast('复盘摘要已复制')).catch(() => showToast('请手动复制'));
    });

    // Modals & Backup
    let editSaveCb = null;
    function openModal(title, html, onSave, hideFoot = false) {
      $('editModalTitle').textContent = title; $('editModalBody').innerHTML = html; $('editModalBody').onclick = null;
      editSaveCb = onSave; $('editModalFoot').classList.toggle('hidden', hideFoot); $('editBackdrop').classList.add('open');
    }
    function closeModal() { $('editBackdrop').classList.remove('open'); editSaveCb = null; }
    $('btnCloseEdit').addEventListener('click', closeModal);
    $('btnEditCancel').addEventListener('click', closeModal);
    $('btnEditSave').addEventListener('click', () => { if (editSaveCb) editSaveCb(); closeModal(); });
    $('editBackdrop').addEventListener('click', e => { if (e.target === $('editBackdrop')) closeModal(); });

    function openInsightEditor(idx) {
      const item = idx >= 0 ? state.insights[idx] : { text: '', tags: [] };
      openModal(idx >= 0 ? '编辑感悟' : '新增感悟', `
        <textarea id="mInsText" class="textarea" rows="4" placeholder="写下你的核心练琴体感或提醒…">${esc(item.text)}</textarea>
        <input id="mInsTags" class="input" type="text" placeholder="标签（逗号分隔）" value="${esc((item.tags || []).join(','))}" />
      `, () => {
        const text = $('mInsText').value.trim(); if (!text) return;
        const tags = $('mInsTags').value.split(/[,，]/).map(s => s.trim()).filter(Boolean);
        if (idx >= 0) state.insights[idx] = { ...state.insights[idx], text, tags };
        else state.insights.unshift({ id: 'ins_' + Date.now(), text, tags, pinned: false });
        saveState(); renderInsights(); showToast('已存入感悟库');
      });
    }
    function openPieceEditor(idx) {
      const p = idx >= 0 ? state.repertoire[idx] : { title: '', section: '', role: '', currentBpm: 72, targetBpm: 112, checkpoints: [] };
      openModal(idx >= 0 ? '编辑曲目' : '添加曲目', `
        <input id="mPcTitle" class="input" type="text" placeholder="曲目名称" value="${esc(p.title)}" />
        <input id="mPcSec" class="input" type="text" placeholder="重点乐章 / 段落" value="${esc(p.section || '')}" />
        <input id="mPcRole" class="input" type="text" placeholder="舞台定位语（如：用室内乐耳朵听自己…）" value="${esc(p.role || '')}" />
        <div style="display:flex;gap:10px;">
          <input id="mPcCur" class="input tabular" type="number" placeholder="当前 BPM" value="${esc(p.currentBpm || 72)}" style="flex:1;" />
          <input id="mPcTgt" class="input tabular" type="number" placeholder="目标 BPM" value="${esc(p.targetBpm || 112)}" style="flex:1;" />
        </div>
        <input id="mPcCps" class="input" type="text" placeholder="歇脚点（逗号分隔）" value="${esc((p.checkpoints || []).join(','))}" />
      `, () => {
        const title = $('mPcTitle').value.trim(); if (!title) return;
        const obj = { ...p, id: p.id || ('rep_' + Date.now()), title, section: $('mPcSec').value.trim(), role: $('mPcRole').value.trim(), currentBpm: Number($('mPcCur').value) || 0, targetBpm: Number($('mPcTgt').value) || 100, checkpoints: $('mPcCps').value.split(/[,，]/).map(s => s.trim()).filter(Boolean) };
        if (idx >= 0) state.repertoire[idx] = obj; else { state.repertoire.push(obj); state.selectedPieceId = obj.id; }
        saveState(); syncPieceSelectors(); renderRepertoire(); renderFocusStats();
      });
    }
    function openRoleEditor(idx) {
      const r = idx >= 0 ? state.roles[idx] : { piece: '', loc: '', image: '', claim: '', masters: '' };
      openModal(idx >= 0 ? '编辑对照卡' : '新建对照卡', `
        <input id="mRoPiece" class="input" type="text" placeholder="曲目 / 乐段名称" value="${esc(r.piece)}" />
        <input id="mRoLoc" class="input" type="text" placeholder="关键位置" value="${esc(r.loc)}" />
        <textarea id="mRoImg" class="textarea" rows="2" placeholder="艺术形象与画面">${esc(r.image)}</textarea>
        <textarea id="mRoClaim" class="textarea" rows="2" placeholder="核心处理主张">${esc(r.claim)}</textarea>
        <textarea id="mRoMasters" class="textarea" rows="2" placeholder="大师录音对照（如：冷峻派 vs 浪漫派留白时长）">${esc(r.masters || '')}</textarea>
      `, () => {
        const piece = $('mRoPiece').value.trim(); if (!piece) return;
        const obj = { id: r.id || ('role_' + Date.now()), piece, loc: $('mRoLoc').value.trim(), image: $('mRoImg').value.trim(), claim: $('mRoClaim').value.trim(), masters: $('mRoMasters').value.trim() };
        if (idx >= 0) state.roles[idx] = obj; else state.roles.unshift(obj);
        saveState(); renderRoles();
      });
    }

    // ===================================================================
    // FREE GEMINI HELIUM AI PIANO COACH & MULTIMODAL RECORDING LISTENER
    // ===================================================================
    function hasSnapLiveAi() {
      return state.aiProvider !== 'local' && Boolean((state.aiKey || '').trim());
    }
    function updateSnapAiBadges() {
      const pill = $('snapAiPill'), badge = $('snapCoachModeBadge');
      if (hasSnapLiveAi()) {
        const name = state.aiProvider === 'gemini-helium' ? (state.aiModel || 'gemini-helium') : (state.aiModel || 'OpenAI');
        if (pill) pill.textContent = 'Helium · 已连';
        if (badge) badge.textContent = state.aiProvider === 'gemini-helium'
          ? `已接入 ${name}（支持实时练琴重心审查 + 原生聆听暗房录音）`
          : `已接入 ${name}（支持实时文本练琴审查与声学指标分析）`;
      } else {
        if (pill) pill.textContent = 'Helium 导师';
        if (badge) badge.textContent = '本地演奏家诊断模式（设置中填免费 Google AI Studio Key 即刻解锁多模态听音）';
      }
    }

    async function callSnapAi(systemPrompt, userParts, temp = 0.55) {
      const key = (state.aiKey || '').trim();
      if (!key || state.aiProvider === 'local') return null;

      if (state.aiProvider === 'gemini-helium') {
        const model = (state.aiModel || 'gemini-helium').trim();
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
        const parts = Array.isArray(userParts) ? userParts : [{ text: String(userParts || '') }];
        const sendReq = async (includeThinking) => {
          const genCfg = { temperature: temp, maxOutputTokens: 1600 };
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
        if (!text) throw new Error('Gemini Helium 返回空内容');
        return text;
      } else {
        const base = (state.aiBaseUrl || 'https://api.openai.com/v1').replace(/\/$/, '');
        const model = (state.aiModel || 'gpt-4o-mini').trim();
        const textOnly = (Array.isArray(userParts) ? userParts.filter(p => p.text).map(p => p.text).join('\n') : String(userParts || ''));
        const res = await fetch(`${base}/chat/completions`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${key}` },
          body: JSON.stringify({
            model, temperature: temp,
            messages: [{ role: 'system', content: systemPrompt }, { role: 'user', content: textOnly }]
          })
        });
        if (!res.ok) throw new Error(`API ${res.status}`);
        const data = await res.json();
        return data.choices?.[0]?.message?.content?.trim() || '';
      }
    }

    // Encode AudioBuffer slice into compact 16kHz 16-bit mono WAV Base64 for real Gemini multimodal listening
    function encodeMono16kWavBase64(audioBuf, startSec = 0, maxSec = 90) {
      const srcSr = audioBuf.sampleRate;
      const startSample = Math.max(0, Math.floor(startSec * srcSr));
      const sliceDur = Math.min(maxSec, Math.max(0.2, audioBuf.duration - startSec));
      const srcLen = Math.min(audioBuf.length - startSample, Math.floor(sliceDur * srcSr));
      const dstSr = 16000;
      const ratio = srcSr / dstSr;
      const dstLen = Math.max(1, Math.floor(srcLen / ratio));
      const chCount = audioBuf.numberOfChannels;
      const chans = Array.from({ length: chCount }, (_, i) => audioBuf.getChannelData(i));
      const bytes = dstLen * 2;
      const ab = new ArrayBuffer(44 + bytes);
      const dv = new DataView(ab);
      const ws = (o, s) => { for (let i = 0; i < s.length; i++) dv.setUint8(o + i, s.charCodeAt(i)); };
      ws(0, 'RIFF'); dv.setUint32(4, 36 + bytes, true); ws(8, 'WAVE'); ws(12, 'fmt '); dv.setUint32(16, 16, true);
      dv.setUint16(20, 1, true); dv.setUint16(22, 1, true); dv.setUint32(24, dstSr, true); dv.setUint32(28, dstSr * 2, true);
      dv.setUint16(32, 2, true); dv.setUint16(34, 16, true); ws(36, 'data'); dv.setUint32(40, bytes, true);
      let pos = 44;
      for (let i = 0; i < dstLen; i++) {
        const idx = Math.min(audioBuf.length - 1, startSample + Math.floor(i * ratio));
        let sum = 0;
        for (let c = 0; c < chCount; c++) sum += chans[c][idx];
        const s = Math.max(-1, Math.min(1, sum / chCount));
        dv.setInt16(pos, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
        pos += 2;
      }
      const u8 = new Uint8Array(ab);
      let bin = '';
      const chunk = 0x8000;
      for (let i = 0; i < u8.length; i += chunk) bin += String.fromCharCode.apply(null, u8.subarray(i, i + chunk));
      return {
        base64: btoa(bin),
        durationSec: sliceDur,
        sizeKb: Math.round(ab.byteLength / 1024),
        rangeLabel: `${fmtTime(startSec)} – ${fmtTime(startSec + sliceDur)}`
      };
    }

    function analyzeTakeAcoustics(buf, meta, pins) {
      const ch = buf.getChannelData(0), sr = buf.sampleRate;
      let peak = 0, sq = 0, n = 0;
      const step = Math.max(1, Math.floor(ch.length / 80000));
      for (let i = 0; i < ch.length; i += step) { const a = Math.abs(ch[i]); if (a > peak) peak = a; sq += ch[i] * ch[i]; n++; }
      const rms = Math.sqrt(sq / Math.max(1, n));
      const peakDb = peak > 0 ? 20 * Math.log10(peak) : -90;
      const rmsDb = rms > 0 ? 20 * Math.log10(rms) : -90;
      const dynRange = Math.max(0, peakDb - rmsDb);
      // 4-quarter structural energy profile (Opening / Development / Climax / Ending)
      const qNames = ['开篇(0–25%)', '发展(25–50%)', '推进(50–75%)', '收束(75–100%)'];
      const qLen = Math.max(1, Math.floor(ch.length / 4));
      const qVals = [];
      for (let q = 0; q < 4; q++) {
        let qs = 0, qc = 0;
        const st = Math.max(1, Math.floor(qLen / 4000));
        for (let i = q * qLen; i < Math.min(ch.length, (q + 1) * qLen); i += st) { qs += ch[i] * ch[i]; qc++; }
        qVals.push(Math.sqrt(qs / Math.max(1, qc)));
      }
      const qMax = Math.max(0.0001, ...qVals);
      const qPct = qVals.map((v, i) => `${qNames[i]}:${Math.round((v / qMax) * 100)}%`);
      // Detect brief low-energy breath/silence transitions
      const frame = Math.max(1, Math.floor(sr * 0.25));
      let quietFrames = 0, totalFrames = Math.floor(ch.length / frame);
      for (let f = 0; f < totalFrames; f++) {
        let fs = 0, cnt = 0;
        const st = Math.max(1, Math.floor(frame / 120));
        for (let i = f * frame; i < (f + 1) * frame; i += st) { fs += ch[i] * ch[i]; cnt++; }
        if (Math.sqrt(fs / Math.max(1, cnt)) < rms * 0.22) quietFrames++;
      }
      const breathRatio = totalFrames ? Math.round((quietFrames / totalFrames) * 100) : 0;
      const pinList = (pins || []).map(p => `${p.type}@${fmtTime(p.time)}(${p.note})`).join('、') || '暂无手动标记';
      const drift = analyzeTempoDrift(buf);
      return {
        title: meta?.title || '当前录音',
        durationSec: buf.duration,
        peakDb: peakDb.toFixed(1),
        rmsDb: rmsDb.toFixed(1),
        dynRange: dynRange.toFixed(1),
        qPct,
        breathRatio,
        driftLabel: drift.label,
        driftSummary: drift.summary,
        driftStability: drift.stability,
        rushSpots: drift.rushSpots || [],
        dragSpots: drift.dragSpots || [],
        hCount: (pins || []).filter(p => p.type === 'H').length,
        fCount: (pins || []).filter(p => p.type === 'F').length,
        pinList
      };
    }

    function buildPracticeContextSnapshot() {
      const p = getSelectedPiece();
      const todayMin = state.dailyLog[todayKey(0)] || 0;
      const streak = computeStreak();
      const cpStats = (p && p.cpStats) || {};
      const weakCps = (p?.checkpoints || []).map(cp => ({ name: cp, ...(cpStats[cp] || { ok: 0, fail: 0 }) }))
        .sort((a, b) => (b.fail - a.fail) || (a.ok - b.ok));
      const routineDone = state.routine.filter(r => r.done).length;
      const routineLeft = state.routine.filter(r => !r.done).map(r => r.title);
      const topUrge = Object.entries(state.urgeStats || {}).sort((a, b) => b[1] - a[1])[0];
      const pinnedIns = state.insights.filter(i => i.pinned).slice(0, 3).map(i => i.text);
      const peakHr = state.heatmap24.reduce((best, v, h) => v > state.heatmap24[best] ? h : best, 0);
      return {
        pieceTitle: p?.title || '未选曲目',
        pieceSection: p?.section || '',
        pieceRole: p?.role || '',
        currentBpm: p?.currentBpm || state.bpm,
        targetBpm: p?.targetBpm || 112,
        metroBpm: state.bpm,
        todayMin,
        sessionsToday: state.focusSessionsToday || 0,
        streak,
        intercepts: state.interceptsTotal || 0,
        rescues: state.rescuesTotal || 0,
        counterA: `${state.counters.nameA}=${state.counters.valA}`,
        counterB: `${state.counters.nameB}=${state.counters.valB}/${state.counters.targetB}`,
        routineDone,
        routineTotal: state.routine.length,
        routineLeft,
        weakCps,
        topUrge,
        pinnedIns,
        peakHr: state.heatmap24[peakHr] > 0 ? `${peakHr}:00` : '待积累',
        takesCount: state.takesMeta.length
      };
    }

    function formatContextForPrompt(ctx) {
      const weakStr = ctx.weakCps.slice(0, 3).map(c => `${c.name}(稳${c.ok}/卡${c.fail})`).join('、') || '暂未记录';
      return [
        `当前练习曲目：${ctx.pieceTitle}（段落：${ctx.pieceSection || '全曲'}；舞台定位：${ctx.pieceRole || '未设'}）`,
        `速度进度：当前 ${ctx.currentBpm} BPM / 目标 ${ctx.targetBpm} BPM（节拍器当前设在 ${ctx.metroBpm} BPM）`,
        `歇脚点稳定度（按最薄弱排序）：${weakStr}`,
        `今日专注：${ctx.todayMin} 分钟（完成 ${ctx.sessionsToday} 轮），连续练琴 ${ctx.streak} 天，最佳时段 ${ctx.peakHr}`,
        `双计数器：${ctx.counterA}，${ctx.counterB}；回神拦截 ${ctx.intercepts} 次，1秒救场 ${ctx.rescues} 次`,
        `流程清单：已完成 ${ctx.routineDone}/${ctx.routineTotal} 步；剩余：${ctx.routineLeft.slice(0, 3).join('；') || '全部完成'}`,
        ctx.topUrge ? `最高频分心诱因：${ctx.topUrge[0]}（${ctx.topUrge[1]}次）` : '',
        ctx.pinnedIns.length ? `置顶核心心得：${ctx.pinnedIns.join(' / ')}` : '',
        `暗房录音数：${ctx.takesCount} 条`
      ].filter(Boolean).join('\n');
    }

    function refreshCoachContext() {
      const box = $('coachContextSummary'); if (!box) return;
      const ctx = buildPracticeContextSnapshot();
      const gap = Math.max(0, ctx.targetBpm - ctx.currentBpm);
      const topWeak = ctx.weakCps[0]?.fail > 0 ? ` · 最薄弱歇脚点：${ctx.weakCps[0].name}` : '';
      box.innerHTML = `<strong>当前上下文：</strong>${esc(ctx.pieceTitle)}（${ctx.currentBpm}/${ctx.targetBpm} BPM${gap > 0 ? `，差 ${gap}` : '，已达标'}）<br/>今日专注 ${ctx.todayMin} 分 · 清单 ${ctx.routineDone}/${ctx.routineTotal} · 录音 ${ctx.takesCount} 条${esc(topWeak)}`;
    }

    function syncCoachTakesDropdown() {
      const sel = $('coachTakeSel'); if (!sel) return;
      if (!state.takesMeta.length) {
        sel.innerHTML = '<option value="">暗房暂无录音（请先在暗房录制或导入音频）</option>';
        return;
      }
      sel.innerHTML = state.takesMeta.map(t => `<option value="${esc(t.id)}">${esc(t.title)} (${fmtTime(t.duration)})</option>`).join('');
      if (currentTakeId && state.takesMeta.some(t => t.id === currentTakeId)) sel.value = currentTakeId;
    }

    let coachMsgs = [{
      role: 'ai',
      text: '你好！我是回神 SnapBack 的 Helium 练琴审查与听音导师。\n\n我可以读取你当前的曲目速度、歇脚点卡壳统计、专注数据，并直接聆听你在暗房录制/导入的钢琴音频。\n点击上方快捷按钮立即开始审查，或在右上角「设置」中填入免费 Google AI Studio Key（或一键同步 Cadence Key）开启原生多模态听音点评！'
    }];
    function renderCoachFeed() {
      const feed = $('coachFeed'); if (!feed) return;
      feed.innerHTML = coachMsgs.map(m => `
        <div class="coach-bubble-row ${m.role}">
          <div class="coach-bubble">${esc(m.text)}</div>
        </div>`).join('');
      feed.scrollTop = feed.scrollHeight;
    }

    function buildLocalPianoReview(kind, question = '', audio = null) {
      const ctx = buildPracticeContextSnapshot();
      if (audio) {
        const dynAdvice = Number(audio.dynRange) < 10
          ? '动态反差偏平（<10 dB），建议用 ×65% 速度拉大 pp 与 f 的呼吸对比，避免整首音量停在同一平面。'
          : Number(audio.dynRange) > 22
          ? '动态跨度极大（>22 dB），注意强奏高潮用背部重力“推深”而非高处砸键，同时稳住弱奏 pp 指尖第一关节。'
          : '动态反差健康（10–22 dB），结构张力层次清晰，可重点检查乐句句尾收音与踏板换气干净度。';
        const breathAdvice = audio.breathRatio < 4
          ? '全段气口留白较少（<4%），容易给人“赶拍没喘息”的紧迫感——在段落衔接与和声拐点处刻意多给半拍气口。'
          : '段落间有清晰的呼吸气口分布，建议在暗房切换「音乐厅远场」与「低音声部」声镜复听左手低音托底。';
        const tempoAdvice = (audio.rushSpots && audio.rushSpots.length)
          ? `检测到疑似抢拍热点（${audio.rushSpots.map(r => `${fmtTime(r.t)}(+${Math.round(r.pct)}%)`).join('、')}）——把 A–B 循环框定在热点前 2 秒，打开节拍器「响 2 静 1」与 -5% 急救踩实速度连过 5 遍。`
          : (audio.dragSpots && audio.dragSpots.length)
          ? `检测到局部偏慢/拖拍（${audio.dragSpots.map(d => `${fmtTime(d.t)}(${Math.round(d.pct)}%)`).join('、')}）——检查该处是否是技术难点前下意识减速，建议单练左手低音架子衔接。`
          : '全段起音脉冲稳定，无明显异常抢拍或拖拍，可放手打磨乐句呼吸的弹性张力。';
        return [
          `【本地声学结构诊断 · ${audio.title}】`,
          `• 时长 ${fmtTime(audio.durationSec)} ｜ 峰值 ${audio.peakDb} dB ｜ 均方根 ${audio.rmsDb} dB ｜ 动态反差 ${audio.dynRange} dB`,
          `• 节拍漂移分析：${audio.driftSummary || '暂无'}`,
          `• 四段张力能量分布：${audio.qPct.join(' → ')}`,
          `• 手动标记：抓人(H) ${audio.hCount} 处 · 平了/气断(F) ${audio.fCount} 处（${audio.pinList}）`,
          ``,
          `【重心与解决办法】`,
          `1. 节奏与稳度：${tempoAdvice}`,
          `2. 动态与音色：${dynAdvice}`,
          `3. 呼吸与 F 标记落地：${breathAdvice} 若盲听标了 F（气断/平了），把 A–B 循环框定在该处前后 4 小节，关踏板 ×50% 慢练左手低音骨架，再达成右侧「连续 5 遍全对」。`,
          ``,
          `提示：在设置中粘贴免费 Google AI Studio Key（gemini-helium），Helium 将真正“亲耳聆听”这段音频，精确指出抢拍、声部平衡、触键颗粒与踏板细节！`
        ].join('\n');
      }
      const gap = Math.max(0, ctx.targetBpm - ctx.currentBpm);
      const halfBpm = Math.max(36, Math.round(ctx.currentBpm * 0.5));
      const sixtyFive = Math.max(36, Math.round(ctx.currentBpm * 0.65));
      const weak = ctx.weakCps[0];
      if (kind === 'fix') {
        return [
          `【本地演奏家处方 · 卡壳与薄弱点突破】`,
          `当前曲目：${ctx.pieceTitle}`,
          `1. 头号薄弱锚点：${weak ? `「${weak.name}」（稳 ${weak.ok} / 卡 ${weak.fail}）` : '请先在防崩页抽考歇脚点定位薄弱处'}`,
          `2. 三步破惯性解法：`,
          `   ① 切到节拍器 ×50%（约 ${halfBpm} BPM），完全不踩踏板，只盯左手低音与和声骨架背 2 遍；`,
          `   ② 升到 ×65%（约 ${sixtyFive} BPM），故意改变呼吸与强弱，逼脑子比手早半拍想清走向；`,
          `   ③ 用右侧双计数器完成「连续 ${state.counters.targetB} 遍全对」后，立刻去防崩页抽考半截起手。`,
          `3. 若想针对具体小节/技术症状深度定制，点右上角齿轮配置免费 Helium Key 即可解锁实时对话！`
        ].join('\n');
      }
      if (kind === 'stage') {
        return [
          `【本地上台防崩赛前检查 · ${ctx.pieceTitle}】`,
          `总纲：${CORE_MANTRA}`,
          `1. 落手前 3 秒仪式：双手放腿上，按偏沉 5%（约 ${Math.round(ctx.currentBpm * 0.95)} BPM）默数两小节再落键，守住前 4–8 小节绝不抢跑。`,
          `2. 关键歇脚点护城河：${ctx.weakCps.slice(0, 4).map(c => c.name).join(' → ') || '先为曲目补充 4–6 个歇脚点'}`,
          `3. 出错后 1 秒急救：立刻吐气松肩 → 下一拍沉重心进键底 → 微拉慢 5% 直奔下一个歇脚点，绝不回头挑刺。`,
          `4. 演练动作：进入「暗房」开启纯黑舞台沉浸 + 3 秒仪式完整录一遍，拉上盲听幕布用评委前 90 秒视角自检！`
        ].join('\n');
      }
      return [
        `【本地练琴审查 · 今日练习重心与行动方案】`,
        `当前曲目：${ctx.pieceTitle}（${ctx.currentBpm} / ${ctx.targetBpm} BPM${gap > 0 ? `，距目标差 ${gap} BPM` : '，已接近目标速'}）`,
        ``,
        `① 现在最核心的 3 个重心：`,
        `• 重心 1（提速与控稳）：${gap > 16 ? `速度差值较大（-${gap} BPM），先别盲目硬顶原速！用 ×65%（${sixtyFive} BPM）配合「响 2 静 1」静音小节夯实内在律动。` : `速度已接近演出线，当前重心转为“破肌肉惯性”：用 ×50%（${halfBpm} BPM）无踏板背大架子，防止台上越弹越赶。`}`,
        `• 重心 2（薄弱锚点）：${weak ? `优先攻克「${weak.name}」（稳 ${weak.ok} / 卡 ${weak.fail}），直接半截起手验证独立记忆。` : '在「复盘」页为曲目补充 4–6 个歇脚点，避免靠纯动作惯性链背谱。'}`,
        `• 重心 3（流程与专注）：今日已专注 ${ctx.todayMin} 分钟，流程清单 ${ctx.routineDone}/${ctx.routineTotal} 步${ctx.routineLeft[0] ? `，下一步建议立刻做：「${ctx.routineLeft[0]}」` : '（已全数完成！）'}。${ctx.topUrge ? `\n  分心预警：你最容易因「${ctx.topUrge[0]}」中断，感觉手滑立刻点 5 秒回神门禁。` : ''}`,
        question ? `\n② 关于你的提问「${question}」：\n建议先查「练琴 → 6 类瓶颈诊断决策树」与 25 条核心心得；配置免费 Gemini Helium Key 后即可获得一对一钢琴大师级深度定制解答。` : ''
      ].filter(Boolean).join('\n');
    }

    async function sendCoachPrompt(userDisplay, promptText, kind = 'plan') {
      coachMsgs.push({ role: 'user', text: userDisplay });
      coachMsgs.push({ role: 'ai', text: hasSnapLiveAi() ? 'Gemini Helium 正在结合你的练琴数据深度审查中…' : '本地演奏家诊断引擎分析中…' });
      renderCoachFeed();
      const idx = coachMsgs.length - 1;
      if (hasSnapLiveAi()) {
        try {
          const ctxText = formatContextForPrompt(buildPracticeContextSnapshot());
          const sys = 'You are a world-class classical concert pianist, conservatory professor, and competition juror coaching the user inside their SnapBack practice studio. Respond in crisp, structured Chinese with concrete, actionable practice prescriptions (exact BPM/ratio, silent bars, dual-counter clean streak targets, touch/voicing/pedal mechanics, and mental anchors). Never give generic platitudes.';
          const ans = await callSnapAi(sys, `${promptText}\n\n【用户当前真实练琴状态快照】\n${ctxText}`, 0.55);
          coachMsgs[idx].text = ans;
        } catch (err) {
          coachMsgs[idx].text = `Helium 接口调用失败（${err.message}），已自动回退本地诊断：\n\n` + buildLocalPianoReview(kind, userDisplay);
        }
      } else {
        coachMsgs[idx].text = buildLocalPianoReview(kind, userDisplay);
      }
      renderCoachFeed();
    }

    async function runCoachListenTake(targetTakeId = null) {
      const tid = targetTakeId || $('coachTakeSel')?.value || currentTakeId || state.takesMeta[0]?.id;
      if (!tid) {
        showToast('暗房暂无录音，请先录制或导入本地演奏音频');
        openCoachDrawer();
        return;
      }
      openCoachDrawer();
      if ($('coachTakeSel')) $('coachTakeSel').value = tid;
      const meta = state.takesMeta.find(t => t.id === tid);
      const pins = state.pins[tid] || [];

      coachMsgs.push({ role: 'user', text: `请聆听并深度点评我的暗房录音：《${meta?.title || '演奏录音'}》` });
      coachMsgs.push({ role: 'ai', text: '正在本地提取波形声学特征并准备音频片段…' });
      renderCoachFeed();
      const idx = coachMsgs.length - 1;

      let buf = (tid === currentTakeId && currentBuffer) ? currentBuffer : null;
      if (!buf) {
        const blob = await idbGet(tid);
        if (!blob) {
          coachMsgs[idx].text = '未在当前浏览器的 IndexedDB 中找到这条录音的音频文件，请先重新导入或录制。';
          renderCoachFeed();
          return;
        }
        try {
          buf = await ensureAudioCtx().decodeAudioData(await blob.arrayBuffer());
        } catch (e) {
          coachMsgs[idx].text = '音频解码失败，请使用 WAV / MP3 / M4A 格式重新导入。';
          renderCoachFeed();
          return;
        }
      }

      const audioReport = analyzeTakeAcoustics(buf, meta, pins);

      if (hasSnapLiveAi() && state.aiProvider === 'gemini-helium') {
        try {
          const useLoop = (tid === currentTakeId && loopA !== null && loopB !== null && loopB > loopA);
          const startSec = useLoop ? loopA : 0;
          const maxSec = useLoop ? Math.min(90, loopB - loopA) : 90;
          const encoded = encodeMono16kWavBase64(buf, startSec, maxSec);
          coachMsgs[idx].text = `正在将 ${encoded.rangeLabel}（16kHz 清晰单声道 WAV，约 ${encoded.sizeKb} KB）发送给 Gemini Helium 原生多模态听音评审…`;
          renderCoachFeed();

          const ctxText = formatContextForPrompt(buildPracticeContextSnapshot());
          const sys = 'You are an international piano competition juror and conservatory master professor. You are ACTUALLY LISTENING to the pianist’s uploaded recording. Give honest, piercing, warm, conservatory-grade musical feedback in structured Chinese covering: 1) 整体听感与大结构弧线 2) 节奏稳定性、抢拍/拖拍与呼吸气口 3) 音色层次、声部平衡、触键清晰度与踏板干净度 4) 精确到时间点（结合用户 H/F 标记）的 3 条可立即在琴房落地的练琴解决办法。';
          const userPrompt = [
            `请认真聆听这段钢琴演奏录音并给出演奏家级点评与练琴处方：`,
            `录音标题：${audioReport.title}（送审区间：${encoded.rangeLabel}，原总长 ${fmtTime(audioReport.durationSec)}）`,
            `客观声学参数：峰值 ${audioReport.peakDb} dB，均方根 ${audioReport.rmsDb} dB，动态反差 ${audioReport.dynRange} dB，四段张力：${audioReport.qPct.join(' → ')}`,
            `起音节奏漂移分析：${audioReport.driftSummary || '暂无'}`,
            `演奏者盲听自标 H/F 时间点：${audioReport.pinList}`,
            ``,
            `【当前曲目与练琴背景】`,
            ctxText
          ].join('\n');

          const aiReply = await callSnapAi(sys, [
            { text: userPrompt },
            { inline_data: { mime_type: 'audio/wav', data: encoded.base64 } }
          ], 0.5);
          coachMsgs[idx].text = `【Gemini Helium 多模态听音评审 · ${encoded.rangeLabel}】\n\n${aiReply}`;
        } catch (err) {
          coachMsgs[idx].text = `Helium 多模态听音调用失败（${err.message}），已为你生成本地声学结构诊断：\n\n` + buildLocalPianoReview('audio', '', audioReport);
        }
      } else if (hasSnapLiveAi()) {
        // OpenAI-compatible text endpoint: send full acoustic metrics + structure profile
        try {
          coachMsgs[idx].text = '正在发送声学动态曲线与节奏漂移数据给 AI 导师分析（注：原生听音请切为 Google Gemini Helium）…';
          renderCoachFeed();
          const ctxText = formatContextForPrompt(buildPracticeContextSnapshot());
          const ans = await callSnapAi(
            'You are a conservatory piano professor analyzing a pianist’s recording telemetry, BPM drift hotspots, and H/F pins. Provide concise, concrete Chinese practice advice.',
            `录音：${audioReport.title}，时长 ${fmtTime(audioReport.durationSec)}，动态反差 ${audioReport.dynRange} dB，四段能量 ${audioReport.qPct.join(' → ')}，节奏漂移：${audioReport.driftSummary || '暂无'}，呼吸留白率 ${audioReport.breathRatio}%，H/F标记：${audioReport.pinList}\n\n${ctxText}`,
            0.55
          );
          coachMsgs[idx].text = `【AI 声学数据复盘（切换 Gemini Helium 可直接聆听原声）】\n\n${ans}`;
        } catch (err) {
          coachMsgs[idx].text = `接口提示：${err.message}\n\n` + buildLocalPianoReview('audio', '', audioReport);
        }
      } else {
        coachMsgs[idx].text = buildLocalPianoReview('audio', '', audioReport);
      }
      renderCoachFeed();
    }

    function openCoachDrawer() {
      refreshCoachContext();
      syncCoachTakesDropdown();
      updateSnapAiBadges();
      renderCoachFeed();
      $('coachBackdrop').classList.add('open');
    }

    $('btnOpenCoach')?.addEventListener('click', openCoachDrawer);
    $('btnCloseCoach')?.addEventListener('click', () => $('coachBackdrop').classList.remove('open'));
    $('coachBackdrop')?.addEventListener('click', e => { if (e.target === $('coachBackdrop')) $('coachBackdrop').classList.remove('open'); });
    $('btnCoachSettings')?.addEventListener('click', () => { $('coachBackdrop').classList.remove('open'); $('sheetBackdrop').classList.add('open'); });
    $('btnDarkroomHelium')?.addEventListener('click', () => runCoachListenTake(currentTakeId));
    $('btnCoachListenTake')?.addEventListener('click', () => runCoachListenTake($('coachTakeSel')?.value));
    $('btnCoachClear')?.addEventListener('click', () => {
      coachMsgs = [{ role: 'ai', text: '对话已清空。随时告诉我你当前的练琴困扰，或点击上方让 Helium 审查重心 / 聆听暗房录音。' }];
      renderCoachFeed();
    });
    const sendFreeCoach = () => {
      const q = ($('coachInput')?.value || '').trim(); if (!q) return;
      $('coachInput').value = '';
      sendCoachPrompt(q, `用户提问：${q}\n请结合用户当前练琴数据，直接给出：1) 核心原因诊断 2) 具体分步练琴解决办法（含速度/小节/计数指标） 3) 上台防崩提醒。`, 'plan');
    };
    $('btnCoachSend')?.addEventListener('click', sendFreeCoach);
    $('coachInput')?.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendFreeCoach(); } });

    document.querySelectorAll('[data-cquick]').forEach(btn => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.cquick;
        if (k === 'plan') sendCoachPrompt('审查我现在应该如何练习，重心放在哪里？', '请基于我当前的曲目速度差、歇脚点稳/卡记录、流程清单与专注分布，审查我现在最应该练什么：按优先级给出①今日前3个核心练习重心 ②精准练法处方（精确到倍速/静音小节/计数目标） ③防分心与心态锚点。', 'plan');
        else if (k === 'fix') sendCoachPrompt('针对我当前的卡壳薄弱点，给出具体解决办法', '请针对我当前曲目最薄弱的歇脚点与速度瓶颈，给出 3 套具体可立刻在琴键上执行的拆解解决办法（触键、节奏变形、脱谱记忆与 1 秒急救衔接）。', 'fix');
        else if (k === 'stage') sendCoachPrompt('为我生成上台防崩赛前检查清单', '请结合我的曲目舞台定位语、歇脚点与 4 条防崩链条（抢跑手僵/惯性锁死/小错雪崩/陌生琴心态），给我生成一份紧凑可执行的上台前 15 分钟防崩检查清单。', 'stage');
        else if (k === 'review') sendCoachPrompt('综合复盘我今天的练琴与专注数据', '请综合复盘我今天的专注时长、24小时时段表现、回神拦截与双计数器数据，指出做得最稳的一点、一个隐患以及明天第一轮练琴的开场建议。', 'review');
      });
    });

    // Settings Helium API Inputs + Test + 1-Click Sync from Cadence Studio
    $('selSnapAiProvider')?.addEventListener('change', e => {
      state.aiProvider = e.target.value;
      if (state.aiProvider === 'gemini-helium' && !state.aiModel) { state.aiModel = 'gemini-helium'; $('inpSnapAiModel').value = 'gemini-helium'; }
      saveState(); updateSnapAiBadges();
    });
    $('inpSnapAiKey')?.addEventListener('input', e => { state.aiKey = e.target.value.trim(); saveState(); updateSnapAiBadges(); });
    $('inpSnapAiModel')?.addEventListener('input', e => { state.aiModel = e.target.value.trim(); saveState(); updateSnapAiBadges(); });
    $('inpSnapAiBase')?.addEventListener('input', e => { state.aiBaseUrl = e.target.value.trim(); saveState(); });
    $('selSnapThinking')?.addEventListener('change', e => { state.thinkingLevel = e.target.value; saveState(); });
    $('btnSnapTestApi')?.addEventListener('click', async () => {
      if (!hasSnapLiveAi()) { $('snapApiTestStatus').textContent = '请先粘贴 API Key'; return; }
      $('snapApiTestStatus').textContent = '连接测试中…';
      $('snapApiTestStatus').style.color = 'var(--ink-2)';
      const t0 = performance.now();
      try {
        const reply = await callSnapAi('Reply with exactly: OK', 'Ping', 0.1);
        const ms = Math.round(performance.now() - t0);
        $('snapApiTestStatus').textContent = `连接成功 (${ms}ms)`;
        $('snapApiTestStatus').style.color = 'var(--green)';
        updateSnapAiBadges();
        showToast(`Helium API 连接成功：${reply.slice(0, 24)}`);
      } catch (err) {
        $('snapApiTestStatus').textContent = '失败：' + err.message.slice(0, 56);
        $('snapApiTestStatus').style.color = 'var(--red)';
      }
    });
    $('btnSyncCadenceKey')?.addEventListener('click', () => {
      try {
        const raw = localStorage.getItem('cadence_crystalline_v5_state');
        if (!raw) return showToast('未在同域浏览器找到 Cadence Studio 的已存 Key');
        const cad = JSON.parse(raw);
        if (!cad?.aiKey) return showToast('Cadence Studio 中尚未填写 API Key');
        state.aiProvider = cad.aiProvider || 'gemini-helium';
        state.aiKey = cad.aiKey;
        state.aiModel = cad.aiModel || 'gemini-helium';
        state.aiBaseUrl = cad.aiBaseUrl || '';
        state.thinkingLevel = cad.thinkingLevel || 'medium';
        $('selSnapAiProvider').value = state.aiProvider;
        $('inpSnapAiKey').value = state.aiKey;
        $('inpSnapAiModel').value = state.aiModel;
        $('inpSnapAiBase').value = state.aiBaseUrl;
        $('selSnapThinking').value = state.thinkingLevel;
        saveState(); updateSnapAiBadges();
        showToast('已从 Cadence Studio 同步 Helium API 配置');
      } catch (e) { showToast('读取同步失败'); }
    });

    function updateSnapBackupNudge() {
      const ref = state.lastBackupAt || state.firstSeenAt || Date.now();
      const days = Math.floor((Date.now() - ref) / 86400000);
      const overdue = days >= 7;
      $('snapBackupDot')?.classList.toggle('hidden', !overdue);
      const lbl = $('snapBackupStatus');
      if (lbl) {
        if (state.lastBackupAt) {
          const d = new Date(state.lastBackupAt);
          const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
          lbl.textContent = overdue ? `已 ${days} 天未备份（上次 ${dateStr}），建议导出防丢` : `上次备份：${dateStr}（心得与曲目状态安全）`;
          lbl.style.color = overdue ? 'var(--red)' : 'var(--ink-3)';
        } else {
          lbl.textContent = overdue ? `已使用 ${days} 天尚未备份，建议导出 JSON 留存` : '心得、曲目、热力记录与对照卡 · 建议每 7 天备份';
          lbl.style.color = overdue ? 'var(--red)' : 'var(--ink-3)';
        }
      }
    }

    $('btnExportJson').addEventListener('click', () => {
      const url = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' }));
      const a = document.createElement('a'); a.href = url; a.download = `snapback-backup-${todayKey(0)}.json`; a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      state.lastBackupAt = Date.now(); saveState(); updateSnapBackupNudge();
      showToast('已导出 JSON 备份');
    });
    $('btnImportJson').addEventListener('click', () => $('jsonImportInput').click());
    $('jsonImportInput').addEventListener('change', e => {
      const f = e.target.files?.[0]; if (!f) return;
      const r = new FileReader();
      r.onload = () => { try { state = { ...freshState(), ...JSON.parse(String(r.result)) }; saveState(); initUI(); showToast('备份恢复成功'); } catch (err) { showToast('JSON 格式无效'); } };
      r.readAsText(f); e.target.value = '';
    });

    window.addEventListener('keydown', e => {
      const tag = (document.activeElement?.tagName || '').toLowerCase();
      if (e.key === 'Escape') {
        cancelRitualCountdown();
        resetHoldGateModal();
        $('breathBackdrop').classList.remove('open'); stopBreath();
        $('slipBackdrop').classList.remove('open');
        $('sheetBackdrop').classList.remove('open');
        $('coachBackdrop')?.classList.remove('open');
        $('stageImmersion').classList.remove('open');
        closeModal();
        return;
      }
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (state.activeTab === 'stage' && e.code === 'Space') { e.preventDefault(); $('btnPlayToggle').click(); }
      else if (state.activeTab === 'stage' && (e.key === 'h' || e.key === 'H')) addPin('H');
      else if (state.activeTab === 'stage' && (e.key === 'f' || e.key === 'F')) addPin('F');
    });

    // Subtle Apple Liquid Glass Specular Pointer Tracking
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
      syncPieceSelectors();
      focusTotalSec = state.focusDurationMin * 60; focusRemainingSec = focusTotalSec;
      $('focusPresets').querySelectorAll('.seg-btn').forEach(b => b.classList.toggle('active', Number(b.dataset.min) === state.focusDurationMin));
      updateFocusDisplay(); renderFocusStats(); renderThoughts();
      setBpm(state.bpm, false); renderBeatMatrix();
      $('metroTones').querySelectorAll('.seg-btn').forEach(b => b.classList.toggle('active', b.dataset.tone === state.metroTone));
      $('selTimeSig').value = String(state.metroBeats); $('selSubdiv').value = String(state.metroSubdiv);
      $('selSilentBar').value = state.metroSilentBar || '0,0';
      $('selRamp').value = String(state.metroRamp || 0);
      if ($('metroVol')) { $('metroVol').value = String(state.metroVol ?? 82); $('metroVolVal').textContent = `${state.metroVol ?? 82}%`; }
      if ($('chkMetroRoom')) $('chkMetroRoom').checked = state.metroRoom !== false;
      if ($('selSnapAiProvider')) $('selSnapAiProvider').value = state.aiProvider || 'gemini-helium';
      if ($('inpSnapAiKey')) $('inpSnapAiKey').value = state.aiKey || '';
      if ($('inpSnapAiModel')) $('inpSnapAiModel').value = state.aiModel || 'gemini-helium';
      if ($('inpSnapAiBase')) $('inpSnapAiBase').value = state.aiBaseUrl || '';
      if ($('selSnapThinking')) $('selSnapThinking').value = state.thinkingLevel || 'medium';
      updateSnapAiBadges(); updateSnapBackupNudge(); renderCoachFeed(); refreshCoachContext();
      renderCounters(); renderRoutine(); renderPlaybook(); renderInsights(); renderChains(); syncRescuePill();
      renderTakes(); renderPins(); drawCurveCanvas(); renderHeatmap(); renderBars7d(); renderRepertoire(); renderRoles();
      switchTab(state.activeTab || 'focus');
      setTimeout(positionNavThumb, 80);
      if ('serviceWorker' in navigator && /^https?:/.test(location.protocol)) {
        navigator.serviceWorker.register('./sw.js').catch(() => {});
      }
    }
    initUI();
