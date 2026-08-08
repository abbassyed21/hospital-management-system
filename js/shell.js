/* =========================================================================
   APP SHELL — sidebar, topbar, toasts, and a generic CRUD engine that every
   module page (patients, doctors, staff, ...) configures and calls.
   Data now comes from the Pulse API (js/api.js) instead of an in-memory
   array, and every module respects the signed-in user's permissions.
   ========================================================================= */

window.HMS = window.HMS || {};

HMS.icons = {
  logoMark: `<svg width="30" height="30" viewBox="0 0 30 30" fill="none"><rect width="30" height="30" rx="8" fill="#1F6F6B"/><path d="M4 16h4l2-6 3 11 2.5-8L17 16h9" stroke="#EAF6F4" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  dashboard: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="5" rx="1.5"/><rect x="13" y="10" width="8" height="11" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/></svg>`,
  patients: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><path d="M17 8h4M19 6v4"/></svg>`,
  doctors: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M8 3v5a4 4 0 0 0 8 0V3"/><path d="M12 13v3a5 5 0 0 0 5 5h1"/><circle cx="19" cy="19" r="2"/></svg>`,
  staff: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="8" cy="8" r="3"/><circle cx="17" cy="9" r="2.4"/><path d="M2 20c0-3 2.7-5.5 6-5.5s6 2.5 6 5.5"/><path d="M14.5 15c2.6.2 4.5 2.3 4.5 5"/></svg>`,
  appointments: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="4.5" width="18" height="16" rx="2"/><path d="M3 9.5h18M8 3v3M16 3v3"/><path d="M8 14l2.2 2.2L15.5 11"/></svg>`,
  rooms: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 21V9l8-6 8 6v12"/><path d="M9 21v-7h6v7"/></svg>`,
  lab: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M9 2v6.5L4.5 18a2 2 0 0 0 1.8 3h11.4a2 2 0 0 0 1.8-3L15 8.5V2"/><path d="M9 2h6M7 15h10"/></svg>`,
  billing: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h4"/></svg>`,
  pharmacy: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M10.5 3.5 3.5 10.5a5 5 0 0 0 7 7l7-7a5 5 0 0 0-7-7Z"/><path d="M8.5 12.5l3-3"/></svg>`,
  search: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>`,
  plus: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 5v14M5 12h14"/></svg>`,
  edit: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>`,
  trash: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M6 6l1 14h10l1-14"/></svg>`,
  menu: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 7h16M4 12h16M4 17h16"/></svg>`,
  empty: `<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M8 10h8M8 14h5"/></svg>`,
};

/* Each nav item's "module" is the permissions/storeKey it maps to — used to
   hide nav links (and block direct navigation) for roles without read
   access. "dashboard" has no module key: every signed-in role can see it. */
HMS.nav = [
  { section:"Overview", items:[
    { key:"dashboard", label:"Dashboard", href:"dashboard.html", icon:"dashboard", module:null },
  ]},
  { section:"Care", items:[
    { key:"patients", label:"Patients", href:"patients.html", icon:"patients", module:"patients" },
    { key:"doctors", label:"Doctors", href:"doctors.html", icon:"doctors", module:"doctors" },
    { key:"staff", label:"Staff", href:"staff.html", icon:"staff", module:"staff" },
    { key:"appointments", label:"Appointments", href:"appointments.html", icon:"appointments", module:"appointments" },
    { key:"rooms", label:"Rooms & Beds", href:"rooms.html", icon:"rooms", module:"rooms" },
    { key:"lab-reports", label:"Lab Reports", href:"lab-reports.html", icon:"lab", module:"labReports" },
  ]},
  { section:"Operations", items:[
    { key:"billing", label:"Billing", href:"billing.html", icon:"billing", module:"bills" },
    { key:"pharmacy", label:"Pharmacy", href:"pharmacy.html", icon:"pharmacy", module:"medicines" },
  ]},
];

