document.addEventListener("DOMContentLoaded", () => {
  const toast = document.getElementById("toast");
  const showToast = (message) => {
    if (!toast) { console.log(message); return; }
    toast.textContent = message;
    toast.classList.add("show");
    window.setTimeout(() => toast.classList.remove("show"), 2600);
  };
  window.__htciToast = showToast;

  const currentPage = window.location.pathname.split("/").pop() || "index.html";
  const protectedPages = ["dashboard.html", "devices.html", "profile.html", "members.html", "info.html"];
  const savedUsername = window.localStorage.getItem("htciUsername") || "";
  const savedTheme = window.localStorage.getItem("htciTheme") || "light";
  const savedLanguage = window.localStorage.getItem("htciLanguage") || "Bahasa Indonesia";

  const isAuthPage = document.body.classList.contains('auth-page') || document.body.classList.contains('auth-light');
  const applyTheme = (theme) => {
    const effective = isAuthPage ? 'light' : theme;
    document.body.classList.toggle("dark-theme", effective === "dark");
    if (!isAuthPage) window.localStorage.setItem("htciTheme", theme);
    document.querySelectorAll("#themeToggle").forEach(btn => { btn.textContent = effective === "dark" ? "☀" : "◐"; btn.title = effective === "dark" ? "Mode terang" : "Mode gelap"; });
    document.querySelectorAll(".settings .theme").forEach((b, i) => b.classList.toggle("active", (i === 0 ? "light" : "dark") === effective));
  };
  applyTheme(isAuthPage ? 'light' : savedTheme);
  document.querySelectorAll("#themeToggle").forEach(btn => btn.addEventListener("click", () => applyTheme(document.body.classList.contains("dark-theme") ? "light" : "dark")));

  // mobile viewport
  const viewport = document.querySelector('meta[name="viewport"]');
  if (viewport) viewport.setAttribute("content", "width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no");

  const firebaseUrlDefault = "https://htci-2ab87-default-rtdb.asia-southeast1.firebasedatabase.app/HTC_Incinerator/monitoring.json";
  const resolveMonitoringUrl = (url) => {
    const value = String(url || "").trim().replace(/\/$/, "");
    if (!value) return firebaseUrlDefault;
    return value.endsWith(".json") ? value : `${value}/HTC_Incinerator/monitoring.json`;
  };
  const resolveMonitoringPath = (url) => {
    const monitoringUrl = new URL(resolveMonitoringUrl(url), window.location.href);
    return decodeURIComponent(monitoringUrl.pathname).replace(/^\//, "").replace(/\.json$/, "");
  };
  const roleLabel = (role) => role === "owner" ? "Owner" : role === "admin" ? "Admin" : role === "guest" ? "Guest" : "User";
  const escapeHtml = (s) => String(s ?? "").replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  const num = (obj, ...keys) => { for (const k of keys) { const v = obj?.[k]; const n = Number(v); if (v !== undefined && v !== null && v !== "" && Number.isFinite(n)) return n; } return null; };

  // greeting
  const greeting = document.querySelector("[data-greeting]");
  const updateGreeting = () => {
    if (!greeting) return;
    const hour = Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Jakarta", hour: "2-digit", hourCycle: "h23" }).format(new Date()));
    const period = hour >= 5 && hour < 11 ? "pagi" : hour >= 11 && hour < 15 ? "siang" : hour >= 15 && hour < 18 ? "sore" : "malam";
    const name = window.localStorage.getItem("htciUsername") || (window.__htciSession?.isGuest ? "Guest" : "User");
    greeting.innerHTML = `Selamat ${period}, ${escapeHtml(name)} <em>✦</em>`;
  };
  updateGreeting(); setInterval(updateGreeting, 30000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) updateGreeting(); });

  // clock
  const dateLabel = Array.from(document.querySelectorAll(".heading > div > small")).find((label) => label.textContent.includes("WIB") || label.textContent.includes("AGUSTUS"));
  const updateWibClock = () => {
    if (!dateLabel) return;
    const parts = new Intl.DateTimeFormat("id-ID", { timeZone: "Asia/Jakarta", weekday: "long", day: "2-digit", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date()).reduce((v,p)=>{v[p.type]=p.value;return v;},{});
    dateLabel.textContent = `${parts.weekday.toUpperCase()}, ${parts.day} ${parts.month.toUpperCase()} ${parts.year} • ${parts.hour}:${parts.minute} WIB`;
  };
  updateWibClock(); setInterval(updateWibClock, 30000);

  // sidebar toggle / mobile
  document.querySelectorAll(".sidebar").forEach((sidebar) => {
    const workspaceLabel = sidebar.querySelector(".workspace-label");
    if (!workspaceLabel || sidebar.querySelector(".sidebar-toggle")) return;
    const toggleButton = document.createElement("button");
    toggleButton.className = "sidebar-toggle"; toggleButton.type = "button"; toggleButton.innerHTML = '<span aria-hidden="true">‹</span><b>Minimize</b>';
    workspaceLabel.before(toggleButton);
    const isMobile = window.matchMedia("(max-width: 720px)").matches;
    const collapsed = isMobile || window.localStorage.getItem("htciSidebar") === "collapsed";
    sidebar.classList.toggle("collapsed", collapsed);
    const syncToggle = () => { const c = sidebar.classList.contains("collapsed"); toggleButton.setAttribute("aria-label", c ? "Maximize navbar" : "Minimize navbar"); toggleButton.querySelector("b").textContent = c ? "Maximize" : "Minimize"; toggleButton.querySelector("span").textContent = c ? "›" : "‹"; };
    syncToggle();
    toggleButton.addEventListener("click", () => { sidebar.classList.toggle("collapsed"); window.localStorage.setItem("htciSidebar", sidebar.classList.contains("collapsed") ? "collapsed" : "expanded"); syncToggle(); if(window.updateMobileMenu) window.updateMobileMenu(); });
    if (isMobile) {
      let mobileMenuButton = document.querySelector(".mobile-menu-toggle");
      if (!mobileMenuButton) { mobileMenuButton = document.createElement("button"); mobileMenuButton.className = "mobile-menu-toggle"; mobileMenuButton.type="button"; mobileMenuButton.innerHTML='<span aria-hidden="true">☰</span>'; document.body.appendChild(mobileMenuButton); }
      const updateMobileMenu = () => { const isOpen = !sidebar.classList.contains("collapsed"); sidebar.style.setProperty("transform", isOpen ? "translateX(0)" : "translateX(-105%)", "important"); mobileMenuButton.querySelector("span").textContent = isOpen ? "×" : "☰"; };
      window.updateMobileMenu = updateMobileMenu;
      mobileMenuButton.onclick = () => { sidebar.classList.toggle("collapsed"); syncToggle(); updateMobileMenu(); };
      sidebar.querySelectorAll(".nav-item").forEach((item) => item.addEventListener("click", () => { sidebar.classList.add("collapsed"); syncToggle(); updateMobileMenu(); }));
      updateMobileMenu();
    }
  });

  // session
  const sessionReady = (async () => {
    if (!protectedPages.includes(currentPage)) return null;
    const firebase = await import("./firebase-config.js?v=3");
    await firebase.auth.authStateReady();
    let user = firebase.auth.currentUser;
    if (!user) { window.location.replace("login.html"); return null; }
    const [profileSnap, ownerSnap] = await Promise.all([
      firebase.get(firebase.ref(firebase.database, `users/${user.uid}`)).catch(() => ({ exists:()=>false, val:()=>null })),
      firebase.get(firebase.ref(firebase.database, "config/ownerUid")).catch(() => ({ exists:()=>false, val:()=>null })),
    ]);
    const profile = profileSnap.val() || {};
    let role = profile.role || (user.isAnonymous ? "guest" : "admin");
    if (role === 'user') role = 'admin'; // normalize legacy role
    const ownerUid = ownerSnap.exists() ? ownerSnap.val() : null;
    if (!ownerUid && !user.isAnonymous) {
      try {
        await firebase.set(firebase.ref(firebase.database, "config/ownerUid"), user.uid);
        role = "owner";
        await firebase.update(firebase.ref(firebase.database, `users/${user.uid}`), { uid: user.uid, role, username: profile.username || window.localStorage.getItem("htciUsername") || user.email?.split("@")[0] || "Owner", email: user.email || "" });
      } catch (e) { console.warn("Bootstrap owner gagal:", e); }
    } else if (ownerUid && ownerUid === user.uid) {
      role = "owner";
      if (profile.role !== "owner") { try { await firebase.update(firebase.ref(firebase.database, `users/${user.uid}`), { role: "owner" }); } catch {} }
    }
    if (user.isAnonymous) role = "guest";
    const session = { firebase, user, profile, role, isOwner: role === "owner", isAdmin: role === "admin", isGuest: role === "guest", canManage: role === "owner", uid: user.uid };
    window.__htciSession = session;

    const displayName = profile.username || window.localStorage.getItem("htciUsername") || (session.isGuest ? "Guest" : (user.email?.split("@")[0] || "User"));
    window.localStorage.setItem("htciUsername", session.isGuest ? "Guest" : displayName);
    const initials = displayName.slice(0,2).toUpperCase();
    document.querySelectorAll(".user-mini").forEach((um) => {
      const avatar = um.querySelector(":scope > b"); const label = um.querySelector(":scope > span"); const roleEl = label?.querySelector("small");
      if (avatar) avatar.textContent = initials;
      if (label) { label.childNodes[0].textContent = displayName; }
      if (roleEl) roleEl.textContent = roleLabel(role);
      // ensure logout button
      const foot = um.parentElement;
      if (foot && !foot.querySelector(".sidebar-logout")) { const b=document.createElement("button"); b.className="sidebar-logout"; b.dataset.action="logout"; b.textContent="Keluar"; foot.appendChild(b); }
      um.querySelectorAll("button:not(.sidebar-logout)").forEach(b=>b.remove());
    });
    document.querySelectorAll("header .live b").forEach(b=> b.textContent = initials);
    document.querySelectorAll("[data-owner-only]").forEach(el => el.hidden = !session.isOwner);
    document.querySelectorAll("[data-admin-only]").forEach(el => el.hidden = !(session.isOwner || session.isAdmin));
    // guest: hide kelola alat/member pages
    if (session.isGuest) {
      document.querySelectorAll('[data-guest-hide-nav]').forEach(el => el.style.display = 'none');
      if (currentPage === 'devices.html' || currentPage === 'members.html') { window.location.replace('dashboard.html'); return null; }
    }
    if (!session.isOwner && currentPage === 'members.html') { window.location.replace('dashboard.html'); return null; }

    // replace header live with profile link
    document.querySelectorAll("header .live").forEach((liveStatus) => {
      if (liveStatus.dataset.boundProfile) return;
      liveStatus.dataset.boundProfile = "1";
      // keep it simple but clickable
      liveStatus.style.cursor = "pointer";
      liveStatus.addEventListener("click", () => { window.location.href = "profile.html"; });
    });

    bindLogout(firebase);
    updateGreeting();
    return session;
  })().catch((e) => { console.error("Session error", e); showToast("Sesi gagal dimuat."); return null; });

  function bindLogout(firebase) {
    document.querySelectorAll('[data-action="logout"]').forEach((button) => {
      if (button.dataset.boundLogout) return;
      button.dataset.boundLogout = "1";
      button.addEventListener("click", () => {
        const modal = document.createElement("div");
        modal.className = "modal logout-modal show";
        modal.innerHTML = '<div><small>KELUAR DARI AKUN</small><h2>Yakin ingin keluar?</h2><p>Sesi login kamu akan diakhiri.</p><div class="modal-actions"><button class="outline" type="button" id="logoutNo">Tidak</button><button class="primary" type="button" id="logoutYes">Ya, keluar</button></div></div>';
        document.body.appendChild(modal);
        modal.querySelector('#logoutNo').onclick = () => modal.remove();
        modal.addEventListener('click', (e)=>{ if(e.target===modal) modal.remove(); });
        modal.querySelector('#logoutYes').onclick = async () => {
          try { await firebase.signOut(firebase.auth); } catch {}
          window.localStorage.removeItem("htciUsername");
          window.location.href = "index.html";
        };
      });
    });
  }

  async function requireOwner() {
    const s = await sessionReady; if (!s?.isOwner) throw new Error("Hanya owner yang dapat melakukan ini."); return s;
  }

  async function loadDeviceLinksForSession() {
    const s = await sessionReady; if (!s) throw new Error("Silakan login kembali.");
    const { firebase, user, isOwner, isGuest } = s;
    const allSnap = await firebase.get(firebase.ref(firebase.database, "deviceLinks"));
    const all = allSnap.exists() ? allSnap.val() : {};
    if (isOwner || isGuest) return all; // owner sees all; guest sees all monitoring
    const assignedSnap = await firebase.get(firebase.ref(firebase.database, `deviceAssignments/${user.uid}`));
    if (!assignedSnap.exists()) return {};
    const assigned = assignedSnap.val() || {};
    const out = {}; Object.keys(assigned).forEach(k => { if (all[k]) out[k] = all[k]; }); return out;
  }
  async function loadAllDeviceLinks() {
    const s = await sessionReady; if (!s) return {};
    const snap = await s.firebase.get(s.firebase.ref(s.firebase.database, "deviceLinks"));
    return snap.exists() ? snap.val() : {};
  }

  // ---------- DASHBOARD ----------
  const dashboardDevices = document.getElementById("dashboardDevices");
  const detailPanel = document.getElementById("deviceDetailPanel");
  const historyBody = document.getElementById("historyTableBody");
  const historySelect = document.getElementById("historyDeviceSelect");
  let dashboardState = { devices: {}, selectedKey: null, unsub: [], latestByKey: {} };

  function setStat(id, html) { const el = document.getElementById(id); if (el) el.innerHTML = html; }
  function fmtTime(ts) { if (!ts) return '-'; const d = new Date(ts); return d.toLocaleString('id-ID', { timeZone:'Asia/Jakarta', day:'2-digit', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit' }); }

  function renderDetail(key) {
    if (!detailPanel) return;
    const d = dashboardState.devices[key]; const latest = dashboardState.latestByKey[key] || {};
    if (!d) { detailPanel.innerHTML = '<div class="detail-empty">Pilih alat untuk melihat informasi.</div>'; return; }
    const photo = d.photo ? `<img class="detail-photo" src="${escapeHtml(d.photo)}" alt="${escapeHtml(d.name||'Alat')}" onerror="this.style.display='none'">` : `<div class="detail-photo placeholder">Tidak ada foto alat</div>`;
    detailPanel.innerHTML = `
      <div class="detail-card">
        <small>INFORMASI ALAT</small>
        <h3>${escapeHtml(d.name || 'Alat')}</h3>
        ${photo}
        <div class="detail-meta">
          <div><span>Status</span><b class="${latest.online ? 'ok' : 'muted'}">${latest.online ? 'Online' : 'Menunggu data'}</b></div>
          <div><span>Suhu terakhir</span><b>${latest.temperature ?? '-'} °C</b></div>
          <div><span>Kualitas gas</span><b>${latest.gasQuality ?? '-'}/100</b></div>
        </div>
        <div class="detail-block"><h4>Deskripsi / Informasi</h4><p>${escapeHtml(d.description || 'Belum ada informasi alat. Owner dapat menambahkannya di Kelola Alat.')}</p></div>
        <div class="detail-block"><h4>Tutorial Penggunaan</h4><p>${escapeHtml(d.tutorial || 'Belum ada tutorial. Owner dapat menambahkannya di Kelola Alat.')}</p></div>
        <div class="detail-block"><h4>Link/API Monitoring</h4><p class="mono">${escapeHtml(d.url || '-')}</p></div>
      </div>`;
  }

  async function maybeLogBurn(firebase, key, values) {
    if (!key) return;
    const now = Date.now();
    const last = Number(localStorage.getItem('htci_lastBurn_'+key) || 0);
    if (now - last < 5 * 60 * 1000) return; // 5 minutes
    const has = ['temperature','pm25','ch4','gasQuality'].some(k => values[k] !== null && values[k] !== undefined);
    if (!has) return;
    localStorage.setItem('htci_lastBurn_'+key, String(now));
    try {
      const payload = { ts: firebase.serverTimestamp(), tsClient: now, temperature: values.temperature, pm25: values.pm25, ch4: values.ch4, gasQuality: values.gasQuality, mq135: values.mq135 ?? null, mq4: values.mq4 ?? null };
      await firebase.push(firebase.ref(firebase.database, `burnHistory/${key}`), payload);
    } catch (e) { console.warn('Gagal simpan riwayat pembakaran', e); localStorage.setItem('htci_lastBurn_'+key, String(last)); }
  }

  function renderDashboardCards() {
    if (!dashboardDevices) return;
    const entries = Object.entries(dashboardState.devices);
    const countEl = document.getElementById('navDeviceCount'); if (countEl) countEl.textContent = String(entries.length);
    setStat('statDevices', `${entries.length} <small>/ ${entries.length} alat</small>`);
    document.getElementById('statDevicesBar')?.style.setProperty('width', entries.length ? '100%' : '0%');
    setStat('statDevicesNote', entries.length ? 'Alat yang dapat Anda akses' : 'Belum ada alat untuk akun ini');

    if (!entries.length) {
      dashboardDevices.innerHTML = '<div class="monitoring-empty">Belum ada alat. Owner dapat menambah alat di menu Kelola Alat. Guest/Admin hanya melihat alat yang dibagikan.</div>';
      renderDetail(null);
      return;
    }
    dashboardDevices.innerHTML = entries.map(([key, d]) => {
      const latest = dashboardState.latestByKey[key] || {};
      const active = dashboardState.selectedKey === key ? 'selected' : '';
      return `<article class="device monitor-card ${active}" data-key="${escapeHtml(key)}">
        <div class="device-card-top"><div><h3>${escapeHtml(d.name || 'Alat')}</h3><small>${escapeHtml((d.description||'').slice(0,60) || 'Klik untuk detail & tutorial')}</small></div><span class="pill ${latest.online?'on':'off'}">${latest.online?'Live':'Offline'}</span></div>
        <div class="temp"><span class="temp-label">SUHU</span><strong>${latest.temperature ?? '-'}<small>°C</small></strong><b>Gas buang</b></div>
        <div class="sensors">
          <div><span class="sensor-label">Partikel debu halus</span><strong>${latest.pm25 ?? '-'} <small>µg/m³</small></strong></div>
          <div><span class="sensor-label">Kadar gas metana</span><strong>${latest.ch4 ?? '-'} <small>ppm</small></strong></div>
        </div>
        <footer>Kualitas Gas <b>${latest.gasQuality ?? '-'}/100</b><div class="bar"><i style="width:${Math.max(0, Math.min(100, Number(latest.gasQuality)||0))}%"></i></div></footer>
      </article>`;
    }).join('');
    dashboardDevices.querySelectorAll('[data-key]').forEach(card => card.addEventListener('click', () => {
      dashboardState.selectedKey = card.dataset.key;
      renderDashboardCards(); renderDetail(dashboardState.selectedKey); loadHistoryForSelected();
      if (historySelect) historySelect.value = dashboardState.selectedKey;
    }));
    if (!dashboardState.selectedKey || !dashboardState.devices[dashboardState.selectedKey]) {
      dashboardState.selectedKey = entries[0][0];
    }
    // mark selected
    dashboardDevices.querySelectorAll('[data-key]').forEach(card => card.classList.toggle('selected', card.dataset.key === dashboardState.selectedKey));
    renderDetail(dashboardState.selectedKey);
    syncHistorySelect();
  }

  function syncHistorySelect() {
    if (!historySelect) return;
    const entries = Object.entries(dashboardState.devices);
    historySelect.innerHTML = entries.map(([k,d]) => `<option value="${escapeHtml(k)}">${escapeHtml(d.name||k)}</option>`).join('') || '<option value="">Tidak ada alat</option>';
    if (dashboardState.selectedKey) historySelect.value = dashboardState.selectedKey;
  }

  async function loadHistoryForSelected() {
    if (!historyBody) return;
    const s = await sessionReady; if (!s) return;
    const key = dashboardState.selectedKey;
    if (!key) { historyBody.innerHTML = '<tr><td colspan="5" class="muted-cell">Belum ada alat dipilih.</td></tr>'; return; }
    historyBody.innerHTML = '<tr><td colspan="5" class="muted-cell">Memuat riwayat...</td></tr>';
    try {
      const snap = await s.firebase.get(s.firebase.ref(s.firebase.database, `burnHistory/${key}`));
      const val = snap.exists() ? snap.val() : {};
      const rows = Object.values(val || {}).sort((a,b)=>(b.tsClient||0)-(a.tsClient||0)).slice(0, 50);
      if (!rows.length) { historyBody.innerHTML = '<tr><td colspan="5" class="muted-cell">Belum ada riwayat. Data akan tersimpan otomatis tiap 5 menit saat monitoring aktif.</td></tr>'; return; }
      historyBody.innerHTML = rows.map(r => `<tr><td>${escapeHtml(fmtTime(r.tsClient))}</td><td>${r.temperature ?? '-'} °C</td><td>${r.pm25 ?? '-'} µg/m³</td><td>${r.ch4 ?? '-'} ppm</td><td>${r.gasQuality ?? '-'}/100</td></tr>`).join('');
      // stat burn
      if (rows.length) {
        const oldest = rows[rows.length-1].tsClient || Date.now();
        const mins = Math.max(0, Math.round((Date.now() - oldest) / 60000));
        setStat('statBurn', `${mins} <small>menit</small>`);
        document.getElementById('statBurnNote').textContent = `Dari ${rows.length} log tersimpan (tiap 5 menit)`;
      }
    } catch (e) {
      console.error(e);
      historyBody.innerHTML = '<tr><td colspan="5" class="muted-cell">Riwayat tidak dapat dimuat (cek rules Firebase).</td></tr>';
    }
  }

  function updateAggregateStats() {
    const vals = Object.values(dashboardState.latestByKey).filter(v => v && v.online);
    if (!vals.length) { setStat('statTemp','-<small>°C</small>'); setStat('statGas','-'); const b=document.getElementById('statGasBadge'); if(b) b.textContent='Menunggu data'; return; }
    const temps = vals.map(v=>v.temperature).filter(v=>typeof v==='number');
    const gases = vals.map(v=>v.gasQuality).filter(v=>typeof v==='number');
    if (temps.length) setStat('statTemp', `${(temps.reduce((a,b)=>a+b,0)/temps.length).toFixed(1)}<small>°C</small>`);
    if (gases.length) { const avg = gases.reduce((a,b)=>a+b,0)/gases.length; setStat('statGas', avg >= 70 ? 'Baik' : avg >= 40 ? 'Waspada' : 'Buruk'); const b=document.getElementById('statGasBadge'); if(b) b.textContent = avg>=70 ? 'Dalam batas aman' : 'Perlu perhatian'; }
  }

  async function initDashboard() {
    if (!dashboardDevices) return;
    const s = await sessionReady; if (!s) return;
    const { firebase } = s;
    dashboardDevices.innerHTML = '<div class="monitoring-empty">Memuat alat...</div>';
    try {
      const devices = await loadDeviceLinksForSession();
      dashboardState.devices = devices || {};
      dashboardState.latestByKey = {};
      dashboardState.unsub.forEach(u=>{try{u();}catch{}});
      dashboardState.unsub = [];
      renderDashboardCards();
      syncHistorySelect();
      loadHistoryForSelected();
      // subscribe each device
      for (const [key, dev] of Object.entries(dashboardState.devices)) {
        const path = resolveMonitoringPath(dev.url);
        const r = firebase.ref(firebase.database, path);
        const unsub = firebase.onValue(r, (snap) => {
          const v = snap.val() || {};
          const latest = {
            temperature: num(v,'temperature','temperature_c','temp_c','suhu','suhu_c'),
            pm25: num(v,'pm2_5','pm25','pm_2_5'),
            ch4: num(v,'ch4_ppm','ch4','methane_ppm'),
            gasQuality: num(v,'gas_quality_index','gas_quality'),
            mq135: num(v,'mq135_voltage','mq135'),
            mq4: num(v,'mq4_voltage','mq4'),
            online: snap.exists()
          };
          dashboardState.latestByKey[key] = latest;
          // update card in place
          const card = dashboardDevices.querySelector(`[data-key="${CSS.escape(key)}"]`);
          if (card) {
            card.querySelector('.pill').className = `pill ${latest.online?'on':'off'}`;
            card.querySelector('.pill').textContent = latest.online ? 'Live' : 'Offline';
            const strongs = card.querySelectorAll('.temp strong, .sensors strong');
            if (strongs[0]) strongs[0].innerHTML = `${latest.temperature ?? '-'}<small>°C</small>`;
            if (strongs[1]) strongs[1].innerHTML = `${latest.pm25 ?? '-'} <small>µg/m³</small>`;
            if (strongs[2]) strongs[2].innerHTML = `${latest.ch4 ?? '-'} <small>ppm</small>`;
            const fb = card.querySelector('footer b'); if (fb) fb.textContent = `${latest.gasQuality ?? '-'}/100`;
            const bar = card.querySelector('footer .bar i'); if (bar) bar.style.width = `${Math.max(0,Math.min(100, Number(latest.gasQuality)||0))}%`;
          }
          if (dashboardState.selectedKey === key) renderDetail(key);
          updateAggregateStats();
          maybeLogBurn(firebase, key, latest);
        }, (err) => { console.warn('monitoring read error', key, err); });
        dashboardState.unsub.push(unsub);
      }
    } catch (e) {
      console.error(e);
      dashboardDevices.innerHTML = '<div class="monitoring-empty">Gagal memuat data. Pastikan login dan rules Firebase sudah benar.</div>';
    }
  }

  if (historySelect) historySelect.addEventListener('change', () => { dashboardState.selectedKey = historySelect.value; renderDashboardCards(); loadHistoryForSelected(); });
  document.getElementById('openHistoryBtn')?.addEventListener('click', () => { document.querySelector('.history-card')?.scrollIntoView({behavior:'smooth', block:'start'}); loadHistoryForSelected(); });
  document.getElementById('refreshDashboard')?.addEventListener('click', () => { initDashboard(); showToast('Data dimuat ulang.'); });

  // device search filter
  const deviceSearch = document.getElementById('deviceSearch');
  if (deviceSearch) deviceSearch.addEventListener('input', () => {
    const q = deviceSearch.value.toLowerCase().trim();
    document.querySelectorAll('#deviceList .device-row').forEach(row => {
      row.style.display = row.textContent.toLowerCase().includes(q) ? '' : 'none';
    });
  });

  // ---------- DEVICES PAGE (owner manage, admin view assigned) ----------
  const deviceList = document.getElementById('deviceList');
  const deviceModal = document.getElementById('deviceModal');
  const openAdd = document.getElementById('openAddDevice');
  const closeModal = () => deviceModal?.classList.remove('show');
  const nameInput = () => document.getElementById('deviceName');
  const urlInput = () => document.getElementById('firebaseApi');
  const descInput = () => document.getElementById('deviceDesc');
  const tutInput = () => document.getElementById('deviceTutorial');
  const photoInput = () => document.getElementById('devicePhoto');
  let editingKey = null;

  function openDeviceModal(device=null, key=null) {
    if (!deviceModal) return;
    editingKey = key;
    deviceModal.querySelector('small').textContent = key ? 'EDIT PERANGKAT' : 'TAMBAHKAN ALAT';
    deviceModal.querySelector('h2').textContent = key ? 'Edit alat incinerator' : 'Tambah alat baru';
    if (nameInput()) nameInput().value = device?.name || '';
    if (urlInput()) urlInput().value = device?.url || '';
    if (descInput()) descInput().value = device?.description || '';
    if (tutInput()) tutInput().value = device?.tutorial || '';
    if (photoInput()) photoInput().value = device?.photo || '';
    deviceModal.classList.add('show');
  }

  async function renderDeviceList() {
    if (!deviceList) return;
    const s = await sessionReady; if (!s) return;
    deviceList.innerHTML = '<div class="muted-cell" style="padding:16px">Memuat alat...</div>';
    try {
      const { firebase, canManage, isOwner, uid } = s;
      const all = await loadAllDeviceLinks();
      let assignments = {};
      if (isOwner) {
        const assignmentsSnap = await firebase.get(firebase.ref(firebase.database, 'deviceAssignments'));
        assignments = assignmentsSnap.exists() ? assignmentsSnap.val() : {};
      } else {
        const mySnap = await firebase.get(firebase.ref(firebase.database, `deviceAssignments/${uid}`));
        assignments = { [uid]: mySnap.exists() ? mySnap.val() : {} };
      }
      let entries = Object.entries(all || {});
      if (!isOwner) {
        const my = assignments[uid] || {};
        entries = entries.filter(([k]) => !!my[k]);
      }
      const countEl = document.getElementById('navDeviceCount'); if (countEl) countEl.textContent = String(entries.length);
      if (!entries.length) { deviceList.innerHTML = '<div class="muted-cell" style="padding:16px">Belum ada alat. '+(canManage?'Klik "Tambah alat".':'Hubungi owner untuk menambahkan alat.')+'</div>'; return; }
      // build assignee labels
      const assigneeMap = {};
      Object.entries(assignments).forEach(([uid, devs]) => { Object.keys(devs||{}).forEach(k => { (assigneeMap[k]=assigneeMap[k]||[]).push(uid); }); });
      // resolve usernames for assignees
      const uidNames = {};
      for (const uid of [...new Set(Object.values(assigneeMap).flat())]) {
        try { const us = await firebase.get(firebase.ref(firebase.database, `users/${uid}/username`)); uidNames[uid] = us.exists()?us.val():uid.slice(0,6); } catch { uidNames[uid]=uid.slice(0,6); }
      }
      deviceList.innerHTML = entries.map(([key, d]) => {
        const names = (assigneeMap[key]||[]).map(uid=>uidNames[uid]||uid.slice(0,6));
        const badge = names.length ? names.join(', ') : 'Belum ada pengguna';
        return `<div class="device-row" data-key="${escapeHtml(key)}">
          <div class="device-row-main">
            <div class="device-row-info">
              <b>${escapeHtml(d.name||'Alat')}</b>
              <small>${escapeHtml((d.description||d.url||'').slice(0,70))}</small>
              <div class="assign-badge">Pengguna: ${escapeHtml(badge)}</div>
            </div>
          </div>
          <div class="device-row-actions">
            ${canManage ? `<button class="outline small-btn assign-btn" data-key="${escapeHtml(key)}">+ Tambah pengguna</button>
            <button class="outline small-btn edit-btn" data-key="${escapeHtml(key)}">Edit</button>
            <button class="outline small-btn danger delete-btn" data-key="${escapeHtml(key)}">Hapus</button>` : `<span class="muted-small">${escapeHtml(badge)}</span>`}
          </div>
        </div>`;
      }).join('');

      // wire actions
      deviceList.querySelectorAll('.edit-btn').forEach(btn => btn.addEventListener('click', () => {
        const key = btn.dataset.key; openDeviceModal(all[key], key);
      }));
      deviceList.querySelectorAll('.delete-btn').forEach(btn => btn.addEventListener('click', async () => {
        const key = btn.dataset.key; const dev = all[key];
        const modal = document.createElement('div'); modal.className='modal show';
        modal.innerHTML = `<div><small>HAPUS PERANGKAT</small><h2>Hapus alat?</h2><p class="delete-confirmation">Yakin ingin menghapus ${escapeHtml(dev?.name||'alat ini')}? Penugasan admin juga akan dihapus.</p><div class="modal-actions"><button class="outline" id="delNo">Tidak</button><button class="primary danger-btn" id="delYes">Ya, hapus</button></div></div>`;
        document.body.appendChild(modal);
        modal.querySelector('#delNo').onclick = ()=>modal.remove();
        modal.addEventListener('click', (e)=>{ if(e.target===modal) modal.remove(); });
        modal.querySelector('#delYes').onclick = async () => {
          try {
            const { firebase } = await requireOwner();
            await firebase.remove(firebase.ref(firebase.database, `deviceLinks/${key}`));
            const assignsSnap = await firebase.get(firebase.ref(firebase.database, 'deviceAssignments'));
            if (assignsSnap.exists()) {
              const updates = {}; Object.keys(assignsSnap.val()||{}).forEach(uid => { updates[`deviceAssignments/${uid}/${key}`]=null; });
              if (Object.keys(updates).length) await firebase.update(firebase.ref(firebase.database), updates);
            }
            modal.remove(); showToast('Alat dihapus.'); renderDeviceList();
          } catch(e) { console.error(e); showToast(e.message || 'Gagal menghapus alat.'); }
        };
      }));
      deviceList.querySelectorAll('.assign-btn').forEach(btn => btn.addEventListener('click', () => openAssignModal(btn.dataset.key, all[btn.dataset.key], assignments)));
    } catch (e) { console.error(e); deviceList.innerHTML = '<div class="muted-cell" style="padding:16px">Gagal memuat daftar alat.</div>'; }
  }

  async function openAssignModal(deviceKey, device, assignments) {
    const s = await sessionReady; if (!s) return;
    const { firebase } = s;
    const modal = document.createElement('div'); modal.className='modal show';
    modal.innerHTML = `<div class="modal-card"><small>TAMBAH PENGGUNA ALAT</small><h2>${escapeHtml(device?.name||'Alat')}</h2>
      <p>Pilih pengguna/admin yang boleh mengakses alat ini. Owner selalu bisa akses semua alat.</p>
      <input id="assignSearchInput" class="assign-search" type="text" placeholder="Cari nama akun..." />
      <div id="assignList" class="assign-list"><div class="muted-cell">Memuat user...</div></div>
      <div class="modal-actions"><button class="outline" id="assignClose">Tutup</button></div></div>`;
    document.body.appendChild(modal);
    modal.querySelector('#assignClose').onclick = ()=>modal.remove();
    modal.addEventListener('click', (e)=>{ if(e.target===modal) modal.remove(); });
    try {
      const usersSnap = await firebase.get(firebase.ref(firebase.database, 'users'));
      const users = usersSnap.exists() ? usersSnap.val() : {};
      const admins = Object.entries(users).filter(([uid,u]) => (u.role === 'admin' || u.role === 'user' || u.role === 'guest') && u.role !== 'owner');
      const list = modal.querySelector('#assignList');
      const render = (q='') => {
        const qq = q.toLowerCase().trim();
        const filtered = admins.filter(([uid,u]) => (`${u.username||''} ${u.email||''} ${u.role||''}`).toLowerCase().includes(qq));
        if (!filtered.length) { list.innerHTML = '<div class="muted-cell">Akun tidak ditemukan.</div>'; return; }
        list.innerHTML = filtered.map(([uid,u]) => {
          const checked = !!(assignments[uid] && assignments[uid][deviceKey]);
          return `<label class="assign-row"><input type="checkbox" data-uid="${escapeHtml(uid)}" ${checked?'checked':''}> <span>${escapeHtml(u.username||u.email||uid)}</span> <small class="role-pill">${escapeHtml(u.role||'user')}</small></label>`;
        }).join('');
        list.querySelectorAll('input[type=checkbox]').forEach(cb => cb.addEventListener('change', async () => {
          const uid = cb.dataset.uid;
          try {
            const { firebase } = await requireOwner();
            if (cb.checked) await firebase.set(firebase.ref(firebase.database, `deviceAssignments/${uid}/${deviceKey}`), true);
            else await firebase.remove(firebase.ref(firebase.database, `deviceAssignments/${uid}/${deviceKey}`));
            // update local assignments snapshot
            if (!assignments[uid]) assignments[uid] = {};
            if (cb.checked) assignments[uid][deviceKey] = true; else delete assignments[uid][deviceKey];
            showToast(cb.checked ? 'Pengguna ditambahkan ke alat.' : 'Akses pengguna dicabut.');
            renderDeviceList();
          } catch(e) { console.error(e); showToast('Gagal mengubah penugasan.'); cb.checked = !cb.checked; }
        }));
      };
      if (!admins.length) { list.innerHTML = '<div class="muted-cell">Belum ada akun admin/user. Tambahkan akun di Profil > Kelola Member.</div>'; }
      else { render(''); modal.querySelector('#assignSearchInput').addEventListener('input', (e)=>render(e.target.value)); }
    } catch(e) { console.error(e); modal.querySelector('#assignList').innerHTML = '<div class="muted-cell">Gagal memuat user.</div>'; }
  }

  // add/edit device
  if (openAdd) openAdd.addEventListener('click', async () => {
    try { await requireOwner(); openDeviceModal(null, null); } catch(e) { showToast(e.message); }
  });
  deviceModal?.querySelector('.close')?.addEventListener('click', closeModal);
  deviceModal?.querySelector('[data-close]')?.addEventListener('click', closeModal);
  deviceModal?.addEventListener('click', (e)=>{ if(e.target===deviceModal) closeModal(); });
  deviceModal?.querySelector('#saveDeviceBtn')?.addEventListener('click', async () => {
    const name = nameInput()?.value.trim(); const url = urlInput()?.value.trim();
    const description = descInput()?.value.trim(); const tutorial = tutInput()?.value.trim(); const photo = photoInput()?.value.trim();
    if (!name || !url) { showToast('Nama alat dan link Firebase wajib diisi.'); return; }
    try {
      const { firebase, user } = await requireOwner();
      const key = editingKey || ('dev_' + Date.now());
      const payload = { name, url, description, tutorial, photo, updatedAt: firebase.serverTimestamp(), updatedBy: user.uid };
      await firebase.set(firebase.ref(firebase.database, `deviceLinks/${key}`), payload);
      showToast(editingKey ? 'Alat diperbarui.' : 'Alat ditambahkan.');
      closeModal(); renderDeviceList();
    } catch(e) { console.error(e); showToast(e.message || 'Gagal menyimpan alat.'); }
  });
  // ---------- PROFILE / OWNER USER MANAGEMENT ----------
  const userManageList = document.getElementById('userManageList');
  async function renderUserManagement() {
    if (!userManageList) return;
    const s = await sessionReady; if (!s || !s.isOwner) { if (userManageList) userManageList.innerHTML = '<div class="muted-cell">Hanya owner yang bisa mengelola member.</div>'; return; }
    const { firebase } = s;
    userManageList.innerHTML = '<div class="muted-cell">Memuat member...</div>';
    try {
      const snap = await firebase.get(firebase.ref(firebase.database, 'users'));
      const users = snap.exists() ? snap.val() : {};
      const entries = Object.entries(users).sort((a,b)=> (a[1].role==='owner'?-1:0) - (b[1].role==='owner'?-1:0));
      const render = (q='') => {
        const qq = q.toLowerCase().trim();
        const filtered = entries.filter(([uid,u]) => (`${u.username||''} ${u.loginUsername||''} ${u.role||''} ${u.password||''}`).toLowerCase().includes(qq));
        if (!filtered.length) { userManageList.innerHTML = '<div class="muted-cell">Member tidak ditemukan.</div>'; return; }
        userManageList.innerHTML = filtered.map(([uid,u]) => {
          const role = (u.role === 'user') ? 'admin' : (u.role || 'guest');
          const isSelf = uid === s.uid;
          const pw = u.password || (isSelf ? 'SGL2026' : '(tidak tersimpan)');
          return `<div class="user-row">
            <div class="user-row-info">
              <div class="user-row-name">
                <b>${escapeHtml(u.username || uid.slice(0,8))}</b>
                <span class="role-pill">${escapeHtml(role)}</span>
                <button class="outline small-btn edit-user-btn" data-uid="${escapeHtml(uid)}">Edit profil</button>
              </div>
              <small>Login: <span class="mono-inline">${escapeHtml(u.loginUsername || u.username || '-')}</span> &nbsp;|&nbsp; Password: <span class="mono-inline">${escapeHtml(pw)}</span> ${isSelf?'<em>(Anda)</em>':''}</small>
            </div>
            <div class="user-row-actions">
              <select class="role-select" data-uid="${escapeHtml(uid)}" ${(isSelf || role==='owner')?'disabled':''}>
                <option value="admin" ${role==='admin'?'selected':''}>Admin</option>
                <option value="guest" ${role==='guest'?'selected':''}>Guest</option>
                ${role==='owner' ? '<option value="owner" selected>Owner</option>' : ''}
              </select>
              ${!isSelf && role !== 'owner' ? `<button class="outline small-btn danger delete-user-btn" data-uid="${escapeHtml(uid)}">Hapus</button>` : ''}
            </div>
          </div>`;
        }).join('');
        userManageList.querySelectorAll('.role-select').forEach(sel => sel.addEventListener('change', async () => {
          const uid = sel.dataset.uid; const newRole = sel.value;
          if (newRole === 'owner') { showToast('Pemindahan owner tidak didukung dari sini.'); render(document.getElementById('memberSearchInput')?.value||''); return; }
          try { await firebase.update(firebase.ref(firebase.database, `users/${uid}`), { role: newRole }); users[uid].role = newRole; showToast('Role diperbarui.'); }
          catch(e) { console.error(e); showToast('Gagal mengubah role.'); }
        }));
        userManageList.querySelectorAll('.edit-user-btn').forEach(btn => btn.addEventListener('click', () => openMemberEdit(btn.dataset.uid)));
        userManageList.querySelectorAll('.delete-user-btn').forEach(btn => btn.addEventListener('click', async () => {
          const uid = btn.dataset.uid; const u = users[uid] || {};
          if (!confirm(`Hapus akun ${u.username||uid} dari daftar member?`)) return;
          try {
            await firebase.remove(firebase.ref(firebase.database, `users/${uid}`));
            await firebase.remove(firebase.ref(firebase.database, `deviceAssignments/${uid}`));
            showToast('Member dihapus dari database.');
            renderUserManagement();
          } catch(e) { console.error(e); showToast('Gagal menghapus member.'); }
        }));
      };

      // ---------- edit akun member (username / password / nama) ----------
      const slugifyLogin = (value) => (value || '').toLowerCase().replace(/[^a-z0-9._-]/g, '') || 'user';
      const emailFromLogin = (login) => login.includes('@') ? login : `${slugifyLogin(login)}@htci.local`;

      const ensureEditModal = () => {
        let modal = document.getElementById('memberEditModal');
        if (modal) return modal;
        modal = document.createElement('div');
        modal.className = 'modal';
        modal.id = 'memberEditModal';
        modal.innerHTML = `
          <div class="modal-card">
            <button class="close" data-close type="button">×</button>
            <small>EDIT AKUN</small>
            <h2>Edit pengguna</h2>
            <p class="muted-small">Ubah nama tampilan, username login, dan password akun.</p>
            <label>Nama tampilan<input id="editMemberName" type="text" placeholder="Nama pengguna" /></label>
            <label>Username (untuk login)<input id="editMemberUsername" type="text" placeholder="username" /></label>
            <label>Password baru<input id="editMemberPass" type="text" placeholder="Kosongkan jika tidak diubah" /></label>
            <p class="muted-small">Minimal 6 karakter. Kosongkan bila password tidak ingin diubah.</p>
            <p class="muted-small owner-warning" id="editMemberOwnerNote" hidden>⚠ Ini akun owner. Jika username/password diubah, kredensial bawaan <b>owner_SGL / SGL2026</b> tidak berlaku lagi.</p>
            <div class="modal-actions">
              <button class="outline" data-close type="button">Batal</button>
              <button class="primary" id="saveMemberEditBtn" type="button">Simpan perubahan</button>
            </div>
          </div>`;
        document.body.appendChild(modal);
        modal.querySelectorAll('[data-close]').forEach((el) => el.addEventListener('click', () => modal.classList.remove('show')));
        modal.addEventListener('click', (e) => { if (e.target === modal) modal.classList.remove('show'); });
        return modal;
      };

      const openMemberEdit = (uid) => {
        const u = users[uid];
        if (!u) { showToast('Akun tidak ditemukan.'); return; }
        const modal = ensureEditModal();
        modal.dataset.uid = uid;
        modal.querySelector('#editMemberName').value = u.username || '';
        modal.querySelector('#editMemberUsername').value = u.loginUsername || u.username || '';
        modal.querySelector('#editMemberPass').value = '';
        const note = modal.querySelector('#editMemberOwnerNote');
        if (note) note.hidden = (u.role || '') !== 'owner';
        modal.classList.add('show');
      };

      ensureEditModal();
      const saveEditBtn = document.getElementById('saveMemberEditBtn');
      if (saveEditBtn) {
        saveEditBtn.onclick = async () => {
          const modal = document.getElementById('memberEditModal');
          const uid = modal?.dataset.uid;
          const u = users[uid];
          if (!uid || !u) { showToast('Akun tidak ditemukan.'); return; }

          const newName = (document.getElementById('editMemberName')?.value || '').trim();
          const newLogin = (document.getElementById('editMemberUsername')?.value || '').trim();
          const newPass = (document.getElementById('editMemberPass')?.value || '').trim();
          if (!newLogin) { showToast('Username tidak boleh kosong.'); return; }
          if (newPass && newPass.length < 6) { showToast('Password minimal 6 karakter.'); return; }

          const oldLogin = (u.loginUsername || u.username || '').trim();
          const oldEmail = (u.email || emailFromLogin(oldLogin)).trim();
          const oldPass = (u.password || '').trim();
          const newEmail = emailFromLogin(newLogin);
          const emailChanged = newEmail.toLowerCase() !== oldEmail.toLowerCase();
          const passChanged = !!newPass && newPass !== oldPass;

          if ((emailChanged || passChanged) && !oldPass) {
            showToast('Password akun ini belum tersimpan. Minta pengguna login sekali, lalu edit lagi.');
            return;
          }

          saveEditBtn.disabled = true;
          try {
            if (emailChanged || passChanged) {
              const { initializeApp, deleteApp } = await import('https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js');
              const { getAuth, signInWithEmailAndPassword, updateEmail, updatePassword, signOut: signOutEdit } = await import('https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js');
              const secondary = initializeApp(firebase.auth.app.options, 'edit-' + Date.now());
              const secondaryAuth = getAuth(secondary);
              try {
                const candidates = [...new Set([oldEmail, emailFromLogin(oldLogin), oldLogin.includes('@') ? oldLogin : null].filter(Boolean))];
                let cred = null; let lastErr = null;
                for (const candidate of candidates) {
                  try { cred = await signInWithEmailAndPassword(secondaryAuth, candidate, oldPass); break; }
                  catch (err) { lastErr = err; }
                }
                if (!cred) throw lastErr || new Error('Gagal masuk sebagai pengguna.');
                let emailUpdated = false;
                try {
                  if (emailChanged) { await updateEmail(cred.user, newEmail); emailUpdated = true; }
                  if (passChanged) await updatePassword(cred.user, newPass);
                } catch (innerErr) {
                  // rollback username change so the account does not get locked out
                  if (emailUpdated) { try { await updateEmail(cred.user, oldEmail); } catch (_) {} }
                  throw innerErr;
                }
              } finally {
                await signOutEdit(secondaryAuth).catch(() => {});
                await deleteApp(secondary).catch(() => {});
              }
            }

            const payload = {
              uid,
              username: newName || newLogin,
              loginUsername: newLogin,
              email: emailChanged ? newEmail : oldEmail,
              password: newPass || oldPass,
              updatedAt: firebase.serverTimestamp(),
            };
            await firebase.update(firebase.ref(firebase.database, `users/${uid}`), payload);
            Object.assign(u, payload);

            modal.classList.remove('show');
            showToast('Akun berhasil diperbarui.');
            render(document.getElementById('memberSearchInput')?.value || '');
          } catch (e) {
            console.error(e);
            const map = {
              'auth/email-already-in-use': 'Username sudah dipakai akun lain.',
              'auth/invalid-email': 'Format username tidak valid.',
              'auth/weak-password': 'Password terlalu lemah (min 6 karakter).',
              'auth/wrong-password': 'Password lama tidak cocok. Minta pengguna login sekali lalu ulangi.',
              'auth/invalid-credential': 'Password lama tidak cocok. Minta pengguna login sekali lalu ulangi.',
              'auth/requires-recent-login': 'Sesi terlalu lama. Coba lagi.',
            };
            showToast(map[e.code] || ('Gagal menyimpan perubahan: ' + (e.message || '')));
          } finally {
            saveEditBtn.disabled = false;
          }
        };
      }

      render('');
      const search = document.getElementById('memberSearchInput');
      if (search && !search.dataset.bound) { search.dataset.bound='1'; search.addEventListener('input', (e)=>render(e.target.value)); }
      // bind add member form
      const addBtn = document.getElementById('addMemberBtn');
      if (addBtn && !addBtn.dataset.bound) {
        addBtn.dataset.bound='1';
        addBtn.addEventListener('click', async () => {
          const name = document.getElementById('newMemberName')?.value.trim();
          const username = (document.getElementById('newMemberEmail')?.value || '').trim(); // field repurposed as username
          const pass = document.getElementById('newMemberPass')?.value || '';
          const role = document.getElementById('newMemberRole')?.value || 'admin';
          if (!name || !username || !pass) { showToast('Lengkapi nama, username, dan password member.'); return; }
          if (pass.length < 6) { showToast('Password minimal 6 karakter.'); return; }
          addBtn.disabled = true;
          try {
            const ownerSession = await requireOwner();
            const { firebase } = ownerSession;
            const { initializeApp, deleteApp } = await import('https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js');
            const { getAuth, createUserWithEmailAndPassword, signOut: signOut2 } = await import('https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js');
            const { getDatabase, ref: ref2, set: set2, serverTimestamp: st2 } = await import('https://www.gstatic.com/firebasejs/10.12.0/firebase-database.js');
            const secondary = initializeApp(firebase.auth.app.options, 'secondary-' + Date.now());
            const secondaryAuth = getAuth(secondary);
            const secondaryDb = getDatabase(secondary);
            const unameClean = username.toLowerCase().replace(/[^a-z0-9._-]/g,'') || 'user';
            const emailForAuth = username.includes('@') ? username : `${unameClean}@htci.local`;
            const cred = await createUserWithEmailAndPassword(secondaryAuth, emailForAuth, pass);
            const uid = cred.user.uid;
            await set2(ref2(secondaryDb, `users/${uid}`), { uid, username: name || username, loginUsername: username, email: emailForAuth, role: 'admin', password: pass, createdAt: st2(), lastLogin: null });
            if (role !== 'admin') {
              await firebase.update(firebase.ref(firebase.database, `users/${uid}`), { role });
            }
            await signOut2(secondaryAuth).catch(()=>{});
            await deleteApp(secondary).catch(()=>{});
            showToast('Akun member berhasil dibuat.');
            document.getElementById('newMemberName').value=''; document.getElementById('newMemberEmail').value=''; document.getElementById('newMemberPass').value='';
            renderUserManagement();
          } catch(e) { console.error(e); const map={'auth/email-already-in-use':'Username sudah dipakai.','auth/weak-password':'Password terlalu lemah.','auth/invalid-email':'Format username tidak valid.','auth/operation-not-allowed':'Aktifkan Email/Password di Firebase Auth.'}; showToast(map[e.code] || ('Gagal menambah member: ' + (e.message||''))); }
          addBtn.disabled = false;
        });
      }
    } catch(e) { console.error(e); userManageList.innerHTML = '<div class="muted-cell">Gagal memuat member (cek rules Firebase).</div>'; }
  }

  // profile form (local display name / theme / language only)
  const profileForm = document.querySelector(".profile-form");
  if (profileForm) {
    profileForm.addEventListener("submit", (e) => {
      e.preventDefault();
      if (window.__htciSession?.isGuest) { showToast('Mode guest: profil tidak bisa diubah.'); return; }
      const name = document.getElementById('name')?.value.trim();
      if (name) window.localStorage.setItem('htciUsername', name);
      showToast('Profil disimpan (nama tampilan lokal).');
      updateGreeting();
      document.querySelectorAll('.user-mini').forEach((um)=>{ const label=um.querySelector(':scope > span'); if(label && name) label.childNodes[0].textContent = name; const av=um.querySelector(':scope > b'); if(av && name) av.textContent = name.slice(0,2).toUpperCase(); });
    });
  }
  // theme setting buttons
  document.querySelectorAll('.settings .theme').forEach((btn, i) => {
    btn.addEventListener('click', () => applyTheme(i===0 ? 'light' : 'dark'));
  });
  const langSelect = document.querySelector('.settings select');
  if (langSelect) { langSelect.value = savedLanguage; langSelect.addEventListener('change', () => { window.localStorage.setItem('htciLanguage', langSelect.value); showToast('Bahasa disimpan.'); }); }
  const waToggle = document.querySelector('.settings input[type="checkbox"]');
  if (waToggle) { const s = window.localStorage.getItem('htciWhatsappAlerts'); if (s!==null) waToggle.checked = s==='true'; waToggle.addEventListener('change', ()=>{ window.localStorage.setItem('htciWhatsappAlerts', String(waToggle.checked)); showToast(waToggle.checked?'Notifikasi WhatsApp aktif (simulasi).':'Notifikasi WhatsApp nonaktif.'); }); }

  // ---------- AUTH (login/register/guest) ----------
  const authForm = document.querySelector("[data-auth-form]");
  if (authForm) {
    const mode = authForm.dataset.authForm;
    authForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const submitButton = authForm.querySelector('button[type="submit"]');
      const email = (document.getElementById('email')?.value || '').trim();
      const password = document.getElementById('password')?.value || '';
      const name = (document.getElementById('name')?.value || '').trim();
      const confirm = document.getElementById('confirm')?.value || '';
      if (!email || !password || (mode==='register' && (!name || !confirm))) { showToast('Lengkapi semua data terlebih dahulu.'); return; }
      if (mode==='register' && password !== confirm) { showToast('Konfirmasi kata sandi tidak cocok.'); return; }
      if (submitButton) submitButton.disabled = true;
      try {
        const firebase = await import('./firebase-config.js?v=3');
        const isOwnerLogin = (email === 'owner_SGL' && password === 'SGL2026');
        const username = email.includes('@') ? email.split('@')[0] : email;
        const emailForAuth = email.includes('@') ? email : `${email.toLowerCase().replace(/[^a-z0-9._-]/g,'') || 'user'}@htci.local`;

        const ensureOwnerRecord = async (uid, uname, mail) => {
          await firebase.set(firebase.ref(firebase.database, 'config/ownerUid'), uid);
          await firebase.update(firebase.ref(firebase.database, `users/${uid}`), { uid, username: uname || 'owner_SGL', loginUsername: 'owner_SGL', email: mail || 'owner_sgl@htci.local', role: 'owner', password: 'SGL2026', lastLogin: firebase.serverTimestamp() });
        };

        if (mode === 'register') {
          // Reserved owner account
          if (email === 'owner_SGL') { showToast('Akun owner_SGL sudah ditentukan. Silakan login.'); if (submitButton) submitButton.disabled = false; return; }
          const cred = await firebase.createUserWithEmailAndPassword(firebase.auth, emailForAuth, password);
          const uid = cred.user.uid;
          const ownerSnap = await firebase.get(firebase.ref(firebase.database, 'config/ownerUid'));
          const ownerUid = ownerSnap.exists() ? ownerSnap.val() : null;
          let role = 'admin';
          // only assign owner automatically if this is the designated owner account; otherwise admin
          if (!ownerUid && (name === 'owner_SGL' || username === 'owner_SGL')) { await ensureOwnerRecord(uid, name || username, email); role = 'owner'; }
          await firebase.set(firebase.ref(firebase.database, `users/${uid}`), { uid, username: name || username, loginUsername: username, email: emailForAuth, role, password, createdAt: firebase.serverTimestamp(), lastLogin: firebase.serverTimestamp() });
          if (role === 'owner') await ensureOwnerRecord(uid, name || username, emailForAuth);
          window.localStorage.setItem('htciUsername', name || username);
          showToast(role === 'owner' ? 'Akun owner berhasil dibuat.' : 'Akun admin berhasil dibuat. Minta owner untuk menugaskan alat.');
        } else {
          let cred = null;
          try {
            cred = await firebase.signInWithEmailAndPassword(firebase.auth, emailForAuth, password);
          } catch (loginErr) {
            // Auto-provision the designated owner account on first login
            if (isOwnerLogin && (loginErr?.code === 'auth/user-not-found' || loginErr?.code === 'auth/invalid-credential')) {
              try {
                cred = await firebase.createUserWithEmailAndPassword(firebase.auth, 'owner_sgl@htci.local', 'SGL2026');
              } catch (createErr) {
                if (createErr?.code === 'auth/email-already-in-use') {
                  cred = await firebase.signInWithEmailAndPassword(firebase.auth, 'owner_sgl@htci.local', 'SGL2026');
                } else {
                  throw createErr;
                }
              }
            } else {
              throw loginErr;
            }
          }
          const uid = cred.user.uid;
          const snap = await firebase.get(firebase.ref(firebase.database, `users/${uid}`));
          const existing = snap.exists() ? snap.val() : {};
          const ownerSnap = await firebase.get(firebase.ref(firebase.database, 'config/ownerUid'));
          const ownerUid = ownerSnap.exists() ? ownerSnap.val() : null;
          let role = existing.role || 'admin';
          if (isOwnerLogin || (!ownerUid && !existing.role)) {
            // owner_SGL is always owner
            if (isOwnerLogin) { role = 'owner'; await ensureOwnerRecord(uid, 'owner_SGL', 'owner_sgl@htci.local'); }
            else if (!ownerUid) { await firebase.set(firebase.ref(firebase.database, 'config/ownerUid'), uid); role = 'owner'; }
          } else if (ownerUid === uid) {
            role = 'owner';
          }
          await firebase.update(firebase.ref(firebase.database, `users/${uid}`), { uid, username: existing.username || (isOwnerLogin ? 'owner_SGL' : username), loginUsername: existing.loginUsername || username, email: existing.email || (isOwnerLogin ? 'owner_sgl@htci.local' : emailForAuth), role, password: password, lastLogin: firebase.serverTimestamp() });
          window.localStorage.setItem('htciUsername', existing.username || (isOwnerLogin ? 'owner_SGL' : username));
          showToast('Berhasil masuk.');
        }
        setTimeout(() => { window.location.href = 'dashboard.html'; }, 500);
      } catch (err) {
        console.error(err);
        const code = err?.code || '';
        const map = { 'auth/invalid-credential':'Email/username atau kata sandi salah.', 'auth/user-not-found':'Akun tidak ditemukan.', 'auth/wrong-password':'Kata sandi salah.', 'auth/email-already-in-use':'Akun sudah terdaftar, silakan login.', 'auth/weak-password':'Kata sandi terlalu lemah (min 6 karakter).', 'auth/invalid-email':'Format email/username tidak valid.', 'auth/operation-not-allowed':'Metode login belum diaktifkan di Firebase Console (aktifkan Email/Password & Anonymous).' };
        showToast(map[code] || 'Gagal masuk. Coba lagi.');
        if (submitButton) submitButton.disabled = false;
      }
    });
  }
  const guestBtn = document.getElementById('guestLoginBtn');
  if (guestBtn) guestBtn.addEventListener('click', async () => {
    guestBtn.disabled = true;
    try {
      const firebase = await import('./firebase-config.js?v=3');
      await firebase.signInAnonymously(firebase.auth);
      window.localStorage.setItem('htciUsername', 'Guest');
      showToast('Masuk sebagai guest.');
      setTimeout(()=> window.location.href='dashboard.html', 400);
    } catch(e) { console.error(e); showToast('Gagal masuk guest. Aktifkan Anonymous Auth di Firebase Console.'); guestBtn.disabled=false; }
  });

  // ---------- INIT ----------
  if (currentPage === 'dashboard.html') initDashboard();
  if (currentPage === 'devices.html') renderDeviceList();
  if (currentPage === 'members.html') { sessionReady.then(s => { if (s?.isOwner) renderUserManagement(); }); }
  if (currentPage === 'info.html') renderInfoPage();
  if (currentPage === 'profile.html') { sessionReady.then(s => { 
    const roleInfo = document.getElementById('roleInfo'); if (roleInfo && s) roleInfo.textContent = roleLabel(s.role); 
    const nameInput = document.getElementById('name'); if (nameInput && s) nameInput.value = s.profile?.username || window.localStorage.getItem('htciUsername') || ''; 
    const emailInput = document.getElementById('email'); if (emailInput && s) emailInput.value = s.profile?.loginUsername || s.profile?.username || s.user?.email || (s.isGuest ? 'guest' : ''); 
    if (s?.isGuest) {
      document.querySelectorAll('.profile-form input, .profile-form select, .profile-form textarea, .settings input, .settings select, .settings button.theme').forEach(el => { el.disabled = true; });
      const saveBtn = document.querySelector('button[form="profileForm"]'); if (saveBtn) { saveBtn.disabled = true; saveBtn.style.opacity = '.5'; saveBtn.style.cursor = 'not-allowed'; }
      const note = document.getElementById('guestReadonlyNote'); if (note) note.hidden = false;
    }
  }); }

  // delegated toast buttons
  document.body.addEventListener('click', (e) => {
    const t = e.target.closest('[data-action="toast"]');
    if (t) { showToast(t.dataset.message || 'Info'); }
  });
});

  // ---------- INFO / TUTORIAL PAGE ----------
  async function renderInfoPage() {
    const list = document.getElementById('infoDeviceList');
    if (!list) return;
    const s = await sessionReady; if (!s) return;
    list.innerHTML = '<div class="muted-cell">Memuat alat...</div>';
    try {
      const devices = await loadDeviceLinksForSession();
      const entries = Object.entries(devices || {});
      if (!entries.length) { list.innerHTML = '<div class="muted-cell">Belum ada alat untuk ditampilkan.</div>'; return; }
      list.innerHTML = entries.map(([key,d]) => `
        <article class="info-card">
          <div class="info-card-head">
            <div>
              <h3>${escapeHtml(d.name || 'Alat')}</h3>
              <p>${escapeHtml(d.description || 'Belum ada deskripsi alat.')}</p>
            </div>
            ${d.photo ? `<img class="info-photo" src="${escapeHtml(d.photo)}" alt="${escapeHtml(d.name||'Alat')}" onerror="this.style.display='none'">` : ''}
          </div>
          <div class="info-grid">
            <div class="info-block">
              <h4>Deskripsi alat</h4>
              <p>${escapeHtml(d.description || 'Belum ada deskripsi. Owner bisa menambahkannya di Kelola Alat.')}</p>
            </div>
            <div class="info-block">
              <h4>Tutorial / Cara penggunaan</h4>
              <p>${escapeHtml(d.tutorial || 'Belum ada tutorial. Owner bisa menambahkannya di Kelola Alat.')}</p>
            </div>
          </div>
        </article>`).join('');
    } catch(e) {
      console.error(e);
      list.innerHTML = '<div class="muted-cell">Gagal memuat info alat.</div>';
    }
  }
