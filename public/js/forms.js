if (typeof API_BASE === 'undefined') var API_BASE = '/api';

const translations = {
  en: {
    brand: 'DUHIGURE',
    nav_home: 'Home',
    nav_guide: 'Guide',
    nav_families: 'Families',
    nav_login: 'Login',
    family_form_title: 'Register Family',
    family_name: 'Family Name',
    village: 'Village',
    cell: 'Cell',
    sector: 'Sector',
    contact_phone: 'Contact Phone',
    submit: 'Submit',
    success_family: 'Family created successfully',
    member_form_title: 'Add Family Member',
    add_member: 'Add member',
    member_created: 'Member created',
    imihigo_form_title: 'Add Imihigo (Performance duty)',
    create_imihigo: 'Create Imihigo',
    imihigo_created: 'Imihigo created',
    about_short: 'DUHIGURE MU MIRYANGO is a family-level performance contract system prototype for Kibungo sector.',
    guide_title: 'How to use DUHIGURE (Guide)',
    guide_intro: 'This guide walks you through registering a family, adding members, creating imihigo, and tracking progress.',
    step1_title: 'Step 1 — Register a family',
    step1_text: 'Enter the family name, contact phone, and location details. Click "Register Family" to save.',
    step2_title: 'Step 2 — Add family members',
    step2_text: 'Add each household member, including role and date of birth. These records enable assigning member-level imihigo.',
    search_families: 'Search families by name or village',
    no_families: 'No families yet',
    footer_contact: 'Contact: +250 788 000 000',
    hero_title: 'DUHIGURE MU MIRYANGO',
    hero_lead: 'A community tool to register families, define shared performance goals, and empower local support and monitoring.',
    cta_register: 'Register Family',
    cta_add_member: 'Add Member',
    cta_add_imihigo: 'Add Imihigo',
    program_highlights: 'Program highlights',
    what_is_imihigo: 'What is an Imihigo?',
    what_is_imihigo_text: 'Imihigo are family commitments: specific, measurable activities that households agree to complete to improve well-being (e.g., planting trees, finishing a water tank, ensuring children attend school).',
    how_it_works: 'How the system works',
    how_it_works_text: 'Each family registers and adds members. Families can add imihigo assigned to the whole household or to individual members. Local support agents (Intore mu Ikoranabuhanga) or admins verify progress.',
    social_feeds: 'Social feeds',
    members_title: 'Members',
    imihigo_title: 'Imihigo',
    status_label: 'Status',
    target_label: 'Target date',
    no_members: 'No members yet',
    no_imihigo: 'No imihigo yet',
    view_label: 'View',
    families_title: 'Registered families',
    families_intro: 'List of families registered in the system. Click a family to view details.',
    select_family: 'Select a family',
    first_name: 'First name',
    last_name: 'Last name',
    member_optional: 'Member (optional)',
    title: 'Title',
    description: 'Description',
    admin_login_title: 'Admin login',
    username: 'Username',
    password: 'Password',
    login_button: 'Login',
    logout_button: 'Logout',
    login_failed: 'Login failed',
    logged_in: 'Logged in',
    logged_out: 'Logged out',
    footer_quick_links: 'Quick links',
    footer_contact_heading: 'Contact',
    subscribe_placeholder: 'Subscribe',
    subscribe_button: 'Subscribe',
    subscribe_success: 'Subscribed to newsletter',
    please_fill: 'Please fill out required fields'
  },
  rw: {
    brand: 'DUHIGURE',
    nav_home: 'Ahabanza',
    nav_guide: 'Uko bikorwa',
    nav_families: 'Imiryango',
    nav_login: 'Injira',
    family_form_title: "Iyandikiro ry' Umuryango",
    family_name: "Izina ry' Umuryango",
    village: 'Umudugudu',
    cell: 'Akagari',
    sector: 'Umurenge',
    contact_phone: 'Telefoni',
    submit: 'Ohereza',
    success_family: 'Umuryango washyizweho neza',
    member_form_title: 'Ongeraho umunyamuryango',
    add_member: 'Ongeraho umunyamuryango',
    member_created: 'Umunyamuryango yongewemo',
    imihigo_form_title: 'Ongeza Imihigo (Inshingano)',
    create_imihigo: 'Tegura Imihigo',
    imihigo_created: 'Imihigo byashyizweho',
    about_short: "DUHIGURE MU MIRYANGO ni sisitemu y\'imihigo ku rwego rw\'umuryango mu Murenge wa Kibungo.",
    guide_title: 'Uko wakoresha DUHIGURE (Inyigisho)',
    guide_intro: 'Iyi nyigisho igufasha kwiyandikisha umuryango, kongera abanyamuryango, gushyiraho imihigo no gukurikirana iterambere.',
    step1_title: 'Intambwe 1 — Iyandikishe umuryango',
    step1_text: 'Injiza izina ry\'umuryango, numero ya telefone, n\'ahantu. Kanda "Iyandikire" kugirango ubike.',
    step2_title: 'Intambwe 2 — Ongeraho abanyamuryango',
    step2_text: 'Ongeraho buri munyamuryango, n\'uruhare n\'itariki y\'ivuka. Ibi bifasha kugenera imihigo ku giti cy\'umuntu.',
    search_families: 'Shakisha imiryango ku izina cyangwa umudugudu',
    no_families: 'Nta miryango yanditse',
    footer_contact: 'Twandikire: +250 788 000 000',
    hero_title: 'DUHIGURE MU MIRYANGO',
    hero_lead: 'Igikoresho cyo kugenzura no gushyira mu bikorwa imihigo y\'imiryango, no gufasha ubufasha bw\'aho mu karere.',
    cta_register: 'Iyandikishe umuryango',
    cta_add_member: 'Ongeraho umunyamuryango',
    cta_add_imihigo: 'Ongeraho imihigo',
    program_highlights: 'Ibikomeye muri porogaramu',
    what_is_imihigo: 'Imihigo ni iki?',
    what_is_imihigo_text: 'Imihigo ni amasezerano y\'umuryango: ibikorwa bifatika kandi bipimika umusaruro, umuryango wemera gukora kugira ngo barusheho gutera imbere (nko gutera ibiti, kubaka tinge y\'amazi, kwita abana ku ishuri).',
    how_it_works: 'Uko sisitemu ikora',
    how_it_works_text: 'Buri muryango wiyandikisha hanyuma wongereho abanyamuryango. Imiryango ishobora gushyiraho imihigo ku rwego rw\'umuryango cyangwa ku giti cy\'umuntu. Abayobozi cyangwa abagenzuzi b\'akarere (Intore mu Ikoranabuhanga) cyangwa admin bashobora kugenzura iterambere.',
    social_feeds: 'Imbuga nkoranyambaga',
    members_title: 'Abanyamuryango',
    imihigo_title: 'Imihigo',
    status_label: 'Uburyo',
    target_label: 'Itariki y\'Intego',
    no_members: 'Nta banyamuryango',
    no_imihigo: 'Nta mihigo',
    view_label: 'Reba',
    families_title: 'Imiryango yanditse',
    families_intro: 'Urutonde rw\'imiryango yanditswe muri sisitemu. Kanda umuryango kugirango urebe ibisobanuro.',
    select_family: 'Hitamo umuryango',
    first_name: 'Izina',
    last_name: 'Izina ry\'inyongera',
    member_optional: 'Umunyamuryango (byanze bikunze)',
    title: 'Umutwe w\'imihigo',
    description: 'Ibisobanuro',
    admin_login_title: 'Injira nka admin',
    username: 'Izina',
    password: 'Ijambo ry\'ibanga',
    login_button: 'Injira',
    logout_button: 'Sohoka',
    login_failed: 'Kwinjira byanze',
    logged_in: 'Winjiye',
    logged_out: 'Wasohotse',
    footer_quick_links: "Iby'ingenzi",
    footer_contact_heading: 'Twandikire',
    subscribe_placeholder: 'Iyandikishe',
    subscribe_button: 'Iyandikishe',
    subscribe_success: 'Wiyandikishije kuri newsletter',
    please_fill: 'Nyuzuzaho imirima isabwa'
  }
};