HMS.roleLabels = {
  admin: "Administrator",
  doctor: "Doctor",
  staff: "Nurse / Staff",
  receptionist: "Receptionist",
};

HMS.currentUser = function(){
  return HMS.session.user || { fullName:"Guest User", role:"admin" };
};

/* Redirects to login if there's no session token. Also blocks direct
   navigation to a module page the current role can't read — someone could
   still type the URL, but the API enforces the real access control, this
   just avoids showing an empty/broken page. */
HMS.requireAuth = function(moduleKey){
  if(!HMS.session.token){
    window.location.href = "index.html";
    return false;
  }
  if(moduleKey && !HMS.can(moduleKey, "read")){
    window.location.href = "dashboard.html";
    return false;
  }
  return true;
};

HMS.logout = function(){
  HMS.session.clear();
  window.location.href = "index.html";
};

HMS.statusDot = function(status, label){
  const cls = (status === "pending") ? "idle" : status;
  return `<span class="status ${cls}">${label}</span>`;
};

HMS.initials = function(name){
  return String(name||"").split(" ").filter(Boolean).slice(0,2).map(w=>w[0]).join("").toUpperCase();
};

/* Escapes text before it goes into innerHTML — prevents a stray quote or
   angle bracket in a name/note field from breaking a row or a modal input,
   and prevents injected markup from running. */
HMS.esc = function(val){
  return String(val ?? "").replace(/[&<>"']/g, ch => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
  }[ch]));
};

/* ---------- shell render ---------- */
HMS.renderShell = function(activeKey, title, subtitle){
  const user = HMS.currentUser();
  const navHtml = HMS.nav.map(sec => {
    const visibleItems = sec.items.filter(it => !it.module || HMS.can(it.module, "read"));
    if(!visibleItems.length) return "";
    return `
      <div class="nav__section">${sec.section}</div>
      ${visibleItems.map(it => `
        <a href="${it.href}" class="${it.key===activeKey?'active':''}">
          ${HMS.icons[it.icon]}<span>${it.label}</span>
        </a>`).join("")}
    `;
  }).join("");

  document.body.insertAdjacentHTML("afterbegin", `
    <div class="app-shell">
      <aside class="sidebar" id="sidebar">
        <div class="brand">
          ${HMS.icons.logoMark}
          <div>
            <div class="brand__name">PULSE</div>
            <div class="brand__tag">Hospital OS</div>
          </div>
        </div>
        <nav class="nav">${navHtml}</nav>
        <div class="sidebar-foot">
          <div class="user-chip">
            <div class="user-chip__avatar">${HMS.esc(HMS.initials(user.fullName))}</div>
            <div>
              <div class="user-chip__name">${HMS.esc(user.fullName)}</div>
              <div class="user-chip__role">${HMS.esc(HMS.roleLabels[user.role] || user.role)}</div>
            </div>
          </div>
          <a href="#" class="logout-link" onclick="HMS.logout();return false;">Sign out</a>
        </div>
      </aside>
      <div class="main">
        <header class="topbar">
          <div style="display:flex;align-items:center;gap:12px;">
            <button class="icon-btn" style="display:none" id="menuToggle" onclick="document.getElementById('sidebar').classList.toggle('open')">${HMS.icons.menu}</button>
            <div>
              <div class="eyebrow">${subtitle || "Pulse Hospital OS"}</div>
              <h1>${title}</h1>
            </div>
          </div>
          <div class="topbar-actions">
            <div class="search-box" style="display:none" id="topSearchWrap">
              ${HMS.icons.search}<input id="topSearch" placeholder="Search this list…">
            </div>
          </div>
        </header>
        <main class="content" id="content"></main>
      </div>
    </div>
    <div class="modal-backdrop" id="modalBackdrop"></div>
    <div class="toast" id="toast"><span class="dot"></span><span id="toastMsg"></span></div>
  `);

  const menuToggle = document.getElementById("menuToggle");
  const syncMenuToggle = ()=>{ menuToggle.style.display = window.innerWidth <= 760 ? "inline-flex" : "none"; };
  syncMenuToggle();
  window.addEventListener("resize", syncMenuToggle);
};

