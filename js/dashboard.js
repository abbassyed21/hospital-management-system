(async function(){
  const content = document.getElementById("content");
  if(!content) return; // requireAuth() redirected before renderShell ran

  content.innerHTML = `<div class="panel"><div class="panel__body">Loading dashboard…</div></div>`;

  // Fetch defensively — if a role somehow lacks read on one of these
  // (all four currently have it), that card just shows zero instead of
  // breaking the whole page.
  const [patients, rooms, doctors, appointments, bills, medicines] = await Promise.all([
    HMS.api.list("patients").catch(()=>[]),
    HMS.api.list("rooms").catch(()=>[]),
    HMS.api.list("doctors").catch(()=>[]),
    HMS.api.list("appointments").catch(()=>[]),
    HMS.api.list("bills").catch(()=>[]),
    HMS.api.list("medicines").catch(()=>[]),
  ]);

  const totalPatients = patients.length;
  const bedsTotal = rooms.reduce((a,r)=>a+Number(r.capacity||0),0);
  const bedsOccupied = rooms.reduce((a,r)=>a+Number(r.occupied||0),0);
  const bedsFree = bedsTotal - bedsOccupied;
  const doctorsOnDuty = doctors.filter(d=>d.status!=="idle").length;
  const today = new Date().toISOString().slice(0,10);
  const todaysAppts = appointments.filter(a=>a.date && a.date.slice(0,10)===today).length;
  const critCount = patients.filter(p=>p.status==="crit").length;
  const revenueWeek = bills.reduce((a,b)=>a+Number(b.amount||0),0);

  const trace = (variant)=>{
    const paths = [
      "M0 20 H16 L22 6 L30 34 L36 20 H54 L60 12 L66 28 L72 20 H120",
      "M0 20 H24 L30 30 L38 4 L44 24 L50 20 H80 L86 10 L92 26 L98 20 H120",
      "M0 20 H10 L16 14 L22 26 L28 8 L34 32 L40 20 H70 L76 16 L82 24 H120",
      "M0 20 H30 L36 8 L42 30 L48 18 L54 20 H90 L96 12 L102 28 L108 20 H120",
    ];
    return `<svg class="stat-card__trace" viewBox="0 0 120 40" preserveAspectRatio="none"><path d="${paths[variant%paths.length]}" stroke="#1F6F6B" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0.55"/></svg>`;
  };

  content.innerHTML = `
    <div class="stat-grid">
      <div class="stat-card">
        <div class="stat-card__top">
          <div>
            <div class="stat-card__label">Admitted patients</div>
            <div class="stat-card__value">${totalPatients}</div>
          </div>
          <span class="stat-card__delta flat">${HMS.esc(HMS.roleLabels[HMS.currentUser().role] || "")}</span>
        </div>
        ${trace(0)}
      </div>
      <div class="stat-card">
        <div class="stat-card__top">
          <div>
            <div class="stat-card__label">Beds available</div>
            <div class="stat-card__value">${bedsFree} / ${bedsTotal}</div>
          </div>
          <span class="stat-card__delta ${bedsFree<3?'down':'flat'}">${bedsOccupied} occupied</span>
        </div>
        ${trace(1)}
      </div>
      <div class="stat-card">
        <div class="stat-card__top">
          <div>
            <div class="stat-card__label">Doctors on duty</div>
            <div class="stat-card__value">${doctorsOnDuty} / ${doctors.length}</div>
          </div>
          <span class="stat-card__delta flat">${todaysAppts} appts today</span>
        </div>
        ${trace(2)}
      </div>
      <div class="stat-card">
        <div class="stat-card__top">
          <div>
            <div class="stat-card__label">Billed total</div>
            <div class="stat-card__value">$${revenueWeek.toLocaleString()}</div>
          </div>
          <span class="stat-card__delta ${critCount>0?'down':'up'}">${critCount} critical case${critCount===1?'':'s'}</span>
        </div>
        ${trace(3)}
      </div>
    </div>

    <div class="grid-2">
      <div class="panel">
        <div class="panel__head">
          <h3>Appointments</h3>
          <a href="appointments.html" class="pill">View all</a>
        </div>
        <div class="panel__body">
          <div class="table-wrap"><table class="data-table">
            <thead><tr><th>Time</th><th>Patient</th><th>Doctor</th><th>Type</th><th>Status</th></tr></thead>
            <tbody>
              ${appointments.slice(0,8).map(a=>`
                <tr>
                  <td class="mono">${HMS.esc(a.time)}</td>
                  <td class="cell-primary">${HMS.esc(a.patient)}</td>
                  <td>${HMS.esc(a.doctor)}</td>
                  <td>${HMS.esc(a.type)}</td>
                  <td><span class="status ${a.status}">${a.status==='crit'?'Urgent':a.status==='warn'?'New':'Confirmed'}</span></td>
                </tr>
              `).join("") || `<tr><td colspan="5">No appointments yet.</td></tr>`}
            </tbody>
          </table></div>
        </div>
      </div>

      <div class="panel">
        <div class="panel__head"><h3>Needs attention</h3><span class="pill">${critCount + medicines.filter(m=>m.status==='crit').length} flagged</span></div>
        <div class="panel__body">
          ${patients.filter(p=>p.status==='crit').map(p=>`
            <div class="feed-item">
              <span class="feed-dot" style="background:var(--coral)"></span>
              <div>
                <p><b>${HMS.esc(p.name)}</b> — ${HMS.esc(p.condition)}, ${HMS.esc(p.ward)}</p>
                <time>Under ${HMS.esc(p.doctor)}</time>
              </div>
            </div>
          `).join("")}
          ${medicines.filter(m=>m.status==='crit').map(m=>`
            <div class="feed-item">
              <span class="feed-dot" style="background:var(--amber)"></span>
              <div>
                <p><b>${HMS.esc(m.name)}</b> stock critically low (${HMS.esc(m.stock)} left)</p>
                <time>Reorder threshold: ${HMS.esc(m.reorder)}</time>
              </div>
            </div>
          `).join("")}
          ${(critCount + medicines.filter(m=>m.status==='crit').length === 0) ? `<div class="feed-item"><div><p>Nothing flagged right now.</p></div></div>` : ""}
        </div>
      </div>
    </div>
  `;
})();
