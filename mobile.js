// Tên bản hiện trên màn hình (đổi mỗi lần đóng APK / đẩy web) để dễ nhận biết máy đang chạy bản nào.
window.CXR_BUILD = "0.46 · smis · #93";
// APK-only UI layer (0.3). Không đổi tọa độ ô, dữ liệu hay logic xuất PDF.
(() => {
  const G = CXRMobileGeometry;
  const READABLE_WIDTH = 860; // bề ngang giấy khi đang nhập: chữ ~13px, dễ đọc
  const EDGE = 6; // lề hai bên khi canh "Vừa ngang"

  // ---------- Icons (Material Symbols, Apache 2.0) ----------
  const P = {
    home: "M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z",
    calc: "M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5.97 4.06L14.09 6l1.41 1.41L16.91 6l1.06 1.06-1.41 1.41 1.41 1.41-1.06 1.06-1.41-1.4-1.41 1.41-1.06-1.06 1.41-1.41-1.41-1.42zm-6.78.66h5v1.5h-5V7.72zM11.5 16h-2v2H8v-2H6v-1.5h2v-2h1.5v2h2V16zm6.5 1.25h-5v-1.5h5v1.5zm0-2.5h-5v-1.5h5v1.5z",
    flight:
      "M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z",
    settings:
      "M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.49.49 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.48.48 0 0 0-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96a.48.48 0 0 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61zM12 15.6A3.6 3.6 0 1 1 12 8.4a3.6 3.6 0 0 1 0 7.2z",
    back: "M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20z",
    edit: "M3 17.25V21h3.75L17.81 9.94l-3.75-3.75zM20.71 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75z",
    info: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 15h-2v-6h2zm0-8h-2V7h2z",
    form: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zm2 16H8v-2h8zm0-4H8v-2h8zm-3-5V3.5L18.5 9z",
    attach:
      "M16.5 6v11.5a4 4 0 0 1-8 0V5a2.5 2.5 0 0 1 5 0v10.5a1 1 0 0 1-2 0V6H10v9.5a2.5 2.5 0 0 0 5 0V5a4 4 0 0 0-8 0v12.5a5.5 5.5 0 0 0 11 0V6z",
    add: "M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6z",
    remove: "M19 13H5v-2h14z",
    chevron: "M10 6 8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z",
    prev: "M15.41 7.41 14 6l-6 6 6 6 1.41-1.41L10.83 12z",
    kbHide:
      "M20 3H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2zm-9 3h2v2h-2zm0 3h2v2h-2zM8 6h2v2H8zm0 3h2v2H8zM7 11H5V9h2zm0-3H5V6h2zm9 6H8v-2h8zm0-3h-2V9h2zm0-3h-2V6h2zm3 3h-2V9h2zm0-3h-2V6h2zm-7 15 4-4H8z",
    fitW: "M3 5v14h2V5zm16 0v14h2V5zM7.5 12l3 3v-2h3v2l3-3-3-3v2h-3V9z",
    fitP: "M17 4H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 14H7V6h10z",
    light:
      "M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM2 13h2a1 1 0 0 0 0-2H2a1 1 0 0 0 0 2zm18 0h2a1 1 0 0 0 0-2h-2a1 1 0 0 0 0 2zM11 2v2a1 1 0 0 0 2 0V2a1 1 0 0 0-2 0zm0 18v2a1 1 0 0 0 2 0v-2a1 1 0 0 0-2 0zM5.99 4.58a1 1 0 0 0-1.41 1.41l1.06 1.06a1 1 0 0 0 1.41-1.41zm12.37 12.37a1 1 0 0 0-1.41 1.41l1.06 1.06a1 1 0 0 0 1.41-1.41zm1.06-10.96a1 1 0 0 0-1.41-1.41l-1.06 1.06a1 1 0 0 0 1.41 1.41zM7.05 18.36a1 1 0 0 0-1.41-1.41l-1.06 1.06a1 1 0 0 0 1.41 1.41z",
    dark: "M12 3a9 9 0 1 0 9 9c0-.46-.04-.92-.1-1.36a5.39 5.39 0 0 1-4.4 2.26 5.4 5.4 0 0 1-3.14-9.8c-.44-.06-.9-.1-1.36-.1z",
    trash: "M6 19a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7H6zM19 4h-3.5l-1-1h-5l-1 1H5v2h14z",
    sort: "M3 18h6v-2H3zM3 6v2h18V6zm0 7h12v-2H3z",
    doneAll: "M18 7l-1.41-1.41-6.34 6.34 1.41 1.41zm4.24-1.41L11.66 16.17 7.48 12l-1.41 1.41L11.66 19l12-12zM.41 13.41 6 19l1.41-1.41L1.83 12z",
    check: "M9 16.17 4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z",
    share:
      "M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11A2.99 2.99 0 1 0 15 5c0 .24.04.47.09.7L8.04 9.81a3 3 0 1 0 0 4.38l7.12 4.16c-.05.21-.08.43-.08.65a2.92 2.92 0 1 0 2.92-2.92z",
    download: "M5 20h14v-2H5zM19 9h-4V3H9v6H5l7 7z",
  };
  const icon = (name, cls = "") =>
    `<svg class="m3-icon ${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[name]}"/></svg>`;
  window.CXRIcon = icon;

  // ---------- Sáng / Tối ----------
  const SCHEME_KEY = "cxr-mobile-scheme";
  function scheme() {
    try {
      return localStorage.getItem(SCHEME_KEY) === "dark" ? "dark" : "light";
    } catch {
      return "light";
    }
  }
  function applyScheme() {
    document.documentElement.dataset.scheme = scheme();
    try {
      window.CXRAndroid?.setScheme?.(scheme() === "dark");
    } catch {}
  }
  applyScheme();
  // Thay hộp "Chủ đề" (5 theme web) bằng lựa chọn Sáng/Tối kiểu Android.
  openThemes = function () {
    let d = document.getElementById("schemeDialog");
    if (!d) {
      d = document.createElement("dialog");
      d.id = "schemeDialog";
      document.body.appendChild(d);
    }
    const cur = scheme();
    d.innerHTML = `<h2>Giao diện</h2><p class="muted">Mẫu giấy luôn giữ nền trắng để dễ đọc và in.</p><div class="scheme-options">${[
      ["light", "Sáng", "light"],
      ["dark", "Tối", "dark"],
    ]
      .map(
        ([v, t, ic]) =>
          `<button type="button" data-scheme="${v}" aria-pressed="${cur === v}">${icon(ic)}<span>${t}</span>${cur === v ? icon("check", "tick") : ""}</button>`,
      )
      .join(
        "",
      )}</div><div class="dialog-actions"><button type="button" class="text-btn" data-close>Xong</button></div>`;
    d.onclick = (e) => {
      const b = e.target.closest("button");
      if (e.target === d || b?.hasAttribute("data-close")) return d.close();
      if (b?.dataset.scheme) {
        try {
          localStorage.setItem(SCHEME_KEY, b.dataset.scheme);
        } catch {}
        applyScheme();
        openThemes();
        if (page === "settings" && !selected) render();
      }
    };
    if (!d.open) d.showModal();
  };

  // ---------- Thanh điều hướng & thanh nhập ----------
  let input = null,
    paperWidth = 0,
    frame = 0,
    pinch = null,
    fitMode = "content", // "content" | "page" | null (người dùng tự zoom)
    bounds = { left: 0, right: 1 },
    beforeTyping = null;
  const boundsCache = new Map();

  const bar = document.createElement("div");
  bar.id = "mobile-entry-nav";
  bar.hidden = true;
  bar.innerHTML = `<span class="mobile-field-label"></span><div class="mobile-entry-buttons"><button type="button" data-key="Previous" aria-label="Ô trước">${icon("prev")}</button><button type="button" data-key="Enter">Tiếp <kbd>↵</kbd></button><button type="button" data-key="Tab">Đổi cột <kbd>⇥</kbd></button><button type="button" class="bag-slash" data-slash aria-label="Thêm dấu gạch chéo để nhập số kg">/ <small>kg</small></button>${[0, 2, 3, 5, 10].map((n) => `<button type="button" class="time-chip" data-add="${n}" aria-label="Mốc cộng ${n} phút">+${n}</button>`).join("")}<button type="button" data-key="Close" aria-label="Ẩn bàn phím">${icon("kbHide")}</button></div>`;
  document.body.appendChild(bar);

  const nav = document.createElement("nav");
  nav.id = "mobile-main-nav";
  nav.setAttribute("aria-label", "Điều hướng chính");
  nav.innerHTML = [
    ["home", "Trang chủ", "home"],
    ["myflight", "Chuyến bay", "flight"],
    ["settings", "Cài đặt", "settings"],
  ]
    .map(
      ([p, t, ic]) =>
        `<button data-page="${p}"><span class="pill">${icon(ic)}</span>${t}</button>`,
    )
    .join("");
  document.body.appendChild(nav);
  nav.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (b) go(b.dataset.page);
  });

  // Mở một chuyến bay (mới hoặc cũ) → mặc định hiện mẫu FSAGS 42.3.
  const DEFAULT_TEMPLATE = "fsags42.3",
    BBBT = "bbbt";
  let lastNonBbbt = null;
  let lastSelected; // undefined = lần render đầu (giữ mẫu khôi phục sau khi mở lại app)
  const oldRender = render;
  render = function () {
    if (lastSelected !== undefined && selected && selected !== lastSelected) {
      if (templateList().some((t) => t.id === DEFAULT_TEMPLATE)) {
        templateId = DEFAULT_TEMPLATE;
        formPage = 0;
      }
    }
    lastSelected = selected || null;
    input = null;
    bar.hidden = true;
    document.body.classList.remove("mobile-typing", "mobile-form-open");
    const content = $("content");
    if (content) content.style.height = "";
    lastMobileH = -1;
    oldRender();
    document.body.classList.toggle("mobile-detail", !!selected);
    nav
      .querySelectorAll("button")
      .forEach((b) => b.classList.toggle("active", b.dataset.page === page));
    const ph = document.querySelector("#content > .pagehead");
    if (ph && !selected) ph.classList.add("m3-large-title");
    const tb = document.querySelector('#content [data-nav="themes"]');
    if (tb) {
      tb.innerHTML = `${icon(scheme() === "dark" ? "dark" : "light")}<span>Giao diện: ${scheme() === "dark" ? "Tối" : "Sáng"}</span>`;
      tb.classList.add("scheme-btn");
    }
  };

  // App bar gọn cho trang chi tiết: ← | số hiệu + ngày | sửa | tab dạng icon
  const TAB_ICON = { info: "info", forms: "form", files: "attach" };
  const TAB_SHORT = { info: "Thông tin", forms: "Biểu mẫu", files: "Tài liệu" };
  function compactDetailHeader() {
    const ph = document.querySelector("#content > .pagehead");
    if (!ph || ph.dataset.m3) return;
    ph.dataset.m3 = "1";
    ph.classList.add("m3-appbar");
    const back = $("back"),
      edit = $("editFlight"),
      tabs = document.querySelector("#content > .tabs");
    if (back) {
      // Nút đầu thanh = Trang chủ (vuốt/nút Back của Android vẫn về danh sách).
      back.innerHTML = icon("home");
      back.setAttribute("aria-label", "Về trang chủ");
      back.title = "Trang chủ";
      back.classList.add("icon-btn", "home-btn");
      back.onclick = () => go("home");
      ph.prepend(back);
    }
    if (edit) {
      edit.innerHTML = icon("edit");
      edit.setAttribute("aria-label", "Sửa thông tin chuyến");
      edit.classList.add("icon-btn");
    }
    if (tabs) tabs.remove(); // bỏ thanh tab Thông tin / Biểu mẫu / Tài liệu: chi tiết chuyến luôn là Biểu mẫu
    if (false) {
      tabs.querySelectorAll("button").forEach((b) => {
        const k = b.dataset.tab;
        b.setAttribute("aria-label", TAB_SHORT[k] || b.textContent);
        b.innerHTML = `${icon(TAB_ICON[k] || "info")}<span>${TAB_SHORT[k] || b.textContent}</span>`;
      });
      ph.appendChild(tabs);
    }
    if (edit) ph.appendChild(edit);
    if (!ph.querySelector(".del-flight")) {
      const del = document.createElement("button");
      del.type = "button";
      del.className = "icon-btn del-flight";
      del.setAttribute("aria-label", "Xóa chuyến bay");
      del.title = "Xóa chuyến bay";
      del.innerHTML = icon("trash");
      del.onclick = async () => {
        const id = selected;
        if (id && (await deleteFlights([id]))) go("home");
      };
      ph.appendChild(del);
    }
  }

  const oldDetail = renderDetail;
  renderDetail = function () {
    tabName = "forms";
    document.body.classList.toggle("mobile-form-open", tabName === "forms");
    document.body.classList.add("mobile-detail");
    document.body.classList.remove("mobile-typing");
    bar.hidden = true;
    input = null;
    oldDetail();
    compactDetailHeader();
    layout();
  };

  // ---------- Sắp xếp + chọn nhiều để xóa ----------
  const SORT_KEY = "cxr-mobile-sort";
  const SORTS = [
    ["updated", "Mới sửa"],
    ["date", "Ngày bay"],
    ["flight", "Số hiệu"],
  ];
  const sortMode = () => {
    try {
      const v = localStorage.getItem(SORT_KEY);
      return SORTS.some((s) => s[0] === v) ? v : "updated";
    } catch {
      return "updated";
    }
  };
  const timeOf = (x) => x.sta || x.std || x.ata || x.atd || "";
  function sortFlights(rows) {
    const m = sortMode();
    const by = {
      updated: (a, b) => (b.updatedAt || b.date || "").localeCompare(a.updatedAt || a.date || ""),
      date: (a, b) => (b.date || "").localeCompare(a.date || "") || timeOf(a).localeCompare(timeOf(b)),
      flight: (a, b) => (a.flight || "").localeCompare(b.flight || "", "vi", { numeric: true }) || (b.date || "").localeCompare(a.date || ""),
    }[m];
    return [...rows].sort(by);
  }
  const picked = new Set();
  let selecting = false;
  const rerenderList = () => (page === "home" ? renderHome() : typeof updateResults === "function" && $("results") ? updateResults() : render());
  function sortBar() {
    const m = sortMode();
    return `<div class="sort-bar" role="group" aria-label="Sắp xếp">${icon("sort", "sort-ic")}${SORTS.map(
      ([k, t]) => `<button type="button" class="sort-chip" data-sort="${k}" aria-pressed="${m === k}">${t}</button>`,
    ).join("")}<button type="button" class="sort-chip select-chip" data-select-mode aria-pressed="${selecting}">${icon("trash")}<span>Xóa</span></button></div>`;
  }
  function selectBar() {
    let b = document.getElementById("selectBar");
    if (!selecting) {
      b?.remove();
      document.body.classList.remove("mobile-selecting");
      return;
    }
    document.body.classList.add("mobile-selecting");
    if (!b) {
      b = document.createElement("div");
      b.id = "selectBar";
      b.className = "select-bar";
      document.body.appendChild(b);
    }
    const n = picked.size;
    b.innerHTML = `<button type="button" class="text-btn" data-sel="cancel">Hủy</button><span class="sel-count">Đã chọn ${n}</span><button type="button" class="text-btn" data-sel="all">Chọn hết</button><button type="button" class="danger-btn" data-sel="delete" ${n ? "" : "disabled"}>${icon("trash")}<span>Xóa${n ? " (" + n + ")" : ""}</span></button>`;
  }
  function confirmDelete(ids) {
    return new Promise((resolve) => {
      let d = document.getElementById("confirmDelete");
      if (!d) {
        d = document.createElement("dialog");
        d.id = "confirmDelete";
        document.body.appendChild(d);
      }
      const names = ids.map((id) => flights.find((f) => f.id === id)).filter(Boolean);
      const list = names.slice(0, 5).map((f) => `<li><b>${escape(f.flight || "")}</b> · ${escape(f.date || "")}</li>`).join("") + (names.length > 5 ? `<li>… và ${names.length - 5} chuyến khác</li>` : "");
      d.innerHTML = `<h2>Xóa ${ids.length} chuyến bay?</h2><p class="muted">Toàn bộ biểu mẫu đã nhập của chuyến sẽ bị xóa khỏi máy, không khôi phục được.</p><ul class="del-list">${list}</ul><div class="dialog-actions"><button type="button" class="text-btn" data-no>Hủy</button><button type="button" class="danger-btn" data-yes>${icon("trash")}<span>Xóa</span></button></div>`;
      const done = (v) => {
        d.close();
        resolve(v);
      };
      d.querySelector("[data-no]").onclick = () => done(false);
      d.querySelector("[data-yes]").onclick = () => done(true);
      d.oncancel = () => resolve(false);
      d.showModal();
    });
  }
  async function deleteFlights(ids) {
    if (!ids.length || !(await confirmDelete(ids))) return false;
    try {
      await api("/api/flights", { method: "DELETE", body: JSON.stringify({ ids }) });
      const set = new Set(ids);
      flights = flights.filter((f) => !set.has(f.id));
      notice(`Đã xóa ${ids.length} chuyến bay`);
      return true;
    } catch (e) {
      notice(e.message || "KHÔNG XÓA ĐƯỢC");
      return false;
    }
  }
  window.CXRDeleteFlights = deleteFlights;
  const exitSelect = () => {
    selecting = false;
    picked.clear();
    selectBar();
    rerenderList();
  };
  // Chọn: bấm "Xóa" trên thanh sắp xếp hoặc nhấn giữ 1 chuyến; khi đang chọn, bấm chuyến = tick/bỏ tick.
  let pressTimer = 0, pressed = null, longAt = 0;
  document.addEventListener("pointerdown", (e) => {
    const c = e.target.closest?.(".flight-card");
    if (!c || selecting) return;
    pressed = c;
    clearTimeout(pressTimer);
    pressTimer = setTimeout(() => {
      selecting = true;
      picked.clear();
      picked.add(c.dataset.open);
      longAt = Date.now();
      rerenderList();
      selectBar();
      navigator.vibrate?.(20);
    }, 550);
  });
  ["pointerup", "pointercancel", "pointermove"].forEach((t) =>
    document.addEventListener(t, (e) => {
      if (t === "pointermove" && pressed && Math.abs(e.movementY) + Math.abs(e.movementX) < 3) return;
      clearTimeout(pressTimer);
      pressed = null;
    }),
  );
  document.addEventListener("contextmenu", (e) => e.target.closest?.(".flight-card") && e.preventDefault());
  document.addEventListener(
    "click",
    async (e) => {
      const sortBtn = e.target.closest?.("[data-sort]");
      if (sortBtn) {
        try {
          localStorage.setItem(SORT_KEY, sortBtn.dataset.sort);
        } catch {}
        rerenderList();
        return;
      }
      if (e.target.closest?.("[data-select-mode]")) {
        selecting ? exitSelect() : ((selecting = true), picked.clear(), rerenderList(), selectBar());
        return;
      }
      const sel = e.target.closest?.("[data-sel]");
      if (sel) {
        const a = sel.dataset.sel;
        if (a === "cancel") exitSelect();
        else if (a === "all") {
          document.querySelectorAll(".flight-card[data-open]").forEach((c) => picked.add(c.dataset.open));
          rerenderList();
          selectBar();
        } else if (a === "delete" && (await deleteFlights([...picked]))) exitSelect();
        return;
      }
      const c = e.target.closest?.(".flight-card");
      if (c && selecting) {
        e.preventDefault();
        e.stopImmediatePropagation();
        if (Date.now() - longAt < 900) return; // nhả tay sau nhấn giữ: không bỏ tick ngay
        const id = c.dataset.open;
        picked.has(id) ? picked.delete(id) : picked.add(id);
        c.classList.toggle("is-selected", picked.has(id));
        selectBar();
      }
    },
    true,
  );
  const oldGo = go;
  go = function (p) {
    if (selecting) {
      selecting = false;
      picked.clear();
      selectBar();
    }
    return oldGo(p);
  };

  table = function (rows) {
    rows = sortFlights(rows);
    return rows.length
      ? sortBar() + '<div class="flight-cards' + (selecting ? " selecting" : "") + '">' +
          rows
            .map(
              (x) =>
                `<button class="flight-card${picked.has(x.id) ? " is-selected" : ""}" data-open="${escape(x.id)}"><span class="flight-badge">${icon("flight")}${icon("check", "sel-tick")}</span><span class="flight-main"><strong>${escape(x.flight)}</strong><span class="flight-route">${escape(x.route || "Chưa nhập đường bay")}</span><small>${escape(x.date)} · ${escape(x.reg || "Chưa nhập đăng ký tàu")}</small></span>${icon("chevron", "flight-arrow")}</button>`,
            )
            .join("") +
          "</div>"
      : empty("Chưa có chuyến bay. Bấm “Tạo chuyến bay” để bắt đầu.");
  };

  renderHome = function () {
    const recent = sortFlights(flights).slice(0, selecting ? flights.length : 8);
    const todayCount = flights.filter((x) => x.date === today()).length;
    $("content").innerHTML =
      `<section class="mobile-welcome"><small>CXR · FLIGHT REPORT</small><h1>Sẵn sàng cho chuyến bay tiếp theo</h1><div class="welcome-stats"><span><b>${todayCount}</b> chuyến hôm nay</span><span><b>${flights.length}</b> hồ sơ</span></div></section><div class="mobile-section-title"><h2>Chuyến bay</h2><span class="smis-head"><button id="smisImport" class="text-btn smis-btn" aria-label="Lấy chuyến từ ảnh chụp SMIS">📷 SMIS</button><button id="allFlights" class="text-btn">Xem tất cả</button></span></div>${table(recent)}<p class="offline-pill"><span class="dot"></span>Offline · <b class="build-tag">${escape(window.CXR_BUILD || "0.46")}</b> · Dữ liệu lưu trên điện thoại này</p><button id="createFlight" class="m3-fab">${icon("add")}<span>Tạo chuyến bay</span></button>`;
    $("createFlight").onclick = () => openEditor();
    $("smisImport").onclick = () => openSmis();
    $("allFlights").onclick = () => {
      go("myflight");
      dayFilter = "";
      $("filterDate").value = "";
      updateResults();
    };
    bindOpen();
  };

  // ---------- Ô nhiều dòng theo dòng chấm ----------
  // Vị trí dòng chấm dò từ ảnh mẫu (tools/find_lines.py, đã kiểm tra bằng mắt): y/h vùng nhập,
  // baseline dòng đầu, lineStep khoảng cách dòng (% chiều cao trang), lines = số dòng chấm.
  const LINE_FIX = {"bbbt": {"bbbtDetail": {"y": 56.0684, "h": 11.339, "baseline": 57.3789, "lineStep": 1.5954, "lines": 7}}};
  for (const [tpl, fields] of Object.entries(LINE_FIX))
    for (const [id, v] of Object.entries(fields)) {
      const f = (CXR_FORM_LAYOUTS[tpl] || []).find((x) => x.id === id);
      if (f) Object.assign(f, { y: v.y, h: v.h, baseline: v.baseline, lineStep: v.lineStep, lines: v.lines });
    }
  // Ô đầu BBBT (Flight No., A/C Regn., A/C Type, Date): đặt chữ lên DÒNG ĐẦU, ngay sau nhãn tiếng Anh,
  // không đè lên nhãn tiếng Việt. Toạ độ đo từ ảnh mẫu (đường kẻ ô + điểm cuối nhãn); chữ dài tự thu nhỏ.
  const HEAD_FIX = {"bbbt": {"bbbtFlight": {"x": 26.108, "y": 16.0114, "w": 9.1056, "h": 1.5385, "baseline": 17.151, "align": "left"}, "bbbtRegn": {"x": 46.3336, "y": 16.0114, "w": 7.2522, "h": 1.5385, "baseline": 17.151, "align": "left"}, "bbbtAcType": {"x": 64.1418, "y": 16.0114, "w": 4.8348, "h": 1.5385, "baseline": 17.151, "align": "left"}, "bbbtDateText": {"x": 75.2619, "y": 16.0114, "w": 14.2627, "h": 1.5385, "baseline": 17.151, "align": "left"}}};
  for (const [tpl, fields] of Object.entries(HEAD_FIX))
    for (const [id, v] of Object.entries(fields)) {
      const f = (CXR_FORM_LAYOUTS[tpl] || []).find((x) => x.id === id);
      if (f) Object.assign(f, v, { baselineSource: "printed-line" });
    }
  // 55.1 FLIGHT MONITORING: ô Planned/Actual có dấu "/" in sẵn ở giữa → tách 2 ô giờ (trước / sau).
  // Ô bên trái giữ id cũ (dữ liệu cũ không mất), ô bên phải id + "End". Đồng thời sửa lệch dòng ở bảng INBOUND
  // (ô cũ nằm đè giữa 2 hàng kẻ). Toạ độ đo từ ảnh mẫu: đường kẻ hàng + vị trí dấu "/".
  const SPLIT_FIX = {"fsags55.1": {"f551_inFCPlanned": {"y": 83.3618, "h": 1.3105, "baseline": 84.4444, "x": 38.4367, "w": 9.2667, "split": {"x": 48.751, "w": 9.1861}}, "f551_inFCActual": {"y": 83.3618, "h": 1.3105, "baseline": 84.4444, "x": 58.5818, "w": 10.2337, "split": {"x": 69.863, "w": 10.2337}}, "f551_inFCRemark": {"y": 83.3618, "h": 1.3105, "baseline": 84.4444}, "f551_inYPlanned": {"y": 84.9003, "h": 1.3675, "baseline": 86.0399, "x": 38.4367, "w": 9.2667, "split": {"x": 48.751, "w": 9.1861}}, "f551_inYActual": {"y": 84.9003, "h": 1.3675, "baseline": 86.0399, "x": 58.5818, "w": 10.2337, "split": {"x": 69.863, "w": 10.2337}}, "f551_inYRemark": {"y": 84.9003, "h": 1.3675, "baseline": 86.0399}, "f551_inCargoPlanned": {"y": 86.4957, "h": 1.3105, "baseline": 87.5783, "x": 38.4367, "w": 9.2667, "split": {"x": 48.751, "w": 9.1861}}, "f551_inCargoActual": {"y": 86.4957, "h": 1.3105, "baseline": 87.5783, "x": 58.5818, "w": 10.2337, "split": {"x": 69.863, "w": 10.2337}}, "f551_inCargoRemark": {"y": 86.4957, "h": 1.3105, "baseline": 87.5783}, "f551_outCargoMailSidePlanned": {"y": 24.1026, "h": 1.3675, "baseline": 25.2422, "x": 50.5238, "w": 6.2853, "split": {"x": 57.8566, "w": 6.2853}}, "f551_outCargoMailSideActual": {"y": 24.1026, "h": 1.3675, "baseline": 25.2422, "x": 64.867, "w": 7.0911, "split": {"x": 73.0056, "w": 7.0911}}, "f551_outCargoULDPlanned": {"y": 25.698, "h": 1.3105, "baseline": 26.7806, "x": 50.5238, "w": 6.2853, "split": {"x": 57.8566, "w": 6.2853}}, "f551_outCargoULDActual": {"y": 25.698, "h": 1.3105, "baseline": 26.7806, "x": 64.867, "w": 7.0911, "split": {"x": 73.0056, "w": 7.0911}}, "f551_outBagULDPlanned": {"y": 27.2365, "h": 1.3105, "baseline": 28.3191, "x": 50.5238, "w": 6.2853, "split": {"x": 57.8566, "w": 6.2853}}, "f551_outBagULDActual": {"y": 27.2365, "h": 1.3105, "baseline": 28.3191, "x": 64.867, "w": 7.0911, "split": {"x": 73.0056, "w": 7.0911}}}};
  for (const [tpl, fields] of Object.entries(SPLIT_FIX)) {
    const list = CXR_FORM_LAYOUTS[tpl] || [];
    for (const [id, v] of Object.entries(fields)) {
      const i = list.findIndex((x) => x.id === id);
      if (i < 0) continue;
      const f = list[i];
      const { split, ...pos } = v;
      Object.assign(f, pos, { baselineSource: "printed-line" });
      if (!split || list.some((x) => x.id === id + "End")) continue;
      const lbl = f.label;
      f.label = lbl + " (trước /)";
      list.splice(i + 1, 0, { ...f, id: id + "End", label: lbl + " (sau /)", x: split.x, w: split.w });
      const fb = window.CXR_FOCUS_BOUNDS?.[tpl];
      if (fb && fb[id]) fb[id + "End"] = fb[id];
    }
  }
  // 55.1: ô 1 dòng khớp đúng đoạn gạch chân (____) in sẵn: x/w theo gạch, chân chữ ngay trên gạch;
  // ô trong bảng "Arrival transit / Actual check" canh giữa hàng kẻ. Đo bằng tools/fit_underline.py.
  const FIT_551 = {"f551_date": {"x": 11.523, "w": 9.589, "y": 13.4473, "baseline": 14.8718}, "f551_fltBefore": {"x": 27.9613, "w": 8.6221, "y": 13.4473, "baseline": 14.8718}, "f551_fltAfter": {"x": 38.1144, "w": 8.7027, "y": 13.4473, "baseline": 14.8718}, "f551_regn": {"x": 56.245, "w": 6.8493, "y": 13.4473, "baseline": 14.8718}, "f551_route1": {"x": 70.9106, "w": 6.7687, "y": 13.4473, "baseline": 14.8718}, "f551_route3": {"x": 84.0451, "w": 6.7687, "y": 13.4473, "baseline": 14.8718}, "f551_acType": {"x": 15.2297, "w": 7.7357, "y": 16.4103, "baseline": 17.8348}, "f551_bay": {"x": 28.3642, "w": 6.8493, "y": 16.4103, "baseline": 17.8348}, "f551_sta": {"x": 34.0048, "w": 10.4754, "y": 20.8547, "baseline": 22.2222}, "f551_eta": {"x": 50.0403, "w": 5.8824, "y": 20.8547, "baseline": 22.2222}, "f551_ata1": {"x": 62.1273, "w": 9.589, "y": 20.8547, "baseline": 22.2222}, "f551_ata2": {"x": 73.8114, "w": 12.4093, "y": 20.8547, "baseline": 22.2222}, "f551_arrFCBag": {"x": 18.4529, "w": 13.2957, "y": 23.0769, "baseline": 24.4444}, "f551_arrYBag": {"x": 43.6745, "w": 16.0355, "y": 23.0769, "baseline": 24.4444}, "f551_arrCargo": {"x": 18.614, "w": 11.4424, "y": 25.2991, "baseline": 26.6667}, "f551_arrMail": {"x": 41.3376, "w": 18.8558, "y": 25.2991, "baseline": 26.6667}, "f551_arrSpecial": {"x": 75.1813, "w": 16.9218, "y": 25.2991, "baseline": 26.6667}, "f551_std": {"x": 33.9243, "w": 6.9299, "y": 35.2136, "baseline": 36.5812}, "f551_etd": {"x": 46.4948, "w": 4.029, "y": 35.2136, "baseline": 36.5812}, "f551_atd1": {"x": 55.7615, "w": 4.996, "y": 35.2136, "baseline": 36.5812}, "f551_lirNotoc": {"x": 89.2023, "w": 3.2232, "y": 35.2136, "baseline": 36.5812}, "f551_depCargo": {"x": 18.614, "w": 24.4158, "y": 37.4359, "baseline": 38.8034}, "f551_depMail": {"x": 52.4577, "w": 6.8493, "y": 37.4359, "baseline": 38.8034}, "f551_depSpecial": {"x": 74.5367, "w": 17.9694, "y": 37.4359, "baseline": 38.8034}, "f551_estimatedBag": {"x": 18.6946, "w": 73.328, "y": 39.6581, "baseline": 41.0256}, "f551_briefing": {"x": 47.6229, "w": 44.8026, "y": 41.8233, "baseline": 43.1909}, "f551_driver1": {"x": 12.7317, "w": 7.6551, "y": 46.3247, "baseline": 47.6923}, "f551_driver2": {"x": 22.2401, "w": 7.6551, "y": 46.3247, "baseline": 47.6923}, "f551_porter1": {"x": 36.664, "w": 8.7027, "y": 46.3247, "baseline": 47.6923}, "f551_porter2": {"x": 46.4142, "w": 8.7027, "y": 46.3247, "baseline": 47.6923}, "f551_step1": {"x": 68.4932, "w": 8.6221, "y": 46.3247, "baseline": 47.6923}, "f551_step2": {"x": 79.3715, "w": 8.6221, "y": 46.3247, "baseline": 47.6923}, "f551_belt1": {"x": 18.4529, "w": 6.7687, "y": 48.547, "baseline": 49.9145}, "f551_belt2": {"x": 26.9138, "w": 6.7687, "y": 48.547, "baseline": 49.9145}, "f551_tractor1": {"x": 41.1765, "w": 7.6551, "y": 48.547, "baseline": 49.9145}, "f551_tractor2": {"x": 50.7655, "w": 6.7687, "y": 48.547, "baseline": 49.9145}, "f551_loader1": {"x": 67.8485, "w": 9.589, "y": 48.547, "baseline": 49.9145}, "f551_loader2": {"x": 79.3715, "w": 8.6221, "y": 48.547, "baseline": 49.9145}, "f551_transit_bag": {"y": 29.3447, "h": 1.5385, "baseline": 30.5413}, "f551_actual_bag": {"y": 29.3447, "h": 1.5385, "baseline": 30.5413}, "f551_transit_cargo": {"y": 31.1681, "h": 1.4815, "baseline": 32.3077}, "f551_actual_cargo": {"y": 31.1681, "h": 1.4815, "baseline": 32.3077}, "f551_transit_mail": {"y": 32.8775, "h": 1.5385, "baseline": 34.0741}, "f551_actual_mail": {"y": 32.8775, "h": 1.5385, "baseline": 34.0741}};
  for (const f of CXR_FORM_LAYOUTS["fsags55.1"] || [])
    if (FIT_551[f.id]) {
      Object.assign(f, FIT_551[f.id], { baselineSource: "printed-line" });
      // Ô giờ: formFields() đặt chân chữ ở GIỮA ô (+0.32 cỡ chữ) → dời ô để chân chữ rơi đúng trên gạch.
      if (/time/i.test(f.type)) f.y = +(f.baseline - f.h / 2 - ((12.8 / 794) * 1241 * 0.32) / 1755 * 100).toFixed(4);
    }
  // 55.1 chữ ký + Full name: ô ký = khoảng trống giữa tiêu đề và dòng "Full name"; họ tên nằm trên dòng chấm
  // NGAY SAU chữ "Full name:" (trước đây đè lên chữ in sẵn). Đo từ ảnh mẫu trang 2.
  const SIG_551 = {"f551_engineerSig": {"x": 7.4134, "w": 31.4263, "y": 87.1225, "h": 4.7863}, "f551_loadingStaffSig": {"x": 60.274, "w": 31.9098, "y": 85.755, "h": 6.154}, "f551_engineerName": {"x": 15.8743, "w": 21.8372, "y": 91.396, "h": 1.7094, "baseline": 92.8775, "align": "center"}, "f551_loadingStaffName": {"x": 68.7349, "w": 23.4488, "y": 91.396, "h": 1.7094, "baseline": 92.8775, "align": "center"}};
  for (const f of CXR_FORM_LAYOUTS["fsags55.1"] || []) if (SIG_551[f.id]) Object.assign(f, SIG_551[f.id], { baselineSource: "printed-line" });

  // 42.3: ô ARR Delay No/Yes bị khai báo "displayCheck" (thành ô chữ, không tick được) → đổi thành ô tick thường.
  const DELAY_BOX_423 = { arrDelayNo: { x: 19.42, y: 58.06, w: 1.69, h: 1.2 }, arrDelayYes: { x: 26.27, y: 58.06, w: 1.69, h: 1.2 } };
  for (const f of CXR_FORM_LAYOUTS["fsags42.3"] || []) {
    if (f.type === "displayCheck") f.type = "check";
    if (DELAY_BOX_423[f.id]) Object.assign(f, DELAY_BOX_423[f.id]);
  }
  if (window.CXR_FOCUS_BOUNDS?.["fsags42.3"]) for (const id of Object.keys(DELAY_BOX_423)) delete window.CXR_FOCUS_BOUNDS["fsags42.3"][id];
  // 55.1: thu ô nhập vào đúng khoảng giữa các nhãn in sẵn để chữ không đè lên nhãn.
  const FIX_551 = {
    f551_acType: { x: 15.23, w: 7.8 }, f551_etd: { x: 46.5, w: 4.11 }, f551_atd2: { x: 62.61, w: 6.04 },
    f551_depMail: { x: 52.46, w: 6.93 }, f551_belt1: { x: 18.37, w: 6.93 }
  };
  for (const f of CXR_FORM_LAYOUTS["fsags55.1"] || []) if (FIX_551[f.id]) Object.assign(f, FIX_551[f.id]);
  // BBBT: chữ ở ô Duty (dòng 1) lùi sang phải một chút cho khỏi đè lên chữ "(Nhiệm vụ)".
  for (const f of CXR_FORM_LAYOUTS.bbbt || []) if (f.id === "bbbtDuty1") { f.x = 64.06; f.w = 22.97; } // cùng khung với Duty 2/3 → chữ nằm giữa phần chấm sau "(Nhiệm vụ)"
  // ---- BBBT trang 2: tải ảnh lên ----
  const PHOTO_POS = Array.from({ length: 12 }, () => [8.06, 15.67]);
  if (CXR_FORM_LAYOUTS.bbbt && !CXR_FORM_LAYOUTS.bbbt.some((f) => f.id === "bbbtPhoto1"))
    PHOTO_POS.forEach(([x, y], i) =>
      CXR_FORM_LAYOUTS.bbbt.push({ id: "bbbtPhoto" + (i + 1), label: "Ảnh " + (i + 1), page: 1, x, y, w: 41.1, h: 25.64, type: "signature", multiline: false, font: 12, align: "center", refWidth: 1241, refHeight: 1755 }),
    );
  function shrinkPhoto(file) {
    // Dùng FileReader + data: URL (blob: URL bị chặn trong WebView offline).
    return new Promise((ok, bad) => {
      const r = new FileReader();
      r.onerror = () => bad(Error("Không đọc được ảnh"));
      r.onload = () => {
        const img = new Image();
        img.onload = () => {
          const k = Math.min(1, 1280 / Math.max(img.naturalWidth, img.naturalHeight)),
            c = document.createElement("canvas");
          c.width = Math.round(img.naturalWidth * k);
          c.height = Math.round(img.naturalHeight * k);
          const x = c.getContext("2d");
          x.fillStyle = "#fff";
          x.fillRect(0, 0, c.width, c.height);
          x.drawImage(img, 0, 0, c.width, c.height);
          ok(c.toDataURL("image/jpeg", 0.8));
        };
        img.onerror = () => bad(Error("Không đọc được ảnh (định dạng không hỗ trợ)"));
        img.src = r.result;
      };
      r.readAsDataURL(file);
    });
  }
  const oldOpenFieldEntry = openFieldEntry;
  const PHOTO_IDS = Array.from({ length: 12 }, (_, i) => "bbbtPhoto" + (i + 1));
  const photoFieldList = () => (CXR_FORM_LAYOUTS.bbbt || []).filter((f) => /^bbbtPhoto\d+$/.test(f.id));
  const photoVals = () => {
    const v = active()?.values?.bbbt || {};
    return PHOTO_IDS.map((id) => (typeof v[id] === "string" && v[id].startsWith("data:image") ? v[id] : ""));
  };
  // Bố cục tự gọn theo số ảnh: ảnh đã có + 1 ô "+" để thêm.
  function photoRects(m) {
    const X = 8.06, Y = 15.67, W = 83.84, H = 78.8, G = 1.6;
    const [cols, rows] = m <= 1 ? [1, 1] : m === 2 ? [1, 2] : m <= 4 ? [2, 2] : m <= 6 ? [2, 3] : m <= 8 ? [2, 4] : m <= 9 ? [3, 3] : [3, 4];
    const w = (W - G * (cols - 1)) / cols, h = (H - G * (rows - 1)) / rows;
    return Array.from({ length: m }, (_, i) => ({ x: X + (i % cols) * (w + G), y: Y + Math.floor(i / cols) * (h + G), w, h }));
  }
  function arrangePhotos(list) {
    const vals = photoVals(), filled = vals.map((v, i) => (v ? i : -1)).filter((i) => i >= 0);
    const firstEmpty = vals.findIndex((v) => !v);
    const order = [...filled, ...(firstEmpty >= 0 ? [firstEmpty] : [])];
    const rects = photoRects(order.length);
    for (const f of list) {
      const k = PHOTO_IDS.indexOf(f.id);
      if (k < 0) continue;
      const p = order.indexOf(k);
      if (p < 0) Object.assign(f, { w: 0, h: 0 });
      else Object.assign(f, rects[p]);
    }
  }
  // Một ô input luôn nằm trong DOM (input rời khỏi DOM có thể bị WebView huỷ trước khi chọn xong).
  let photoInput = document.getElementById("photoPick");
  if (!photoInput) {
    photoInput = document.createElement("input");
    photoInput.type = "file";
    photoInput.id = "photoPick";
    photoInput.accept = "image/*";
    photoInput.multiple = true;
    photoInput.style.cssText = "position:fixed;left:-9999px;top:0;width:1px;height:1px;opacity:0";
    document.body.appendChild(photoInput);
  }
  let photoTarget = null;
  let photoBusy = false;
  async function applyPhotos(queue) {
    const target = photoTarget;
    if (!queue.length || !target || photoBusy) return;
    photoBusy = true;
    try {
      const fields = photoFieldList(), vals = photoVals();
      if (target.replace) {
        vals[PHOTO_IDS.indexOf(target.id)] = queue[0];
      } else {
        const room = vals.filter((v) => !v).length;
        for (const q of queue.slice(0, room)) vals[vals.findIndex((v) => !v)] = q;
        if (queue.length > room) notice("Chỉ nhận tối đa 12 ảnh");
      }
      const before = photoVals();
      for (let i = 0; i < PHOTO_IDS.length; i++) if (vals[i] !== before[i]) await commitEntry(fields[i], vals[i]);
      notice("Đã thêm ảnh");
    } catch (err) {
      notice("Lỗi ảnh: " + (err && err.message ? err.message : err));
    } finally {
      photoBusy = false;
      try { window.__bbbtQuickRefresh && window.__bbbtQuickRefresh(); } catch (e) {}
    }
  }
  // APK: Java đọc + thu nhỏ ảnh rồi gọi hàm này.
  window.CXRPhotosIn = (arr) => applyPhotos(Array.isArray(arr) ? arr : []);
  const onPhotoPicked = async () => {
    const files = [...(photoInput.files || [])];
    if (!files.length || !photoTarget) return;
    notice("Đã chọn " + files.length + " ảnh · đang đọc…");
    try {
      const queue = [];
      for (const f of files) queue.push(await shrinkPhoto(f));
      await applyPhotos(queue);
    } catch (err) {
      notice("Lỗi ảnh: " + (err && err.message ? err.message : err));
    } finally {
      try { photoInput.value = ""; } catch (e) {}
    }
  };
  photoInput.addEventListener("change", onPhotoPicked);
  function pickPhotos(target) {
    photoTarget = target;
    const br = window.CXRAndroid;
    if (br && typeof br.pickPhotos === "function") {
      const room = PHOTO_IDS.length - photoVals().filter(Boolean).length;
      return br.pickPhotos(target.replace ? 1 : Math.max(1, room));
    }
    photoInput.click();
  }
  function openPhotoSheet(id) {
    let d = document.getElementById("photoSheet");
    if (!d) {
      d = document.createElement("dialog");
      d.id = "photoSheet";
      d.className = "m3-sheet";
      document.body.appendChild(d);
    }
    const field = photoFieldList().find((x) => x.id === id);
    d.innerHTML = `<div class="sheet-handle"></div><h2>${escape(field.label)}</h2><div class="sheet-actions"><button type="button" class="sheet-btn primary-tonal" data-ph="swap"><span><b>Đổi ảnh</b><small>Chọn ảnh khác thay vào đây</small></span></button><button type="button" class="sheet-btn" data-ph="del"><span><b>Xóa ảnh</b><small>Các ảnh sau tự dồn lên</small></span></button></div><div class="dialog-actions"><button type="button" class="text-btn" data-ph="x">Đóng</button></div>`;
    d.onclick = async (e) => {
      const b = e.target.closest("[data-ph]");
      if (!b) return;
      d.close();
      if (b.dataset.ph === "swap") pickPhotos({ id, replace: true });
      if (b.dataset.ph === "del") {
        try {
          const vals = photoVals(), fields = photoFieldList(), before = vals.slice();
          vals.splice(PHOTO_IDS.indexOf(id), 1);
          vals.push("");
          for (let i = 0; i < PHOTO_IDS.length; i++) if (vals[i] !== before[i]) await commitEntry(fields[i], vals[i]);
        } catch (err) {
          notice(err.message || "Không xóa được ảnh");
        }
      }
    };
    d.showModal();
  }
  window.openFieldEntry = function (id) {
    if (/^bbbtPhoto\d+$/.test(id)) {
      if (!canEdit(active())) return notice("HỒ SƠ NÀY CHỈ ĐƯỢC XEM");
      if (photoVals()[PHOTO_IDS.indexOf(id)]) return openPhotoSheet(id);
      return pickPhotos({ id, replace: false });
    }
    return oldOpenFieldEntry.apply(this, arguments);
  };
  // 55.1: số/chữ ngắn nhập vào canh GIỮA ô (trừ ô ghi chú, nhận xét, lý do, briefing, họ tên, hàng đặc biệt).
  const KEEP_LEFT_551 = /^f551_(handlingNotes|airlineComment|reasonText|briefing|engineerName|loadingStaffName|arrSpecial|depSpecial)$/;
  for (const f of CXR_FORM_LAYOUTS["fsags55.1"] || [])
    if (!f.multiline && f.type !== "check" && f.type !== "signature" && !KEEP_LEFT_551.test(f.id)) f.align = "center";
  // 55.1 bảng giờ tách "/": Enter đi trái → phải, xong ô phải thì XUỐNG HÀNG (ô trái cùng cột), không sang Remark.
  const SPLIT_ROWS_551 = [
    ["inFC", "inY", "inCargo"],
    ["outCargoMailSide", "outCargoULD", "outBagULD"],
  ];
  const oldKeyField = keyboardFormField;
  keyboardFormField = function (field, key, direction = 1) {
    const m = templateId === "fsags55.1" && key === "Enter" && direction === 1 && field.id.match(/^f551_([A-Za-z]+?)(Planned|Actual)End$/);
    if (m) {
      const rows = SPLIT_ROWS_551.find((r) => r.includes(m[1]));
      const nextRow = rows && rows[rows.indexOf(m[1]) + 1];
      const target = nextRow && formFields().find((x) => x.id === "f551_" + nextRow + m[2]);
      if (target) return target;
    }
    return oldKeyField(field, key, direction);
  };
  // Bàn phím Android: nút "Tiếp" có thể tự nhảy sang ô kế trong DOM (Remark) mà không gửi phím Enter.
  // → nếu rời ô phải (sau "/") sang ô khác mà KHÔNG phải do chạm tay, chuyển về ô trái hàng dưới.
  let lastTap = 0,
    redirecting = false;
  document.addEventListener("pointerdown", () => (lastTap = Date.now()), true);
  document.addEventListener(
    "focusin",
    (e) => {
      const from = e.relatedTarget?.closest?.("[data-field]")?.dataset.field,
        to = e.target.closest?.("[data-field]")?.dataset.field;
      if (redirecting || !from || !to || from === to || Date.now() - lastTap < 600) return;
      const f = formFields().find((x) => x.id === from);
      if (!f) return;
      const target = keyboardFormField(f, "Enter", 1);
      if (!target || target.id === to || !(/(Planned|Actual)End$|^(f421_)?b[123](ADL|CHD|INF|TotalBags)$/.test(from) || templateId === "vzramp")) return;
      const el = document.querySelector(`[data-field="${target.id}"] .paper-input`);
      if (!el) return;
      setTimeout(() => {
        redirecting = true; // chính lần chuyển ô này không được xử lý lại (tránh nhảy dây chuyền)
        el.focus({ preventScroll: true });
        el.scrollIntoView({ block: "center" });
        el.select?.();
        redirecting = false;
      }, 0);
    },
    true,
  );
  // 42.3 / 42.1 "Total Bags" (The 1st/2nd/3rd): chữ canh giữa ô kẻ (trước đây nằm đè đường kẻ dưới).
  const TOTALBAGS_FIX = {"fsags42.3": {"b1TotalBags": {"x": 52.78, "w": 13.618, "y": 78.2336, "h": 2.849, "baseline": 80.057, "align": "center"}, "b2TotalBags": {"x": 67.1233, "w": 13.5375, "y": 78.2336, "h": 2.849, "baseline": 80.057, "align": "center"}, "b3TotalBags": {"x": 81.386, "w": 14.7462, "y": 78.2336, "h": 2.849, "baseline": 80.057, "align": "center"}}, "fsags42.1": {"f421_b1TotalBags": {"x": 52.78, "w": 13.618, "y": 72.0798, "h": 2.906, "baseline": 73.9316, "align": "center"}, "f421_b2TotalBags": {"x": 67.1233, "w": 13.5375, "y": 72.0798, "h": 2.906, "baseline": 73.9316, "align": "center"}, "f421_b3TotalBags": {"x": 81.386, "w": 14.7462, "y": 72.0798, "h": 2.906, "baseline": 73.9316, "align": "center"}}};
  for (const [tpl, fields] of Object.entries(TOTALBAGS_FIX))
    for (const f of CXR_FORM_LAYOUTS[tpl] || []) if (fields[f.id]) Object.assign(f, fields[f.id], { baselineSource: "printed-line" });
  // Ô ADL / CHD / INF (The 1st/2nd/3rd): Enter xuống dòng trong khung ADL → CHD → INF → Total Bags, hết khung sang khung kế tiếp.
  const oldKeyField2 = keyboardFormField;
  keyboardFormField = function (field, key, direction = 1) {
    const m = key === "Enter" && direction === 1 && field.id.match(/^(f421_)?b([123])(ADL|CHD|INF|TotalBags)$/);
    if (m) {
      const pre = m[1] || "", n = +m[2];
      // ADL → CHD → INF → Total Bags (cùng khung) → khung kế tiếp
      const nextId = m[3] === "ADL" ? `${pre}b${n}CHD` : m[3] === "CHD" ? `${pre}b${n}INF` : m[3] === "INF" ? `${pre}b${n}TotalBags` : n < 3 ? `${pre}b${n + 1}ADL` : null;
      const target = nextId && formFields().find((x) => x.id === nextId);
      if (target) return target;
    }
    return oldKeyField2(field, key, direction);
  };
  // VZ Ramp: nút "Tiếp" đi theo từng khung lớn — hết khung mới xuống khung dưới; hết cột trái (Arrival) mới sang cột phải (Departure).
  const VZ_ORDER = [
    // Đầu trang (ngang cả 2 cột)
    "vzFlight", "vzRegn", "vzStation", "vzDate", "vzRouting", "vzParking", "vzSta", "vzEta", "vzAta", "vzStd", "vzEtd", "vzAtd",
    // Cột trái — Arrival
    "vzArrCoord", "vzArrPax", "vzArrBag", "vzArrBagIn", "vzArrCargo", "vzArrCargoIn",
    "vz_bu_start", "vz_bu_finish", "vz_bu_first", "vz_bu_firstTr", "vz_bu_last", "vz_bu_lastTr", "vz_bu_cart",
    "vz_cu_start", "vz_cu_finish", "vz_cu_first", "vz_cu_firstTr", "vz_cu_last", "vz_cu_lastTr", "vz_cu_cart",
    "vzEq1Total", "vzEq1Time", "vzEq2Total", "vzEq2Time", "vzEq3Total", "vzEq3Time", "vzFodTime",
    "vzIrreg",
    "vzInsFwdTime", "vzInsFwdNetTime", "vzInsFwdResTime", "vzInsFwdPlacTime", "vzInsAftTime", "vzInsAftNetTime", "vzInsAftResTime", "vzInsAftPlacTime",
    "vzInsLimitTime", "vzInsNoDmgTime", "vzInsDmgChk", "vzInsDmgTime",
    // Cột phải — Departure
    "vzDepCoord", "vzFinalCargo", "vzCrewArrive",
    "vz_bl_start", "vz_bl_finish", "vz_bl_first", "vz_bl_firstTr", "vz_bl_last", "vz_bl_lastTr", "vz_bl_cart",
    "vz_cl_start", "vz_cl_finish", "vz_cl_first", "vz_cl_firstTr", "vz_cl_last", "vz_cl_lastTr", "vz_cl_cart", "vz_cl_docs",
    "vzFinPax", "vzCheckinClosed", "vzAdult", "vzChild", "vzInfant", "vzZone0A", "vzZone0B", "vzZone0C", "vzBagPsa", "vzBagActual",
    "vzOffStandby", "vzOffConfirm", "vzOffPax", "vzOffBagW", "vzOffTag", "vzOffTractor", "vzOffTime",
    "vzLirPresent", "vzLirComplete", "vzRefStart", "vzRefComplete", "vzBoardComplete", "vzDoorComplete", "vzCargoClosed", "vzPushback",
    "vzWaterStart", "vzWaterComplete", "vzLavStart", "vzLavComplete", "vzBrakeStart", "vzBrakeComplete",
    "vzGpuStart", "vzGpuComplete", "vzAsuStart", "vzAsuComplete", "vzAcuStart", "vzAcuComplete",
    "vzName", "vzStaffId",
  ];
  const oldKeyField3 = keyboardFormField;
  keyboardFormField = function (field, key, direction = 1) {
    const i = templateId === "vzramp" && key === "Enter" ? VZ_ORDER.indexOf(field.id) : -1;
    if (i >= 0) {
      const list = formFields();
      for (let j = i + direction; j >= 0 && j < VZ_ORDER.length; j += direction) {
        const t = list.find((x) => x.id === VZ_ORDER[j] && !x.hidden);
        if (t) return t;
      }
      return null;
    }
    return oldKeyField3(field, key, direction);
  };
  // 42.3 bảng Offloaded bag trang 2: ULD No + ULD Position là MỘT cột trên mẫu → ô ULD No phủ cả cột, chữ canh giữa;
  // ô Position ẩn (không còn dùng). Toạ độ đo từ đường kẻ cột/hàng của ảnh mẫu.
  const ULD_FIX = {"bag0uldNo": {"x": 52.78, "w": 8.7027, "y": 63.8177, "h": 2.3932, "baseline": 65.4701, "align": "center"}, "bag0uldPos": {"hidden": true}, "bag1uldNo": {"x": 52.78, "w": 8.7027, "y": 66.5527, "h": 2.4501, "baseline": 68.2336, "align": "center"}, "bag1uldPos": {"hidden": true}, "bag2uldNo": {"x": 52.78, "w": 8.7027, "y": 69.3447, "h": 2.3932, "baseline": 70.9972, "align": "center"}, "bag2uldPos": {"hidden": true}, "bag3uldNo": {"x": 52.78, "w": 8.7027, "y": 72.0798, "h": 2.3932, "baseline": 73.7322, "align": "center"}, "bag3uldPos": {"hidden": true}, "bag4uldNo": {"x": 52.78, "w": 8.7027, "y": 74.8148, "h": 2.4501, "baseline": 76.4957, "align": "center"}, "bag4uldPos": {"hidden": true}, "bag5uldNo": {"x": 52.78, "w": 8.7027, "y": 77.6068, "h": 2.3932, "baseline": 79.2593, "align": "center"}, "bag5uldPos": {"hidden": true}};
  for (const f of CXR_FORM_LAYOUTS["fsags42.3"] || []) if (ULD_FIX[f.id]) Object.assign(f, ULD_FIX[f.id], ULD_FIX[f.id].hidden ? {} : { baselineSource: "field-box" });

  // ---------- Căn chữ đúng dòng chấm (đo từ ảnh mẫu, đơn vị px của ảnh gốc) ----------
  // Ô nhiều dòng: [dòng chấm đầu tiên, khoảng cách dòng, số dòng] → chữ nằm trên dòng chấm, xuống dòng đúng dòng kế.
  const DOT_LINE_FIX = {
    "fsags42.3": { continuation: [217, 26.25, 5], airComments: [375, 26.4, 6] },
    "fsags42.1": { f421_continuation: [243, 26.4, 6], f421_depRemarks: [1541, 26.3, 4], f421_arrRemarks: [929, 26, 2] },
    fsags09: { f09_briefingContent: [990, 35, 3], f09_handlingNotes: [1025, 35, 7], f09_repComments: [1305, 35, 6] },
    "fsags55.1": { f551_handlingNotes: [1120, 39.6, 5], f551_airlineComment: [1369, 39, 3] },
    bbbt: { bbbtComment: [1434, 29.5, 2] },
  };
  // Ô đơn lẻ đặt sai chỗ: baseline/x/w tính theo px ảnh gốc.
  const DOT_POINT_FIX = {
    "fsags55.1": {
      f551_outCargoMailSideRemark: { baselinePx: 440 }, // đang đè lên tiêu đề "Remark"
      f551_reasonText: { xPx: 632, baselinePx: 1041 }, // lý do Others: viết trên dòng chấm sau "Others □:", không rơi xuống tiêu đề III
    },
    // Vietravel: các ô có gạch dưới → chữ nằm ngay trên gạch, cả hàng thẳng nhau (số = hàng px của gạch dưới).
    vu: Object.assign(Object.fromEntries(Object.entries({ flightNo: 130, date: 130, regn: 178, crew: 179, zone0: 429, zone1: 429, zone2: 429, zone3: 429, zone4: 429, paxJ: 473, paxY: 473, totalPax: 517, totalDeadload: 753, hold1bag: 805, hold1cargo: 805, hold1eic: 805, hold1total: 804, hold2bag: 857, hold2cargo: 856, hold2eic: 856, hold2total: 856, hold3bag: 908, hold3cargo: 908, hold3eic: 908, hold3total: 907, hold4bag: 958, hold4cargo: 958, hold4eic: 957, hold4total: 957, hold5bag: 1010, hold5cargo: 1009, hold5eic: 1009, hold5total: 1008, receivedBy: 1057, prepareBy: 1059 }).map(([k, y]) => [k, { baselinePx: y - 2 }])), {
      route: { align: "left", baselinePx: 128 }, // SECTOR có dấu "/" in sẵn ở giữa → viết từ đầu dòng, không đè lên "/"
    }),
    "fsags42.1": { f421_othersTop: { align: "center" } }, // "Others:" — N/A không dính sát chữ in sẵn
    fsags09: { f09_supA5: { baselinePx: 1273 }, f09_supA5_2: { baselinePx: 1273 } }, // hàng C3 bị tụt xuống đường kẻ
    // VZ Ramp: NAME / STAFF ID — chân chữ thẳng hàng với chân nhãn in sẵn "NAME:" / "STAFF ID:" (px 1663; app tự nâng 1px).
    vzramp: { vzName: { baselinePx: 1664 }, vzStaffId: { baselinePx: 1664 } },
    // "Ưu tiên……": ghi N/A trên phần chấm, sau chữ "Ưu tiên" (không đè lên nhãn in sẵn)
    fsags208: Object.fromEntries([450, 633, 815, 995, 1172].map((dx, i) => [`f208_priority${i + 1}`, { xPx: dx + 2, baselinePx: 377 }])),
  };
  for (const [tid, fixes] of Object.entries(DOT_LINE_FIX))
    for (const f of CXR_FORM_LAYOUTS[tid] || []) {
      const fx = fixes[f.id];
      if (!fx) continue;
      const H = f.refHeight || 1755,
        cap = ((f.font || 12.8) / 794) * (f.refWidth || 1241) * 0.9,
        [first, step, n] = fx,
        bottom = first + step * (n - 1) + 6;
      const top = Math.min((f.y / 100) * H, first - 1 - cap);
      Object.assign(f, { y: (top / H) * 100, h: ((Math.max(bottom, ((f.y + f.h) / 100) * H) - top) / H) * 100, baseline: ((first - 1) / H) * 100, lineStep: (step / H) * 100, lines: n, baselineSource: "printed-line" });
    }
  for (const [tid, fixes] of Object.entries(DOT_POINT_FIX))
    for (const f of CXR_FORM_LAYOUTS[tid] || []) {
      const fx = fixes[f.id];
      if (!fx) continue;
      const W = f.refWidth || 1241,
        H = f.refHeight || 1755;
      if (fx.baselinePx !== undefined) Object.assign(f, { baseline: (fx.baselinePx / H) * 100, baselineSource: "printed-line" });
      if (fx.align) f.align = fx.align;
      if (fx.xPx !== undefined) {
        const right = f.x + f.w;
        Object.assign(f, { x: (fx.xPx / W) * 100, w: right - (fx.xPx / W) * 100, align: "left" });
      }
    }
  // Remarks / Others / Special information (42.1, 42.3) + DEP Delay "due to": chữ gõ tay bắt đầu ngay sau nhãn in sẵn,
  // chân chữ chạm mép trên hàng chấm (khoảng cách 0). [x bắt đầu, hàng chấm, (x cuối = sát nhãn kế tiếp)] theo px ảnh gốc.
  const TYPED_SPOT = {"fsags42.1": {"f421_topWCHR": [357, 407, 459], "f421_topUM": [505, 407, 617], "f421_topINAD": [684, 407, 772], "f421_topSTCH": [840, 407, 946], "f421_topVIP": [993, 407, 1137], "f421_othersTop": [156, 433], "f421_othersTop2": [90, 459], "f421_arrRemarks": [175, 929], "f421_bottomWCHR": [357, 1488, 453], "f421_bottomUM": [499, 1488, 594], "f421_bottomINAD": [661, 1488, 732], "f421_bottomSTCH": [800, 1488, 883], "f421_bottomVIP": [930, 1488, 1074], "f421_depRemarks": [175, 1541], "f421_depDelayReason": [611, 1515], "f421_arrDelayMins": [421, 902]}, "fsags42.3": {"topWCHR": [357, 514, 448], "topUM": [493, 514, 594], "topINAD": [661, 514, 738], "topSTCH": [805, 514, 900], "topVIP": [947, 514, 1080], "othersTop": [156, 540], "arrRemarks": [176, 1060], "bottomWCHR": [357, 1596, 442], "bottomUM": [488, 1596, 571], "bottomINAD": [638, 1596, 698], "bottomSTCH": [765, 1596, 837], "bottomVIP": [884, 1596, 1017], "depDelayReason": [598, 1622], "depRemarks": [175, 1649], "arrDelayMins": [421, 1034, 491]}};
  for (const [tid, spots] of Object.entries(TYPED_SPOT))
    for (const f of CXR_FORM_LAYOUTS[tid] || []) {
      const sp = spots[f.id];
      if (!sp) continue;
      const W = f.refWidth || 1241,
        H = f.refHeight || 1755,
        right = sp[2] ? (sp[2] / W) * 100 : f.x + f.w,
        nx = (sp[0] / W) * 100;
      Object.assign(f, { x: nx, w: right - nx, align: "left", baseline: (sp[1] / H) * 100, baselineSource: "printed-line" });
    }
  // Ô nằm trong ô kẻ của bảng: khung nhập khớp đúng ô kẻ (trước đây lệch trái/lệch lên vài px → khung xanh lệch).
  // [trái, trên, phải, dưới] = mép trong ô kẻ (px ảnh gốc), đo bằng tools dò đường kẻ.
  const CELL_SNAP = {"fsags55.1": {"f551_actual_bag": [617, 516, 1143, 542], "f551_actual_cargo": [617, 548, 1143, 573], "f551_actual_mail": [617, 578, 1143, 604], "f551_outCargoMailSideRemark": [1002, 424, 1157, 447], "f551_outCargoULDRemark": [1002, 452, 1157, 474], "f551_outBagULDRemark": [1002, 479, 1157, 501], "f551_confirmPlannerRemark": [1002, 506, 1157, 528], "f551_confirmBagSectionRemark": [1002, 534, 1157, 556], "f551_cargoDoorsClosedRemark": [1002, 561, 1157, 583], "f551_offDest1": [89, 738, 159, 780], "f551_offPcs1": [166, 738, 277, 780], "f551_offTag1": [284, 738, 557, 780], "f551_offNotified1": [565, 738, 661, 780], "f551_offUld1": [669, 738, 839, 780], "f551_offCompleted1": [846, 738, 972, 780], "f551_offReloadTime1": [979, 738, 1075, 780], "f551_offReloadPos1": [1082, 738, 1152, 780], "f551_offDest2": [89, 785, 159, 827], "f551_offPcs2": [166, 785, 277, 827], "f551_offTag2": [284, 785, 557, 827], "f551_offNotified2": [565, 785, 661, 827], "f551_offUld2": [669, 785, 839, 827], "f551_offCompleted2": [846, 785, 972, 827], "f551_offReloadTime2": [979, 785, 1075, 827], "f551_offReloadPos2": [1082, 785, 1152, 827], "f551_offDest3": [89, 832, 159, 874], "f551_offPcs3": [166, 832, 277, 874], "f551_offTag3": [284, 832, 557, 874], "f551_offNotified3": [565, 832, 661, 874], "f551_offUld3": [669, 832, 839, 874], "f551_offCompleted3": [846, 832, 972, 874], "f551_offReloadTime3": [979, 832, 1075, 874], "f551_offReloadPos3": [1082, 832, 1152, 874], "f551_offDest4": [89, 879, 159, 922], "f551_offPcs4": [166, 879, 277, 922], "f551_offTag4": [284, 879, 557, 922], "f551_offNotified4": [565, 879, 661, 922], "f551_offUld4": [669, 879, 839, 922], "f551_offCompleted4": [846, 879, 972, 922], "f551_offReloadTime4": [979, 879, 1075, 922], "f551_offReloadPos4": [1082, 879, 1152, 922], "f551_offDest5": [89, 927, 159, 969], "f551_offPcs5": [166, 927, 277, 969], "f551_offTag5": [284, 927, 557, 969], "f551_offNotified5": [565, 927, 661, 969], "f551_offUld5": [669, 927, 839, 969], "f551_offCompleted5": [846, 927, 972, 969], "f551_offReloadTime5": [979, 927, 1075, 969], "f551_offReloadPos5": [1082, 927, 1152, 969]}, "fsags42.3": {"offloadBagStart": [1024, 908, 1105, 930], "offloadBagFinish": [1112, 908, 1194, 930], "offloadCargoStart": [1024, 935, 1105, 957], "offloadCargoFinish": [1112, 935, 1194, 957], "bag0notified": [509, 1120, 649, 1163], "bag1notified": [509, 1168, 649, 1212], "bag2notified": [509, 1217, 649, 1260], "bag3notified": [509, 1265, 649, 1308], "bag4notified": [509, 1313, 649, 1357], "bag5notified": [509, 1362, 649, 1405]}};
  for (const [tid, cells] of Object.entries(CELL_SNAP))
    for (const f of CXR_FORM_LAYOUTS[tid] || []) {
      const c = cells[f.id];
      if (!c) continue;
      const W = f.refWidth || 1241,
        H = f.refHeight || 1755,
        fpx = ((f.font || 12.8) / 794) * W;
      const y = (c[1] / H) * 100,
        h = ((c[3] - c[1]) / H) * 100;
      Object.assign(f, { x: (c[0] / W) * 100, w: ((c[2] - c[0]) / W) * 100, y, h });
      // Chữ nằm giữa ô theo chiều dọc (ô giờ được formFields tự canh giữa ô).
      if (!/time/i.test(f.type)) Object.assign(f, { baseline: y + h / 2 + ((fpx * 0.32) / H) * 100, baselineSource: "field-box" });
      if (window.CXR_FOCUS_BOUNDS?.[tid]) delete window.CXR_FOCUS_BOUNDS[tid][f.id];
    }
  // 55.1 bảng OFFLOADED BAG chỉ có 5 hàng in sẵn; "hàng 6" nằm đè lên dòng OFFLOADED CARGO → ẩn.
  for (const f of CXR_FORM_LAYOUTS["fsags55.1"] || []) if (/^f551_off[A-Za-z]+6$/.test(f.id)) f.hidden = true;
  // Số dòng tối đa của ô nhiều dòng có lineStep (khớp cách renderWritingText tính).
  function fieldLineCapacity(f) {
    if (!f?.multiline || !f.lineStep) return 0;
    if (f.lines) return f.lines;
    const base = f.baseline !== undefined ? f.baseline - f.y : f.h * 0.72;
    return Math.max(1, Math.floor((f.h - base) / f.lineStep) + 1);
  }
  // Bấm Tiếp/Enter trong ô nhiều dòng: xuống dòng chấm kế tiếp; hết dòng mới sang ô sau.
  document.addEventListener(
    "keydown",
    (e) => {
      const t = e.target;
      if (e.key !== "Enter" || e.shiftKey || e.isComposing || !t?.matches?.("textarea.paper-input")) return;
      const id = t.closest("[data-field]")?.dataset.field,
        f = formFields().find((x) => x.id === id),
        cap = fieldLineCapacity(f);
      if (!cap) return;
      const s0 = t.selectionStart ?? t.value.length,
        s1 = t.selectionEnd ?? s0;
      const after = t.value.slice(0, s0) + "\n" + t.value.slice(s1);
      if (after.split("\n").length > cap) return; // hết dòng → để app chuyển sang ô tiếp theo
      e.preventDefault();
      e.stopImmediatePropagation();
      t.setRangeText("\n", s0, s1, "end");
      t.dispatchEvent(new Event("input", { bubbles: true }));
    },
    true,
  );

  // ---------- Hộp tạo/sửa chuyến: Chuyến đến / Chuyến đi + nút cố định ----------
  // Số hiệu lưu dạng "ĐẾN/ĐI" (vd VJ123/VJ124) giống ô FLT No trên mẫu.
  const splitFlight = (v) => {
    const [a = "", d = ""] = String(v || "").split("/");
    return [a.trim(), d.trim()];
  };
  // Tên ô như trên form FSAGS; DATE lên đầu. (Sửa trực tiếp mảng flightKeys của app.js:
  // dùng chung cho hộp tạo/sửa, tab Thông tin và lúc lưu → khóa dữ liệu giữ nguyên.)
  (() => {
    const label = { date: "DATE", flight: "FLT No", route: "ROUTE", reg: "REGN", acType: "AC TYPE", stand: "BAY" };
    const order = ["date", "flight", "route", "acType", "reg", "stand"];
    const ai = flightKeys.findIndex((r) => r[0] === "airline"); // bỏ ô AIRLINE, thay bằng AC TYPE
    if (ai >= 0) flightKeys.splice(ai, 1, ["acType", "AC TYPE", "text"]);
    const label2 = { pax: "ARR PAX TTL", bags: "Y BAG", cargo: "ARR CARGO" };
    if (!flightKeys.some((r) => r[0] === "cbag")) {
      const bi = flightKeys.findIndex((r) => r[0] === "bags");
      flightKeys.splice(bi + 1, 0, ["cbag", "C BAG", "number"]); // Priority Bag
    }
    Object.keys(label2).forEach((k) => { const r = flightKeys.find((x) => x[0] === k); if (r) r[1] = label2[k]; });
    const rows = flightKeys.map((r) => (label[r[0]] ? [r[0], label[r[0]], ...r.slice(2)] : r));
    rows.sort((a, b) => {
      const ia = order.indexOf(a[0]), ib = order.indexOf(b[0]);
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
    });
    flightKeys.splice(0, flightKeys.length, ...rows);
  })();
  const oldEditor = openEditor;
  openEditor = function (f) {
    oldEditor(f);
    const form = $("flightForm"),
      orig = form?.elements.flight;
    if (!form || !orig || !$("flightDialog").open) return;
    const [arr, dep] = splitFlight(orig.value);
    const label = orig.closest("label");
    orig.type = "hidden";
    orig.required = false;
    const wrap = document.createElement("div");
    wrap.className = "flight-pair";
    wrap.innerHTML = `<span class="flight-pair-title">FLT No * <small>ARR / DEP</small></span><div class="flight-pair-row"><input name="flightArr" placeholder="ARR" autocapitalize="characters" autocomplete="off" aria-label="FLT No chuyến đến (ARR)"><span class="flight-slash">/</span><input name="flightDep" placeholder="DEP" autocapitalize="characters" autocomplete="off" aria-label="FLT No chuyến đi (DEP)"></div>`;
    label.replaceWith(wrap);
    wrap.appendChild(orig);
    const a = wrap.querySelector('[name="flightArr"]'),
      d = wrap.querySelector('[name="flightDep"]');
    a.value = arr;
    d.value = dep;
    const sync = () => {
      const x = a.value.trim().toUpperCase(),
        y = d.value.trim().toUpperCase();
      orig.value = x && y ? `${x}/${y}` : x || (y ? `/${y}` : "");
      a.setCustomValidity(orig.value ? "" : "Nhập FLT No chuyến đến (ARR) hoặc chuyến đi (DEP)");
    };
    a.oninput = d.oninput = sync;
    sync();
    // Thanh nút cố định ở đáy hộp (thay nút "Lưu hồ sơ" phải kéo xuống cuối)
    form.querySelector(":scope > button.primary")?.classList.add("legacy-submit");
    if (!form.querySelector(".dialog-footer")) {
      const foot = document.createElement("div");
      foot.className = "dialog-footer";
      foot.innerHTML = `<button type="button" class="footer-cancel">HỦY</button><button type="submit" class="primary footer-save">LƯU CHUYẾN</button>`;
      foot.querySelector(".footer-cancel").onclick = () => $("flightDialog").close();
      form.appendChild(foot);
    }
    // ROUTE chia 3 ô như trên form: [trước] / [CXR] / [sau]; mỗi ô tối đa 3 chữ cái, đủ 3 chữ tự nhảy ô sau.
    const rOrig = form.elements.route;
    if (rOrig && !form.querySelector(".route-trio")) {
      const parts = String(rOrig.value || "").split(/\s*(?:→|–|—|-|\/)\s*/);
      const rLabel = rOrig.closest("label");
      rOrig.type = "hidden";
      const trio = document.createElement("div");
      trio.className = "route-trio";
      trio.innerHTML = `<span class="flight-pair-title">ROUTE</span><div class="route-row">${[0, 1, 2]
        .map((i) =>
          i === 1
            ? // CXR là sân bay mặc định → ô giữa cố định, không nhận chạm/nhập, bỏ qua khi nhảy ô
              `<span class="flight-slash">/</span><input data-route="1" class="route-fixed" value="CXR" readonly tabindex="-1" aria-label="ROUTE: CXR (cố định)">`
            : `${i ? '<span class="flight-slash">/</span>' : ""}<input data-route="${i}" maxlength="3" inputmode="text" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="${["ĐI TỪ", "", "ĐẾN"][i]}" aria-label="ROUTE ${i ? "đến" : "đi từ"}">`,
        )
        .join("")}</div>`;
      rLabel.replaceWith(trio);
      trio.appendChild(rOrig);
      const all = [...trio.querySelectorAll("[data-route]")],
        boxes = all.filter((b) => !b.readOnly); // [đi từ, đến] — chỉ 2 ô nhập
      // Hồ sơ cũ dạng "SGN-CXR-HAN" → lấy phần 1 và 3; dạng 2 phần "SGN-HAN" → coi là đi từ / đến.
      const p = parts.filter((x, i) => !(parts.length === 3 && i === 1));
      boxes[0].value = (p[0] || "").toUpperCase().slice(0, 3);
      boxes[1].value = (p[1] || "").toUpperCase().slice(0, 3);
      const syncRoute = () => {
        const [x, y] = boxes.map((b) => b.value);
        rOrig.value = x || y ? `${x}-CXR-${y}`.replace(/-+$/, "") : "";
      };
      boxes.forEach((b, i) => {
        b.addEventListener("input", () => {
          const v = b.value.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 3);
          if (v !== b.value) b.value = v;
          syncRoute();
          if (v.length === 3 && boxes[i + 1]) {
            boxes[i + 1].focus();
            boxes[i + 1].select();
          }
        });
        b.addEventListener("keydown", (e) => {
          if (e.key === "Backspace" && !b.value && boxes[i - 1]) {
            e.preventDefault();
            boxes[i - 1].focus();
          }
        });
        b.addEventListener("focus", () => b.select());
      });
      syncRoute();
    }
    // Giờ STA/ETA/STD/ETD nhập như trên form: bàn phím số, gõ 0920 → 09:20 (tự thêm ":"),
    // đủ 4 số tự sang ô sau; có nút +0 +2 +3 +5 +10 (giờ hiện tại + N phút) ngay trên bàn phím.
    const foot = form.querySelector(".dialog-footer");
    let chips = foot.querySelector(".dlg-time-chips");
    if (!chips) {
      chips = document.createElement("div");
      chips.className = "dlg-time-chips";
      chips.hidden = true;
      chips.innerHTML = [0, 2, 3, 5, 10].map((n) => `<button type="button" data-dadd="${n}"><b>+${n}</b><small></small></button>`).join("");
      foot.prepend(chips);
      chips.addEventListener("pointerdown", (e) => e.preventDefault()); // giữ bàn phím, giữ ô đang nhập
      chips.addEventListener("click", (e) => {
        const b = e.target.closest("[data-dadd]"),
          t = document.activeElement;
        if (!b || !t?.classList.contains("time-text")) return;
        t.value = fmtHM(nowMin() + +b.dataset.dadd).replace(":", "");
        t.dispatchEvent(new Event("input", { bubbles: true }));
      });
    }
    const paintChips = () => {
      const now = nowMin();
      chips.querySelectorAll("[data-dadd]").forEach((b) => (b.querySelector("small").textContent = fmtHM(now + +b.dataset.dadd)));
    };
    const tNext = (t) => {
      const list = order(),
        n = list[list.indexOf(t) + 1];
      if (n) {
        n.focus();
        n.select?.();
      } else t.blur();
    };
    const tCheck = (t) => {
      const m = t.value.match(/^(\d{2}):(\d{2})$/);
      const ok = !t.value || (m && +m[1] < 24 && +m[2] < 60);
      t.setCustomValidity(ok ? "" : "Giờ không hợp lệ (00:00 – 23:59)");
      t.classList.toggle("time-bad", !ok);
      return ok;
    };
    ["sta", "ata", "std", "atd"]
      .map((n) => form.elements[n])
      .filter((t) => t && !t.classList.contains("time-text"))
      .forEach((t) => {
        const v = t.value;
        t.type = "text";
        t.value = v;
        t.classList.add("time-text");
        t.setAttribute("inputmode", "numeric");
        t.setAttribute("maxlength", "5");
        t.setAttribute("placeholder", "--:--");
        t.setAttribute("autocomplete", "off");
        t.addEventListener("input", () => {
          const d = t.value.replace(/\D/g, "").slice(0, 4);
          t.value = d.length > 2 ? d.slice(0, 2) + ":" + d.slice(2) : d;
          t.classList.remove("time-bad");
          if (d.length === 4 && tCheck(t)) tNext(t);
        });
        t.addEventListener("focus", () => {
          paintChips();
          chips.hidden = false;
          t.select();
        });
        t.addEventListener("blur", () => {
          chips.hidden = true;
          const d = t.value.replace(/\D/g, "");
          if (d.length && d.length <= 2) t.value = d.padStart(2, "0") + ":00"; // 9 → 09:00
          else if (d.length === 3) t.value = "0" + d[0] + ":" + d.slice(1); // 920 → 09:20
          tCheck(t);
        });
      });
    // Phím Tiếp/Enter trên bàn phím: sang ô kế tiếp, KHÔNG lưu. Chỉ nút LƯU CHUYẾN mới lưu.
    const order = () =>
      [...form.querySelectorAll("input, select, textarea")].filter(
        (el) => el.type !== "hidden" && !el.readOnly && !el.disabled && el.offsetParent !== null && !el.closest(".dialog-footer"),
      );
    const ordered = order();
    ordered.forEach((el, i) => {
      if (el.tagName === "INPUT") el.setAttribute("enterkeyhint", i === ordered.length - 1 ? "done" : "next");
    });
    if (!form.dataset.enterNav) {
      form.dataset.enterNav = "1";
      form.addEventListener("keydown", (e) => {
        if (e.key !== "Enter" || e.isComposing || e.target.tagName === "TEXTAREA" || e.target.tagName === "BUTTON") return;
        e.preventDefault(); // chặn trình duyệt tự gửi form khi bấm Enter
        const list = order(),
          i = list.indexOf(e.target),
          next = list[i + 1];
        if (next) {
          next.focus();
          next.select?.();
        } else e.target.blur();
      });
    }
    // Bàn phím hiện lên: thu hộp thoại vào vùng nhìn thấy và cuộn ô đang nhập ra giữa, không bị phím che.
    const dlg = form.closest("dialog");
    if (dlg && !dlg.dataset.kbFit) {
      dlg.dataset.kbFit = "1";
      const vv = window.visualViewport;
      const fit = () => {
        if (!dlg.open) return;
        const h = vv ? vv.height : window.innerHeight;
        const kb = vv && window.innerHeight - h > 120; // bàn phím đang mở
        if (kb) {
          dlg.style.maxHeight = Math.max(200, h - 16) + "px";
          dlg.style.top = (vv.offsetTop || 0) + 8 + "px";
          dlg.style.bottom = "auto";
          dlg.style.marginTop = "0";
        } else {
          ["maxHeight", "top", "bottom", "marginTop"].forEach((k) => (dlg.style[k] = ""));
        }
        reveal();
      };
      const reveal = () => {
        const el = document.activeElement;
        if (!el || !dlg.contains(el) || el.closest(".dialog-footer")) return;
        const foot = dlg.querySelector(".dialog-footer");
        const box = dlg.getBoundingClientRect();
        const r = el.getBoundingClientRect();
        const top = box.top + 40; // chừa tiêu đề
        const bottom = (foot ? foot.getBoundingClientRect().top : box.bottom) - 8;
        const mid = (top + bottom) / 2;
        dlg.scrollTop += r.top + r.height / 2 - mid; // đưa ô vào giữa vùng nhìn thấy
      };
      dlg.addEventListener("focusin", () => {
        reveal();
        setTimeout(fit, 250); // đợi bàn phím trượt lên xong
        setTimeout(fit, 600);
      });
      vv?.addEventListener("resize", fit);
      vv?.addEventListener("scroll", fit);
      dlg.addEventListener("close", () => ["maxHeight", "top", "bottom", "marginTop"].forEach((k) => (dlg.style[k] = "")));
    }
    if (!f) setTimeout(() => a.focus(), 50);
  };
  // Ô FLT No trên mẫu: phần trước "/" = chuyến đến, phần sau = chuyến đi.
  const oldInitial = initialFormValue;
  // Ô đầu form (AC TYPE, REGN...) đã lưu rỗng từ trước khi chuyến có dữ liệu → vẫn lấy từ chuyến.
  const SYNC_KEYS = /^(?:f421_|f551_|f09_|f208_)?(acType|regn|arrPaxTTL|yBag|priorityBag|arrCargo|arrYBag|arrFCBag|bbbtRegn|bbbtAcType|bbbtFlight|bbbtRoute|bbbtDateText|vzFlight|vzRegn|vzStation|vzDate|vzRouting|vzParking|vzA320|vzA321|vzB738|vzSta|vzAta|vzStd|vzAtd|vzArrPax|vzArrCargo|vzArrBag|vzEta|vzEtd)$/;
  const BBBT_AUTOTICK = ["bbbtFoundParking", "bbbtFoundOffload", "bbbtBaggage"];
  function bbbtSaved() {
    try { return JSON.parse(localStorage.getItem("cxrBbbtPerson") || "{}"); } catch { return {}; }
  }
  const BBBT_GROUPS = [
    ["Hư hỏng a – h", ["bbbtBrokenHandle", "bbbtMissingWheel", "bbbtDented", "bbbtWet", "bbbtTorn", "bbbtScratched", "bbbtLeaking", "bbbtDamageOther"]],
    ["Nơi phát hiện", ["bbbtFoundSorting", "bbbtFoundParking", "bbbtFoundOther"]],
    ["Loại hàng", ["bbbtBaggage", "bbbtCargo", "bbbtMail", "bbbtULD"]],
    ["Phát hiện khi", ["bbbtFoundOffload", "bbbtFoundLoading", "bbbtFoundUnidentified", "bbbtFoundWhileOther"]],
    ["Xử lý ban đầu", ["bbbtReportRep", "bbbtTakePicture", "bbbtTape", "bbbtHandover", "bbbtHandlingOther"]]
  ];
  const BBBT_VI = {
    bbbtBrokenHandle: "Hỏng tay nắm / dây kéo", bbbtMissingWheel: "Mất bánh xe", bbbtDented: "Móp", bbbtWet: "Ướt",
    bbbtTorn: "Rách", bbbtScratched: "Trầy xước", bbbtLeaking: "Rò rỉ", bbbtDamageOther: "Khác",
    bbbtReportRep: "Báo cáo Đại diện Hãng", bbbtTakePicture: "Chụp hình gửi Đại diện Hãng", bbbtTape: "Cuốn băng keo",
    bbbtHandover: "Bàn giao LnF / Kho hàng", bbbtHandlingOther: "Khác"
  };
  // ---------- 42.3 / 42.1: Nhập nhanh giờ Time check (giống Nhập nhanh BBBT) ----------
  // [nhãn dòng, id ô Start, id ô Finish] theo thứ tự trên giấy; id không có trên mẫu thì bỏ qua.
  const ROWS_42 = [
    ["ARR", null], ["5. A/C chocked & coned", "h5Start", "h5Finish"], ["6. Walk around check (see B)", "h6Start", "h6Finish"],
    ["7. Door open & receive documents", "h7Start", "h7Finish"], ["8. Pax disembarkation", "h8Start", "h8Finish"],
    ["Offload 1st → last bag", "offloadBagStart", "offloadBagFinish"], ["Offload last cargo", "offloadCargoStart", "offloadCargoFinish"],
    ["DEP", null], ["9. Refuelling", "h9Start", "h9Finish"], ["10. Catering", "h10Start", "h10Finish"], ["11. Cabin cleaning", "h11Start", "h11Finish"],
    ["12. Crew on board", "h12Start", "h12Finish"], ["13. Flight plan check", "h13Start", "h13Finish"], ["14. Boarding call", "h14Start", "h14Finish"],
    ["15. Check latest LIR / Checkin closed", "h15Start", "h15Finish"], ["16. Confirm baggage matched", "h16Start", "h16Finish"],
    ["17. Pax embarkation", "h17Start", "h17Finish"], ["18. Confirm final load with W&B", "h18Start", "h18Finish"],
    ["19. Final info provided to crew", "h19Start", "h19Finish"], ["20. Cargo holds door closed", "h20Start", "h20Finish"],
    ["21. Cabin door closed", "h21Start", "h21Finish"], ["22. Equipment, chocks/cones removed", "h22Start", "h22Finish"],
    ["23. Walk around check (see B)", "h23Start", "h23Finish"], ["24. Pushback", "h24Start", "h24Finish"],
    ["Cargo/mail check", "onloadCargoMailTime", null], ["Onload 1st → last cargo", "onloadCargoStart", "onloadCargoFinish"],
    ["Onload 1st → last bag", "onloadBagStart", "onloadBagFinish"], ["Check-in closed", "checkInClosedTime", null],
    // Bỏ "Boarding: the 1st/2nd/3rd" — là giờ của phần Check-in, không nhập ở bảng nhanh (theo yêu cầu).
  ];
  const TIME_QUICK = { "fsags42.3": "", "fsags42.1": "f421_" };
  // Bảng ⚡ Nhanh (chỉ nhập giờ trong app, KHÔNG có màn hình khoá) cho 55.1 và VZ Ramp.
  // Dòng tiêu đề nhóm: [tên nhóm, null, tên cột 1, tên cột 2]; dòng giờ: [nhãn, id cột 1, id cột 2].
  const ROWS_551 = [
    ["INBOUND · Actual", null, "Từ", "Đến"],
    ["Offload 1st → last F/C bag (ULD)", "inFCActual", "inFCActualEnd"], ["Offload 1st → last Y bag (ULD)", "inYActual", "inYActualEnd"],
    ["Offload 1st → last cargo (ULD)", "inCargoActual", "inCargoActualEnd"],
    ["OUTBOUND · Actual", null, "Từ", "Đến"],
    ["1st → last cargo/mail at A/C side", "outCargoMailSideActual", "outCargoMailSideActualEnd"],
    ["Onload 1st → last cargo (ULD)", "outCargoULDActual", "outCargoULDActualEnd"], ["Onload 1st → last bag (ULD)", "outBagULDActual", "outBagULDActualEnd"],
    ["Trước STD/ETD · Actual", null, "Giờ", ""],
    ["Confirm actual load with load planner", "confirmPlannerActual", null], ["Confirm loaded bag with Bag Section", "confirmBagSectionActual", null],
    ["Cargo doors closed", "cargoDoorsClosedActual", null],
  ];
  const ROWS_VZ = [
    ["Lịch bay", null, "ARR", "DEP"], ["STA / STD", "vzSta", "vzStd"], ["ETA / ETD", "vzEta", "vzEtd"], ["ATA / ATD", "vzAta", "vzAtd"],
    ["Arrival", null, "Start", "Finish"], ["Turnaround Coordinator standby", "vzArrCoord", null],
    ["Baggage Unloading", "vz_bu_start", "vz_bu_finish"], ["Bag · 1st cart leave A/C", "vz_bu_first", null], ["Bag · last cart leave A/C", "vz_bu_last", null],
    ["Cargo Unloading", "vz_cu_start", "vz_cu_finish"], ["Cargo · 1st cart leave A/C", "vz_cu_first", null], ["Cargo · last cart leave A/C", "vz_cu_last", null],
    ["Loader/Ramp staff standby", "vzEq1Time", null], ["Conveyor belt standby", "vzEq2Time", null], ["Passenger step/stair standby", "vzEq3Time", null],
    ["FOD inspection", "vzFodTime", null],
    ["A/C Compartment Inspection", null, "Time", ""], ["FWD Compartment (1+2)", "vzInsFwdTime", null], ["FWD Divider Net / Door Net", "vzInsFwdNetTime", null],
    ["FWD All Restraints", "vzInsFwdResTime", null], ["FWD Placard", "vzInsFwdPlacTime", null], ["AFT Compartment (3+4) & Bulk (5)", "vzInsAftTime", null],
    ["AFT Divider Net / Door Net", "vzInsAftNetTime", null], ["AFT All Restraints", "vzInsAftResTime", null], ["AFT Placard", "vzInsAftPlacTime", null],
    ["All loading item within limit", "vzInsLimitTime", null], ["No Damage found", "vzInsNoDmgTime", null], ["Damaged found", "vzInsDmgTime", null],
    ["Departure", null, "Start", "Finish"], ["Turnaround Coordinator standby", "vzDepCoord", null], ["Flight Crew arrive at A/C", "vzCrewArrive", null],
    ["Baggage Loading", "vz_bl_start", "vz_bl_finish"], ["Bag · 1st cart arrive A/C", "vz_bl_first", null], ["Bag · last cart arrive A/C", "vz_bl_last", null],
    ["Cargo Loading", "vz_cl_start", "vz_cl_finish"], ["Cargo · 1st cart arrive A/C", "vz_cl_first", null], ["Cargo · last cart arrive A/C", "vz_cl_last", null],
    ["Cargo documents onboard received", "vz_cl_docs", null], ["Counter check-in closed", "vzCheckinClosed", null],
    ["Offloaded: standby / confirm", "vzOffStandby", "vzOffConfirm"], ["Offloaded bag delivered", "vzOffTime", null],
    ["Dịch vụ", null, "Start", "Complete"], ["Loading Instruction Report (LIR)", "vzLirPresent", "vzLirComplete"], ["A/C Refueling", "vzRefStart", "vzRefComplete"],
    ["Boarding Completed", null, "vzBoardComplete"], ["Cabin Door closed", null, "vzDoorComplete"], ["All Cargo Compartment closed", null, "vzCargoClosed"],
    ["Pushback Truck standby", null, "vzPushback"], ["Potable water service", "vzWaterStart", "vzWaterComplete"], ["Lavatory service", "vzLavStart", "vzLavComplete"],
    ["Brake cooling service", "vzBrakeStart", "vzBrakeComplete"], ["Ground Power Unit", "vzGpuStart", "vzGpuComplete"], ["Air Starter Unit", "vzAsuStart", "vzAsuComplete"],
    ["Air Conditioning Unit", "vzAcuStart", "vzAcuComplete"],
  ];
  const QUICK_SHEET = {
    "fsags42.3": { pre: "", rows: ROWS_42, title: "42.3" }, "fsags42.1": { pre: "f421_", rows: ROWS_42, title: "42.1" },
    "fsags55.1": { pre: "f551_", rows: ROWS_551, title: "55.1" }, vzramp: { pre: "", rows: ROWS_VZ, title: "VZ Ramp" },
  };
  const isSection = (r) => r[1] === null && (r.length === 2 || r.length === 4); // dòng tiêu đề nhóm
  const nowHM = () => { const d = new Date(); return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); };
  // ---------- Màn hình khoá (APK Android): thông báo ghim "⏱ Ghi giờ" cho dòng kế tiếp ----------
  // Web gửi danh sách ô giờ còn trống của chuyến 42.x đang mở → Android ghim thông báo.
  // Bấm ⏱ trên màn hình khoá → Android ghi giờ vào hàng chờ; mở app → web lấy về và lưu vào chuyến.
  const STAMP = window.CXRStamp;
  function stampItems(f, tid) {
    const pre = TIME_QUICK[tid];
    if (pre === undefined || !f) return [];
    const list = formFields(tid), items = [];
    const lbl = (t) => (tid === "fsags42.1" ? t.replace("Check latest LIR / Checkin closed", "Checkin closed") : t.replace("Check latest LIR / Checkin closed", "Check latest LIR"));
    for (const [t, a, b] of ROWS_42) {
      if (a === null && b === undefined) continue;
      [[a, "Start"], [b, "Finish"]].forEach(([id, side], k) => {
        const fl = id && list.find((x) => x.id === pre + id);
        if (!fl || /Locked/i.test(fl.type)) return;
        const v = f.values?.[tid]?.[fl.id];
        if (v !== undefined && v !== "") return; // đã có giờ (hoặc N/A) → bỏ
        const both = a && b && list.some((x) => x.id === pre + a) && list.some((x) => x.id === pre + b);
        items.push({ id: fl.id, label: lbl(t) + (both ? " · " + side : "") });
      });
    }
    // Thứ tự ghi giờ = thứ tự nút "Tiếp" ở trang chính (theo yêu cầu), ô nào không nằm trong chuỗi thì giữ cuối.
    if (tid === templateId && typeof keyboardFormField === "function") {
      const rank = new Map();
      let fl = list.find((x) => x.id === pre + "h5Start");
      try {
        while (fl && !rank.has(fl.id) && rank.size < 200) { rank.set(fl.id, rank.size); fl = keyboardFormField(fl, "Enter", 1); }
      } catch {}
      const at = (it, i) => (rank.has(it.id) ? rank.get(it.id) : 1000 + i);
      const pos = new Map(items.map((it, i) => [it.id, at(it, i)]));
      items.sort((a, b) => pos.get(a.id) - pos.get(b.id));
    }
    return items;
  }
  let stampLastPin = "", stampBusy = false, stampAgain = false;
  async function stampSync() {
    if (!STAMP) return;
    if (stampBusy) { stampAgain = true; return; } // đang chạy → chạy lại 1 lần sau khi xong (không bỏ sót thay đổi)
    stampBusy = true;
    try {
      // 1) Lấy giờ đã bấm trên màn hình khoá → lưu vào đúng chuyến/mẫu/ô.
      let got = [];
      try { got = JSON.parse(STAMP.take() || "[]"); } catch {}
      // Giờ chưa áp dụng được (chuyến chưa tải xong / lỗi lưu) được giữ lại trên máy để thử lại, không bao giờ bỏ.
      const KEEP = "cxrStampPending";
      try { got = [...JSON.parse(localStorage.getItem(KEEP) || "[]"), ...got]; localStorage.setItem(KEEP, JSON.stringify(got)); } catch {}
      if (got.length && (typeof sessionUser === "undefined" || !sessionUser || !flights.length)) return;
      const left = [];
      if (got.length) {
        const byFlight = {};
        for (const s of got) (byFlight[s.fid] ||= []).push(s);
        for (const [fid, list] of Object.entries(byFlight)) {
          const f = flights.find((x) => x.id === fid);
          if (!f) { left.push(...list); continue; }
          const values = { ...f.values }, done = { ...f.completedForms };
          let used = 0;
          for (const s of list) {
            // Ô đã có giờ (nhập ở trang chính / bảng ⚡ Nhanh trước đó) → giữ giờ đó, không ghi đè.
            const cur = values[s.tid]?.[s.id];
            if (cur !== undefined && cur !== "") continue;
            values[s.tid] = { ...values[s.tid], [s.id]: s.time };
            delete done[s.tid];
            used++;
          }
          if (!used) continue;
          try {
            await saveFlight({ ...f, values, completedForms: done }, "Ghi giờ từ màn hình khoá", false);
          } catch (e) { left.push(...list); continue; }
          // Bảng ⚡ Nhanh đang mở → cập nhật các ô chưa sửa tay để thấy ngay giờ vừa ghi.
          const sheet = document.getElementById("timeQuick");
          if (sheet?.open && f.id === active()?.id)
            for (const st of list) {
              if (st.tid !== templateId) continue;
              const i = sheet.querySelector(`[data-tq="${st.id}"]`);
              if (i && document.activeElement !== i && i.value.trim() === (i.dataset.orig ?? "")) { i.value = st.time; i.dataset.orig = st.time; }
            }
        }
        try { localStorage.setItem(KEEP, JSON.stringify(left)); } catch {}
        const n = got.length - left.length;
        if (n) {
          if (document.body.classList.contains("mobile-form-open") && !input) render();
          notice(`ĐÃ NHẬN ${n} GIỜ GHI TỪ MÀN HÌNH KHOÁ`);
        }
      }
      // 1b) Chạm thông báo trên màn hình khoá → vào thẳng trang biểu mẫu của chuyến/mẫu đó (KHÔNG mở bảng ⚡ Nhanh — theo yêu cầu).
      if (STAMP.openReq && typeof sessionUser !== "undefined" && sessionUser && flights.length) {
        let req = null;
        try { req = JSON.parse(STAMP.openReq() || "null"); } catch {}
        const rf = req && flights.find((x) => x.id === req.fid);
        if (rf && TIME_QUICK[req.tid] !== undefined) {
          if (!(active()?.id === rf.id && templateId === req.tid && document.body.classList.contains("mobile-form-open"))) {
            document.querySelectorAll("dialog[open]").forEach((d) => d.close());
            selected = rf.id;
            tabName = "forms";
            render(); // mở chuyến (tự về mẫu 42.3) → rồi mới chọn đúng mẫu của thông báo
            if (templateId !== req.tid) { templateId = req.tid; formPage = 0; render(); }
          }
        }
      }
      // 2) Ghim danh sách ô còn trống của chuyến 42.x đang mở.
      const f = active();
      if (document.body.classList.contains("mobile-form-open") && f && canEdit(f) && TIME_QUICK[templateId] !== undefined) {
        const items = stampItems(f, templateId);
        const json = JSON.stringify({ fid: f.id, tid: templateId, flight: f.flight || "", items });
        if (json !== stampLastPin) {
          stampLastPin = json;
          if (items.length) STAMP.pin(json);
          else STAMP.clear();
        }
      }
    } catch (e) {
      console.warn("stampSync", e);
    } finally {
      stampBusy = false;
      if (stampAgain) { stampAgain = false; setTimeout(stampSync, 0); }
    }
  }
  if (STAMP) {
    // Đồng bộ 2 chiều: mở app → lấy giờ ghi ở màn hình khoá; ẩn app / khoá máy → cập nhật ngay danh sách ô còn trống lên thông báo.
    document.addEventListener("visibilitychange", () => stampSync());
    window.addEventListener("pagehide", () => stampSync());
    setInterval(() => { if (document.visibilityState === "visible") stampSync(); }, 3000);
    setTimeout(stampSync, 1500);
    // Mỗi lần lưu chuyến (trang chính, bảng ⚡ Nhanh, …) → thông báo màn hình khoá cập nhật ô kế tiếp ngay.
    const baseSave = saveFlight;
    saveFlight = async function (...a) {
      const r = await baseSave.apply(this, a);
      setTimeout(stampSync, 0);
      return r;
    };
  }

  function openTimeQuick() {
    const f = active(),
      conf = QUICK_SHEET[templateId],
      pre = conf?.pre;
    if (!f || !canEdit(f) || !conf) return;
    const fields = formFields(),
      get = (id) => id && fields.find((x) => x.id === pre + id);
    // 42.1 dòng 15 là "Checkin Closed"; 42.3 là "Check latest LIR before loading".
    const label = (t) => (templateId === "fsags42.1" ? t.replace("Check latest LIR / Checkin closed", "Checkin closed") : t.replace("Check latest LIR / Checkin closed", "Check latest LIR before loading"));
    const cell = (fl) =>
      fl
        ? `<span class="tq-cell"><input data-tq="${fl.id}" data-orig="${escape(String(formValue(f, fl) || ""))}" inputmode="numeric" maxlength="5" placeholder="--:--" value="${escape(String(formValue(f, fl) || ""))}"><button type="button" class="tq-now" data-now="${fl.id}" aria-label="Giờ hiện tại">⏱</button></span>`
        : `<span class="tq-cell tq-empty"></span>`;
    const rows = conf.rows.map((r) => {
      const [t, a, b] = r;
      if (isSection(r)) return `<div class="tq-sec"><span>${escape(t)}</span><span>${escape(r[2] ?? "Start")}</span><span>${escape(r[3] ?? "Finish")}</span></div>`;
      const fa = get(a), fb = get(b);
      if (!fa && !fb) return "";
      return `<div class="tq-row"><span class="tq-lbl">${escape(label(t))}</span>${cell(fa)}${cell(fb)}</div>`;
    }).join("");
    let d = document.getElementById("timeQuick");
    if (d) d.remove();
    d = document.createElement("dialog");
    d.id = "timeQuick";
    d.className = "m3-sheet";
    document.body.appendChild(d);
    // Gọn: 1 dòng đầu (tên · trạng thái lưu · Xong), bỏ chữ hướng dẫn, nút Đóng và dòng màn hình khoá khi mọi thứ ổn.
    d.innerHTML = `<div class="tq-top"><h2>⚡ Giờ ${escape(conf.title)}</h2><span class="tq-err" hidden></span><button type="button" class="primary-btn" data-tqa="ok">Xong</button></div>
      <div class="tq-lock" hidden></div>
      <div class="tq-list">${rows}</div>`;
    const fmt = (i) => {
      const v = i.value.replace(/\D/g, "").slice(0, 4);
      i.value = v.length >= 3 ? v.slice(0, 2) + ":" + v.slice(2) : v;
    };
    d.querySelectorAll("[data-tq]").forEach((i) => {
      i.addEventListener("input", () => { fmt(i); i.classList.remove("bad"); });
      i.addEventListener("focus", () => i.select());
      // Gõ đủ 4 số → nhảy sang ô kế tiếp.
      i.addEventListener("keyup", () => {
        if (/^\d{2}:\d{2}$/.test(i.value)) {
          const all = [...d.querySelectorAll("[data-tq]")], n = all[all.indexOf(i) + 1];
          if (n && document.activeElement === i) n.focus();
        }
      });
    });
    // Tự lưu: mỗi ô giờ hợp lệ được lưu ngay (không cần bấm Xong) → quên đóng / bấm Back / tắt app vẫn còn dữ liệu.
    const status = d.querySelector(".tq-err");
    let saving = Promise.resolve(), timer = 0, dirty = false;
    const collect = (strict = false) => {
      const cur = active(), up = {};
      let bad = 0;
      d.querySelectorAll("[data-tq]").forEach((i) => {
        const fl = fields.find((x) => x.id === i.dataset.tq), old = String(cur?.values?.[templateId]?.[fl.id] ?? formValue(cur, fl) ?? "");
        let v = i.value.trim();
        // Chỉ lưu ô người dùng sửa TRONG bảng (so với lúc mở / lần lưu trước) → không xoá giờ ghi từ màn hình khoá.
        if (v === (i.dataset.orig ?? "") || v === old) return;
        if (v && v !== "N/A") {
          if (!/^\d{2}:\d{2}$/.test(v)) { if (strict || v.replace(/\D/g, "").length >= 4) { i.classList.add("bad"); bad++; } return; } // đang gõ dở → chưa lưu (bấm Xong thì báo)
          try { v = normalizedTime(v); } catch { i.classList.add("bad"); bad++; return; }
        }
        up[fl.id] = v;
      });
      return { cur, up, bad };
    };
    const persist = () => {
      clearTimeout(timer);
      saving = saving.then(async () => {
        const { cur, up } = collect();
        if (!cur || !Object.keys(up).length) return;
        const completedForms = { ...cur.completedForms };
        delete completedForms[templateId];
        await saveFlight({ ...cur, values: { ...cur.values, [templateId]: { ...cur.values?.[templateId], ...up } }, completedForms }, "Nhập nhanh giờ " + templateId, false);
        for (const [id, v] of Object.entries(up)) { const i = d.querySelector(`[data-tq="${id}"]`); if (i) i.dataset.orig = v; }
        dirty = true;
        status.hidden = false;
        status.classList.add("ok");
        status.textContent = "✓ Đã lưu";
      }).catch((e) => { status.hidden = false; status.classList.remove("ok"); status.textContent = "CHƯA LƯU: " + e.message; });
      return saving;
    };
    const later = () => { clearTimeout(timer); timer = setTimeout(persist, 400); };
    d.querySelectorAll("[data-tq]").forEach((i) => {
      i.addEventListener("input", later);
      i.addEventListener("blur", persist);
    });
    const onHide = () => { if (document.visibilityState === "hidden") persist(); };
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", persist);
    d.onclick = (e) => {
      const now = e.target.closest("[data-now]")?.dataset.now;
      if (now) {
        const i = d.querySelector(`[data-tq="${now}"]`);
        i.value = nowHM();
        i.classList.remove("bad");
        persist();
      }
    };
    // Đóng bằng bất kỳ cách nào (Xong, Đóng, nút Back, phím Esc) → lưu nốt rồi cập nhật lên giấy.
    d.addEventListener("close", async () => {
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pagehide", persist);
      await persist();
      if (dirty) render();
      d.remove();
    });
    // Dòng chẩn đoán "Màn hình khoá" (chỉ APK Android).
    const lock = d.querySelector(".tq-lock");
    const drawLock = () => {
      const isApk = !document.documentElement.classList.contains("web");
      if (!isApk || TIME_QUICK[templateId] === undefined) return; // 55.1 / VZ: không có màn hình khoá
      lock.hidden = false;
      if (!STAMP) { lock.innerHTML = "🔒 Màn hình khoá: bản APK này chưa có tính năng ghi giờ từ màn hình khoá."; return; }
      let st = {};
      try { st = JSON.parse(STAMP.status ? STAMP.status() : "{}"); } catch {}
      const left = stampItems(active(), templateId).length;
      let msg, btn = "";
      if (st.granted === false || st.enabled === false) { msg = "Chưa được phép hiện thông báo"; btn = `<button type="button" class="text-btn" data-tql="perm">Bật thông báo</button>`; }
      else if ((st.chImportance !== undefined && st.chImportance < 3) || (st.chLock !== undefined && st.chLock !== 1)) { msg = "Thông báo đang bị ẩn/im lặng trên màn hình khoá"; btn = `<button type="button" class="text-btn" data-tql="perm">Sửa cài đặt</button>`; }
      else if (st.muted && st.muted === active()?.id) { msg = "Đã tắt cho chuyến này"; btn = `<button type="button" class="text-btn" data-tql="pin">Ghim lại</button>`; }
      else if (left && !st.shownAt) msg = "Chưa hiện được thông báo";
      else if (!st.err) { lock.hidden = true; return; } // ổn → không hiện gì
      else msg = "Lỗi";
      lock.innerHTML = `<span>🔒 Màn hình khoá: ${escape(msg)}${st.err ? `<small> · Lỗi: ${escape(st.err)}</small>` : ""}</span>${btn}`;
    };
    lock.onclick = (e) => {
      const act = e.target.closest("[data-tql]")?.dataset.tql;
      if (act === "perm") STAMP?.openSettings?.();
      if (act === "pin") { STAMP?.unmute?.(); stampLastPin = ""; stampSync().then(drawLock); }
    };
    drawLock();
    const lockTimer = setInterval(drawLock, 2000);
    d.addEventListener("close", () => clearInterval(lockTimer));
    d.querySelector('[data-tqa="ok"]').onclick = async () => {
      const { bad } = collect(true);
      if (bad) { status.hidden = false; status.classList.remove("ok"); status.textContent = `${bad} ô sai giờ`; return; }
      d.close();
    };
    d.showModal();
  }

  // ---------- Lấy chuyến từ ảnh chụp danh sách SMIS (đọc chữ ngay trên máy, không cần mạng) ----------
  // Chụp màn danh sách ARR / DEP của app SMIS (cuộn chụp vài ảnh) → chọn nhiều ảnh → app đọc chữ (Tesseract, vendor/ocr),
  // ghép ARR + DEP cùng REG thành 1 cặp, tạo chuyến mới hoặc cập nhật chuyến đã có (cùng ngày + số hiệu). SMIS ghi đè giá trị cũ.
  const SMIS_MON = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
  const smisHM = (v) => (v ? v.slice(0, 2) + ":" + v.slice(2) : "");
  // Sửa lỗi đọc chữ thường gặp trong phần số: O→0, I/l→1, S→5, B→8.
  const smisDigits = (s) => String(s || "").replace(/[Oo]/g, "0").replace(/[Il|]/g, "1").replace(/S/g, "5").replace(/B/g, "8");
  function parseSmis(text) {
    const out = { date: "", items: [] };
    const lines = String(text || "").split(/\r?\n/).map((l) => l.replace(/[^\x20-\x7E]/g, " ").trim()).filter(Boolean);
    const dm = String(text).match(/(\d{1,2})\s*-\s*([A-Za-z]{3})\s*-\s*(\d{2})/);
    if (dm && SMIS_MON[dm[2].toLowerCase()]) out.date = `20${dm[3]}-${String(SMIS_MON[dm[2].toLowerCase()]).padStart(2, "0")}-${dm[1].padStart(2, "0")}`;
    let cur = null;
    for (const raw of lines) {
      // Dòng đầu mỗi chuyến: "1  VJ6875  KJA-CXR  CLS"
      const h = raw.match(/^(?:\d{1,3}\s+)?([A-Za-z0-9]{2,4}?\s?[0-9OIl]{1,4}[A-Z]?)\s+([A-Z0-9]{3})\s*[-–]\s*([A-Z0-9]{3})\b/);
      if (h) {
        let no = h[1].replace(/[a-z]/g, "").replace(/\s/g, "");
        const m = no.match(/^([A-Z0-9]{2})(.+)$/);
        if (m) no = m[1] + smisDigits(m[2]);
        const from = h[2], to = h[3];
        if (from !== "CXR" && to !== "CXR") { cur = null; continue; }
        cur = { dir: to === "CXR" ? "ARR" : "DEP", no, from, to, st: "", et: "", at: "", ac: "", reg: "", bay: "" };
        out.items.push(cur);
        continue;
      }
      if (!cur) continue;
      const t = (k) => { const x = raw.match(new RegExp("\\b" + k + "\\s*[:;.,]?\\s*([0-9OIlSB]{4})\\b")); return x ? smisDigits(x[1]) : ""; };
      for (const k of ["ST", "ET", "AT"]) { const v = t(k); if (v && /^([01]\d|2[0-3])[0-5]\d$/.test(v)) cur[k.toLowerCase()] = v; }
      const ac = raw.match(/\bAC\s*[:;.,]?\s*([A-Z0-9]{3,5})\b/);
      if (ac) cur.ac = ac[1].replace(/^A3(\d)O$/, "A3$10");
      const rg = raw.match(/\bREG\s*[:;.,]?\s*([A-Z0-9-]{4,9})\b/);
      if (rg) {
        let r = rg[1].replace(/-/g, "");
        const vn = r.match(/^VN[A-Z]?A?\D?([0-9OIlSB]{3})$/); // VNA817 / VNAZ201 (đọc nhầm) → VNA + 3 số
        if (/^VN/.test(r) && vn) r = "VNA" + smisDigits(vn[1]);
        cur.reg = r;
      }
      const by = raw.match(/\bBAY\s*[:;.,\/]*\s*([0-9OIlSB]{1,3})\b/);
      if (by) cur.bay = smisDigits(by[1]);
    }
    return out;
  }
  // Ô đọc ra đáng ngờ → đọc lại lần 2 ở cỡ khác rồi lấy giá trị hợp lệ hơn.
  const smisRegOk = (r) => /^VNA\d{3}$/.test(r) || (!/^VN/.test(r) && /^[A-Z0-9]{4,6}$/.test(r));
  const smisPartial = (it) => !it.st && !it.reg; // chuyến bị cắt ở mép ảnh
  const smisBad = (it) => !smisPartial(it) && (!smisRegOk(it.reg) || !it.st || !it.et || it.bay.length < 2 || !/^(?:[A-Z]{2}|[A-Z]\d|\d[A-Z])\d{1,4}[A-Z]?$/.test(it.no));
  function smisVote(a, b) {
    const key = (x) => x.from + x.to + "|" + x.st;
    for (const it of a) {
      const o = b.find((x) => key(x) === key(it)) || b[a.indexOf(it)];
      if (!o || o.from !== it.from || o.to !== it.to) continue;
      if (o.no.length > it.no.length && o.no.endsWith(it.no)) it.no = o.no; // "U1271" → "VU1271"
      if (!smisRegOk(it.reg) && smisRegOk(o.reg)) it.reg = o.reg;
      if (it.bay.length < 2 && o.bay.length >= 2 && o.bay.endsWith(it.bay)) it.bay = o.bay;
      for (const f of ["st", "et", "at", "ac", "reg", "bay"]) if (!it[f] && o[f]) it[f] = o[f];
    }
    return a;
  }
  // Gộp nhiều ảnh (cuộn chụp trùng nhau) → mỗi chuyến 1 dòng, giữ dòng đọc được nhiều thông tin nhất.
  function mergeSmis(items) {
    const map = new Map();
    for (const it of items) {
      const k = it.date + "|" + it.dir + "|" + it.no;
      const old = map.get(k);
      if (!old) { map.set(k, { ...it }); continue; }
      if (smisPartial(old) && !smisPartial(it)) { map.set(k, { ...it }); continue; }
      for (const f of ["st", "et", "at", "ac", "reg", "bay"]) if (!old[f] && it[f]) old[f] = it[f];
    }
    return [...map.values()];
  }
  // Ghép ARR + DEP cùng ngày, cùng REG: mỗi DEP lấy ARR gần nhất trước đó (theo giờ ST).
  function pairSmis(items) {
    const arrs = items.filter((x) => x.dir === "ARR"), deps = items.filter((x) => x.dir === "DEP").sort((a, b) => a.st.localeCompare(b.st));
    const used = new Set(), groups = [];
    for (const d of deps) {
      const cand = arrs.filter((a) => !used.has(a) && a.reg && a.reg === d.reg && a.date === d.date && (!a.st || !d.st || a.st <= d.st)).sort((a, b) => b.st.localeCompare(a.st))[0];
      if (cand) used.add(cand);
      groups.push({ arr: cand || null, dep: d });
    }
    for (const a of arrs) if (!used.has(a)) groups.push({ arr: a, dep: null });
    const key = (g) => (g.arr?.st || g.dep?.st || "");
    return groups.sort((a, b) => (a.arr || a.dep).date.localeCompare((b.arr || b.dep).date) || key(a).localeCompare(key(b)));
  }
  // Chuyến CXR đã có: cùng ngày và trùng số hiệu ARR hoặc DEP.
  const smisFind = (g) => {
    const date = (g.arr || g.dep).date;
    return flights.find((f) => {
      if (f.date !== date) return false;
      const [a, d] = splitFlight(f.flight);
      return (g.arr && a.toUpperCase() === g.arr.no) || (g.dep && d.toUpperCase() === g.dep.no);
    });
  };
  function smisApply(g, prior) {
    const f = prior ? { ...prior } : { id: uuid(), status: "Đang xử lý", files: [], checks: {}, values: {}, notes: "" };
    const [oa, od] = splitFlight(prior?.flight);
    const a = g.arr?.no || oa, d = g.dep?.no || od;
    f.date = (g.arr || g.dep).date;
    f.flight = a && d ? `${a}/${d}` : a || (d ? `/${d}` : "");
    const rp = String(prior?.route || "").split(/\s*(?:→|–|—|-|\/)\s*/), p = rp.filter((x, i) => !(rp.length === 3 && i === 1));
    const x = g.arr?.from || p[0] || "", y = g.dep?.to || p[1] || "";
    f.route = x || y ? `${x}-CXR-${y}`.replace(/-+$/, "") : "";
    const set = (k, v) => { if (v) f[k] = v; };
    set("acType", g.arr?.ac || g.dep?.ac);
    set("reg", g.arr?.reg || g.dep?.reg);
    set("stand", g.arr?.bay || g.dep?.bay);
    if (g.arr) { set("sta", smisHM(g.arr.st)); set("ata", smisHM(g.arr.et)); set("ataAct", smisHM(g.arr.at)); } // ata = ETA trong hộp tạo chuyến
    if (g.dep) { set("std", smisHM(g.dep.st)); set("atd", smisHM(g.dep.et)); set("atdAct", smisHM(g.dep.at)); } // atd = ETD
    return f;
  }
  let smisWorker = null, smisAndroidWait = false;
  function loadScriptOnce(src) {
    return new Promise((ok, bad) => {
      if (document.querySelector(`script[data-src="${src}"]`)) return ok();
      const s = document.createElement("script");
      s.src = src; s.dataset.src = src; s.onload = ok; s.onerror = () => bad(Error("Không tải được bộ đọc chữ"));
      document.head.appendChild(s);
    });
  }
  async function smisOcrWorker() {
    if (smisWorker) return smisWorker;
    await loadScriptOnce("vendor/ocr/tesseract.min.js");
    const base = new URL("vendor/ocr/", location.href).href;
    smisWorker = await window.Tesseract.createWorker("eng", 1, { workerPath: base + "worker.min.js", corePath: base, langPath: base.replace(/\/$/, ""), gzip: true, workerBlobURL: false, cacheMethod: "none" });
    await smisWorker.setParameters({ tessedit_pageseg_mode: "6" });
    return smisWorker;
  }
  // Ảnh SMIS nền tối chữ sáng → đổi sang nền trắng chữ đen, phóng to, tách ngưỡng cho dễ đọc.
  // Đã thử: phóng ảnh về ngang 1500px + ngưỡng 150 đọc đúng cả ảnh gốc lẫn ảnh APK đã thu nhỏ (1280px).
  async function smisPrep(src, target = 1500) {
    const img = await new Promise((ok, bad) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => bad(Error("Ảnh không đọc được")); i.src = src; });
    const k = Math.min(3.5, Math.max(0.5, target / img.naturalWidth));
    const c = document.createElement("canvas");
    c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
    const x = c.getContext("2d", { willReadFrequently: true });
    x.imageSmoothingQuality = "high";
    x.drawImage(img, 0, 0, c.width, c.height);
    const d = x.getImageData(0, 0, c.width, c.height), p = d.data;
    let sum = 0;
    for (let i = 0; i < p.length; i += 16) sum += 0.299 * p[i] + 0.587 * p[i + 1] + 0.114 * p[i + 2];
    const dark = sum / (p.length / 16) < 128;
    for (let i = 0; i < p.length; i += 4) {
      let v = 0.299 * p[i] + 0.587 * p[i + 1] + 0.114 * p[i + 2];
      if (dark) v = 255 - v;
      v = v < 150 ? 0 : 255;
      p[i] = p[i + 1] = p[i + 2] = v;
    }
    x.putImageData(d, 0, 0);
    return c;
  }
  const fileToUrl = (f) => new Promise((ok, bad) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => bad(r.error); r.readAsDataURL(f); });
  let smisInput = null;
  function pickSmis() {
    const br = window.CXRAndroid;
    if (br && typeof br.pickPhotos === "function") { smisAndroidWait = true; return br.pickPhotos(10); } // APK: chọn được nhiều ảnh
    if (!smisInput) {
      smisInput = document.createElement("input");
      smisInput.type = "file"; smisInput.accept = "image/*"; smisInput.multiple = true;
      smisInput.style.cssText = "position:fixed;left:-9999px;top:0;width:1px;height:1px;opacity:0";
      document.body.appendChild(smisInput);
      smisInput.addEventListener("change", async () => {
        const files = [...(smisInput.files || [])];
        smisInput.value = "";
        if (files.length) readSmis(await Promise.all(files.map(fileToUrl)));
      });
    }
    smisInput.click();
  }
  // APK trả ảnh qua window.CXRPhotosIn (dùng chung với ảnh BBBT) → đang chờ ảnh SMIS thì chuyển sang đây.
  const photosInBefore = window.CXRPhotosIn;
  window.CXRPhotosIn = (arr) => {
    if (smisAndroidWait) { smisAndroidWait = false; if (Array.isArray(arr) && arr.length) readSmis(arr); return; }
    return photosInBefore && photosInBefore(arr);
  };
  let smisFound = [];
  async function readSmis(urls) {
    const d = openSmisSheet();
    const st = d.querySelector(".smis-status");
    try {
      st.textContent = "Đang chuẩn bị bộ đọc chữ…";
      const w = await smisOcrWorker();
      let lastDate = smisFound.find((x) => x.date)?.date || "";
      for (let i = 0; i < urls.length; i++) {
        st.textContent = `Đang đọc ảnh ${i + 1}/${urls.length}…`;
        const r = await w.recognize(await smisPrep(urls[i]));
        const res = parseSmis(r.data.text);
        if (res.items.some(smisBad)) {
          st.textContent = `Đang đọc lại ảnh ${i + 1}/${urls.length} cho chắc…`;
          smisVote(res.items, parseSmis((await w.recognize(await smisPrep(urls[i], 1800))).data.text).items);
        }
        if (res.date) lastDate = res.date;
        const date = res.date || lastDate || today();
        smisFound = mergeSmis([...smisFound, ...res.items.map((x) => ({ ...x, date }))]);
      }
      st.textContent = smisFound.length ? "" : "Không đọc được chuyến nào. Chụp rõ màn danh sách ARR/DEP của SMIS rồi thử lại.";
    } catch (err) {
      st.textContent = "Lỗi đọc ảnh: " + (err?.message || err);
    }
    drawSmis(d);
  }
  function openSmisSheet() {
    let d = document.getElementById("smisSheet");
    if (d) return d;
    d = document.createElement("dialog");
    d.id = "smisSheet";
    d.className = "m3-sheet";
    d.innerHTML = `<div class="smis-top"><h2>📷 Lấy từ SMIS</h2><button type="button" class="text-btn" data-sm="x">Đóng</button></div><p class="smis-status"></p><div class="smis-list"></div><div class="smis-actions"><button type="button" class="text-btn" data-sm="more">+ Thêm ảnh</button><button type="button" class="primary-btn" data-sm="save" disabled>Lưu</button></div>`;
    document.body.appendChild(d);
    d.addEventListener("close", () => { smisFound = []; d.remove(); });
    d.onclick = async (e) => {
      const a = e.target.closest("[data-sm]")?.dataset.sm;
      if (a === "x") d.close();
      if (a === "more") pickSmis();
      if (a === "save") saveSmis(d);
    };
    d.addEventListener("change", () => updateSmisSave(d));
    d.showModal();
    return d;
  }
  let smisGroups = [];
  function drawSmis(d) {
    smisGroups = pairSmis(smisFound);
    const row = (g, i) => {
      const prior = smisFind(g), a = g.arr, p = g.dep, x = a || p;
      const t = (lbl, v) => (v ? `<span>${lbl} <b>${smisHM(v)}</b></span>` : "");
      const part = (!a || smisPartial(a)) && (!p || smisPartial(p)); // chỉ có số hiệu (bị cắt mép ảnh) → bỏ tick sẵn
      const route = `${a?.from || ""}-CXR-${p?.to || ""}`.replace(/^-|-$/g, "");
      return `<label class="smis-row${part ? " part" : ""}"><input type="checkbox" data-gi="${i}" ${part ? "" : "checked"}><span class="smis-main"><b>${escape(a?.no || "—")} / ${escape(p?.no || "—")}</b><span class="smis-tag ${part ? "part" : prior ? "upd" : "new"}">${part ? "Thiếu dữ liệu · chụp thêm" : prior ? "Cập nhật" : "Mới"}</span><small>${escape(route)} · ${escape(x.date.split("-").reverse().join("/"))}</small><small>REG <b>${escape(a?.reg || p?.reg || "?")}</b> · ${escape(a?.ac || p?.ac || "")} · BAY <b>${escape(a?.bay || p?.bay || "")}</b></small><small class="smis-times">${a ? t("STA", a.st) + t("ETA", a.et) + t("ATA", a.at) : ""}${p ? t("STD", p.st) + t("ETD", p.et) + t("ATD", p.at) : ""}</small></span></label>`;
    };
    d.querySelector(".smis-list").innerHTML = smisGroups.map(row).join("");
    const nA = smisFound.filter((x) => x.dir === "ARR").length, nD = smisFound.length - nA;
    if (smisFound.length && !d.querySelector(".smis-status").textContent) d.querySelector(".smis-status").textContent = `Đọc được ${nA} ARR · ${nD} DEP → ${smisGroups.length} chuyến. Bỏ tick chuyến không cần.`;
    updateSmisSave(d);
  }
  function updateSmisSave(d) {
    const n = d.querySelectorAll("[data-gi]:checked").length, b = d.querySelector('[data-sm="save"]');
    b.disabled = !n;
    b.textContent = n ? `Lưu ${n} chuyến` : "Lưu";
  }
  async function saveSmis(d) {
    const b = d.querySelector('[data-sm="save"]');
    b.disabled = true;
    let ok = 0, fail = 0;
    for (const c of d.querySelectorAll("[data-gi]:checked")) {
      const g = smisGroups[+c.dataset.gi];
      try { await saveFlight(smisApply(g, smisFind(g)), "Lấy từ SMIS", false); ok++; } catch (err) { fail++; console.warn(err); }
    }
    d.close();
    render();
    notice(`Đã lưu ${ok} chuyến từ SMIS` + (fail ? ` · ${fail} chuyến lỗi` : ""));
  }
  window.__smis = { parseSmis, mergeSmis, pairSmis, smisApply }; // để kiểm thử
  function openSmis() {
    smisFound = [];
    openSmisSheet();
    pickSmis();
  }

  function openBbbtQuick() {
    const f = active();
    if (!f || !canEdit(f) || templateId !== BBBT) return;
    const fields = formFields(), get = (id) => fields.find((x) => x.id === id);
    let d = document.getElementById("bbbtQuick");
    if (d) d.remove();
    d = document.createElement("dialog");
    d.id = "bbbtQuick";
    d.className = "m3-sheet";
    document.body.appendChild(d);
    const val = (id) => formValue(f, get(id));
    const letters = "abcdefgh";
    const chips = (ids, grp) => ids.map((id, i) => `<label class="bq-chip"><input type="checkbox" data-id="${id}" ${val(id) === true ? "checked" : ""}><span>${/^Hư hỏng/.test(grp) ? letters[i] + ". " : ""}${escape(BBBT_VI[id] || get(id).label)}</span></label>`).join("");
    d.innerHTML = `<div class="sheet-handle"></div><h2>Nhập nhanh BBBT</h2>
      <div class="bq-row"><label><input placeholder="Tên (dòng 1)" data-t="bbbtPerson1" value="${escape(val("bbbtPerson1") || "")}" autocapitalize="characters"></label><label><input placeholder="Chức vụ" data-t="bbbtDuty1" value="${escape(val("bbbtDuty1") || "")}" autocapitalize="characters"></label></div>
      <div class="bq-row"><label><input placeholder="Tên (dòng 2)" data-t="bbbtPerson2" value="${escape(val("bbbtPerson2") || "")}" autocapitalize="characters"></label><label><input placeholder="Chức vụ" data-t="bbbtDuty2" value="${escape(val("bbbtDuty2") || "")}" autocapitalize="characters"></label></div>
      <label class="bq-one"><input placeholder="Số BBBT / Chi tiết bất thường" data-t="bbbtDetail" value="${escape(val("bbbtDetail") || "")}" autocapitalize="characters"></label>
      <div class="bq-grp bq-photorow"><b>Ảnh <span id="bqPhotoCount"></span></b><button type="button" class="bq-addphoto" data-bq="photo" aria-label="Chọn ảnh">＋ Thêm ảnh</button><div class="bq-photos" id="bqPhotos"></div></div>
      ${BBBT_GROUPS.map(([t, ids]) => `<div class="bq-grp"><b>${t}</b><div class="bq-chips">${chips(ids, t)}</div></div>`).join("")}
      <div class="dialog-actions"><button type="button" class="text-btn" data-bq="x">Bỏ qua</button><button type="button" class="primary-btn" data-bq="ok">Xong</button></div>`;
    const drawPhotos = () => {
      const v = photoVals().filter(Boolean);
      d.querySelector("#bqPhotoCount").textContent = "(" + v.length + "/12)";
      d.querySelector("#bqPhotos").innerHTML = v.map((u) => `<img src="${u}" alt="">`).join("");
      d.querySelector('[data-bq="photo"]').disabled = v.length >= 12;
    };
    drawPhotos();
    window.__bbbtQuickRefresh = () => { if (d.isConnected && d.open) drawPhotos(); };
    d.querySelector('[data-bq="photo"]').onclick = () => pickPhotos({ id: "bbbtPhoto1", replace: false });
    d.addEventListener("close", () => { window.__bbbtQuickRefresh = null; });
    d.querySelector('[data-bq="x"]').onclick = () => d.close();
    d.querySelector('[data-bq="ok"]').onclick = async () => {
      const cur = active(), up = {};
      d.querySelectorAll("[data-t]").forEach((i) => (up[i.dataset.t] = i.value.trim().toUpperCase()));
      d.querySelectorAll("[data-id]").forEach((i) => (up[i.dataset.id] = i.checked));
      try { localStorage.setItem("cxrBbbtPerson", JSON.stringify({ name: up.bbbtPerson1, duty: up.bbbtDuty1, name2: up.bbbtPerson2, duty2: up.bbbtDuty2 })); } catch {}
      const completedForms = { ...cur.completedForms };
      delete completedForms.bbbt;
      d.close();
      await saveFlight({ ...cur, values: { ...cur.values, bbbt: { ...cur.values?.bbbt, ...up } }, completedForms }, "BBBT nhập nhanh", true);
    };
    // Đang gõ chữ (bàn phím mở): ẩn tạm các ô tick cho đủ chỗ; Enter/bấm ra ngoài ô để hiện lại.
    const ti = [...d.querySelectorAll("[data-t]")];
    ti.forEach((i, n) => {
      i.addEventListener("focus", () => d.classList.add("kb"));
      i.addEventListener("blur", () => setTimeout(() => { if (!ti.includes(document.activeElement)) d.classList.remove("kb"); }, 120));
      i.addEventListener("keydown", (e) => {
        if (e.key !== "Enter") return;
        e.preventDefault();
        if (ti[n + 1]) ti[n + 1].focus(); else i.blur();
      });
    });
    d.showModal();
    // Không tự nhảy vào ô Tên: để hiện đủ các nhóm ô tick; bấm vào ô nào thì gõ ô đó.
  }
  window.openBbbtQuick = openBbbtQuick;
  // Chữ ký BBBT: lưu lại làm mặc định cho chuyến sau (vẫn sửa/ký lại được).
  const SIG_RE = /^bbbtSig(Airline|Agent1|Agent2)$/;
  const sigKey = (id) => "cxrBbbtSig_" + id;
  // Phiếu Ramp VZ: nhớ Tên / Mã nhân viên cho chuyến sau (vẫn sửa được).
  const VZ_KEEP = { vzName: "cxrVzName", vzStaffId: "cxrVzStaff" };
  function rememberVz(field, value, formId) {
    if (formId !== "vzramp" || !VZ_KEEP[field.id]) return;
    try { localStorage.setItem(VZ_KEEP[field.id], String(value || "")); } catch {}
  }
  function rememberSig(field, value, formId) {
    rememberVz(field, value, formId);
    if (formId !== BBBT || !SIG_RE.test(field.id)) return;
    try { if (typeof value === "string" && value.startsWith("data:image/")) localStorage.setItem(sigKey(field.id), value); } catch {}
  }
  const rawCommitEntry = commitEntry;
  commitEntry = function (field, value, opts) { rememberSig(field, value, opts?.formId || templateId); return rawCommitEntry.apply(this, arguments); };
  const rawQueueCommit = queueInlineCommit;
  queueInlineCommit = function (field, value, ctx) { rememberSig(field, value, ctx?.formId || templateId); return rawQueueCommit.apply(this, arguments); };
  const oldFormValue = formValue;
  formValue = function (f, field) {
    const v = oldFormValue(f, field);
    // BBBT: dòng nhiệm vụ đầu tiên mặc định COORDINATOR (chỉ khi chưa từng nhập; xóa tay thì để trống).
    if (VZ_KEEP[field.id] && f.values?.vzramp?.[field.id] === undefined) { try { return localStorage.getItem(VZ_KEEP[field.id]) || v; } catch { return v; } }
    if (SIG_RE.test(field.id) && f.values?.bbbt?.[field.id] === undefined) { try { return localStorage.getItem(sigKey(field.id)) || v; } catch { return v; } }
    if (field.id === "bbbtPerson1" && f.values?.bbbt?.bbbtPerson1 === undefined) return bbbtSaved().name;
    if (field.id === "bbbtPerson2" && f.values?.bbbt?.bbbtPerson2 === undefined) return bbbtSaved().name2 || "";
    if (field.id === "bbbtDuty2" && f.values?.bbbt?.bbbtDuty2 === undefined) return bbbtSaved().duty2 || "";
    if (field.id === "bbbtDuty1" && f.values?.bbbt?.bbbtDuty1 === undefined) return bbbtSaved().duty || "COORDINATOR";
    // BBBT mới: Parking bay / Off-loading / Baggage tick sẵn (bỏ tick vẫn được).
    if (BBBT_AUTOTICK.includes(field.id) && f.values?.bbbt?.[field.id] === undefined) return true;
    if ((v === "" || v == null) && SYNC_KEYS.test(field.id)) return initialFormValue(f, field);
    return v;
  };
  // ---------- 42.1 / 42.3: ARR Delay (mins) tự tính = giờ A/C chocked (dòng 5, Start) − STA ----------
  // Chỉ tự điền khi người dùng chưa tự nhập/N/A ô này. Sớm hoặc đúng giờ → 0. Qua nửa đêm vẫn tính đúng.
  const DELAY_FORMS = { "fsags42.1": "f421_", "fsags42.3": "" };
  const toMin = (t) => {
    const m = String(t ?? "").trim().match(/^(\d{1,2}):?(\d{2})$/);
    return m && +m[1] < 24 && +m[2] < 60 ? +m[1] * 60 + +m[2] : null;
  };
  // Số phút trễ (có dấu): âm/0 = đến sớm/đúng giờ; null = chưa đủ giờ.
  function arrDelayRaw(f, tid = templateId) {
    const pre = DELAY_FORMS[tid];
    if (pre === undefined || !f) return null;
    const list = formFields(tid),
      get = (id) => {
        const fl = list.find((x) => x.id === pre + id);
        return fl ? formValue(f, fl) : "";
      };
    const chock = toMin(get("h5Start")),
      sta = toMin(get("sta") || f.sta);
    if (chock === null || sta === null) return null;
    let d = chock - sta;
    if (d < -720) d += 1440;
    if (d > 720) d -= 1440;
    return d;
  }
  // Phút trễ dùng để tick No/Yes: ưu tiên số người dùng tự nhập; "N/A"/chữ → không tự tick.
  function arrDelayForTick(f, tid = templateId) {
    const pre = DELAY_FORMS[tid],
      own = f?.values?.[tid]?.[pre + "arrDelayMins"];
    if (own !== undefined && own !== "") return /^\d+$/.test(String(own).trim()) ? +own : null;
    return arrDelayRaw(f, tid);
  }
  function arrDelayAuto(f, tid = templateId) {
    const pre = DELAY_FORMS[tid];
    if (pre === undefined || !f) return "";
    const list = formFields(tid),
      get = (id) => {
        const fl = list.find((x) => x.id === pre + id);
        return fl ? formValue(f, fl) : "";
      };
    const chock = toMin(get("h5Start")),
      sta = toMin(get("sta") || f.sta);
    if (chock === null || sta === null) return "";
    let d = chock - sta;
    if (d < -720) d += 1440; // chocked sau nửa đêm
    if (d > 720) d -= 1440; // STA sau nửa đêm, đến sớm
    return String(Math.max(0, d));
  }
  // Sửa giờ chocked / STA → cập nhật ngay ô ARR Delay trên giấy.
  function refreshArrDelay() {
    const pre = DELAY_FORMS[templateId];
    if (pre === undefined) return;
    const fl = formFields().find((x) => x.id === pre + "arrDelayMins"),
      el = fl && document.querySelector(`[data-field="${fl.id}"]`);
    if (!el) return;
    if (el.contains(document.activeElement)) return void setTimeout(refreshArrDelay, 300);
    const val = formValue(active(), fl);
    el.querySelector(".field-value").innerHTML = renderWritingText(fl, val);
    el.classList.toggle("blank", !val);
    const inp = el.querySelector(".paper-input");
    if (inp) inp.value = val;
    for (const id of ["arrDelayNo", "arrDelayYes"]) {
      const cf = formFields().find((x) => x.id === pre + id),
        ce = cf && document.querySelector(`[data-field="${cf.id}"]`);
      if (!ce) continue;
      const cv = !!formValue(active(), cf);
      ce.querySelector(".field-value").innerHTML = renderCheckMark(cf, cv);
      ce.setAttribute("aria-checked", String(cv));
      ce.classList.toggle("blank", !cv);
    }
  }
  const delayQueueCommit = queueInlineCommit;
  queueInlineCommit = function (field, value, ctx) {
    const r = delayQueueCommit.apply(this, arguments);
    if (/^(?:f421_)?(?:h5Start|sta|arrDelayMins)$/.test(field?.id || "")) Promise.resolve(r).finally(() => setTimeout(refreshArrDelay, 0));
    return r;
  };
  initialFormValue = function (f, field) {
    const k = field.id.replace(/^(f421_|f551_|f09_|f208_)/, "");
    if (k === "fltBefore") return splitFlight(f.flight)[0];
    if (k === "fltAfter") return splitFlight(f.flight)[1];
    if (k === "bayBefore" || k === "bay") return f.stand || ""; // BAY trong hộp tạo chuyến → ô BAY trên mẫu
    if (k === "arrPaxTTL") return f.pax || ""; // ARR PAX TTL
    if (k === "yBag" || k === "arrYBag") return f.bags || ""; // Y BAG
    if (k === "priorityBag" || k === "arrFCBag") return f.cbag || ""; // Priority (C) BAG
    if (k === "arrCargo") return f.cargo || ""; // ARR CARGO
    if (k === "bbbtRegn") return f.reg || ""; // A/C Regn. của BBBT (bản gốc tìm nhầm id bbbtACReg)
    if (k === "bbbtAcType") return f.acType || ""; // AC TYPE của BBBT đồng bộ từ hộp tạo chuyến
    if (k === "bbbtFlight") return f.flight || ""; // ô "Flight No." của BBBT (bản gốc tìm nhầm id bbbtFlightNo)
    // ----- Phiếu Ramp VZ: đồng bộ từ hộp tạo chuyến -----
    if (/^vz/.test(k)) {
      const fl = String(f.flight || "").split(/\s*\/\s*/).map((x) => x.replace(/^VZ\s*/i, "")).filter(Boolean).join(" / ");
      const ac = String(f.acType || "").toUpperCase();
      switch (k) {
        case "vzFlight": return fl;
        case "vzRegn": return String(f.reg || "").replace(/^HS\s*-?\s*/i, "");
        case "vzStation": return "CXR";
        case "vzDate": return f.date ? f.date.split("-").reverse().join("/") : "";
        case "vzRouting": return f.route || "";
        case "vzParking": return f.stand || "";
        case "vzA320": return /320/.test(ac) ? true : "";
        case "vzA321": return /321/.test(ac) ? true : "";
        case "vzB738": return /73[78]|B73/.test(ac) ? true : "";
        case "vzSta": return f.sta || "";
        case "vzEta": return f.ata || f.sta || ""; // ETA từ hộp tạo chuyến (trống thì lấy STA)
        case "vzEtd": return f.atd || f.std || ""; // ETD từ hộp tạo chuyến (trống thì lấy STD)
        case "vzAta": return f.ataAct || ""; // ATA thực tế: lấy từ SMIS (nếu có), không thì nhập tay
        case "vzStd": return f.std || "";
        case "vzAtd": return f.atdAct || ""; // ATD thực tế: lấy từ SMIS (nếu có), không thì nhập tay
        case "vzArrPax": return f.pax || "";
        case "vzArrCargo": return f.cargo || "";
        case "vzArrBag": { // Baggage PCS/KGS: tổng số kiện (Y BAG + C BAG) của hộp tạo chuyến, "/" để nhập tiếp số kg
          const n = (Number(f.bags) || 0) + (Number(f.cbag) || 0);
          return n ? n + " /" : "";
        }
      }
    }
    return oldInitial(f, field);
  };
  // ARR Delay tự tính / tự tick đặt ở giá trị mặc định của ô → màn hình, N/A và PDF dùng chung một kết quả.
  // (Người dùng đã tự nhập/tick/N/A thì app dùng giá trị đã lưu, không gọi tới đây.)
  const delayInitial = initialFormValue;
  initialFormValue = function (f, field) {
    const pre = DELAY_FORMS[templateId];
    if (pre !== undefined && field) {
      if (field.id === pre + "arrDelayMins") return arrDelayAuto(f);
      if (field.id === pre + "arrDelayNo" || field.id === pre + "arrDelayYes") {
        const d = arrDelayForTick(f);
        if (d !== null) return field.id.endsWith("Yes") ? d > 0 : d <= 0;
      }
    }
    return delayInitial(f, field);
  };
  // VZ Ramp phần Baggage: Tractor no. của 1st cart / Last cart dùng chung cho Unloading và Loading →
  // nhập ở khung nào thì ô tương ứng ở khung kia tự lấy số đó. Ô đã nhập/sửa tay (kể cả xoá trống) giữ nguyên.
  const VZ_TRACTOR_PAIR = { vz_bu_firstTr: "vz_bl_firstTr", vz_bl_firstTr: "vz_bu_firstTr", vz_bu_lastTr: "vz_bl_lastTr", vz_bl_lastTr: "vz_bu_lastTr" };
  const tractorInitial = initialFormValue;
  initialFormValue = function (f, field) {
    const other = templateId === "vzramp" && field && VZ_TRACTOR_PAIR[field.id];
    if (other) {
      const v = String(f?.values?.vzramp?.[other] ?? "").trim();
      if (v && !/^(N\/A|NIL)$/i.test(v)) return v;
    }
    return tractorInitial(f, field);
  };
  // Lưu xong ô Tractor → cập nhật ngay ô đi cặp trên màn hình (nếu ô đó chưa nhập tay).
  const tractorQueue = queueInlineCommit;
  queueInlineCommit = function (field, value, ctx) {
    const task = tractorQueue.apply(this, arguments);
    const other = (ctx?.formId || templateId) === "vzramp" && VZ_TRACTOR_PAIR[field?.id];
    if (other && task?.then)
      task.then(() => {
        try {
          const f = active(), fl = formFields().find((x) => x.id === other), el = document.querySelector(`[data-field="${other}"]`);
          if (!f || !fl || !el || templateId !== "vzramp" || Object.hasOwn(f.values?.vzramp || {}, other)) return;
          const v = formValue(f, fl) ?? "", box = el.querySelector(".field-value"), inp = el.querySelector(".paper-input");
          if (box) box.innerHTML = renderWritingText(fl, v);
          el.classList.toggle("blank", !v);
          if (inp && document.activeElement !== inp) inp.value = v;
        } catch {}
      }).catch(() => {});
    return task;
  };

  // ---------- Ô đang gõ: chữ đúng ngang chữ đã điền (theo font thật của máy) ----------
  // CSS đặt ô nhập theo giả định "đường chân chữ cách đỉnh 0.9em"; font thật mỗi máy khác nhau (iOS Times, Android Noto Serif…)
  // nên chữ lúc gõ bị tụt xuống đè dòng chấm. Đo ascent/descent thật rồi dịch ô nhập cho khớp.
  const inkMetrics = {};
  function fontMetrics(font) {
    if (inkMetrics[font]) return inkMetrics[font];
    try {
      const ctx = document.createElement("canvas").getContext("2d");
      ctx.font = font;
      const m = ctx.measureText("ẠJỴQgÁ");
      if (!m.fontBoundingBoxAscent) return null;
      const size = parseFloat(ctx.font) || 100;
      return (inkMetrics[font] = { a: m.fontBoundingBoxAscent / size, d: m.fontBoundingBoxDescent / size });
    } catch {
      return null;
    }
  }
  function alignTypingBaseline() {
    document.querySelectorAll(".inline-field .paper-input").forEach((i) => {
      const cs = getComputedStyle(i),
        fs = parseFloat(cs.fontSize);
      if (!fs) return;
      const m = fontMetrics(`${cs.fontWeight} 100px ${cs.fontFamily}`);
      if (!m) return;
      const lh = cs.lineHeight === "normal" ? (m.a + m.d) * fs : parseFloat(cs.lineHeight);
      if (i.tagName === "TEXTAREA" && !i.closest("[data-field]")?.style.getPropertyValue("--input-line-height").includes("cqw")) return;
      const shiftEm = 0.9 - ((lh / fs - (m.a + m.d)) / 2 + m.a);
      i.style.transform = Math.abs(shiftEm) > 0.005 ? `translateY(${shiftEm.toFixed(3)}em)` : "";
    });
  }
  // Ô trống trong bảng kẻ: khung xanh lúc nhập nằm ĐÚNG trên 4 đường kẻ đen của ô.
  // [trái, trên, phải, dưới] = tâm đường kẻ (px ảnh gốc), dò từ ảnh mẫu.
  const CELL_LINES = {"fsags208":{"f208_awb1":[69,387,173,424],"f208_totalPieces1":[173,387,273,424],"f208_dest1":[273,387,347,424],"f208_g1Pieces_r1":[346,387,421,424],"f208_g1Weight_r1":[421,387,532,424],"f208_g2Pieces_r1":[532,387,604,424],"f208_g2Weight_r1":[603,387,715,424],"f208_g3Pieces_r1":[714,387,786,424],"f208_g3Weight_r1":[785,387,899,424],"f208_g4Pieces_r1":[898,387,970,424],"f208_g4Weight_r1":[969,387,1077,424],"f208_g5Pieces_r1":[1076,387,1147,424],"f208_g5Weight_r1":[1146,387,1249,424],"f208_awb2":[69,424,173,461],"f208_totalPieces2":[173,424,273,461],"f208_dest2":[273,424,347,461],"f208_g1Pieces_r2":[346,424,421,461],"f208_g1Weight_r2":[421,424,532,461],"f208_g2Pieces_r2":[532,424,604,461],"f208_g2Weight_r2":[603,424,715,461],"f208_g3Pieces_r2":[714,424,786,461],"f208_g3Weight_r2":[785,424,898,461],"f208_g4Pieces_r2":[898,424,970,461],"f208_g4Weight_r2":[969,424,1077,461],"f208_g5Pieces_r2":[1076,424,1147,461],"f208_g5Weight_r2":[1146,424,1249,461],"f208_awb3":[69,461,173,499],"f208_totalPieces3":[173,461,273,499],"f208_dest3":[273,461,347,499],"f208_g1Pieces_r3":[346,461,421,499],"f208_g1Weight_r3":[421,461,532,499],"f208_g2Pieces_r3":[532,461,604,499],"f208_g2Weight_r3":[603,461,715,499],"f208_g3Pieces_r3":[714,461,786,499],"f208_g3Weight_r3":[785,461,899,499],"f208_g4Pieces_r3":[898,461,970,499],"f208_g4Weight_r3":[969,461,1077,499],"f208_g5Pieces_r3":[1076,461,1147,499],"f208_g5Weight_r3":[1146,461,1249,499],"f208_awb4":[69,499,173,538],"f208_totalPieces4":[173,499,273,538],"f208_dest4":[273,498,347,538],"f208_g1Pieces_r4":[346,499,421,538],"f208_g1Weight_r4":[421,499,532,538],"f208_g2Pieces_r4":[532,499,604,538],"f208_g2Weight_r4":[603,499,715,538],"f208_g3Pieces_r4":[714,499,786,538],"f208_g3Weight_r4":[785,499,898,538],"f208_g4Pieces_r4":[898,499,970,538],"f208_g4Weight_r4":[969,499,1077,538],"f208_g5Pieces_r4":[1076,499,1147,538],"f208_g5Weight_r4":[1146,499,1249,538],"f208_awb5":[69,537,173,576],"f208_totalPieces5":[173,537,273,576],"f208_dest5":[273,537,347,576],"f208_g1Pieces_r5":[346,537,421,576],"f208_g1Weight_r5":[421,537,532,576],"f208_g2Pieces_r5":[532,537,604,576],"f208_g2Weight_r5":[603,537,715,576],"f208_g3Pieces_r5":[714,537,786,576],"f208_g3Weight_r5":[785,537,899,576],"f208_g4Pieces_r5":[898,537,970,576],"f208_g4Weight_r5":[969,537,1077,576],"f208_g5Pieces_r5":[1076,537,1147,576],"f208_g5Weight_r5":[1146,537,1249,576],"f208_awb6":[69,575,173,614],"f208_totalPieces6":[173,575,273,614],"f208_dest6":[273,575,347,614],"f208_g1Pieces_r6":[346,575,421,614],"f208_g1Weight_r6":[421,575,532,614],"f208_g2Pieces_r6":[532,575,604,614],"f208_g2Weight_r6":[603,575,715,614],"f208_g3Pieces_r6":[714,575,786,614],"f208_g3Weight_r6":[785,575,898,614],"f208_g4Pieces_r6":[898,575,970,614],"f208_g4Weight_r6":[969,575,1077,614],"f208_g5Pieces_r6":[1076,575,1147,614],"f208_g5Weight_r6":[1146,575,1249,614],"f208_awb7":[69,613,173,652],"f208_totalPieces7":[173,613,273,652],"f208_dest7":[273,613,347,652],"f208_g1Pieces_r7":[346,613,421,652],"f208_g1Weight_r7":[421,613,532,652],"f208_g2Pieces_r7":[532,613,604,652],"f208_g2Weight_r7":[603,613,715,652],"f208_g3Pieces_r7":[714,613,786,652],"f208_g3Weight_r7":[785,613,899,652],"f208_g4Pieces_r7":[898,613,970,652],"f208_g4Weight_r7":[969,613,1077,652],"f208_g5Pieces_r7":[1076,613,1147,652],"f208_g5Weight_r7":[1146,613,1249,652],"f208_netWeight1":[346,651,532,689],"f208_netWeight2":[532,651,715,689],"f208_netWeight3":[714,651,898,689],"f208_netWeight4":[898,651,1077,689],"f208_netWeight5":[1076,651,1249,689],"f208_tareWeight1":[346,689,532,723],"f208_tareWeight2":[532,689,715,723],"f208_tareWeight3":[714,689,899,723],"f208_tareWeight4":[898,689,1077,723],"f208_tareWeight5":[1076,689,1249,723],"f208_grossPieces1":[346,722,420,765],"f208_grossWeight1":[419,722,532,765],"f208_grossPieces2":[532,722,604,765],"f208_grossWeight2":[604,722,715,765],"f208_grossPieces3":[714,722,786,765],"f208_grossWeight3":[785,722,898,765],"f208_grossPieces4":[898,722,970,765],"f208_grossWeight4":[969,722,1077,765],"f208_grossPieces5":[1076,722,1148,765],"f208_grossWeight5":[1147,722,1249,765],"f208_totalPieces":[1249,722,1334,765],"f208_totalWeight":[1334,722,1419,765],"f208_remark":[714,765,899,821]},"fsags09":{"f09_supA1":[125,1103,237,1140],"f09_supA1_2":[236,1103,355,1140],"f09_supB1":[428,1103,533,1140],"f09_supB1_2":[532,1103,636,1140],"f09_supC1":[708,1103,813,1140],"f09_supC1_2":[812,1103,916,1140],"f09_supD1":[989,1103,1100,1140],"f09_supD1_2":[1099,1103,1182,1140],"f09_supA2":[125,1139,237,1176],"f09_supA2_2":[236,1139,355,1176],"f09_supB2":[428,1139,533,1176],"f09_supB2_2":[532,1139,636,1176],"f09_supC2":[708,1139,813,1176],"f09_supC2_2":[812,1139,916,1176],"f09_supD2":[989,1139,1100,1176],"f09_supD2_2":[1099,1139,1182,1176],"f09_supA3":[125,1175,237,1212],"f09_supA3_2":[236,1175,355,1212],"f09_supB3":[428,1175,533,1212],"f09_supB3_2":[532,1175,636,1212],"f09_supC3":[708,1175,813,1212],"f09_supC3_2":[812,1175,916,1212],"f09_supD3":[989,1175,1100,1212],"f09_supD3_2":[1099,1175,1182,1212],"f09_supA4":[125,1211,237,1248],"f09_supA4_2":[236,1211,355,1248],"f09_supB4":[428,1211,533,1248],"f09_supB4_2":[532,1211,636,1248],"f09_supC4":[708,1211,813,1248],"f09_supC4_2":[812,1211,916,1248],"f09_supD4":[989,1211,1100,1248],"f09_supD4_2":[1099,1211,1182,1248],"f09_supA5":[125,1247,237,1284],"f09_supA5_2":[236,1247,355,1284],"f09_supB5":[428,1247,533,1284],"f09_supB5_2":[532,1247,636,1284],"f09_supC5":[708,1247,813,1284],"f09_supC5_2":[812,1247,916,1284],"f09_supD5":[989,1247,1100,1284],"f09_supD5_2":[1099,1247,1182,1284],"f09_mon_checkAtaGateActual":[597,1463,814,1500],"f09_ckiTTL":[289,304,406,347],"f09_ckiADL":[405,304,509,347],"f09_ckiCHD":[508,304,613,347],"f09_ckiINF":[612,304,716,347],"f09_ckiF":[715,304,814,347],"f09_ckiC":[813,304,899,347],"f09_ckiJMP":[898,304,986,347],"f09_transferTTL":[289,346,406,389],"f09_transferADL":[405,346,509,389],"f09_transferCHD":[508,346,613,389],"f09_transferINF":[612,346,716,389],"f09_transferF":[715,346,814,389],"f09_transferC":[813,346,899,389],"f09_transferJMP":[898,346,986,389],"f09_transitTTL":[289,388,406,432],"f09_transitADL":[405,388,509,432],"f09_transitCHD":[508,388,613,432],"f09_transitINF":[612,388,716,432],"f09_transitF":[715,388,814,432],"f09_transitC":[813,388,899,432],"f09_transitJMP":[898,388,986,432],"f09_totalTTL":[289,431,406,474],"f09_totalADL":[405,431,509,474],"f09_totalCHD":[508,431,613,474],"f09_totalINF":[612,431,716,474],"f09_totalF":[715,431,814,474],"f09_totalC":[813,431,899,474],"f09_totalJMP":[898,431,986,474],"f09_lmcTTL":[289,473,406,516],"f09_lmcADL":[405,473,509,516],"f09_lmcCHD":[508,473,613,516],"f09_lmcINF":[612,473,716,516],"f09_lmcF":[715,473,814,516],"f09_lmcC":[813,473,899,516],"f09_lmcJMP":[898,473,986,516],"f09_finalTTL":[289,515,406,558],"f09_finalADL":[405,515,509,558],"f09_finalCHD":[508,515,613,558],"f09_finalINF":[612,515,716,558],"f09_finalF":[715,515,814,558],"f09_finalC":[813,515,899,558],"f09_finalJMP":[898,515,986,558]},"fsags55.1":{"f551_transit_bag":[176,513,613,545],"f551_transit_cargo":[176,545,613,576],"f551_transit_mail":[176,575,613,607],"f551_inFCRemark":[998,1461,1162,1489],"f551_inYRemark":[998,1488,1162,1517],"f551_inCargoRemark":[998,1516,1162,1544],"f551_outCargoMailSideRemark":[998,421,1161,450],"f551_outCargoULDRemark":[998,449,1161,477],"f551_outBagULDRemark":[998,476,1161,504],"f551_confirmPlannerPlanned":[623,503,802,531],"f551_confirmPlannerActual":[801,503,999,531],"f551_confirmPlannerRemark":[998,503,1161,531],"f551_confirmBagSectionRemark":[998,531,1161,559],"f551_confirmBagSectionPlanned":[623,531,802,559],"f551_confirmBagSectionActual":[801,531,999,559],"f551_cargoDoorsClosedRemark":[998,558,1161,586],"f551_cargoDoorsClosedPlanned":[623,558,802,586],"f551_cargoDoorsClosedActual":[801,558,999,586],"f551_offDest1":[85,735,163,783],"f551_offPcs1":[162,735,281,783],"f551_offTag1":[280,735,561,783],"f551_offNotified1":[561,735,665,783],"f551_offUld1":[665,735,843,783],"f551_offCompleted1":[842,735,976,783],"f551_offReloadTime1":[975,735,1079,783],"f551_offReloadPos1":[1078,735,1156,783],"f551_offDest2":[85,782,163,830],"f551_offPcs2":[162,782,281,830],"f551_offTag2":[280,782,561,830],"f551_offNotified2":[561,782,665,830],"f551_offUld2":[665,782,843,830],"f551_offCompleted2":[842,782,976,830],"f551_offReloadTime2":[975,782,1079,830],"f551_offReloadPos2":[1078,782,1156,830],"f551_offDest3":[85,829,163,877],"f551_offPcs3":[162,829,281,877],"f551_offTag3":[280,829,561,877],"f551_offNotified3":[561,829,665,877],"f551_offUld3":[665,829,843,877],"f551_offCompleted3":[842,829,976,877],"f551_offReloadTime3":[975,829,1079,877],"f551_offReloadPos3":[1078,829,1156,877],"f551_offDest4":[85,876,163,925],"f551_offPcs4":[162,876,281,925],"f551_offTag4":[280,876,561,925],"f551_offNotified4":[561,876,665,925],"f551_offUld4":[665,876,843,925],"f551_offCompleted4":[842,876,976,925],"f551_offReloadTime4":[975,876,1079,925],"f551_offReloadPos4":[1078,876,1156,925],"f551_offDest5":[85,924,163,972],"f551_offPcs5":[162,924,281,972],"f551_offTag5":[280,924,561,972],"f551_offNotified5":[561,924,665,972],"f551_offUld5":[665,924,843,972],"f551_offCompleted5":[842,924,976,972],"f551_offReloadTime5":[975,924,1079,972],"f551_offReloadPos5":[1078,924,1156,972]},"fsags42.1":{"f421_h5Start":[472,773,563,801],"f421_h6Start":[472,800,563,829],"f421_h7Start":[472,828,563,856],"f421_h8Start":[472,855,563,883],"f421_h8Finish":[562,855,651,883],"f421_h9Start":[472,989,563,1017],"f421_h9Finish":[562,989,651,1017],"f421_h10Start":[472,1016,563,1045],"f421_h10Finish":[562,1016,651,1045],"f421_h11Start":[472,1044,563,1072],"f421_h11Finish":[562,1044,651,1072],"f421_h12Start":[472,1071,563,1099],"f421_h13Start":[472,1098,563,1127],"f421_h14Start":[472,1126,563,1154],"f421_h15Start":[472,1153,563,1182],"f421_h16Start":[472,1181,563,1209],"f421_h17Start":[472,1208,563,1236],"f421_h17Finish":[562,1208,651,1236],"f421_h18Start":[472,1235,563,1264],"f421_h19Start":[472,1263,563,1291],"f421_b1TotalBags":[650,1263,829,1319],"f421_b2TotalBags":[828,1263,1006,1319],"f421_b3TotalBags":[1005,1263,1198,1319],"f421_h20Start":[472,1290,563,1319],"f421_h21Start":[472,1318,563,1349],"f421_h22Start":[472,1348,563,1379],"f421_h23Start":[472,1378,563,1409],"f421_h24Start":[472,1408,563,1439],"f421_offPcs1":[127,868,295,917],"f421_offDest1":[294,868,366,917],"f421_offTag1":[365,868,506,917],"f421_offNotified1":[505,868,653,917],"f421_offUld1":[652,868,767,917],"f421_offCompleted1":[766,868,941,917],"f421_offReloadTime1":[940,868,1082,917],"f421_offReloadPos1":[1081,868,1201,917],"f421_offPcs2":[127,916,295,966],"f421_offDest2":[294,916,366,966],"f421_offTag2":[365,916,506,966],"f421_offNotified2":[505,916,653,966],"f421_offUld2":[652,916,767,966],"f421_offCompleted2":[766,916,941,966],"f421_offReloadTime2":[940,916,1082,966],"f421_offReloadPos2":[1081,916,1201,966],"f421_offPcs3":[127,965,295,1014],"f421_offDest3":[294,965,366,1014],"f421_offTag3":[365,965,506,1014],"f421_offNotified3":[505,965,653,1014],"f421_offUld3":[652,965,767,1014],"f421_offCompleted3":[766,965,941,1014],"f421_offReloadTime3":[940,965,1082,1014],"f421_offReloadPos3":[1081,965,1201,1014],"f421_offPcs4":[127,1013,295,1062],"f421_offDest4":[294,1013,366,1062],"f421_offTag4":[365,1013,506,1062],"f421_offNotified4":[505,1013,653,1062],"f421_offUld4":[652,1013,767,1062],"f421_offCompleted4":[766,1013,941,1062],"f421_offReloadTime4":[940,1013,1082,1062],"f421_offReloadPos4":[1081,1013,1201,1062],"f421_offPcs5":[127,1061,295,1111],"f421_offDest5":[294,1061,366,1111],"f421_offTag5":[365,1061,506,1111],"f421_offNotified5":[505,1061,653,1111],"f421_offUld5":[652,1061,767,1111],"f421_offCompleted5":[766,1061,941,1111],"f421_offReloadTime5":[940,1061,1082,1111],"f421_offReloadPos5":[1081,1061,1201,1111],"f421_offPcs6":[127,1110,295,1159],"f421_offDest6":[294,1110,366,1159],"f421_offTag6":[365,1110,506,1159],"f421_offNotified6":[505,1110,653,1159],"f421_offUld6":[652,1110,767,1159],"f421_offCompleted6":[766,1110,941,1159],"f421_offReloadTime6":[940,1110,1082,1159],"f421_offReloadPos6":[1081,1110,1201,1159]},"fsags42.3":{"h5Start":[472,905,563,933],"offloadBagStart":[1020,905,1109,933],"offloadBagFinish":[1108,905,1198,933],"h6Start":[472,932,563,960],"offloadCargoStart":[1020,932,1109,960],"offloadCargoFinish":[1108,932,1198,960],"h7Start":[472,959,563,988],"h8Start":[472,987,563,1015],"h8Finish":[562,987,651,1015],"h9Start":[472,1094,563,1123],"h9Finish":[562,1094,651,1123],"h10Start":[472,1122,563,1152],"h10Finish":[562,1122,651,1152],"onloadCargoMailTime":[1003,1122,1198,1152],"h11Start":[472,1151,563,1180],"h11Finish":[562,1151,651,1180],"onloadCargoStart":[1003,1151,1099,1180],"onloadCargoFinish":[1098,1151,1198,1180],"h12Start":[472,1179,563,1207],"onloadBagStart":[1003,1179,1099,1207],"onloadBagFinish":[1098,1179,1198,1207],"h13Start":[472,1206,563,1235],"h14Start":[472,1234,563,1262],"h15Start":[472,1261,563,1289],"h16Start":[472,1288,563,1317],"h17Start":[472,1316,563,1344],"h17Finish":[562,1316,651,1344],"h18Start":[472,1343,563,1372],"h19Start":[472,1371,563,1399],"b1TotalBags":[650,1371,829,1426],"b2TotalBags":[828,1371,1006,1426],"b3TotalBags":[1005,1371,1198,1426],"h20Start":[472,1398,563,1426],"h21Start":[472,1425,563,1457],"h22Start":[472,1456,563,1487],"h23Start":[472,1486,563,1517],"h24Start":[472,1516,563,1547],"bag0notified":[505,1117,653,1166],"bag0uldNo":[652,1117,767,1166],"bag0pcs":[127,1117,295,1166],"bag0dest":[294,1117,366,1166],"bag0tag":[365,1117,506,1166],"bag0completed":[766,1117,941,1166],"bag0reload":[940,1117,1082,1166],"bag0pos":[1081,1117,1201,1166],"bag1uldNo":[652,1165,767,1215],"bag1notified":[505,1165,653,1215],"bag1pcs":[127,1165,295,1215],"bag1dest":[294,1165,366,1215],"bag1tag":[365,1165,506,1215],"bag1completed":[766,1165,941,1215],"bag1reload":[940,1165,1082,1215],"bag1pos":[1081,1165,1201,1215],"bag2uldNo":[652,1214,767,1263],"bag2notified":[505,1214,653,1263],"bag2pcs":[127,1214,295,1263],"bag2dest":[294,1214,366,1263],"bag2tag":[365,1214,506,1263],"bag2completed":[766,1214,941,1263],"bag2reload":[940,1214,1082,1263],"bag2pos":[1081,1214,1201,1263],"bag3notified":[505,1262,653,1311],"bag3uldNo":[652,1262,767,1311],"bag3pcs":[127,1262,295,1311],"bag3dest":[294,1262,366,1311],"bag3tag":[365,1262,506,1311],"bag3completed":[766,1262,941,1311],"bag3reload":[940,1262,1082,1311],"bag3pos":[1081,1262,1201,1311],"bag4uldNo":[652,1310,767,1360],"bag4notified":[505,1310,653,1360],"bag4pcs":[127,1310,295,1360],"bag4dest":[294,1310,366,1360],"bag4tag":[365,1310,506,1360],"bag4completed":[766,1310,941,1360],"bag4reload":[940,1310,1082,1360],"bag4pos":[1081,1310,1201,1360],"bag5pcs":[127,1359,295,1408],"bag5dest":[294,1359,366,1408],"bag5tag":[365,1359,506,1408],"bag5uldNo":[652,1359,767,1408],"bag5completed":[766,1359,941,1408],"bag5reload":[940,1359,1082,1408],"bag5pos":[1081,1359,1201,1408],"bag5notified":[505,1359,653,1408]},"vu":{"adults":[310,223,782,264],"children":[310,264,781,306],"infants":[310,305,781,347],"cabinBag":[310,347,781,388],"totalPax":[310,476,781,519],"remark":[310,520,782,590]},"vzramp":{"vzRouting":[227,176,465,207],"vz_bu_start":[367,461,494,493],"vz_bu_finish":[494,461,621,493],"vz_bl_start":[956,461,1110,493],"vz_bl_finish":[1110,461,1225,493],"vz_cu_start":[367,625,494,657],"vz_cu_finish":[494,625,621,657],"vz_cl_start":[956,625,1110,657],"vz_cl_finish":[1110,625,1225,657],"vzEq1Total":[398,847,465,878],"vzEq1Time":[465,847,621,878],"vzEq2Total":[398,878,465,909],"vzEq2Time":[465,878,621,909],"vzEq3Total":[398,909,465,941],"vzEq3Time":[465,909,621,941],"vzFodTime":[465,941,621,972],"vzLirPresent":[916,1246,1068,1278],"vzLirComplete":[1068,1246,1225,1278],"vzRefStart":[916,1277,1068,1309],"vzRefComplete":[1068,1277,1225,1309],"vzBoardComplete":[1068,1308,1225,1339],"vzInsFwdTime":[452,1331,620,1362],"vzDoorComplete":[1068,1338,1225,1370],"vzInsFwdNetTime":[452,1361,620,1391],"vzCargoClosed":[1068,1369,1225,1401],"vzInsFwdResTime":[452,1390,620,1420],"vzPushback":[1068,1400,1225,1432],"vzInsFwdPlacTime":[452,1419,620,1449],"vzWaterStart":[916,1432,1068,1464],"vzWaterComplete":[1068,1432,1225,1464],"vzInsAftTime":[452,1448,620,1479],"vzLavStart":[916,1463,1068,1495],"vzLavComplete":[1068,1463,1225,1495],"vzInsAftNetTime":[452,1478,620,1509],"vzBrakeStart":[916,1494,1068,1526],"vzBrakeComplete":[1068,1494,1225,1526],"vzInsAftResTime":[452,1508,620,1537],"vzGpuStart":[916,1525,1068,1557],"vzGpuComplete":[1068,1525,1225,1557],"vzInsAftPlacTime":[452,1536,620,1566],"vzAsuStart":[916,1556,1068,1588],"vzAsuComplete":[1068,1556,1225,1588],"vzInsLimitTime":[452,1566,620,1620],"vzAcuStart":[916,1587,1068,1619],"vzAcuComplete":[1068,1587,1225,1619],"vzInsNoDmgTime":[452,1619,620,1673],"vzInsDmgChk":[358,1672,452,1723],"vzInsDmgTime":[452,1672,620,1723]}};
  function applyCellLines() {
    const map = CELL_LINES[templateId];
    if (!map) return;
    const list = formFields();
    document.querySelectorAll(".inline-field[data-field]").forEach((el) => {
      const c = map[el.dataset.field],
        f = c && list.find((x) => x.id === el.dataset.field);
      el.classList.toggle("on-lines", !!f);
      if (!f) return;
      const W = f.refWidth || 1241,
        H = f.refHeight || 1755;
      const pct = (v, o, s) => (((v / (o === "x" ? W : H)) * 100 - f[o]) / f[s]) * 100;
      el.style.setProperty("--line-l", pct(c[0], "x", "w").toFixed(3) + "%");
      el.style.setProperty("--line-t", pct(c[1], "y", "h").toFixed(3) + "%");
      el.style.setProperty("--line-w", ((((c[2] - c[0]) / W) * 100) / f.w * 100).toFixed(3) + "%");
      el.style.setProperty("--line-h", ((((c[3] - c[1]) / H) * 100) / f.h * 100).toFixed(3) + "%");
    });
  }
  const rawDrawFields = drawFields;
  drawFields = function (...a) {
    const r = rawDrawFields.apply(this, a);
    try {
      alignTypingBaseline();
      applyCellLines();
    } catch {}
    return r;
  };

  // Họ tên dưới chữ ký: chữ to hơn một chút cho dễ đọc (formFields() ép mọi ô chữ về cỡ 12.8).
  const NAME_FONT = { f551_engineerName: 15, f551_loadingStaffName: 15 };
  // Chữ viết trên dòng chấm/gạch dưới: chân chữ ngồi ngay trên hàng chấm (như viết tay lên dòng kẻ).
  // Ô giờ (canh giữa ô) cùng hàng với ô chữ khác: dùng chung baseline để cả hàng thẳng hàng.
  function alignWriting(list) {
    for (const x of list) {
      // Ô "nhiều dòng" nhưng thực tế chỉ cao 1 dòng → nhập như ô 1 dòng (khung xanh vừa dòng, không phình 3 dòng khi bấm)
      const fpx = ((x.font || 12.8) / 794) * (x.refWidth || 1241);
      if (x.multiline && !x.lineStep && x.type !== "signature" && (x.h / 100) * (x.refHeight || 1755) < fpx * 1.8) x.multiline = false;
      if (x.baselineSource !== "printed-line" || x.baseline === undefined) continue;
      const W = x.refWidth || 1241,
        H = x.refHeight || 1755;
      x.baseline -= (((TYPED_SPOT[templateId]?.[x.id] ? 0 : 1) * W) / 1241 / H) * 100; // chân chữ ngồi sát trên hàng chấm; ô trong TYPED_SPOT: khoảng cách 0
    }
    const rowMates = list.filter((x) => x.baseline !== undefined && x.baselineSource === "field-box" && /^(text|number)$/.test(x.type)); // ô bảng cùng hàng
    for (const t of list) {
      if (t.baselineSource !== "cell-center") continue;
      const c = t.y + t.h / 2;
      const mates = rowMates.filter((m) => m.page === t.page && Math.abs(m.y - t.y) < 0.2 && Math.abs(m.h - t.h) < 0.2);
      if (!mates.length) continue;
      const b = mates.map((m) => m.baseline).sort((a, z) => a - z)[Math.floor(mates.length / 2)];
      if (b > t.y && b < t.y + t.h) t.baseline = b;
    }
  }
  const rawFormFields = formFields;
  formFields = function (...a) {
    const list = rawFormFields.apply(this, a);
    for (const x of list) if (NAME_FONT[x.id]) x.font = NAME_FONT[x.id];
    alignWriting(list);
    if (templateId === "bbbt") arrangePhotos(list);
    return list;
  };
  // ---------- Total Bags: "số kiện / số kg" (vd 24/350) ----------
  const BAGS_RE = /^(?:f421_)?b[123]TotalBags$/;
  const oldNumericKind = fieldNumericKind;
  fieldNumericKind = function (field) {
    return BAGS_RE.test(field.id) ? "bags" : oldNumericKind(field);
  };
  const oldNumericAllowed = numericEntryAllowed;
  numericEntryAllowed = function (kind, text) {
    return kind === "bags" ? /^\d{0,4}(?:\/\d{0,5}(?:[.,]\d{0,1})?)?$/.test(text) : oldNumericAllowed(kind, text);
  };
  const oldValidate = validateFieldInput;
  validateFieldInput = function (field, value) {
    if (fieldNumericKind(field) === "bags" && value !== "" && value != null && !numericEntryAllowed("bags", String(value).trim()))
      throw Error("Nhập số kiện, hoặc số kiện/số kg (vd 24/350).");
    return fieldNumericKind(field) === "bags" ? String(value ?? "").trim().replace(/\/$/, "") : oldValidate(field, value);
  };
  // Total Bags: dấu "/" LUÔN có khi nhập. Nhập số kiện trước "/", bấm Tiếp → nhảy ra sau "/" nhập số kg, bấm Tiếp lần nữa → sang ô khác.
  const bagInput = (t) => (t && t.classList && t.classList.contains("paper-input") && BAGS_RE.test(t.closest("[data-field]")?.dataset.field || "") ? t : null);
  const toKgPart = (t) => {
    const i = t.value.indexOf("/");
    t.setSelectionRange(i + 1, t.value.length);
  };
  document.addEventListener(
    "focusin",
    (e) => {
      const t = bagInput(e.target);
      if (!t) return;
      if (!t.value.includes("/")) t.value = t.value + "/";
      const i = t.value.indexOf("/");
      // ô trống phần số kiện → con trỏ ở đầu; ô đã có số kiện → bôi đen số kiện để gõ đè
      setTimeout(() => t.setSelectionRange(0, i), 0);
    },
    true,
  );
  document.addEventListener(
    "keydown",
    (e) => {
      const t = bagInput(e.target);
      if (!t || e.key !== "Enter" || e.isComposing) return;
      const i = t.value.indexOf("/");
      if (i >= 0 && (t.selectionStart ?? 0) <= i && (t.selectionEnd ?? 0) <= i) {
        e.preventDefault();
        e.stopImmediatePropagation();
        toKgPart(t);
      }
    },
    true,
  );
  document.addEventListener(
    "focusout",
    (e) => {
      const t = bagInput(e.target);
      if (t && /^\/?$|\/$/.test(t.value)) t.value = t.value === "/" ? "" : t.value.replace(/\/$/, "");
    },
    true,
  );
  // Nút "/ kg": nhảy sang phần số kg (sau dấu "/")
  bar.addEventListener("click", (e) => {
    if (!e.target.closest("[data-slash]") || !input) return;
    if (!input.value.includes("/")) input.value += "/";
    toKgPart(input);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });

  // ---------- N/A: điền "N/A" hoặc gạch chéo mọi ô trống còn lại của mẫu đang mở ----------
  const STRIKE = "✕"; // giá trị đánh dấu "gạch chéo ô" (vẽ thành 1 đường chéo, không in chữ)
  const rawRenderWriting = renderWritingText;
  renderWritingText = function (field, value) {
    if (value === STRIKE) {
      const refW = field.refWidth || 1241,
        refH = field.refHeight || 1755,
        w = (field.w / 100) * refW,
        h = (field.h / 100) * refH;
      return `<svg class="writing-svg strike-svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><line x1="1" y1="${h - 1}" x2="${w - 1}" y2="1" stroke="#003b8e" stroke-width="1.8" stroke-linecap="round"/></svg>`;
    }
    return rawRenderWriting(field, value);
  };
  Object.setPrototypeOf(renderWritingText, rawRenderWriting);
  // Các ô trong TYPED_SPOT: riêng "N/A" giữ đúng chỗ cũ. [điểm neo x, chân chữ, kiểu neo] theo px ảnh gốc.
  const NA_OLD_SPOT = {"fsags42.1": {"f421_topWCHR": [371.0, 405.0, "start"], "f421_topUM": [518.0, 405.0, "start"], "f421_topINAD": [696.0, 405.0, "start"], "f421_topSTCH": [853.0, 405.0, "start"], "f421_topVIP": [1005.0, 405.0, "start"], "f421_othersTop": [670.0, 431.0, "middle"], "f421_othersTop2": [91.0, 457.0, "start"], "f421_arrRemarks": [206.0, 927.0, "start"], "f421_bottomWCHR": [371.0, 1486.0, "start"], "f421_bottomUM": [512.0, 1486.0, "start"], "f421_bottomINAD": [673.0, 1486.0, "start"], "f421_bottomSTCH": [813.0, 1486.0, "start"], "f421_bottomVIP": [942.0, 1486.0, "start"], "f421_depRemarks": [206.0, 1539.0, "start"], "f421_depDelayReason": [623.0, 1513.0, "start"], "f421_arrDelayMins": [433.0, 900.0, "start"]}, "fsags42.3": {"topWCHR": [406.0, 512.0, "middle"], "topUM": [547.0, 512.0, "middle"], "topINAD": [702.5, 512.0, "middle"], "topSTCH": [856.0, 512.0, "middle"], "topVIP": [1014.5, 512.0, "middle"], "othersTop": [685.0, 537.0, "middle"], "arrRemarks": [415.0, 1057.0, "middle"], "bottomWCHR": [403.0, 1593.0, "middle"], "bottomUM": [532.5, 1593.0, "middle"], "bottomINAD": [667.5, 1593.0, "middle"], "bottomSTCH": [805.0, 1593.0, "middle"], "bottomVIP": [951.5, 1593.0, "middle"], "depDelayReason": [601, 1619, "start"], "depRemarks": [181, 1646, "start"], "arrDelayMins": [449.0, 1032.0, "middle"]}};
  const naSpotRender = renderWritingText;
  renderWritingText = function (field, value) {
    const spot = value === "N/A" && NA_OLD_SPOT[templateId]?.[field.id];
    if (!spot) {
      const svg = naSpotRender(field, value);
      // Không tự đổi cỡ chữ ở các ô này: chữ dài thì kéo dài ra, không co nhỏ.
      if (!TYPED_SPOT[templateId]?.[field.id] || field.multiline) return svg;
      return svg.replace(/font-size="[\d.]+"/, `font-size="${((field.font || 12) / 794) * (field.refWidth || 1241)}"`);
    }
    const W = field.refWidth || 1241,
      H = field.refHeight || 1755,
      ax = spot[0] - (field.x / 100) * W;
    const svg = naSpotRender({ ...field, baseline: (spot[1] / H) * 100 }, value);
    return svg.replace(/text-anchor="\w+"/, `text-anchor="${spot[2]}"`).replace(/<tspan x="[\d.]+"/g, `<tspan x="${ax.toFixed(2)}"`);
  };
  Object.setPrototypeOf(renderWritingText, rawRenderWriting);
  const NA_TYPES = new Set(["text", "number", "time"]);
  // Mẫu VZ Ramp ghi "NIL" thay cho "N/A" (theo yêu cầu); các mẫu khác giữ "N/A".
  const naText = () => (templateId === "vzramp" ? "NIL" : "N/A");
  // Dòng 23–24 (ô giờ khóa) và Delay ARR (ô tự tính) cũng phải được điền N/A.
  const NA_EXTRA = /^(?:f\d+_)?(h\d+Start|arrDelayMins)$/;
  const isBlank = (v) => v === "" || v === null || v === undefined || v === false;
  const blankFields = () => {
    const f = active();
    return formFields().filter(
      (x) => (NA_TYPES.has(x.type) || NA_EXTRA.test(x.id)) && !isCalculatedTotal(x.id) && !NA_SKIP.test(x.id) && isBlank(formValue(f, x)),
    );
  };
  // Không đụng: ô trống gộp bên dưới "Offload last cargo" (offloadInfo) và ô Position (đã gộp vào ULD No).
  // Cột ULD No/Position của bảng offload luôn ghi "N/A" cả cột (kể cả khi chọn Gạch chéo).
  const NA_SKIP = /^(?:f\d+_)?(offloadInfo|bag[0-9]+uld(No|Pos)|offUld[0-9]+)$/;
  const ULD_COL = /^(?:f\d+_)?(bag[0-9]+uldNo|offUld[0-9]+)$/;
  const uldBlank = () => formFields().filter((x) => ULD_COL.test(x.id) && isBlank(formValue(active(), x)));
  const markedFields = () => {
    const f = active(),
      vals = f?.values?.[templateId] || {};
    return Object.keys(vals).filter((k) => vals[k] === STRIKE || vals[k] === "N/A" || vals[k] === naText());
  };
  async function applyNA(mode) {
    await flushInlineDrafts?.();
    const f = active();
    if (!f) return 0;
    const values = { ...f.values, [templateId]: { ...f.values?.[templateId] } };
    let n = 0;
    if (mode === "clear") {
      for (const k of markedFields()) {
        delete values[templateId][k];
        n++;
      }
    } else {
      for (const x of blankFields()) {
        values[templateId][x.id] = mode === "fill" ? naText() : STRIKE;
        n++;
      }
      for (const ox of uldBlank()) {
        values[templateId][ox.id] = naText();
        n++;
      }
    }
    if (!n) return 0;
    const completedForms = { ...f.completedForms };
    delete completedForms[templateId];
    await saveFlight({ ...f, values, completedForms }, `N/A ${mode} ${templateId}`);
    return n;
  }
  function openNASheet() {
    let d = document.getElementById("naSheet");
    if (!d) {
      d = document.createElement("dialog");
      d.id = "naSheet";
      d.className = "m3-sheet";
      document.body.appendChild(d);
    }
    const blanks = blankFields().length + uldBlank().length,
      marked = markedFields().length;
    d.innerHTML = `<div class="sheet-handle"></div><h2>Ô trống còn lại</h2><p class="muted">Mẫu ${escape(String(templateId).replace(/^fsags/i, ""))}: ${blanks} ô trống chưa nhập.</p><div class="sheet-actions"><button type="button" class="sheet-btn primary-tonal" data-na-act="fill" ${blanks ? "" : "disabled"}><span><b>Điền ${naText()}</b><small>Ghi “${naText()}” vào ${blanks} ô trống</small></span></button><button type="button" class="sheet-btn" data-na-act="strike" ${blanks ? "" : "disabled"}><span><b>Gạch chéo</b><small>Kẻ 1 đường chéo qua ${blanks} ô trống</small></span></button>${marked ? `<button type="button" class="sheet-btn" data-na-act="clear"><span><b>Bỏ ${naText()} và gạch chéo</b><small>Trả ${marked} ô về trống</small></span></button>` : ""}</div><div class="dialog-actions"><button type="button" class="text-btn" data-na-act="cancel">Đóng</button></div>`;
    d.onclick = async (e) => {
      const b = e.target.closest("[data-na-act]");
      if (!b || b.disabled) return;
      const act = b.dataset.naAct;
      d.close();
      if (act === "cancel") return;
      try {
        const n = await applyNA(act);
        notice(act === "clear" ? `Đã bỏ ${n} ô` : act === "fill" ? `Đã điền ${naText()} vào ${n} ô` : `Đã gạch chéo ${n} ô`);
      } catch (err) {
        notice(err.message || "Không thực hiện được");
      }
    };
    d.showModal();
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest?.("[data-na]");
    if (!b) return;
    input?.blur?.();
    if (!canEdit(active())) return notice("HỒ SƠ NÀY CHỈ ĐƯỢC XEM");
    setTimeout(openNASheet, 120);
  });

  // ---------- Chữ ký rõ hơn ----------
  // Nét ký dày hơn (bản gốc 3px trên canvas 800px → in ra rất mảnh) và khi lưu thì cắt bỏ khoảng trắng thừa
  // quanh nét ký → chữ ký lấp đầy ô ký trên mẫu thay vì nhỏ xíu ở giữa.
  document.addEventListener(
    "pointerdown",
    (e) => {
      if (e.target.id === "signatureCanvas") e.target.getContext("2d").lineWidth = 7;
    },
    true,
  );
  // Mở lại chữ ký đã cắt gọn: vẽ giữ đúng tỉ lệ (bản gốc kéo giãn ảnh ra cả khung → méo).
  const rawDraw = CanvasRenderingContext2D.prototype.drawImage;
  CanvasRenderingContext2D.prototype.drawImage = function (img, ...a) {
    const c = this.canvas;
    if (c?.id === "signatureCanvas" && a.length === 4 && a[0] === 0 && a[1] === 0 && a[2] === c.width && a[3] === c.height && img.width && img.height) {
      const k = Math.min(c.width / img.width, c.height / img.height, 1.6),
        w = img.width * k,
        h = img.height * k;
      return rawDraw.call(this, img, (c.width - w) / 2, (c.height - h) / 2, w, h);
    }
    return rawDraw.call(this, img, ...a);
  };
  const rawToDataURL = HTMLCanvasElement.prototype.toDataURL;
  HTMLCanvasElement.prototype.toDataURL = function (...args) {
    if (this.id !== "signatureCanvas") return rawToDataURL.apply(this, args);
    try {
      const w = this.width,
        h = this.height,
        d = this.getContext("2d").getImageData(0, 0, w, h).data;
      let x0 = w, y0 = h, x1 = -1, y1 = -1;
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++)
          if (d[(y * w + x) * 4 + 3] > 20) {
            if (x < x0) x0 = x;
            if (x > x1) x1 = x;
            if (y < y0) y0 = y;
            if (y > y1) y1 = y;
          }
      if (x1 < 0) return rawToDataURL.apply(this, args);
      const pad = 10;
      x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad);
      x1 = Math.min(w - 1, x1 + pad); y1 = Math.min(h - 1, y1 + pad);
      const c = document.createElement("canvas");
      c.width = x1 - x0 + 1;
      c.height = y1 - y0 + 1;
      c.getContext("2d").drawImage(this, x0, y0, c.width, c.height, 0, 0, c.width, c.height);
      return rawToDataURL.apply(c, args);
    } catch {
      return rawToDataURL.apply(this, args);
    }
  };

  // ---------- Biểu mẫu: canh vừa ngang theo nội dung ----------
  const oldForms = renderForms;
  // Vẽ lại cùng chuyến + cùng mẫu (sau khi ký tên, nhập ô qua hộp thoại, tick all…) → giữ nguyên vị trí đang xem,
  // không nhảy về trang đầu.
  let lastFormView = null,
    lastScroll = null;
  document.addEventListener(
    "scroll",
    (e) => {
      const c = e.target;
      if (c?.id === "canvas" && c.scrollHeight > 0) lastScroll = { key: lastFormView, ratio: c.scrollTop / c.scrollHeight };
    },
    true,
  );
  renderForms = function (f) {
    const viewKey = (f?.id || selected) + "|" + templateId;
    const keep = lastScroll && lastScroll.key === viewKey ? lastScroll : null;
    lastFormView = viewKey;
    if (!keep) lastScroll = null;
    oldForms(f);
    if (keep)
      [0, 60, 400].forEach((ms) =>
        setTimeout(() => {
          const c = $("canvas");
          if (!c || lastFormView !== viewKey || (ms && c.scrollTop > 5)) return; // người dùng đã cuộn → thôi
          c.scrollTop = keep.ratio * c.scrollHeight;
        }, ms),
      );
    setupCompleteButton();
    prewarmPdf();
    pdfCache = null;
    schedulePrerender(1200);
    document.body.classList.add("mobile-form-open");
    document.body.classList.remove("mobile-typing");
    input = null;
    bar.hidden = true;
    beforeTyping = null;
    const tools = $("templateSelect").parentElement;
    const zoom = document.createElement("div");
    zoom.className = "mobile-zoom";
    zoom.innerHTML = `<button type="button" class="na-btn" data-na aria-label="${templateId === "vzramp" ? "NIL" : "N/A"}: điền hoặc gạch chéo ô trống">${templateId === "vzramp" ? "NIL" : "N/A"}</button><button type="button" data-zoom="fit" class="fit-toggle"></button>`; // N/A trước, nút thu màn hình sau (theo yêu cầu)
    tools.appendChild(zoom);
    // Hàng nút bị chật (máy đặt chữ/hiển thị lớn) → nút ⚡ Nhanh chỉ còn ⚡ để ô chọn mẫu luôn đọc rõ.
    const fitTools = () => {
      tools.classList.remove("tools-compact");
      const pk = tools.querySelector(".tpl-picker");
      if (tools.scrollWidth > tools.clientWidth + 1 || (pk && pk.getBoundingClientRect().width < 95)) tools.classList.add("tools-compact");
    };
    requestAnimationFrame(fitTools);
    if (!window.__cxrFitTools) { window.__cxrFitTools = true; addEventListener("resize", () => { const t = document.querySelector(".mobile-form-open .natural-forms > .tools"); t && t.__fit?.(); }); }
    tools.__fit = fitTools;
    // Nút Trang chủ ở đầu hàng chọn mẫu — chỉ hiện khi đang nhập (lúc đó thanh tiêu đề ẩn).
    const home = document.createElement("button");
    home.type = "button";
    home.className = "icon-btn home-btn tools-home";
    home.setAttribute("aria-label", "Về trang chủ");
    home.title = "Trang chủ";
    home.innerHTML = icon("home");
    home.addEventListener("pointerdown", (e) => e.preventDefault());
    home.onclick = () => {
      input?.blur(); // ô đang nhập tự lưu khi rời ô
      setTimeout(() => go("home"), 150);
    };
    tools.prepend(home);
    // Nút cố định BBBT cạnh ô chọn mẫu: bấm → BBBT, bấm lại → về mẫu trước đó.
    const sel = $("templateSelect");
    if (sel && templateList().some((t) => t.id === BBBT)) {
      if (templateId !== BBBT) lastNonBbbt = templateId;
      const bb = document.createElement("button");
      bb.type = "button";
      bb.className = "bbbt-btn" + (templateId === BBBT ? " active" : "");
      bb.textContent = "BBBT";
      bb.setAttribute("aria-pressed", String(templateId === BBBT));
      bb.setAttribute("aria-label", templateId === BBBT ? "Quay lại mẫu trước" : "Mở biên bản bất thường BBBT");
      bb.addEventListener("pointerdown", (e) => e.preventDefault());
      bb.onclick = () => {
        input?.blur();
        const next = templateId === BBBT ? lastNonBbbt || DEFAULT_TEMPLATE : BBBT;
        if (!templateList().some((t) => t.id === next)) return;
        if (![...sel.options].some((o) => o.value === next)) sel.add(new Option(next, next));
        sel.value = next;
        sel.dispatchEvent(new Event("change", { bubbles: true }));
        if (next === BBBT) setTimeout(openBbbtQuick, 150);
      };
      sel.after(bb);
      if (templateId === BBBT) {
        const qb = document.createElement("button");
        qb.type = "button";
        qb.className = "bbbt-quick-btn";
        qb.innerHTML = '⚡<span class="quick-label"> Nhanh</span>';
        qb.setAttribute("aria-label", "Mở bảng nhập nhanh BBBT");
        qb.addEventListener("pointerdown", (e) => e.preventDefault());
        qb.onclick = () => { input?.blur(); setTimeout(openBbbtQuick, 100); };
        bb.after(qb);
      }
      // 42.3 / 42.1 / 55.1 / VZ Ramp: nút ⚡ Nhanh mở bảng nhập nhanh giờ.
      if (QUICK_SHEET[templateId]) {
        const tq = document.createElement("button");
        tq.type = "button";
        tq.className = "bbbt-quick-btn time-quick-btn";
        tq.innerHTML = '⚡<span class="quick-label"> Nhanh</span>';
        tq.setAttribute("aria-label", "Mở bảng nhập nhanh giờ Time check");
        tq.addEventListener("pointerdown", (e) => e.preventDefault());
        tq.onclick = () => { input?.blur(); setTimeout(openTimeQuick, 100); };
        bb.after(tq);
      }
    }
    // Nút máy tính bỏ túi: nằm giữa nút BBBT và nút N/A.
    const cb = document.createElement("button");
    cb.type = "button";
    cb.className = "calc-btn";
    cb.innerHTML = icon("calc");
    cb.title = "Máy tính";
    cb.setAttribute("aria-label", "Mở máy tính bỏ túi");
    cb.addEventListener("pointerdown", (e) => e.preventDefault()); // giữ ô đang nhập để điền kết quả vào
    cb.onclick = () => {
      const t = document.activeElement?.closest?.(".inline-field .paper-input") ? document.activeElement : null;
      t?.blur(); // cất bàn phím điện thoại để thấy biểu mẫu
      openCalc(t);
    };
    tools.insertBefore(cb, zoom);
    // Ô chọn mẫu: luôn ghi gọn (vd "42.3") để APK và web hiển thị như nhau trên mọi máy.
    // BBBT đã có nút riêng → bỏ khỏi ô chọn; khi đang mở BBBT, ô chọn vẫn hiện mẫu đang dùng trước đó.
    if (sel) {
      sel.querySelectorAll("option").forEach((o) => {
        o.textContent = o.textContent.replace(/^FSAGS\s*/i, "");
        if (o.value === BBBT && sel.options.length > 1) o.remove();
      });
      if (templateId === BBBT) {
        const back = lastNonBbbt && templateList().some((t) => t.id === lastNonBbbt) ? lastNonBbbt : DEFAULT_TEMPLATE;
        sel.value = back;
        sel.classList.add("on-bbbt");
      }
      // Chia ô chọn làm 2 vùng: bấm CHỮ (vd "42.3") → về thẳng mẫu đó; bấm MŨI TÊN ⌄ → mở danh sách đổi mẫu.
      const pick = document.createElement("div");
      pick.className = "tpl-picker";
      sel.before(pick);
      pick.appendChild(sel);
      const go = document.createElement("button");
      go.type = "button";
      go.className = "tpl-go";
      go.setAttribute("aria-label", "Về mẫu " + (sel.options[sel.selectedIndex]?.text || ""));
      go.addEventListener("pointerdown", (e) => e.preventDefault());
      go.onclick = () => {
        input?.blur();
        if (sel.value && sel.value !== templateId) sel.dispatchEvent(new Event("change", { bubbles: true }));
      };
      pick.appendChild(go);
    }
    zoom.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button") && input) e.preventDefault();
    });
    zoom.addEventListener("click", (e) => {
      const action = e.target.closest("button")?.dataset.zoom;
      if (!action) return;
      if (action === "fit") {
        input?.blur();
        applyFit(fitMode === "content" ? "page" : "content");
      } else {
        fitMode = null;
        if (beforeTyping) beforeTyping.manual = true;
        setWidth(
          G.clamp(
            paperWidth * (action === "in" ? 1.3 : 1 / 1.3),
            pageWidth(),
            1800,
          ),
        );
        updateFitButton();
        if (input) centerInput();
      }
    });
    const canvas = $("canvas");
    canvas.addEventListener("touchstart", pinchStart, { passive: true });
    // passive: Chrome điện thoại cuộn ngay, không chờ JS (CSS touch-action đã chặn zoom trang).
    canvas.addEventListener("touchmove", pinchMove, { passive: true });
    canvas.addEventListener("touchend", () => (pinch = null), {
      passive: true,
    });
    canvas.addEventListener("dblclick", (e) => {
      if (e.target.closest(".paper-input")) return;
      applyFit(fitMode === "content" ? "page" : "content");
    });
    document
      .querySelectorAll(".paper-input")
      .forEach((el) => el.setAttribute("enterkeyhint", "next"));
    // Áp dụng ngay theo cache (không nháy), sau đó đo ảnh thật.
    const key = templateKey();
    bounds = boundsCache.get(key) || G.unionBounds([], formFields());
    applyFit(fitMode || "content");
    measureBounds(key);
    layout();
  };

  // Nút "Hoàn tất" (thay "Lưu nháp"; dữ liệu vẫn tự lưu khi nhập).
  function isCompleted() {
    return !!active()?.completedForms?.[templateId];
  }
  function refreshCompleteButton() {
    const b = $("saveValues");
    if (!b) return;
    const done = isCompleted();
    b.classList.toggle("is-done", done);
    b.innerHTML = done
      ? `${icon("check")}<span>Đã hoàn tất</span>`
      : `${icon("check")}<span>Hoàn tất</span>`;
    b.setAttribute("aria-label", done ? "Biểu mẫu đã hoàn tất" : "Hoàn tất biểu mẫu");
  }
  // ---------- Tick all: tick nhanh các ô kiểm tra (checklist) của mẫu đang mở ----------
  // Chỉ các ô "đã kiểm tra" theo quy trình; KHÔNG đụng ô lựa chọn loại trừ nhau
  // (Turnaround/Departure, Yes/No/N/A, Delay, thiết bị GPU/ACU..., lý do offload...).
  const TICK_ALL = {
    "fsags55.1": /^f551_(fod|walk|safety|compt|sequence|uld|a[A-Z]|b[A-Z]|lirLatest|notocCrew|restraints|postDep)/,
    "fsags42.3": /^(park\d(Arr|Dep)|cargoArr|cargoDep|seqArr|seqDep|postDeparture)$/,
    "fsags42.1": /^f421_(park\d(Arr|Dep)|postDeparture)$/,
    "fsags09": /^f09_(task|post)[A-Z]/,
  };
  const tickFields = () => {
    const re = TICK_ALL[templateId];
    return re ? formFields().filter((x) => x.type === "check" && re.test(x.id)) : [];
  };
  function refreshTickButton() {
    const b = $("tickAll");
    if (!b) return;
    const list = tickFields(),
      f = active();
    b.hidden = !list.length || !canEdit(f);
    const all = list.length && list.every((x) => formValue(f, x));
    b.classList.toggle("is-on", !!all);
    b.innerHTML = `${icon("doneAll")}<span>${all ? "Bỏ tick" : "Tick all"}</span>`;
    b.setAttribute("aria-label", all ? "Bỏ tick tất cả ô kiểm tra" : "Tick tất cả ô kiểm tra");
  }
  async function tickAll() {
    await flushInlineDrafts?.();
    const f = active(),
      list = tickFields();
    if (!f || !list.length) return;
    const on = !list.every((x) => formValue(f, x));
    const values = { ...f.values, [templateId]: { ...f.values?.[templateId] } };
    list.forEach((x) => (values[templateId][x.id] = on));
    const completedForms = { ...f.completedForms };
    delete completedForms[templateId];
    await saveFlight({ ...f, values, completedForms }, (on ? "Tick all " : "Bỏ tick ") + templateId);
    notice(on ? `Đã tick ${list.length} ô kiểm tra` : `Đã bỏ tick ${list.length} ô`);
  }
  function setupCompleteButton() {
    const pf = $("printForm");
    if (pf) pf.innerHTML = `${icon("share")}<span>Xuất PDF</span>`;
    if (pf && !$("tickAll")) {
      const t = document.createElement("button");
      t.type = "button";
      t.id = "tickAll";
      t.className = "tick-all-btn";
      t.onclick = async () => {
        t.disabled = true;
        try {
          await tickAll();
        } catch (e) {
          notice(e.message || "Không tick được");
        } finally {
          t.disabled = false;
          refreshTickButton();
        }
      };
      pf.parentNode.insertBefore(t, pf);
    }
    refreshTickButton();
    const b = $("saveValues");
    if (!b) return;
    b.onclick = async () => {
      document.activeElement?.blur?.();
      b.disabled = true;
      try {
        await completeCurrentForm();
      } catch (e) {
        notice(e.message || "Không hoàn tất được");
      } finally {
        b.disabled = !canEdit(active());
        refreshCompleteButton();
      }
    };
    refreshCompleteButton();
    // Sửa số liệu sau khi hoàn tất sẽ đưa mẫu về bản nháp → cập nhật nhãn nút.
    const st = $("formSaveState");
    if (st) new MutationObserver(refreshCompleteButton).observe(st, { childList: true, characterData: true, subtree: true, attributes: true });
  }

  // ---------- Máy tính bỏ túi: + − × ÷ % (tính an toàn, không dùng eval) ----------
  function calcEval(expr) {
    const t = String(expr).replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-").replace(/,/g, ".");
    const tok = t.match(/\d*\.?\d+%?|[-+*/()]/g) || [];
    let i = 0;
    const num = () => {
      const x = tok[i++];
      if (x === "(") { const v = add(); i++; return v; }
      if (x === "-") return -num();
      if (x === "+") return num();
      if (x === undefined || !/\d/.test(x)) throw Error("Phép tính chưa đúng");
      return x.endsWith("%") ? parseFloat(x) / 100 : parseFloat(x);
    };
    const mul = () => { let v = num(); while (tok[i] === "*" || tok[i] === "/") { const o = tok[i++], r = num(); v = o === "*" ? v * r : v / r; } return v; };
    const add = () => { let v = mul(); while (tok[i] === "+" || tok[i] === "-") { const o = tok[i++], r = mul(); v = o === "+" ? v + r : v - r; } return v; };
    const v = add();
    if (i < tok.length || !Number.isFinite(v)) throw Error(Number.isFinite(v) ? "Phép tính chưa đúng" : "Không chia được cho 0");
    return Math.round(v * 1e6) / 1e6;
  }
  // Bảng máy tính thu gọn, nổi ở góc (không che mờ biểu mẫu) → vừa nhìn số trên giấy vừa bấm. Kéo thanh trên để dời chỗ.
  let calcTarget = null; // ô trên giấy sẽ nhận kết quả (ô vừa chạm gần nhất)
  document.addEventListener("focusin", (e) => {
    if (e.target?.matches?.(".inline-field .paper-input")) {
      calcTarget = e.target;
      updateCalcFill();
    }
  });
  function updateCalcFill() {
    const d = document.getElementById("calcSheet"),
      btn = d?.querySelector(".calc-fill");
    if (!btn) return;
    const ok = calcTarget?.isConnected;
    btn.hidden = !ok;
    if (ok) btn.querySelector("b").textContent = formFields().find((x) => x.id === calcTarget.closest("[data-field]")?.dataset.field)?.label || "ô đang chọn";
  }
  function openCalc(target) {
    if (target) calcTarget = target;
    let d = document.getElementById("calcSheet");
    if (d?.open) return d.close();
    if (!d) {
      d = document.createElement("dialog");
      d.id = "calcSheet";
      d.className = "calc-mini";
      document.body.appendChild(d);
    }
    const keys = ["C", "⌫", "%", "÷", "7", "8", "9", "×", "4", "5", "6", "−", "1", "2", "3", "+", "0", ".", "="];
    d.innerHTML = `<div class="calc-grip" aria-hidden="true" title="Giữ và kéo để dời máy tính"></div><div class="calc-bar" title="Kéo để dời máy tính"><div class="calc-screen"><div class="calc-expr" aria-live="polite"></div><div class="calc-result"></div></div><button type="button" class="calc-x" data-calc="close" aria-label="Đóng máy tính">✕</button></div>
      <div class="calc-keys">${keys.map((k) => `<button type="button" data-k="${k}" class="${/[÷×−+=]/.test(k) ? "op" : /[C⌫%]/.test(k) ? "fn" : ""}${k === "0" ? " zero" : ""}">${k}</button>`).join("")}</div>
      <button type="button" class="calc-fill" data-calc="fill" hidden>Điền vào: <b></b></button>`;
    const exprEl = d.querySelector(".calc-expr"),
      resEl = d.querySelector(".calc-result");
    let expr = "";
    const show = () => {
      exprEl.textContent = expr || "0";
      resEl.classList.remove("err");
      try { const v = expr ? String(calcEval(expr)) : ""; resEl.textContent = v && v !== expr ? "= " + v : ""; }
      catch { resEl.textContent = ""; }
    };
    const press = (k) => {
      if (k === "C") expr = "";
      else if (k === "⌫") expr = expr.slice(0, -1);
      else if (k === "=") {
        try { expr = expr ? String(calcEval(expr)) : ""; }
        catch (e) { resEl.textContent = e.message; resEl.classList.add("err"); return; }
      } else if (/[÷×−+]/.test(k)) expr = expr.replace(/[÷×−+]$/, "") + (expr || k === "−" ? k : "");
      else expr += k;
      show();
    };
    // Bấm phím máy tính không làm mất ô đang chọn / không bật bàn phím điện thoại.
    d.addEventListener("pointerdown", (e) => { if (e.target.closest("button")) e.preventDefault(); });
    d.onclick = (e) => {
      const k = e.target.closest("[data-k]")?.dataset.k,
        act = e.target.closest("[data-calc]")?.dataset.calc;
      if (k) return press(k);
      if (act === "close") return d.close();
      if (act === "fill" && calcTarget?.isConnected) {
        let v;
        try { v = expr ? String(calcEval(expr)) : ""; } catch { return; }
        const t = calcTarget;
        t.value = v;
        t.dispatchEvent(new Event("input", { bubbles: true }));
        t.blur(); // lưu ngay, không bật bàn phím
      }
    };
    // Kéo thanh trên để dời chỗ (nhớ vị trí trong lúc mở app).
    // Kéo được ở tay cầm phía trên hoặc vùng hiện số (không phải phím).
    const bar = d;
    bar.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button") || !e.target.closest(".calc-grip, .calc-bar")) return;
      e.preventDefault();
      const r = d.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top;
      bar.setPointerCapture(e.pointerId);
      const move = (ev) => {
        const x = Math.min(Math.max(4, ev.clientX - dx), innerWidth - r.width - 4),
          y = Math.min(Math.max(4, ev.clientY - dy), innerHeight - r.height - 4);
        Object.assign(d.style, { left: x + "px", top: y + "px", right: "auto", bottom: "auto" });
        openCalc.pos = { left: x, top: y };
      };
      const up = () => { bar.removeEventListener("pointermove", move); bar.removeEventListener("pointerup", up); };
      bar.addEventListener("pointermove", move);
      bar.addEventListener("pointerup", up);
    });
    if (openCalc.pos) Object.assign(d.style, { left: openCalc.pos.left + "px", top: openCalc.pos.top + "px", right: "auto", bottom: "auto" });
    show();
    d.show(); // không chặn biểu mẫu phía sau
    updateCalcFill();
  }

  // ---------- Xuất PDF nhanh hơn ----------
  // 1.5x ≈ 225 DPI trên A4 (đủ nét khi in), JPEG 92%: ~1/2 dung lượng, vẽ + nén nhanh hơn ~2x.
  window.CXR_PDF_SCALE = 1.5;
  window.CXR_PDF_QUALITY = 0.92;
  // Tạo sẵn PDF ở nền khi người dùng ngừng nhập → bấm Xuất là chia sẻ ngay.
  // Khóa cache = mẫu + giá trị hiển thị của mọi ô (kể cả giá trị mặc định) + số hiệu/ngày.
  let pdfCache = null, // { key, blob, name }
    pdfJob = null, // { key, promise }
    prerenderTimer = 0;
  function pdfKey(f) {
    try {
      return (
        templateId + "|" + f.flight + "|" + f.date + "|" +
        JSON.stringify(formFields(templateId).map((x) => formValue(f, x) ?? ""))
      );
    } catch {
      return null;
    }
  }
  const pdfPageCache = new Map(); // khóa trang → ảnh trang đã vẽ
  function pageKey(f, tpl, fields, i) {
    try {
      return [tpl.id, i, f.flight, f.date, window.CXR_PDF_SCALE, window.CXR_PDF_QUALITY, JSON.stringify(fields.filter((x) => x.page === i).map((x) => [x.id, formValue(f, x) ?? ""]))].join("|");
    } catch {
      return null;
    }
  }
  function buildPdf(f, key) {
    if (pdfJob && pdfJob.key === key) return pdfJob.promise;
    const flight = structuredClone(f),
      tpl = templateList().find((x) => x.id === templateId),
      fields = formFields(templateId);
    const promise = (async () => {
      await document.fonts.ready;
      // Chỉ vẽ lại trang có ô thay đổi; trang không đổi lấy lại bản đã vẽ.
      const pages = await Promise.all(
        Array.from({ length: tpl.pages }, (_, i) => {
          const pk = pageKey(flight, tpl, fields, i);
          const hit = pk && pdfPageCache.get(pk);
          if (hit) return hit;
          return renderReportPage(flight, tpl, fields, i).then((pg) => {
            if (pk) {
              pdfPageCache.set(pk, pg);
              while (pdfPageCache.size > 12) pdfPageCache.delete(pdfPageCache.keys().next().value);
            }
            return pg;
          });
        }),
      );
      const out = {
        key,
        blob: reportPdfBytes(pages),
        name: `${flight.flight || "CXR"}_${flight.date || ""}_${tpl.id}.pdf`.replace(/[\\/:*?"<>|]/g, "-"),
      };
      if (key) pdfCache = out;
      return out;
    })().finally(() => {
      if (pdfJob?.promise === promise) pdfJob = null;
    });
    pdfJob = { key, promise };
    return promise;
  }
  const whenIdle = (f) => (window.requestIdleCallback ? requestIdleCallback(f, { timeout: 4000 }) : setTimeout(f, 0));
  function schedulePrerender(delay = 1000) {
    clearTimeout(prerenderTimer);
    prerenderTimer = setTimeout(() => whenIdle(() => {
      if (!document.body.classList.contains("mobile-form-open") || input || document.hidden) return;
      const f = active();
      if (!f) return;
      // Còn số vừa gõ chưa ghi xong → đợi, tránh cache PDF thiếu số mới nhất.
      if ([...inlineDrafts.values()].some((x) => x.flightId === f.id)) return schedulePrerender(1000);
      const key = pdfKey(f);
      if (!key || pdfCache?.key === key || pdfJob?.key === key) return;
      buildPdf(f, key).catch(() => {});
    }), delay);
  }
  function shareBlob(blob, name) {
    // Bản web: đưa thẳng file cho bảng chia sẻ (không đổi qua base64) → nhanh hơn, ít bị Safari đòi chạm lại.
    if (typeof window.CXRAndroid?.shareBlob === "function") {
      window.CXRAndroid.shareBlob(name, "application/pdf", blob);
      return Promise.resolve();
    }
    return new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => {
        const data = String(r.result).split(",")[1];
        window.CXRExportSheet(name, "application/pdf", data);
        resolve();
      };
      r.onerror = () => reject(r.error);
      r.readAsDataURL(blob);
    });
  }
  exportCurrentReportPdf = async function () {
    const button = $("printForm");
    if (!button || button.disabled) return;
    button.disabled = true;
    const html = button.innerHTML;
    button.innerHTML = `<span class="spin"></span><span>Đang tạo PDF…</span>`;
    try {
      await flushInlineDrafts(); // lấy số vừa gõ
      const f = active(),
        key = pdfKey(f);
      // Lưu giá trị mặc định của mẫu ở nền (không ảnh hưởng nội dung PDF).
      if (canEdit(f)) persistFormDefaults().catch(() => {});
      const out = key && pdfCache?.key === key ? pdfCache : await buildPdf(f, key);
      await shareBlob(out.blob, out.name);
    } catch (error) {
      notice("XUẤT PDF THẤT BẠI: " + error.message);
    } finally {
      button.disabled = false;
      button.innerHTML = html;
    }
  };
  // Giải mã sẵn ảnh mẫu khi rảnh để lần xuất đầu không phải chờ.
  function prewarmPdf() {
    const run = () => {
      document.querySelectorAll(".paper img").forEach((img) => {
        const i = new Image();
        i.src = img.getAttribute("src");
        i.decode?.().catch(() => {});
      });
      document.fonts?.ready;
    };
    (window.requestIdleCallback || ((f) => setTimeout(f, 800)))(run);
  }

  // ---------- Xuất file: mở thẳng bảng chia sẻ của Android ----------
  // (Bảng chia sẻ đã có sẵn Drive / Files… nếu muốn lưu lại.)
  window.CXRExportSheet = function (name, mime, data) {
    const bridge = window.CXRAndroid;
    try {
      if (typeof bridge?.share === "function") bridge.share(name, mime, data);
      else bridge.save(name, mime, data); // APK cũ chưa có chia sẻ
    } catch (err) {
      notice("Không xuất được file: " + err.message);
    }
  };

  function templateKey() {
    return [...document.querySelectorAll(".paper img")]
      .map((i) => i.getAttribute("src"))
      .join("|");
  }
  function imageBounds(img) {
    try {
      const w = 320,
        h = Math.max(1, Math.round((img.naturalHeight / img.naturalWidth) * w));
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const ctx = c.getContext("2d", { willReadFrequently: true });
      ctx.drawImage(img, 0, 0, w, h);
      const d = ctx.getImageData(0, 0, w, h).data;
      let left = w,
        right = -1;
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          const i = (y * w + x) * 4;
          if (d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11 < 200) {
            if (x < left) left = x;
            if (x > right) right = x;
          }
        }
      return right < 0 ? null : { left: left / w, right: (right + 1) / w };
    } catch {
      return null; // ảnh không đọc được pixel → giữ toàn trang
    }
  }
  function measureBounds(key) {
    const imgs = [...document.querySelectorAll(".paper img")];
    Promise.all(
      imgs.map((img) =>
        img.complete && img.naturalWidth
          ? Promise.resolve(img)
          : new Promise((r) => {
              img.addEventListener("load", () => r(img), { once: true });
              img.addEventListener("error", () => r(null), { once: true });
            }),
      ),
    ).then((loaded) => {
      if (key !== templateKey()) return;
      const b = G.unionBounds(
        loaded.map((img) => (img ? imageBounds(img) : { left: 0, right: 1 })),
        formFields(),
      );
      boundsCache.set(key, b);
      const changed =
        Math.abs(b.left - bounds.left) > 0.002 ||
        Math.abs(b.right - bounds.right) > 0.002;
      bounds = b;
      if (changed && fitMode && !input) applyFit(fitMode);
    });
  }
  function canvasWidth() {
    return $("canvas")?.clientWidth || innerWidth;
  }
  function pageWidth() {
    return Math.max(250, canvasWidth() - 2 * EDGE);
  }
  function applyFit(mode) {
    const canvas = $("canvas");
    if (!canvas) return;
    fitMode = mode;
    if (mode === "content") {
      const fit = G.contentFit(canvasWidth(), bounds.left, bounds.right, EDGE);
      setWidth(fit.width);
      canvas.scrollLeft = fit.scrollLeft;
    } else {
      setWidth(pageWidth());
      canvas.scrollLeft = 0;
    }
    updateFitButton();
  }
  function updateFitButton() {
    const b = document.querySelector(".fit-toggle");
    if (!b) return;
    const toPage = fitMode === "content";
    b.innerHTML = icon(toPage ? "fitP" : "fitW");
    b.title = toPage ? "Cả trang" : "Vừa ngang";
    b.setAttribute(
      "aria-label",
      toPage ? "Xem cả trang giấy" : "Phóng vừa bề ngang",
    );
  }
  function setWidth(width) {
    paperWidth = width;
    document
      .querySelectorAll(".paper")
      .forEach((p) => (p.style.width = width + "px"));
  }
  let lastMobileH = -1,
    layoutFrame = 0;
  function layout() {
    // Thanh địa chỉ Chrome ẩn/hiện bắn resize liên tục → gom về 1 lần mỗi khung hình.
    if (layoutFrame) return;
    layoutFrame = requestAnimationFrame(() => {
      layoutFrame = 0;
      doLayout();
    });
  }
  function doLayout() {
    const v = window.visualViewport,
      h = Math.round(v ? v.height : innerHeight);
    // Gán thẳng chiều cao cho #content (thuộc tính không kế thừa). KHÔNG dùng biến CSS ở :root:
    // đổi biến kế thừa buộc Chrome tính lại style cho toàn bộ hàng nghìn phần tử mỗi lần thanh địa chỉ ẩn/hiện.
    const content = $("content"),
      formOpen = document.body.classList.contains("mobile-form-open");
    if (content) {
      if (!formOpen) {
        if (content.style.height) content.style.height = "";
        lastMobileH = -1;
      } else if (h !== lastMobileH) {
        lastMobileH = h;
        content.style.height = h + "px";
      }
    }
    if (!bar.hidden) {
      bar.style.top =
        (v ? v.offsetTop + v.height : innerHeight) - bar.offsetHeight + "px";
      scheduleCenter();
    }
  }
  function centerInput() {
    if (!input?.isConnected || document.activeElement !== input) return;
    const canvas = $("canvas");
    if (!canvas) return;
    const rect = input.getBoundingClientRect(),
      box = canvas.getBoundingClientRect(),
      bottom = Math.min(box.bottom, bar.getBoundingClientRect().top - 12);
    const available = Math.max(40, bottom - box.top);
    canvas.scrollLeft = G.centeredScroll(
      canvas.scrollLeft,
      rect.left,
      rect.width,
      box.left,
      box.width,
    );
    canvas.scrollTop = G.centeredScroll(
      canvas.scrollTop,
      rect.top,
      rect.height,
      box.top,
      available,
    );
  }
  function scheduleCenter() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(centerInput);
  }

  // ---------- Gợi ý giờ +0 +2 +3 +5 +10 ----------
  // +N = giờ hiện tại của điện thoại cộng thêm N phút.
  const parseHM = (v) => {
    const m = /^(\d{1,2}):?(\d{2})$/.exec(String(v || "").trim());
    if (!m || +m[1] > 23 || +m[2] > 59) return null;
    return +m[1] * 60 + +m[2];
  };
  const fmtHM = (min) => {
    min = ((min % 1440) + 1440) % 1440;
    return String(Math.floor(min / 60)).padStart(2, "0") + ":" + String(min % 60).padStart(2, "0");
  };
  window.CXRTime = { parseHM, fmtHM };
  const nowMin = () => {
    const d = new Date();
    return d.getHours() * 60 + d.getMinutes();
  };
  let clockTimer = 0,
    baseLabel = "";
  function updateClockLabel() {
    const el = bar.querySelector(".mobile-field-label");
    if (!bar.classList.contains("time-mode") || bar.hidden) return;
    const now = nowMin();
    el.textContent = `${baseLabel} · Bây giờ ${fmtHM(now)}`;
    bar.querySelectorAll(".time-chip").forEach((c) => {
      c.innerHTML = `<b>+${c.dataset.add}</b><small>${fmtHM(now + +c.dataset.add)}</small>`;
    });
  }
  function startClock(on) {
    clearInterval(clockTimer);
    if (on) clockTimer = setInterval(updateClockLabel, 5000);
  }

  // ---------- Khung nhập ôm đúng ô kẻ đen trên mẫu ----------
  const canvasCache = new Map(),
    cellCache = new Map();
  // Vẽ ảnh mẫu vào canvas CPU (1 lần/ảnh); chỉ đọc pixel VÙNG NHỎ quanh ô cần dò
  // (Chrome điện thoại đọc cả trang 1241×1755 rất chậm).
  function paperCanvas(img) {
    const key = img.currentSrc || img.src;
    if (canvasCache.has(key)) return canvasCache.get(key);
    let ctx = null;
    try {
      const c = document.createElement("canvas");
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      ctx = c.getContext("2d", { willReadFrequently: true });
      ctx.drawImage(img, 0, 0);
    } catch {}
    canvasCache.set(key, ctx);
    return ctx;
  }
  function regionDark(img, x0, y0, x1, y1) {
    const ctx = paperCanvas(img);
    if (!ctx) return null;
    const W0 = img.naturalWidth,
      H0 = img.naturalHeight;
    x0 = Math.max(0, Math.floor(x0));
    y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(W0, Math.ceil(x1));
    y1 = Math.min(H0, Math.ceil(y1));
    const W = x1 - x0,
      H = y1 - y0;
    if (W < 4 || H < 4) return null;
    try {
      const d = ctx.getImageData(x0, y0, W, H).data,
        dark = new Uint8Array(W * H);
      for (let i = 0, j = 0; j < dark.length; i += 4, j++)
        dark[j] = d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11 < 128 ? 1 : 0;
      return { dark, W, H, ox: x0, oy: y0, W0, H0 };
    } catch {
      return null;
    }
  }
  function fitCellFrame(inp) {
    const el = inp.closest(".inline-field"),
      paper = inp.closest(".paper"),
      img = paper?.querySelector("img");
    if (!el || !img?.naturalWidth) return;
    const key = templateKey() + "#" + el.dataset.field;
    let cell = cellCache.get(key);
    if (cell === undefined) {
      cell = null;
      const pr = paper.getBoundingClientRect(),
        fr = el.getBoundingClientRect(),
        NW = img.naturalWidth,
        NH = img.naturalHeight,
        sx = NW / pr.width,
        sy = NH / pr.height;
      // Vùng đọc pixel = đúng phạm vi findCell có thể dò tới (ngang ±(rộng ô+220), dọc ±max(3×cao,60)).
      const bx0 = (fr.left - pr.left) * sx,
        bx1 = (fr.right - pr.left) * sx,
        by0 = (fr.top - pr.top) * sy,
        by1 = (fr.bottom - pr.top) * sy,
        mh = bx1 - bx0 + 230,
        mv = Math.max(3 * (by1 - by0), 60) + 12;
      const region = regionDark(img, bx0 - mh, (by0 + by1) / 2 - mv, bx1 + mh, (by0 + by1) / 2 + mv);
      const map = region && { W: NW, H: NH };
      if (map) {
        const f = {
          x0: (fr.left - pr.left) / pr.width,
          y0: (fr.top - pr.top) / pr.height,
          w: fr.width / pr.width,
          h: fr.height / pr.height,
        };
        const rc = G.findCell(region.dark, region.W, region.H, {
          x0: bx0 - region.ox,
          x1: bx1 - region.ox,
          y0: by0 - region.oy,
          y1: by1 - region.oy,
        });
        const c = rc && {
          left: rc.left + region.ox,
          right: rc.right + region.ox,
          top: rc.top + region.oy,
          bottom: rc.bottom + region.oy,
        };
        // Ô kẻ chứa nhiều trường (ROUTE …/…/…, PAX TTL/C/Y/I, STA/ETA):
        // giữ cạnh trên/dưới theo đường kẻ, bề ngang chỉ ôm trường đang nhập.
        if (c) {
          const shared = [...paper.querySelectorAll(".inline-field")].some((o) => {
            if (o === el) return false;
            const r = o.getBoundingClientRect();
            if (r.width < 2 || r.height < 2) return false;
            const ox = ((r.left + r.right) / 2 - pr.left) * sx,
              oy = ((r.top + r.bottom) / 2 - pr.top) * sy;
            return ox > c.left && ox < c.right && oy > c.top && oy < c.bottom;
          });
          if (shared) {
            c.left = (fr.left - pr.left) * sx;
            c.right = (fr.right - pr.left) * sx;
          }
        }
        if (c && f.w > 0 && f.h > 0)
          cell = {
            l: ((c.left / map.W - f.x0) / f.w) * 100,
            t: ((c.top / map.H - f.y0) / f.h) * 100,
            w: (((c.right - c.left) / map.W) / f.w) * 100,
            h: (((c.bottom - c.top) / map.H) / f.h) * 100,
          };
      }
      cellCache.set(key, cell);
    }
    el.classList.toggle("cell-fit", !!cell);
    if (cell)
      for (const k of ["l", "t", "w", "h"])
        el.style.setProperty("--cell-" + k, cell[k].toFixed(3) + "%");
  }

  document.addEventListener("focusin", (e) => {
    if (!e.target.matches(".paper-input")) return;
    if (!input && !beforeTyping)
      beforeTyping = { mode: fitMode, width: paperWidth, manual: false };
    input = e.target;
    bar.hidden = false;
    document.body.classList.add("mobile-typing");
    const field = formFields().find(
      (x) => x.id === input.closest("[data-field]").dataset.field,
    );
    bar.querySelector(".mobile-field-label").textContent =
      `Trang ${(field?.page || 0) + 1} · ${field?.label || input.getAttribute("aria-label")}`;
    fitCellFrame(input);
    const isTime = !!field && fieldNumericKind(field) === "time";
    bar.classList.toggle("time-mode", isTime);
    bar.classList.toggle("bags-mode", !!field && BAGS_RE.test(field.id));
    baseLabel = bar.querySelector(".mobile-field-label").textContent;
    updateClockLabel();
    startClock(isTime);
    if (paperWidth < READABLE_WIDTH) {
      setWidth(READABLE_WIDTH);
      fitMode = null;
      updateFitButton();
    }
    layout();
    scheduleCenter();
  });
  document.addEventListener("focusout", () =>
    setTimeout(() => {
      if (document.activeElement?.matches(".paper-input")) return;
      const last = input;
      input = null;
      bar.hidden = true;
      startClock(false);
      document.body.classList.remove("mobile-typing");
      layout();
      restoreAfterTyping(last);
      schedulePrerender();
    }, 0),
  );
  // Ẩn phím → trả về mức xem trước khi nhập (nếu người dùng không tự zoom),
  // giữ ô vừa nhập trong tầm nhìn.
  function restoreAfterTyping(last) {
    const prev = beforeTyping;
    beforeTyping = null;
    const canvas = $("canvas");
    if (!prev || prev.manual || !canvas || !last?.isConnected) return;
    requestAnimationFrame(() => {
      const r0 = last.getBoundingClientRect(),
        box = canvas.getBoundingClientRect();
      const ratio = paperWidth;
      if (prev.mode) applyFit(prev.mode);
      else setWidth(prev.width);
      const k = paperWidth / ratio;
      canvas.scrollTop = Math.max(
        0,
        (canvas.scrollTop + r0.top - box.top) * k - box.height / 3,
      );
    });
  }

  bar.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button")) e.preventDefault();
  });
  bar.addEventListener("click", (e) => {
    const chip = e.target.closest("button[data-add]");
    if (chip && input) {
      input.value = fmtHM(nowMin() + +chip.dataset.add);
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.dispatchEvent(
        new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }),
      );
      layout();
      return;
    }
    const key = e.target.closest("button")?.dataset.key;
    if (!key || !input) return;
    if (key === "Close") {
      input.blur();
      return;
    }
    if (key === "Previous") {
      const all = [...document.querySelectorAll(".paper-input")],
        i = all.indexOf(input);
      if (i > 0) {
        input.blur();
        all[i - 1].focus({ preventScroll: true });
      }
    } else
      input.dispatchEvent(
        new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }),
      );
    layout();
  });

  function pinchStart(e) {
    if (e.touches.length !== 2) return;
    const canvas = $("canvas"),
      r = canvas.getBoundingClientRect();
    pinch = {
      width: paperWidth,
      distance: Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY,
      ),
      x: (e.touches[0].clientX + e.touches[1].clientX) / 2 - r.left,
      y: (e.touches[0].clientY + e.touches[1].clientY) / 2 - r.top,
      left: canvas.scrollLeft,
      top: canvas.scrollTop,
    };
  }
  function pinchMove(e) {
    if (!pinch || e.touches.length !== 2) return;
    const canvas = $("canvas"),
      d = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY,
      ),
      width = G.pinchWidth(pinch.width, d, pinch.distance, pageWidth()),
      ratio = width / pinch.width;
    fitMode = null;
    if (beforeTyping) beforeTyping.manual = true;
    setWidth(width);
    updateFitButton();
    canvas.scrollLeft = (pinch.left + pinch.x) * ratio - pinch.x;
    canvas.scrollTop = (pinch.top + pinch.y) * ratio - pinch.y;
  }

  // Xoay màn hình / đổi kích thước: canh lại nếu đang ở chế độ vừa khung.
  let lastCanvasW = 0;
  function onResize() {
    layout();
    const w = $("canvas")?.clientWidth;
    if (w && w !== lastCanvasW) {
      lastCanvasW = w;
      if (fitMode && !input && document.body.classList.contains("mobile-form-open"))
        applyFit(fitMode);
    }
  }
  window.visualViewport?.addEventListener("resize", onResize);
  window.visualViewport?.addEventListener("scroll", layout);
  window.addEventListener("resize", onResize);
  layout();
})();
