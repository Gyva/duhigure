if (typeof API_BASE === 'undefined') var API_BASE = '/api';
let familiesData = [];
let currentPage = 1;
let perPage = 6;

async function fetchJSON(url){
  const res = await fetch(url);
  if (!res.ok) throw new Error('Network error');
  return res.json();
}

function renderPage(items){
  if (!items || !items.length) return '<div class="col-12">No families yet</div>';
  const t = (window.translations && window.getLang) ? translations[getLang()] : translations['en'];
  return items.map(f => {
    const membersCount = (f.members && f.members.length) ? f.members.length : 0;
    const imihigoCount = (f.imihigo && f.imihigo.length) ? f.imihigo.length : 0;
    return `
      <div class="col-sm-6 col-md-4">
        <article class="card family-card h-100 shadow-sm border-0">
          <div class="card-body d-flex flex-column">
            <div class="d-flex align-items-start gap-3 mb-2">
              <div class="family-avatar flex-shrink-0" aria-hidden="true">${placeholderSVG()}</div>
              <div>
                <h5 class="card-title mb-0">${f.family_name}</h5>
                <div class="small-muted">${f.village || ''} • ${f.cell || ''}</div>
              </div>
            </div>
            <p class="card-text small-muted mb-3">Contact: ${f.contact_phone || '--'}</p>
            <div class="mt-auto d-flex justify-content-between align-items-center">
              <div class="small-muted">${membersCount} members • ${imihigoCount} imihigo</div>
              <div>
                <a class="btn btn-sm btn-outline-primary me-2" href="/family_view.html?id=${f.id}">${t.view_label || 'View'}</a>
                <a class="btn btn-sm btn-primary" href="/member.html?family_id=${f.id}">${t.add_member || 'Add member'}</a>
              </div>
            </div>
          </div>
        </article>
      </div>
    `;
  }).join('');
}

function placeholderSVG(){
  return `<svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="24" height="24" rx="6" fill="#eef7f7"/><path d="M12 12a3 3 0 100-6 3 3 0 000 6zm0 2c-3.3 0-6 1.7-6 3v1h12v-1c0-1.3-2.7-3-6-3z" fill="#b2dfe0"/></svg>`;
}

function paginate(items, page, per){
  const start = (page-1)*per;
  return items.slice(start, start+per);
}

function renderPagination(total, page, per){
  const pages = Math.max(1, Math.ceil(total / per));
  const nav = document.getElementById('pagination-nav');
  if (!nav) return;
  let html = '<ul class="pagination justify-content-center">';
  html += `<li class="page-item ${page===1? 'disabled':''}"><a class="page-link" href="#" data-page="${Math.max(1,page-1)}">Prev</a></li>`;
  for (let i=1;i<=pages;i++){
    html += `<li class="page-item ${i===page? 'active':''}"><a class="page-link" href="#" data-page="${i}">${i}</a></li>`;
  }
  html += `<li class="page-item ${page===pages? 'disabled':''}"><a class="page-link" href="#" data-page="${Math.min(pages,page+1)}">Next</a></li>`;
  html += '</ul>';
  nav.innerHTML = html;
  nav.querySelectorAll('a.page-link').forEach(a=> a.addEventListener('click', (e)=>{
    e.preventDefault();
    const p = Number(e.target.dataset.page);
    currentPage = p;
    renderFamilies();
  }));
}

function applySearchFilter(q){
  if (!q) return familiesData;
  q = q.trim().toLowerCase();
  return familiesData.filter(f => (f.family_name||'').toLowerCase().includes(q) || (f.village||'').toLowerCase().includes(q) || (f.cell||'').toLowerCase().includes(q));
}

