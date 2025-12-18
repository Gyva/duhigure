if (typeof API_BASE === 'undefined') var API_BASE = '/api';
console.log('admin.js loaded');
function debugLog(msg){ try{ console.log(msg); const el = document.getElementById('debug-log'); if (el){ el.style.display = 'block'; el.textContent += '\n' + msg; el.scrollTop = el.scrollHeight; } }catch(e){ console.log('debugLog error', e); } }
// write first debug message
debugLog('admin.js loaded');
// Global error handlers to surface runtime errors in the UI (and console)
window.addEventListener('error', (e) => {
  console.error('Global error caught', e.error || e.message || e);
  debugLog('Global error: ' + (e.error?.message || e.message || 'Unknown error'));
  try{ showAlert('danger', 'Error: ' + (e.error?.message || e.message || 'Unknown error')); }catch(_){}
});
window.addEventListener('unhandledrejection', (e) => {
  console.error('Unhandled rejection', e.reason || e);
  debugLog('Unhandled rejection: ' + (e.reason?.message || e.reason || 'Unhandled rejection'));
  try{ showAlert('danger', 'Error: ' + (e.reason?.message || e.reason || 'Unhandled rejection')); }catch(_){}
});
// ensure console method exists early and make tryLogin call work even if handlers are not yet attached
window.tryLogin = function(){
  try{
    console.log('tryLogin (admin.js) called');
    if (typeof handleLoginSubmit === 'function') return handleLoginSubmit();
    console.warn('handleLoginSubmit not defined yet');
  }catch(e){ console.error('tryLogin error', e); }
};
window.__adminScriptLoaded = true;