function getLang(){ return localStorage.getItem('lang') || 'en'; }
function setLang(l){ localStorage.setItem('lang', l); applyTranslations(); }

function applyTranslations(){
  const lang = getLang();
  // text content
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (translations[lang] && translations[lang][key]) el.textContent = translations[lang][key];
  });
  // placeholders
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const key = el.getAttribute('data-i18n-placeholder');
    if (translations[lang] && translations[lang][key]) el.setAttribute('placeholder', translations[lang][key]);
  });
  // value attributes (for buttons/input values)
  document.querySelectorAll('[data-i18n-value]').forEach(el => {
    const key = el.getAttribute('data-i18n-value');
    if (translations[lang] && translations[lang][key]) el.value = translations[lang][key];
  });
}

// expose for other scripts
window.translations = translations;
window.getLang = getLang;
window.applyTranslations = applyTranslations;
async function postJSON(url, data){
  const res = await fetch(url, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// Family form
async function handleFamilyForm(e){
  e.preventDefault();
  const f = e.target;
  if (!f.checkValidity()) { f.classList.add('was-validated'); return; }
  const data = {
    family_name: f.family_name.value,
    village: f.village.value,
    cell: f.cell.value,
    sector: f.sector.value,
    contact_phone: f.contact_phone.value,
  };
  try{
    const res = await postJSON(API_BASE + '/families', data);
    showAlert('success', translations[getLang()].success_family);
    f.reset();
    f.classList.remove('was-validated');
  }catch(err){ showAlert('danger', 'Error: ' + err.message); }
}

// Members form: expects select#family_id exists
async function handleMemberForm(e){
  e.preventDefault();
  const f = e.target;
  if (!f.checkValidity()) { f.classList.add('was-validated'); return; }
  const data = {
    family_id: Number(f.family_id.value),
    first_name: f.first_name.value,
    last_name: f.last_name.value,
    dob: f.dob.value,
    gender: f.gender.value,
    role_in_family: f.role_in_family.value
  };
  try{
    const res = await postJSON(API_BASE + '/members', data);
    showAlert('success', translations[getLang()].member_created);
    f.reset(); f.classList.remove('was-validated');
  }catch(err){ showAlert('danger', 'Error: ' + err.message); }
}

// Imihigo form
async function handleImihigoForm(e){
  e.preventDefault();
  const f = e.target;
  if (!f.checkValidity()) { f.classList.add('was-validated'); return; }
  const data = {
    family_id: Number(f.family_id.value),
    member_id: f.member_id.value ? Number(f.member_id.value) : null,
    title: f.title.value,
    description: f.description.value,
    target_date: f.target_date.value
  };
  try{
    const res = await postJSON(API_BASE + '/imihigo', data);
    showAlert('success', translations[getLang()].imihigo_created);
    f.reset(); f.classList.remove('was-validated');
  }catch(err){ showAlert('danger', 'Error: ' + err.message); }
}

function showAlert(type, message){
  const area = document.querySelector('.alert-area');
  area.innerHTML = `<div class="alert alert-${type} alert-dismissible" role="alert">${message}<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button></div>`;
}

async function loadFamilies(selectEl){
  const res = await fetch(API_BASE + '/families');
  const rows = await res.json();
  selectEl.innerHTML = rows.map(r => `<option value="${r.id}">${r.family_name} (${r.village||'--'})</option>`).join('');
}
async function loadMembersForFamily(familyId, selectEl){
  const res = await fetch(API_BASE + '/members?family_id=' + familyId);
  const rows = await res.json();
  selectEl.innerHTML = `<option value="">(All members)</option>` + rows.map(r => `<option value="${r.id}">${r.first_name} ${r.last_name||''}</option>`).join('');
}

// Header visibility helper
function updateHeaderVisibility(){
  const nav = document.querySelector('nav.navbar');
  if (!nav) return;
  // Keep navbar visible regardless of authentication state
  nav.classList.remove('d-none');
}

// Initialization for specific pages
document.addEventListener('DOMContentLoaded', () => {
  applyTranslations();
  document.querySelectorAll('.lang-switch').forEach(el => el.addEventListener('click', () => setLang(el.dataset.lang)));

  // ensure header visibility reflects auth state
  updateHeaderVisibility();

  const familyForm = document.getElementById('family-form');
  if (familyForm) familyForm.addEventListener('submit', handleFamilyForm);

  function getQueryParam(name){ const p = new URLSearchParams(window.location.search); return p.get(name); }

  const memberForm = document.getElementById('member-form');
  if (memberForm) {
    memberForm.addEventListener('submit', handleMemberForm);
    // load families
    const sel = document.getElementById('member-family-select');
    loadFamilies(sel).then(()=>{
      const fid = getQueryParam('family_id');
      if (fid) { sel.value = fid; sel.disabled = true; }
    });
  }

  const imihigoForm = document.getElementById('imihigo-form');
  if (imihigoForm){
    imihigoForm.addEventListener('submit', handleImihigoForm);
    const famSelect = document.getElementById('imihigo-family-select');
    const memSelect = document.getElementById('imihigo-member-select');
    loadFamilies(famSelect).then(()=>{
      const fid = getQueryParam('family_id');
      if (fid) { famSelect.value = fid; famSelect.dispatchEvent(new Event('change')); famSelect.disabled = true; }
    });
    famSelect.addEventListener('change', async (e)=> loadMembersForFamily(e.target.value, memSelect));
  }

  // Enhance footers: inject contact/social/subscribe block where appropriate
  function enhanceFooter(){
    document.querySelectorAll('.footer .text-md-end, .footer .footer-social').forEach(el => {
      // avoid double-inject
      if (el.querySelector('.subscribe')) return;
      // build contact block using translation hooks
      const contactHTML = `<h6 class="text-white" data-i18n="footer_contact_heading">Contact</h6>` +
        `<div class="small-muted mb-2"><a href="tel:+250788000000" class="text-white">+250 788 000 000</a><br/><a href="mailto:info@duhigure.rw" class="text-white">info@duhigure.rw</a></div>`;
      // capture existing social anchors
      const socialAnchors = Array.from(el.querySelectorAll('.social-link'));
      let socialHTML = '<div class="d-flex justify-content-md-end gap-2">';
      socialAnchors.forEach(a => socialHTML += a.outerHTML);
      socialHTML += '</div>';
        const formHTML = `<form class="mt-3 d-flex justify-content-md-end subscribe" onsubmit="event.preventDefault(); showAlert('success', translations[getLang()].subscribe_success || 'Subscribed to newsletter');">` +
        `<input class="form-control form-control-sm me-2" data-i18n-placeholder="subscribe_placeholder" placeholder="Subscribe" aria-label="Subscribe" />` +
        `<button class="btn btn-sm btn-light" data-i18n="subscribe_button">Subscribe</button></form>`;
      // replace content
      el.innerHTML = contactHTML + socialHTML + formHTML;
    });
    // translate newly injected content
    applyTranslations();
  }

  // run now
  enhanceFooter();
});