HMS.toast = function(msg){
  const t = document.getElementById("toast");
  document.getElementById("toastMsg").textContent = msg;
  t.classList.add("show");
  clearTimeout(HMS._toastTimer);
  HMS._toastTimer = setTimeout(()=>t.classList.remove("show"), 2400);
};

/* =========================================================================
   GENERIC CRUD MODULE ENGINE
   Each module page calls HMS.initModule({ storeKey, idPrefix, columns, fields })
   Data is fetched from the API; every write is gated by HMS.can(storeKey, action)
   AND re-checked server-side, so a role can never edit past what the API allows.
   ========================================================================= */
HMS.initModule = async function(cfg){
  const content = document.getElementById("content");
  const searchWrap = document.getElementById("topSearchWrap");
  searchWrap.style.display = "flex";
  let query = "";
  let editingId = null;
  let rows = [];

  const canCreate = HMS.can(cfg.storeKey, "create");
  const canUpdate = HMS.can(cfg.storeKey, "update");
  const canDelete = HMS.can(cfg.storeKey, "delete");

  content.innerHTML = `<div class="panel"><div class="panel__body">Loading…</div></div>`;

  try{
    rows = await HMS.api.list(cfg.storeKey);
  }catch(err){
    content.innerHTML = `<div class="panel"><div class="panel__body">Couldn't load ${HMS.esc(cfg.label.toLowerCase())} records: ${HMS.esc(err.message)}</div></div>`;
    return;
  }

  content.innerHTML = `
    <div class="module-toolbar">
      <span class="pill">${rows.length} records</span>
      <div class="toolbar-right">
        ${canCreate ? `<button class="btn btn-primary btn-sm" id="addBtn">${HMS.icons.plus} ${cfg.addLabel || "Add new"}</button>` : ""}
      </div>
    </div>
    <div class="panel">
      <div class="table-wrap"><table class="data-table">
        <thead><tr>
          ${cfg.columns.map(c=>`<th>${c.label}</th>`).join("")}
          ${(canUpdate || canDelete) ? `<th style="text-align:right">Actions</th>` : ""}
        </tr></thead>
        <tbody id="tbody"></tbody>
      </table></div>
      <div class="empty-state" id="emptyState" style="display:none">
        ${HMS.icons.empty}
        <p>No records match "<span id="emptyQuery"></span>".</p>
        <button class="btn btn-ghost btn-sm" onclick="document.getElementById('topSearch').value='';document.getElementById('topSearch').dispatchEvent(new Event('input'))">Clear search</button>
      </div>
    </div>
  `;

  document.getElementById("topSearch").oninput = (e)=>{ query = e.target.value.trim().toLowerCase(); renderRows(); };
  if(canCreate){
    document.getElementById("addBtn").onclick = ()=> openModal(null);
  }

  function renderRows(){
    const filtered = rows.filter(row=>{
      if(!query) return true;
      return cfg.columns.some(c => String(row[c.key]||"").toLowerCase().includes(query));
    });
    const tbody = document.getElementById("tbody");
    document.getElementById("emptyState").style.display = filtered.length ? "none" : "block";
    document.getElementById("emptyQuery").textContent = query;
    tbody.innerHTML = filtered.map(row => `
      <tr>
        ${cfg.columns.map(c => `<td>${c.render ? c.render(row) : HMS.esc(row[c.key] ?? "")}</td>`).join("")}
        ${(canUpdate || canDelete) ? `
          <td>
            <div class="row-actions">
              ${canUpdate ? `<button class="icon-btn" title="Edit" onclick="HMS._editRow('${HMS.esc(row.id)}')">${HMS.icons.edit}</button>` : ""}
              ${canDelete ? `<button class="icon-btn danger" title="Delete" onclick="HMS._deleteRow('${HMS.esc(row.id)}')">${HMS.icons.trash}</button>` : ""}
            </div>
          </td>` : ""}
      </tr>
    `).join("");
    content.querySelector(".pill").textContent = rows.length + " records";
  }

  function openModal(row){
    editingId = row ? row.id : null;
    const backdrop = document.getElementById("modalBackdrop");
    backdrop.innerHTML = `
      <div class="modal">
        <div class="modal__head">
          <h3>${row ? "Edit" : "Add"} ${HMS.esc(cfg.label)}</h3>
          <button class="modal__close" onclick="HMS._closeModal()">✕</button>
        </div>
        <div class="modal__body">
          ${cfg.fields.map(f => `
            <div class="field">
              <label>${HMS.esc(f.label)}</label>
              ${f.type === "select"
                ? `<select id="f_${f.key}" required>${f.options.map(o=>`<option value="${HMS.esc(o)}" ${row && row[f.key]===o ? "selected":""}>${HMS.esc(o)}</option>`).join("")}</select>`
                : `<input id="f_${f.key}" type="${f.type||'text'}" value="${HMS.esc(row ? (row[f.key] ?? "") : (f.default ?? ""))}" placeholder="${HMS.esc(f.placeholder||'')}" required>`
              }
            </div>
          `).join("")}
        </div>
        <div class="modal__foot">
          <button class="btn btn-ghost btn-sm" onclick="HMS._closeModal()">Cancel</button>
          <button class="btn btn-primary btn-sm" style="width:auto" id="saveBtn">Save record</button>
        </div>
      </div>
    `;
    backdrop.classList.add("open");
    document.getElementById("saveBtn").onclick = ()=> saveRow();
  }

  async function saveRow(){
    for(const f of cfg.fields){
      const el = document.getElementById("f_"+f.key);
      if(!String(el.value).trim()){
        HMS.toast(`${f.label} is required`);
        el.focus();
        return;
      }
    }
    const data = {};
    cfg.fields.forEach(f => {
      const el = document.getElementById("f_"+f.key);
      data[f.key] = f.type === "number" ? Number(el.value) : el.value.trim();
    });

    const saveBtn = document.getElementById("saveBtn");
    saveBtn.disabled = true;
    saveBtn.textContent = "Saving…";
    try{
      if(editingId){
        const updated = await HMS.api.update(cfg.storeKey, editingId, data);
        const idx = rows.findIndex(r=>r.id===editingId);
        rows[idx] = updated;
        HMS.toast(cfg.label + " updated");
      } else {
        const created = await HMS.api.create(cfg.storeKey, data);
        rows.unshift(created);
        HMS.toast(cfg.label + " added");
      }
      HMS._closeModal();
      renderRows();
    }catch(err){
      HMS.toast(err.message || "Couldn't save that record");
      saveBtn.disabled = false;
      saveBtn.textContent = "Save record";
    }
  }

  HMS._editRow = (id)=>{
    const row = rows.find(r=>r.id===id);
    openModal(row);
  };

  HMS._deleteRow = async (id)=>{
    if(!confirm(`Remove this ${cfg.label.toLowerCase()} record? This can't be undone.`)) return;
    try{
      await HMS.api.remove(cfg.storeKey, id);
      rows = rows.filter(r=>r.id!==id);
      HMS.toast(cfg.label + " removed");
      renderRows();
    }catch(err){
      HMS.toast(err.message || "Couldn't delete that record");
    }
  };

  renderRows();
};

HMS._closeModal = function(){
  document.getElementById("modalBackdrop").classList.remove("open");
};
document.addEventListener("click", (e)=>{
  if(e.target.id === "modalBackdrop") HMS._closeModal();
});