function showAlert(type, message){
  let area = document.querySelector('.alert-area');
  if (!area){
    // create a top-fixed alert area if not found
    area = document.createElement('div');
    area.className = 'alert-area';
    document.body.insertAdjacentElement('afterbegin', area);
  }
  area.innerHTML = `<div class="alert alert-${type} alert-dismissible" role="alert">${message}<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button></div>`;
  // ensure visible
  area.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

// Wrapper that enforces validation before attempting login
function handleLoginSubmit(e){
  try{
    console.log('handleLoginSubmit called'); debugLog('handleLoginSubmit called');
    if (e && e.preventDefault) e.preventDefault();
    const formEl = document.getElementById('login-form');
    if (!formEl) { console.warn('No login form found'); debugLog('No login form found'); return; }
    // trigger native validation UI if invalid
    if (!formEl.checkValidity()){
      formEl.classList.add('was-validated');
      const firstInvalid = formEl.querySelector(':invalid'); if (firstInvalid) firstInvalid.focus();
      // safe translation access
      let msg = 'Please fill out required fields';
      try{ if (window.translations && typeof window.getLang === 'function') msg = translations[getLang()]?.please_fill || msg; }catch(e){ console.warn('Translation lookup failed', e); debugLog('Translation lookup failed: '+e.message); }
      showAlert('danger', msg);
      debugLog('Validation failed: ' + msg);
      return;
    }
    // valid, proceed to login
    debugLog('Validation passed; calling login()');
    login(e);
  }catch(err){ console.error('Error in handleLoginSubmit', err); debugLog('Error in handleLoginSubmit: '+err.message); showAlert('danger', 'Unexpected error - see console'); }
}

async function login(e){
  if (e && e.preventDefault) e.preventDefault();
  const formEl = document.getElementById('login-form');
  const user = document.getElementById('username') ? document.getElementById('username').value : '';
  console.log('login invoked for user:', user ? user : '(empty)'); debugLog('login invoked for user: ' + (user || '(empty)'));
  const pw = document.getElementById('password') ? document.getElementById('password').value : '';
  try{
    const submitBtn = formEl ? formEl.querySelector('button[type="submit"], button:not([type])') : null;
    if (submitBtn){
      submitBtn.setAttribute('disabled', 'disabled');
      const originalText = submitBtn.innerHTML;
      submitBtn.dataset.__original = originalText;
      submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Logging in...';
    }

    const res = await fetch(API_BASE + '/auth/login', { method: 'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ username: user, password: pw }) });
    // If login failed, try to show server error message
    if (!res.ok) {
      let msg = 'Login failed';
      try { const errBody = await res.json(); if (errBody && errBody.error) msg = errBody.error; } catch(e) { console.warn('Failed parsing error body', e); debugLog('Failed parsing error body: '+e.message); }
      throw new Error(msg);
    }
    const data = await res.json();
    console.log('login success, token length:', data.token ? data.token.length : 0); debugLog('login success, token length: ' + (data.token ? data.token.length : 0));
    localStorage.setItem('token', data.token);
    if (formEl) formEl.classList.remove('was-validated');
    showAlert('success','Logged in');
    showAdminArea();
    // restore button
    if (submitBtn){ submitBtn.removeAttribute('disabled'); submitBtn.innerHTML = submitBtn.dataset.__original || 'Login'; }
  }catch(err){ console.error('login error', err); debugLog('login error: '+ (err.message || err)); showAlert('danger', err.message); if (formEl){ const submitBtn = formEl.querySelector('button[type="submit"], button:not([type])'); if (submitBtn){ submitBtn.removeAttribute('disabled'); submitBtn.innerHTML = submitBtn.dataset.__original || 'Login'; } } }
}

function authHeaders(){
  const token = localStorage.getItem('token');
  return { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token };
}

async function fetchFamilies(){
  const res = await fetch(API_BASE + '/admin/families', { headers: { Authorization: 'Bearer ' + localStorage.getItem('token') } });
  if (!res.ok) { if (res.status === 401) { showAlert('danger','Unauthorized - login again'); showLoginArea(); } throw new Error('Failed to fetch'); }
  const rows = await res.json();
  const el = document.getElementById('families-list');
  el.innerHTML = rows.map(f => `
    <div class="card mb-3 p-3">
      <div class="d-flex justify-content-between">
        <div><strong>${f.family_name}</strong> <div class="small-muted">${f.village||''} • ${f.cell||''} • ${f.sector||''}</div></div>
        <div><button class="btn btn-sm btn-outline-primary" data-id="${f.id}" onclick="showFamily(${f.id})">View</button></div>
      </div>
      <div id="family-${f.id}" class="mt-3 d-none"></div>
    </div>
  `).join('');
}

async function showFamily(id){
  const res = await fetch(API_BASE + '/families/' + id);
  const f = await res.json();
  const el = document.getElementById('family-' + id);
  el.classList.remove('d-none');
  el.innerHTML = `
    <h5>Members</h5>
    <ul>${f.members.map(m => `<li>${m.first_name} ${m.last_name||''} (${m.role_in_family||''})</li>`).join('')}</ul>
    <h5>Imihigo</h5>
    <ul>${f.imihigo.map(i => `<li><strong>${i.title}</strong> - ${i.status} - <button class="btn btn-sm btn-outline-success" onclick="updateImihigoStatus(${i.id}, 'done')">Mark done</button> <button class="btn btn-sm btn-outline-warning" onclick="updateImihigoStatus(${i.id}, 'pending')">Mark pending</button></li>`).join('')}</ul>
  `;
}

async function updateImihigoStatus(id, status){
  try{
    const res = await fetch(API_BASE + '/imihigo/' + id, { method: 'PUT', headers: authHeaders(), body: JSON.stringify({ status }) });
    if (!res.ok) throw new Error('Failed to update');
    const i = await res.json();
    showAlert('success','Status updated');
    // refresh families
    await fetchFamilies();
  }catch(err){ showAlert('danger', err.message); }
}

function hideAdminArea(){ document.getElementById('admin-area').classList.add('d-none'); }
async function showAdminArea(){
  // keep the main site header visible; show admin area and apply dark theme
  document.getElementById('login-area').classList.add('d-none');
  document.getElementById('admin-area').classList.remove('d-none');
  // enable dark theme for admin by default
  try{ document.body.classList.add('dark'); }catch(e){ /* ignore */ }
  setupAdminNav(); await loadDashboard();
}

function showSiteHeader(){ const nav = document.querySelector('nav.navbar'); if (nav) nav.classList.remove('d-none'); }

function setupAdminNav(){
  // top-level buttons
  document.querySelectorAll('.admin-sidebar [data-section]').forEach(b => b.addEventListener('click', async (e)=>{
    const s = e.currentTarget.dataset.section;
    if (s === 'dashboard') return loadDashboard();
  }));

  // families submenu
  document.querySelectorAll('[data-fam-action]').forEach(b => b.addEventListener('click', async (e)=>{
    const a = e.currentTarget.dataset.famAction;
    if (a === 'list') return loadFamiliesAdmin();
    if (a === 'create') return renderFamilyForm();
  }));

  // members submenu
  document.querySelectorAll('[data-member-action]').forEach(b => b.addEventListener('click', async (e)=>{
    const a = e.currentTarget.dataset.memberAction;
    if (a === 'list') return loadMembersAdmin();
    if (a === 'create') return renderMemberCreateForm();
  }));

  // imihigo submenu
  document.querySelectorAll('[data-imihigo-action]').forEach(b => b.addEventListener('click', async (e)=>{
    const a = e.currentTarget.dataset.imihigoAction;
    if (a === 'list') return loadImihigoAdmin();
    if (a === 'create') return renderImihigoCreateForm();
  }));
}

async function loadDashboard(){
  const content = document.getElementById('admin-content');
  try{
    const families = await fetch(API_BASE + '/families').then(r => r.json());
    const members = await fetch(API_BASE + '/members').then(r => r.json());
    const imihigo = await fetch(API_BASE + '/imihigo').then(r => r.json());

    content.innerHTML = `
      <div class="d-flex justify-content-between align-items-center mb-3">
        <h3>Dashboard</h3>
        <div class="small-muted">Overview</div>
      </div>

      <div class="admin-stats mb-3">
        <div class="admin-stat">
          <div class="d-flex justify-content-between align-items-center">
            <div>
              <div class="small-muted">Families</div>
              <div class="h4 mb-0">${families.length}</div>
            </div>
            <div class="display-6 fw-bold">📁</div>
          </div>
        </div>
        <div class="admin-stat">
          <div class="d-flex justify-content-between align-items-center">
            <div>
              <div class="small-muted">Members</div>
              <div class="h4 mb-0">${members.length}</div>
            </div>
            <div class="display-6 fw-bold">👥</div>
          </div>
        </div>
        <div class="admin-stat">
          <div class="d-flex justify-content-between align-items-center">
            <div>
              <div class="small-muted">Imihigo</div>
              <div class="h4 mb-0">${imihigo.length}</div>
            </div>
            <div class="display-6 fw-bold">🏆</div>
          </div>
        </div>
      </div>

      <div class="row">
        <div class="col-lg-6 mb-3">
          <div class="admin-card">
            <h5>Recent Imihigo</h5>
            <ul class="list-group list-group-flush">
              ${imihigo.slice(0,6).map(i => `<li class="list-group-item d-flex justify-content-between align-items-start"><div><strong>${i.title}</strong><div class="small-muted">Family ${i.family_id} • ${i.status}</div></div><div class="text-muted small">${i.target_date?new Date(i.target_date).toLocaleDateString() : ''}</div></li>`).join('')}
            </ul>
          </div>
        </div>
        <div class="col-lg-6 mb-3">
          <div class="admin-card">
            <h5>Quick Actions</h5>
            <div class="d-flex gap-2 flex-wrap">
              <button class="btn btn-sm btn-primary" onclick="loadFamiliesAdmin()">Manage Families</button>
              <button class="btn btn-sm btn-primary" onclick="loadMembersAdmin()">Manage Members</button>
              <button class="btn btn-sm btn-primary" onclick="loadImihigoAdmin()">Manage Imihigo</button>
              <button class="btn btn-sm btn-outline-light" onclick="showAlert('info','Work in progress')">View Reports</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }catch(err){ content.innerHTML = '<div class="alert alert-danger">Failed to load dashboard</div>'; }
}

async function loadFamiliesAdmin(){
  const content = document.getElementById('admin-content');
  try{
    const res = await fetch(API_BASE + '/admin/families', { headers: { Authorization: 'Bearer ' + localStorage.getItem('token') } });
    if (!res.ok) throw new Error('Unauthorized');
    const rows = await res.json();
    content.innerHTML = `
      <div class="d-flex justify-content-between align-items-center mb-3">
        <h3>Families</h3>
        <div><button id="admin-create-family" class="btn btn-sm btn-primary">Create family</button></div>
      </div>
      <div class="mb-3"><input id="admin-families-search" class="form-control form-control-sm" placeholder="Filter families" /></div>
      <div id="admin-families-list">${rows.map(f => `
        <div class="card mb-2 p-2">
          <div class="d-flex justify-content-between align-items-center">
            <div>
              <strong>${f.family_name}</strong>
              <div class="small-muted">${f.village||''} • ${f.cell||''} • ${f.sector||''}</div>
            </div>
            <div class="btn-group">
              <button class="btn btn-sm btn-outline-primary" data-id="${f.id}" data-action="view">View</button>
              <button class="btn btn-sm btn-outline-secondary" data-id="${f.id}" data-action="edit">Edit</button>
              <button class="btn btn-sm btn-outline-danger" data-id="${f.id}" data-action="delete">Delete</button>
            </div>
          </div>
        </div>
      `).join('')}</div>
    `;

    // wire create button
    const createBtn = document.getElementById('admin-create-family'); if (createBtn) createBtn.addEventListener('click', ()=> renderFamilyForm());
    // wire actions
    content.querySelectorAll('button[data-action]').forEach(b => b.addEventListener('click', async (e)=>{
      const id = e.currentTarget.dataset.id; const a = e.currentTarget.dataset.action;
      try{
        if (a === 'view') return showFamilyAdmin(id);
        if (a === 'edit'){
          // load family details and show form
          const r = await fetch(API_BASE + '/families/' + id); const f = await r.json(); return renderFamilyForm(f);
        }
        if (a === 'delete'){
          if (!confirm('Delete this family? This will remove members and imihigo.')) return;
          const r = await fetch(API_BASE + '/families/' + id, { method:'DELETE', headers: authHeaders() });
          if (!r.ok) throw new Error('Delete failed');
          showAlert('success','Family deleted');
          loadFamiliesAdmin();
        }
      }catch(err){ showAlert('danger', err.message); }
    }));

    // simple search filter
    const search = document.getElementById('admin-families-search'); if (search){ search.addEventListener('input', (e)=>{
      const q = e.target.value.toLowerCase(); document.querySelectorAll('#admin-families-list .card').forEach(c=>{
        const s = c.textContent.toLowerCase(); c.style.display = s.includes(q) ? '' : 'none';
      });
    }); }

  }catch(err){ content.innerHTML = '<div class="alert alert-danger">Failed to load families</div>'; }
}

async function loadMembersAdmin(){
  const content = document.getElementById('admin-content');
  try{
    const res = await fetch(API_BASE + '/members');
    const rows = await res.json();
    content.innerHTML = `
      <div class="d-flex justify-content-between align-items-center mb-3">
        <h3>Members</h3>
        <div><button id="admin-create-member" class="btn btn-sm btn-primary">Create member</button></div>
      </div>
      <table class="table table-sm"><thead><tr><th>ID</th><th>Name</th><th>Family</th><th>Role</th><th>Action</th></tr></thead><tbody>${rows.map(m=>`<tr><td>${m.id}</td><td>${m.first_name} ${m.last_name||''}</td><td>${m.family_id}</td><td>${m.role_in_family||''}</td><td><button class="btn btn-sm btn-outline-secondary" data-id="${m.id}" data-action="edit-member">Edit</button> <button class="btn btn-sm btn-outline-danger" data-id="${m.id}" data-action="delete-member">Delete</button></td></tr>`).join('')}</tbody></table>
    `;
    const createBtn = document.getElementById('admin-create-member'); if (createBtn) createBtn.addEventListener('click', ()=> renderMemberCreateForm());
    content.querySelectorAll('button[data-action]').forEach(b=> b.addEventListener('click', async (e)=>{
      const id = e.currentTarget.dataset.id; const a = e.currentTarget.dataset.action;
      try{
        if (a === 'edit-member'){
          const r = await fetch(API_BASE + '/members');
          const rows = await r.json();
          const m = rows.find(x=>x.id == id);
          renderMemberCreateForm(m);
        }
        if (a === 'delete-member'){
          if (!confirm('Delete member?')) return;
          const r = await fetch(API_BASE + '/members/' + id, { method:'DELETE', headers: authHeaders() });
          if (!r.ok) throw new Error('Delete failed');
          showAlert('success','Member deleted');
          loadMembersAdmin();
        }
      }catch(err){ showAlert('danger', err.message); }
    }));
  }catch(err){ content.innerHTML = '<div class="alert alert-danger">Failed to load members</div>'; }
}


// render family create/edit form
function renderFamilyForm(f){
  const content = document.getElementById('admin-content');
  const isEdit = !!(f && f.id);
  content.innerHTML = `
    <h3>${isEdit ? 'Edit Family' : 'Create Family'}</h3>
    <div class="card p-3">
      <form id="admin-family-form">
        <div class="mb-3">
          <label class="form-label">Family Name</label>
          <input class="form-control" id="f_family_name" value="${isEdit ? (f.family_name||'') : ''}" required />
        </div>
        <div class="row">
          <div class="col-md-4 mb-3"><label class="form-label">Village</label><input class="form-control" id="f_village" value="${isEdit ? (f.village||'') : ''}" /></div>
          <div class="col-md-4 mb-3"><label class="form-label">Cell</label><input class="form-control" id="f_cell" value="${isEdit ? (f.cell||'') : ''}" /></div>
          <div class="col-md-4 mb-3"><label class="form-label">Sector</label><input class="form-control" id="f_sector" value="${isEdit ? (f.sector||'') : ''}" /></div>
        </div>
        <div class="mb-3"><label class="form-label">Contact phone</label><input class="form-control" id="f_contact_phone" value="${isEdit ? (f.contact_phone||'') : ''}" /></div>
        <div class="form-actions mt-2"><button type="submit" class="btn btn-primary">${isEdit ? 'Save' : 'Create'}</button> <button id="cancel-family" type="button" class="btn btn-secondary">Cancel</button></div>
      </form>
    </div>
  `;

  const form = document.getElementById('admin-family-form');
  form.addEventListener('submit', async (e)=>{
    e.preventDefault();
    try{
      const payload = { family_name: document.getElementById('f_family_name').value, village: document.getElementById('f_village').value, cell: document.getElementById('f_cell').value, sector: document.getElementById('f_sector').value, contact_phone: document.getElementById('f_contact_phone').value };
      if (isEdit){
        const r = await fetch(API_BASE + '/families/' + f.id, { method:'PUT', headers: authHeaders(), body: JSON.stringify(payload) });
        if (!r.ok) {
          const be = await r.json().catch(()=>({}));
          throw new Error(be.error || 'Update failed');
        }
        showAlert('success','Family updated');
      } else {
        const r = await fetch(API_BASE + '/families', { method:'POST', headers:{ 'Content-Type':'application/json' }, body: JSON.stringify(payload) });
        if (!r.ok) {
          const be = await r.json().catch(()=>({}));
          throw new Error(be.error || 'Create failed');
        }
        showAlert('success','Family created');
      }
      loadFamiliesAdmin();
    }catch(err){ showAlert('danger', err.message); }
  });
  document.getElementById('cancel-family').addEventListener('click', ()=> loadFamiliesAdmin());
}


// render member create/edit quick form
async function renderMemberCreateForm(m){
  const content = document.getElementById('admin-content');
  const isEdit = !!(m && m.id);
  // need family list
  const fams = await fetch(API_BASE + '/families').then(r=>r.json());
  content.innerHTML = `
    <h3>${isEdit ? 'Edit Member' : 'Create Member'}</h3>
    <div class="card p-3">
      <form id="admin-member-form">
        <div class="mb-2"><label>Family</label><select id="m_family_id" class="form-control">${fams.map(f=>`<option value="${f.id}" ${isEdit && f.id==m.family_id ? 'selected':''}>${f.family_name}</option>`).join('')}</select></div>
        <div class="mb-2"><input id="m_first_name" class="form-control" placeholder="First name" value="${isEdit?m.first_name:''}" required /></div>
        <div class="mb-2"><input id="m_last_name" class="form-control" placeholder="Last name" value="${isEdit?m.last_name:''}" /></div>
        <div class="mb-2"><input id="m_role" class="form-control" placeholder="Role in family" value="${isEdit?m.role_in_family:''}" /></div>
        <div class="form-actions mt-2"><button class="btn btn-primary">${isEdit?'Save':'Create'}</button> <button id="cancel-member" type="button" class="btn btn-secondary">Cancel</button></div>
      </form>
    </div>
  `;

  document.getElementById('admin-member-form').addEventListener('submit', async (e)=>{
    e.preventDefault();
    try{
      const payload = { family_id: document.getElementById('m_family_id').value, first_name: document.getElementById('m_first_name').value, last_name: document.getElementById('m_last_name').value, role_in_family: document.getElementById('m_role').value };
      if (isEdit){
        const r = await fetch(API_BASE + '/members/' + m.id, { method:'PUT', headers: authHeaders(), body: JSON.stringify(payload) }); if (!r.ok) throw new Error('Update failed'); showAlert('success','Member updated');
      } else {
        const r = await fetch(API_BASE + '/members', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(payload) }); if (!r.ok) throw new Error('Create failed'); showAlert('success','Member created');
      }
      loadMembersAdmin();
    }catch(err){ showAlert('danger', err.message); }
  });
  document.getElementById('cancel-member').addEventListener('click', ()=> loadMembersAdmin());
}


// render imihigo create/edit form
async function renderImihigoCreateForm(i){
  const content = document.getElementById('admin-content');
  const isEdit = !!(i && i.id);
  const fams = await fetch(API_BASE + '/families').then(r=>r.json());
  content.innerHTML = `
    <h3>${isEdit ? 'Edit Imihigo' : 'Assign Imihigo'}</h3>
    <div class="card p-3">
      <form id="admin-imihigo-form">
        <div class="mb-2"><label>Family</label><select id="im_fid" class="form-control">${fams.map(f=>`<option value="${f.id}" ${isEdit && f.id==i.family_id ? 'selected':''}>${f.family_name}</option>`).join('')}</select></div>
        <div class="mb-2"><label>Member (optional)</label><select id="im_mid" class="form-control"><option value="">(Family)</option></select></div>
        <div class="mb-2"><input id="im_title" class="form-control" placeholder="Title" value="${isEdit?i.title:''}" required /></div>
        <div class="mb-2"><textarea id="im_description" class="form-control" placeholder="Description">${isEdit?i.description:''}</textarea></div>
        <div class="mb-2"><input type="date" id="im_target" class="form-control" value="${isEdit?i.target_date?i.target_date.split('T')[0] : '' : ''}" /></div>
        <div class="form-actions mt-2"><button class="btn btn-primary">${isEdit?'Save':'Assign'}</button> <button id="cancel-imihigo" type="button" class="btn btn-secondary">Cancel</button></div>
      </form>
    </div>
  `;

  // populate member select when family changes
  async function populateMembersForFamily(fid){
    const sel = document.getElementById('im_mid'); sel.innerHTML = '<option value="">(Family)</option>';
    const rows = await fetch(API_BASE + '/members?family_id=' + fid).then(r=>r.json());
    rows.forEach(m => { const opt = document.createElement('option'); opt.value = m.id; opt.textContent = m.first_name + ' ' + (m.last_name||''); if (isEdit && i.member_id == m.id) opt.selected = true; sel.appendChild(opt); });
  }
  const fidSelect = document.getElementById('im_fid'); fidSelect.addEventListener('change', (e)=> populateMembersForFamily(e.target.value));
  if (isEdit) populateMembersForFamily(i.family_id);

  document.getElementById('admin-imihigo-form').addEventListener('submit', async (e)=>{
    e.preventDefault();
    try{
      const payload = { family_id: document.getElementById('im_fid').value, member_id: document.getElementById('im_mid').value || null, title: document.getElementById('im_title').value, description: document.getElementById('im_description').value, target_date: document.getElementById('im_target').value };
      if (isEdit){
        const r = await fetch(API_BASE + '/imihigo/' + i.id, { method:'PUT', headers: authHeaders(), body: JSON.stringify(payload) }); if (!r.ok) throw new Error('Update failed'); showAlert('success','Imihigo updated');
      } else {
        const r = await fetch(API_BASE + '/imihigo', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(payload) }); if (!r.ok) throw new Error('Create failed'); showAlert('success','Imihigo assigned');
      }
      loadImihigoAdmin();
    }catch(err){ showAlert('danger', err.message); }
  });
  document.getElementById('cancel-imihigo').addEventListener('click', ()=> loadImihigoAdmin());
}


// show family detail in admin with member and imihigo management
async function showFamilyAdmin(id){
  try{
    const res = await fetch(API_BASE + '/families/' + id);
    if (!res.ok) throw new Error('Failed to load family');
    const f = await res.json();
    const content = document.getElementById('admin-content');
    content.innerHTML = `
      <div class="d-flex justify-content-between align-items-center mb-3"><h3>${f.family_name}</h3><div><button id="back-to-families" class="btn btn-sm btn-secondary">Back</button></div></div>
      <div class="row">
        <div class="col-md-6">
          <div class="card p-3 mb-3">
            <h5>Members</h5>
            <div id="admin-family-members">${f.members.length ? `<ul class="list-group list-group-flush">${f.members.map(m=>`<li class="list-group-item d-flex justify-content-between align-items-center">${m.first_name} ${m.last_name||''} <div><button class="btn btn-sm btn-outline-secondary" data-mid="${m.id}" data-action="edit-member">Edit</button> <button class="btn btn-sm btn-outline-danger" data-mid="${m.id}" data-action="delete-member">Delete</button></div></li>`).join('')}</ul>` : '<div class="small-muted">No members</div>'}</div>
            <hr/>
            <h6>Add member</h6>
            <form id="admin-add-member-form">
              <div class="mb-2"><input id="m_first_name" class="form-control" placeholder="First name" required /></div>
              <div class="mb-2"><input id="m_last_name" class="form-control" placeholder="Last name" /></div>
              <div class="mb-2"><input id="m_role" class="form-control" placeholder="Role in family" /></div>
              <div><button class="btn btn-sm btn-primary">Add member</button></div>
            </form>
          </div>
        </div>
        <div class="col-md-6">
          <div class="card p-3 mb-3">
            <h5>Imihigo</h5>
            <div id="admin-family-imihigo">${f.imihigo.length ? `<ul class="list-group list-group-flush">${f.imihigo.map(i=>`<li class="list-group-item">${i.title} <div class="small-muted">Status: ${i.status}</div><div class="mt-2"><button class="btn btn-sm btn-outline-secondary" data-iid="${i.id}" data-action="edit-imihigo">Edit</button> <button class="btn btn-sm btn-outline-danger" data-iid="${i.id}" data-action="delete-imihigo">Delete</button></div></li>`).join('')}</ul>` : '<div class="small-muted">No imihigo</div>'}</div>
            <hr/>
            <h6>Assign Imihigo</h6>
            <form id="admin-add-imihigo-form">
              <div class="mb-2"><input id="im_title" class="form-control" placeholder="Title" required /></div>
              <div class="mb-2"><textarea id="im_description" class="form-control" placeholder="Description"></textarea></div>
              <div class="mb-2"><input type="date" id="im_target" class="form-control" /></div>
              <div class="mb-2"><select id="im_member_select" class="form-control"><option value="">Assign to family</option>${f.members.map(m=>`<option value="${m.id}">${m.first_name} ${m.last_name||''}</option>`).join('')}</select></div>
              <div><button class="btn btn-sm btn-primary">Assign</button></div>
            </form>
          </div>
        </div>
      </div>
    `;

    document.getElementById('back-to-families').addEventListener('click', ()=> loadFamiliesAdmin());

    // add member
    document.getElementById('admin-add-member-form').addEventListener('submit', async (e)=>{
      e.preventDefault();
      try{
        const payload = { family_id: f.id, first_name: document.getElementById('m_first_name').value, last_name: document.getElementById('m_last_name').value, role_in_family: document.getElementById('m_role').value };
        const r = await fetch(API_BASE + '/members', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(payload) });
        if (!r.ok) throw new Error('Failed to add member');
        showAlert('success','Member added');
        showFamilyAdmin(f.id);
      }catch(err){ showAlert('danger', err.message); }
    });

    // handle member edit/delete clicks
    document.querySelectorAll('#admin-family-members button[data-action]').forEach(b=> b.addEventListener('click', async (e)=>{
      const mid = e.currentTarget.dataset.mid; const a = e.currentTarget.dataset.action;
      try{
        if (a === 'edit-member'){
          // fetch member and show quick inline prompt
          const r = await fetch(API_BASE + '/members?family_id=' + f.id); const rows = await r.json(); const m = rows.find(x=>x.id == mid);
          const newName = prompt('Edit first name', m.first_name); if (newName === null) return; const payload = { first_name: newName };
          const u = await fetch(API_BASE + '/members/' + mid, { method:'PUT', headers: authHeaders(), body: JSON.stringify(payload) }); if (!u.ok) throw new Error('Update failed'); showAlert('success','Member updated'); showFamilyAdmin(f.id);
        }
        if (a === 'delete-member'){
          if (!confirm('Delete member?')) return;
          const r = await fetch(API_BASE + '/members/' + mid, { method:'DELETE', headers: authHeaders() }); if (!r.ok) throw new Error('Delete failed'); showAlert('success','Member deleted'); showFamilyAdmin(f.id);
        }
      }catch(err){ showAlert('danger', err.message); }
    }));

    // add imihigo
    document.getElementById('admin-add-imihigo-form').addEventListener('submit', async (e)=>{
      e.preventDefault();
      try{
        const payload = { family_id: f.id, member_id: document.getElementById('im_member_select').value || null, title: document.getElementById('im_title').value, description: document.getElementById('im_description').value, target_date: document.getElementById('im_target').value };
        const r = await fetch(API_BASE + '/imihigo', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(payload) });
        if (!r.ok) throw new Error('Failed to create imihigo');
        showAlert('success','Imihigo assigned');
        showFamilyAdmin(f.id);
      }catch(err){ showAlert('danger', err.message); }
    });

    // imihigo edit/delete handlers
    document.querySelectorAll('#admin-family-imihigo button[data-action]').forEach(b=> b.addEventListener('click', async (e)=>{
      const iid = e.currentTarget.dataset.iid; const a = e.currentTarget.dataset.action;
      try{
        if (a === 'edit-imihigo'){
          const title = prompt('Edit title'); if (title === null) return; const payload = { title };
          const u = await fetch(API_BASE + '/imihigo/' + iid, { method:'PUT', headers: authHeaders(), body: JSON.stringify(payload) }); if (!u.ok) throw new Error('Update failed'); showAlert('success','Imihigo updated'); showFamilyAdmin(f.id);
        }
        if (a === 'delete-imihigo'){
          if (!confirm('Delete imihigo?')) return;
          const r = await fetch(API_BASE + '/imihigo/' + iid, { method:'DELETE', headers: authHeaders() }); if (!r.ok) throw new Error('Delete failed'); showAlert('success','Imihigo deleted'); showFamilyAdmin(f.id);
        }
      }catch(err){ showAlert('danger', err.message); }
    }));

  }catch(err){ showAlert('danger', err.message); }
}

async function loadImihigoAdmin(){
  const content = document.getElementById('admin-content');
  try{
    const res = await fetch(API_BASE + '/imihigo');
    const rows = await res.json();
    content.innerHTML = `
      <div class="d-flex justify-content-between align-items-center mb-3">
        <h3>Imihigo</h3>
        <div><button id="admin-create-imihigo" class="btn btn-sm btn-primary">Assign Imihigo</button></div>
      </div>
      <table class="table table-sm"><thead><tr><th>ID</th><th>Title</th><th>Family</th><th>Member</th><th>Status</th><th>Action</th></tr></thead><tbody>${rows.map(i=>`<tr><td>${i.id}</td><td>${i.title}</td><td>${i.family_id}</td><td>${i.member_id||''}</td><td>${i.status}</td><td><button class="btn btn-sm btn-success" data-id="${i.id}" data-action="done">Mark done</button> <button class="btn btn-sm btn-warning" data-id="${i.id}" data-action="pending">Mark pending</button> <button class="btn btn-sm btn-outline-secondary" data-id="${i.id}" data-action="edit">Edit</button> <button class="btn btn-sm btn-outline-danger" data-id="${i.id}" data-action="delete">Delete</button></td></tr>`).join('')}</tbody></table>
    `;
    // wire create
    const createBtn = document.getElementById('admin-create-imihigo'); if (createBtn) createBtn.addEventListener('click', ()=> renderImihigoCreateForm());
    // wire actions
    content.querySelectorAll('button[data-action]').forEach(b=> b.addEventListener('click', async (e)=>{
      const id = e.currentTarget.dataset.id; const a = e.currentTarget.dataset.action;
      try{
        if (a === 'done' || a === 'pending'){
          const r = await fetch(API_BASE + '/imihigo/' + id, { method:'PUT', headers: authHeaders(), body: JSON.stringify({ status: a === 'done' ? 'done' : 'pending' }) });
          if (!r.ok) throw new Error('Failed'); showAlert('success','Status updated'); loadImihigoAdmin();
        }
        if (a === 'edit'){
          const r = await fetch(API_BASE + '/imihigo'); const rows = await r.json(); const rec = rows.find(x=>x.id==id); renderImihigoCreateForm(rec);
        }
        if (a === 'delete'){
          if (!confirm('Delete imihigo?')) return; const r = await fetch(API_BASE + '/imihigo/' + id, { method:'DELETE', headers: authHeaders() }); if (!r.ok) throw new Error('Delete failed'); showAlert('success','Deleted'); loadImihigoAdmin();
        }
      }catch(err){ showAlert('danger', err.message); }
    }));
  }catch(err){ content.innerHTML = '<div class="alert alert-danger">Failed to load imihigo</div>'; }
}

function setupLoginHandlers(){
  console.log('setupLoginHandlers'); debugLog('setupLoginHandlers');
  const form = document.getElementById('login-form');
  if (form) {
    console.log('Found login form'); debugLog('Found login form');
    // set explicit method as fallback and capture submit early to avoid any default navigation
    try { form.method = 'POST'; } catch(e){ /* ignore */ }
    form.addEventListener('submit', (e)=>{ console.log('form submit intercepted'); debugLog('form submit intercepted'); e.preventDefault(); e.stopImmediatePropagation(); handleLoginSubmit(e); }, true);
    // attach to the (now type=button) submit button to trigger login
    const submitBtn = document.getElementById('login-button') || form.querySelector('button');
    if (submitBtn) {
      console.log('Attaching click handler to login button'); debugLog('Attaching click handler to login button');
      submitBtn.addEventListener('click', (ev)=>{ try { console.log('login button clicked'); debugLog('login button clicked'); ev.preventDefault(); ev.stopImmediatePropagation(); handleLoginSubmit(ev); } catch(err){ console.error('Error in click handler', err); debugLog('Error in click handler: '+err.message); showAlert('danger','Unexpected error'); } });
      // ensure a direct onclick fallback
      try{ submitBtn.onclick = (ev)=>{ try{ console.log('login button onclick fallback'); debugLog('login button onclick fallback'); ev.preventDefault(); ev.stopImmediatePropagation(); handleLoginSubmit(ev); }catch(err){ console.error('onclick fallback error', err); } }; }catch(e){ console.warn('Could not set onclick fallback', e); }
    } else {
      console.warn('Login submit button not found'); debugLog('Login submit button not found');
    }
    // prevent Enter key from causing a native submit that might bypass our handler
    form.addEventListener('keydown', (ev)=>{
      if (ev.key === 'Enter'){
        console.log('Enter key pressed in login form'); debugLog('Enter key pressed in login form');
        ev.preventDefault(); ev.stopImmediatePropagation(); handleLoginSubmit(ev);
      }
    }, true);
  } else {
    console.warn('Login form not found on page'); debugLog('Login form not found on page');
  }

  // expose a manual entrypoint in case other bindings fail
  window.tryLogin = function(){ try{ console.log('tryLogin called'); debugLog('tryLogin called'); handleLoginSubmit(); }catch(e){ console.error('tryLogin error', e); debugLog('tryLogin error: '+e.message); } };

  // initialize Create User modal behavior
  function initCreateUserModal(){
    try{
      const modalEl = document.getElementById('createUserModal');
      if (!modalEl) return;
      const form = modalEl.querySelector('#create-user-form-modal');
      const bsModal = new bootstrap.Modal(modalEl);
      modalEl.addEventListener('shown.bs.modal', ()=>{ const u = modalEl.querySelector('#new_username_modal'); if (u) u.focus(); });

      form.addEventListener('submit', async (e)=>{
        e.preventDefault();
        try{
          const username = document.getElementById('new_username_modal').value.trim();
          const pw = document.getElementById('new_password_modal').value;
          const pwc = document.getElementById('new_password_confirm_modal').value;
          if (!username || !pw) return showAlert('danger','Please provide username and password');
          if (pw !== pwc) return showAlert('danger','Passwords do not match');
          const submitBtn = document.getElementById('create-user-submit-modal'); if (submitBtn){ submitBtn.setAttribute('disabled','disabled'); submitBtn.dataset.orig = submitBtn.innerHTML; submitBtn.innerHTML = 'Creating...'; }
          // explicitly request admin role
          const res = await fetch(API_BASE + '/auth/register', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ username, password: pw, role: 'admin' }) });
          if (!res.ok) {
            debugLog('Register response status: ' + res.status);
            // Special-case 404 to provide actionable feedback
            if (res.status === 404) {
              throw new Error('Registration endpoint not found (404). The server may need a restart or the route may not be loaded.');
            }
            let msg = 'Failed to create user';
            try {
              const body = await res.json(); if (body && body.error) msg = body.error; else if (body && body.message) msg = body.message;
            } catch(e) {
              try { const txt = await res.text(); if (txt) msg = txt; } catch(_){}
            }
            throw new Error(msg + ' (status ' + res.status + ')');
          }
          const data = await res.json();
          showAlert('success', 'User created: ' + data.username);
          // auto-fill login username
          const loginUser = document.getElementById('username'); if (loginUser) loginUser.value = username;
          // close modal
          bsModal.hide();
        }catch(err){ console.error('register error', err); debugLog('register error: '+ (err.message || err)); showAlert('danger', err.message); }
        finally{ const submitBtn = document.getElementById('create-user-submit-modal'); if (submitBtn){ submitBtn.removeAttribute('disabled'); submitBtn.innerHTML = submitBtn.dataset.orig || 'Create'; } }
      });
    }catch(e){ console.warn('initCreateUserModal error', e); }
  }

  // init the modal when scripts run
  initCreateUserModal();

  // Server health check and visual indicator
  async function checkServerHealth(){
    try{
      const statusElId = 'server-status';
      let statusEl = document.getElementById(statusElId);
      if (!statusEl){
        const hint = document.createElement('div'); hint.id = statusElId; hint.className = 'small-muted mt-2';
        const loginArea = document.getElementById('login-area'); if (loginArea) loginArea.appendChild(hint);
        statusEl = hint;
      }
      const res = await fetch(API_BASE + '/ping');
      if (res.ok) { statusEl.textContent = 'Server: OK'; statusEl.classList.remove('text-danger'); statusEl.classList.add('text-success'); debugLog('Server ping OK'); }
      else { statusEl.textContent = 'Server: Unavailable (' + res.status + ')'; statusEl.classList.remove('text-success'); statusEl.classList.add('text-danger'); debugLog('Server ping failed: '+res.status); }
    }catch(e){ debugLog('Server ping error: '+ (e.message||e)); const el = document.getElementById('server-status'); if (el){ el.textContent = 'Server: Unreachable'; el.classList.remove('text-success'); el.classList.add('text-danger'); } }
  }
  // check on load and every 30s
  checkServerHealth(); setInterval(checkServerHealth, 30000);

  // Fallback behavior: if Bootstrap modal cannot be shown (e.g., CDN blocked), render inline register form
  function renderInlineRegister(){
    try{
      const loginArea = document.getElementById('login-area');
      if (!loginArea) return;
      // avoid duplicate
      if (document.getElementById('create-user-inline')) return;
      const div = document.createElement('div'); div.id = 'create-user-inline'; div.className = 'mt-3';
      div.innerHTML = `
        <div class="card p-3">
          <h5>Create user (inline fallback)</h5>
          <p class="small-muted">New accounts will be created with <strong>admin</strong> privileges.</p>
          <form id="create-user-form-inline">
            <div class="mb-2"><label class="form-label">Username</label><input id="new_username_inline" class="form-control" required /></div>
            <div class="mb-2"><label class="form-label">Password</label><input id="new_password_inline" type="password" class="form-control" required /></div>
            <div class="mb-2"><label class="form-label">Confirm password</label><input id="new_password_confirm_inline" type="password" class="form-control" required /></div>
            <div class="form-actions mt-2"><button id="create-user-submit-inline" class="btn btn-sm btn-primary">Create</button> <button id="create-user-cancel-inline" type="button" class="btn btn-sm btn-secondary">Cancel</button></div>
          </form>
        </div>
      `;
      loginArea.appendChild(div);
      document.getElementById('create-user-cancel-inline').addEventListener('click', ()=> div.remove());
      document.getElementById('create-user-form-inline').addEventListener('submit', async (e)=>{
        e.preventDefault();
        try{
          const username = document.getElementById('new_username_inline').value.trim();
          const pw = document.getElementById('new_password_inline').value; const pwc = document.getElementById('new_password_confirm_inline').value;
          if (!username || !pw) return showAlert('danger','Please provide username and password');
          if (pw !== pwc) return showAlert('danger','Passwords do not match');
          const btn = document.getElementById('create-user-submit-inline'); if (btn){ btn.setAttribute('disabled','disabled'); btn.dataset.orig = btn.innerHTML; btn.innerHTML = 'Creating...'; }
          const res = await fetch(API_BASE + '/auth/register', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ username, password: pw, role: 'admin' }) });
          if (!res.ok){
            debugLog('Inline register response status: ' + res.status);
            if (res.status === 404) throw new Error('Registration endpoint not found (404). Server may need a restart.');
            let msg = 'Failed to create user';
            try { const body = await res.json(); if (body && body.error) msg = body.error; else if (body && body.message) msg = body.message; } catch(e){ try{ const txt = await res.text(); if (txt) msg = txt; }catch(_){}}
            throw new Error(msg + ' (status ' + res.status + ')');
          }
          const data = await res.json(); showAlert('success','User created: '+data.username);
          const loginUser = document.getElementById('username'); if (loginUser) loginUser.value = username;
          div.remove();
        }catch(err){ console.error('inline register error', err); debugLog('inline register error: '+ (err.message||err)); showAlert('danger', err.message); }
        finally{ const btn = document.getElementById('create-user-submit-inline'); if (btn){ btn.removeAttribute('disabled'); btn.innerHTML = btn.dataset.orig || 'Create'; } }
      });
    }catch(e){ console.warn('renderInlineRegister error', e); }
  }

  // ensure clicking the Create button shows modal; if it fails, fallback to inline form
  const createBtn = document.getElementById('create-user-btn');
  if (createBtn){ createBtn.addEventListener('click', (e)=>{
    setTimeout(()=>{
      try{
        const modalEl = document.getElementById('createUserModal');
        if (window.bootstrap && bootstrap.Modal){
          // ensure instance exists - this should open when using data-bs attributes
          const inst = bootstrap.Modal.getOrCreateInstance(modalEl);
          // if modal currently not visible, show it
          if (!modalEl.classList.contains('show')) inst.show();
        } else {
          debugLog('Bootstrap Modal API not available, using inline fallback');
          renderInlineRegister();
        }
      }catch(err){ console.error('Error showing create-user modal', err); debugLog('Error showing create-user modal: '+err.message); renderInlineRegister(); }
    }, 10);
  }); }

  // immediate attach in case DOMContentLoaded fired earlier or other scripts interfered
  (function attachImmediateHandlers(){
    const btn = document.getElementById('login-button');
    const f = document.getElementById('login-form');
    if (btn && !btn.__loginHandlerAttached){
      console.log('Attaching immediate click handler to login-button'); debugLog('Attaching immediate click handler to login-button');
      btn.addEventListener('click', (e)=>{ console.log('login-button immediate click'); debugLog('login-button immediate click'); e.preventDefault(); e.stopImmediatePropagation(); handleLoginSubmit(e); });
      btn.__loginHandlerAttached = true;
    }
    if (f && !f.__loginHandlerAttached){
      console.log('Attaching immediate keydown handler to login form'); debugLog('Attaching immediate keydown handler to login form');
      f.addEventListener('keydown', (ev)=>{ if (ev.key === 'Enter') { console.log('Enter key immediate handler'); debugLog('Enter key immediate handler'); ev.preventDefault(); ev.stopImmediatePropagation(); handleLoginSubmit(ev); } }, true);
      f.__loginHandlerAttached = true;
    }
  })();

  // helper to return the UI to the login form
  function showLoginArea(){
    try{
      // remove token and reset the login form
      localStorage.removeItem('token');
      const loginArea = document.getElementById('login-area');
      if (loginArea){ loginArea.classList.remove('d-none'); }
      const form = document.getElementById('login-form');
      if (form){ form.reset(); form.classList.remove('was-validated'); const u = document.getElementById('username'); if (u) u.focus(); }
      // clear admin content and hide admin area, ensure header is visible
      const content = document.getElementById('admin-content'); if (content) content.innerHTML = '';
      document.getElementById('admin-area').classList.add('d-none');
      // remove dark theme when returning to login
      try{ document.body.classList.remove('dark'); }catch(_){ }
      showSiteHeader();
      if (window.updateHeaderVisibility) window.updateHeaderVisibility();
    }catch(e){ console.warn('showLoginArea error', e); debugLog('showLoginArea error: '+(e.message||e)); }
  }

  const logoutBtn = document.getElementById('logout');
  if (logoutBtn) logoutBtn.addEventListener('click', ()=>{ showLoginArea(); showAlert('success','Logged out'); });
  if (localStorage.getItem('token')) showAdminArea();
}

// run on DOMContentLoaded and also immediately in case it already fired
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setupLoginHandlers); else setupLoginHandlers();

// Global delegated handlers as a last-resort fallback so clicks/Enter always invoke login
(function attachDelegatedHandlers(){
  try{
    // log pointer events at capture phase
    document.addEventListener('pointerdown', function(e){
      try{ const t = e.target; const info = `${t.tagName.toLowerCase()}#${t.id||''}.${(t.className||'').toString().replace(/\s+/g,'.')}`; debugLog('pointerdown on ' + info); }catch(_){}
    }, true);

    document.addEventListener('click', function(e){
      try{ const t = e.target; const info = `${t.tagName.toLowerCase()}#${t.id||''}.${(t.className||'').toString().replace(/\s+/g,'.')}`; debugLog('captured click on ' + info); }catch(_){}
      const target = e.target.closest ? e.target.closest('#login-button') : (e.target.id === 'login-button' ? e.target : null);
      if (target){ console.log('Delegated click detected on login-button'); debugLog('Delegated click on login-button'); e.preventDefault(); e.stopImmediatePropagation(); handleLoginSubmit(e); }
    }, true);

    document.addEventListener('keydown', function(e){
      if (e.key === 'Enter'){
        // if focus is within login area
        if (document.activeElement && document.activeElement.closest && document.activeElement.closest('#login-area')){
          console.log('Delegated Enter key pressed inside login-area'); debugLog('Delegated Enter key pressed inside login-area'); e.preventDefault(); e.stopImmediatePropagation(); handleLoginSubmit(e);
        }
      }
    }, true);

    // diagnostic inspector for login button state
    function inspectLoginButton(){
      const b = document.getElementById('login-button');
      if (!b) { debugLog('inspectLoginButton: button not found'); return; }
      const cs = window.getComputedStyle(b);
      const r = b.getBoundingClientRect();
      debugLog(`inspectLoginButton: display=${cs.display}, visibility=${cs.visibility}, pointer-events=${cs.pointerEvents}, opacity=${cs.opacity}, rect=${Math.round(r.left)},${Math.round(r.top)} ${Math.round(r.width)}x${Math.round(r.height)}`);
    }
    // run now and when window resizes
    setTimeout(inspectLoginButton, 100); window.addEventListener('resize', inspectLoginButton);
  }catch(err){ console.warn('Failed to attach delegated handlers', err); }
})();