async function renderFamilies(){
  const el = document.getElementById('families-list');
  try{
    el.innerHTML = '<div class="col-12 text-center py-4"><div class="spinner-border text-primary" role="status"><span class="visually-hidden">Loading...</span></div></div>';
    if (!familiesData.length){
      familiesData = await fetchJSON(API_BASE + '/families');
    }
    const query = document.getElementById('families-search') ? document.getElementById('families-search').value : '';
    perPage = Number(document.getElementById('per-page')?.value || perPage);
    let filtered = applySearchFilter(query);
    const total = filtered.length;
    const pageItems = paginate(filtered, currentPage, perPage);
    if (!pageItems.length && currentPage>1) { currentPage = 1; return renderFamilies(); }
    const noMsg = (window.translations && window.getLang) ? translations[getLang()].no_families : 'No families found';
    el.innerHTML = pageItems.length ? renderPage(pageItems) : `<div class="col-12 text-center py-4 text-muted">${noMsg}</div>`;
    renderPagination(total, currentPage, perPage);
    // update header with total count
    const headerHint = document.querySelector('.container h1 + .small-muted');
    if (headerHint) headerHint.textContent = `${total} ${total === 1 ? 'family' : 'families' } found`;
  }catch(err){ el.innerHTML = `<div class="col-12 text-danger">Error loading families</div>`; }
}

function qs(name){
  const p = new URLSearchParams(window.location.search);
  return p.get(name);
}

async function renderFamilyView(){
  const id = qs('id');
  const el = document.getElementById('family-area');
  if (!id) { el.innerHTML = '<div class="alert alert-warning">Missing family id</div>'; return; }
  try{
    const f = await fetchJSON(API_BASE + '/families/' + id);
    const t = (window.translations && window.getLang) ? translations[getLang()] : (typeof translations !== 'undefined' ? translations['en'] : { members_title: 'Members', imihigo_title: 'Imihigo', target_label: 'Target date', status_label: 'Status', no_members: 'No members yet', no_imihigo: 'No imihigo yet', view_label: 'View', add_member: 'Add member' });
    el.innerHTML = `
      <div class="card mb-3 p-3">
        <div class="d-flex justify-content-between align-items-start">
          <div>
            <h2>${f.family_name}</h2>
            <p class="small-muted">${f.village||''} • ${f.cell||''} • ${f.sector||''}</p>
            <p>Contact: ${f.contact_phone||'--'}</p>
          </div>
          <div class="text-end">
            <a class="btn btn-outline-primary me-2" href="/member.html?family_id=${f.id}">Add member</a>
            <a class="btn btn-primary" href="/imihigo.html?family_id=${f.id}">Add imihigo</a>
          </div>
        </div>
      </div>
      <div class="row">
        <div class="col-md-6 mb-3">
          <h4>${t.members_title}</h4>
          <ul class="list-group">${(f.members && f.members.length) ? f.members.map(m => `<li class="list-group-item d-flex justify-content-between align-items-center">${m.first_name} ${m.last_name||''}<span class="small-muted">${m.role_in_family||''}</span></li>`).join('') : `<li class="list-group-item small-muted">${t.no_members}</li>`}</ul>
        </div>
        <div class="col-md-6 mb-3">
          <h4>${t.imihigo_title}</h4>
          <ul class="list-group">${(f.imihigo && f.imihigo.length) ? f.imihigo.map(i => `<li class="list-group-item"><div class="fw-bold">${i.title}</div><div class="small-muted">${i.description || ''}</div><div class="small-muted">${t.target_label}: ${i.target_date||'--'} • ${t.status_label}: ${i.status}</div></li>`).join('') : `<li class="list-group-item small-muted">${t.no_imihigo}</li>`}</ul>
        </div>
      </div>
    `;
  }catch(err){ console.error('renderFamilyView error', err); el.innerHTML = `<div class="alert alert-danger">Failed to load family: ${err.message || 'Unknown error'}</div>`; }
}

// Initialization
document.addEventListener('DOMContentLoaded', ()=>{
  if (document.getElementById('families-list')){
    const search = document.getElementById('families-search');
    const per = document.getElementById('per-page');
    if (search) search.addEventListener('input', ()=>{ currentPage = 1; renderFamilies(); });
    if (per) per.addEventListener('change', ()=>{ currentPage = 1; renderFamilies(); });
    // set search placeholder from translations if available
    if (window.getLang && window.translations){
      const t = translations[getLang()];
      if (t && t.search_families) document.getElementById('families-search').placeholder = t.search_families;
    }
    renderFamilies();
  }
  if (document.getElementById('family-area')) renderFamilyView();
});
