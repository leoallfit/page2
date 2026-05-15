/* ════════════════════════════════════════════════
   ALLFIT Admin Panel
════════════════════════════════════════════════ */
const TOKEN_KEY = 'allfit_admin_token';
let state = { config: null, token: null, responses: [] };

/* ── Auth ── */
function getToken() { return localStorage.getItem(TOKEN_KEY); }
function setToken(t) { localStorage.setItem(TOKEN_KEY, t); state.token = t; }
function clearToken() { localStorage.removeItem(TOKEN_KEY); state.token = null; }

async function apiReq(path, opts = {}) {
  const headers = { 'Content-Type': 'application/json', ...(opts.headers || {}) };
  if (state.token) headers['Authorization'] = `Bearer ${state.token}`;
  const res = await fetch(path, { ...opts, headers });
  if (res.status === 401) { clearToken(); showLogin(); throw new Error('Sesión expirada'); }
  return res;
}

/* ── Toast ── */
let toastTimer;
function toast(msg, type = 'success') {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.className = `toast show ${type}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 3500);
}

/* ── Panel switching ── */
const PANEL_TITLES = {
  dashboard: 'Dashboard', contenido: 'Contenido', apariencia: 'Apariencia',
  imagenes: 'Imágenes', formulario: 'Formulario', configuracion: 'Configuración', respuestas: 'Respuestas',
};
function showPanel(name) {
  document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  const panel = document.getElementById('panel-' + name);
  if (panel) panel.classList.add('active');
  const btn = document.querySelector(`.nav-btn[data-panel="${name}"]`);
  if (btn) btn.classList.add('active');
  document.getElementById('topbar-title').textContent = PANEL_TITLES[name] || name;
  document.getElementById('sidebar').classList.remove('open');
}

/* ── Login ── */
function showLogin() {
  document.getElementById('login-overlay').style.display = 'flex';
  document.getElementById('admin-layout').style.display  = 'none';
}
function hideLogin() {
  document.getElementById('login-overlay').style.display = 'none';
  document.getElementById('admin-layout').style.display  = 'flex';
}

document.getElementById('login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const pass = document.getElementById('login-pass').value;
  const errEl = document.getElementById('login-error');
  errEl.style.display = 'none';
  try {
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: pass }),
    });
    const json = await res.json();
    if (!res.ok) { errEl.textContent = json.error || 'Error'; errEl.style.display = 'block'; return; }
    setToken(json.token);
    hideLogin();
    await initAdmin();
  } catch (err) {
    errEl.textContent = 'Error de conexión: ' + err.message;
    errEl.style.display = 'block';
  }
});

/* ── Logout ── */
document.getElementById('logout-btn').addEventListener('click', () => {
  clearToken();
  showLogin();
  document.getElementById('login-pass').value = '';
});

/* ── Sidebar toggle ── */
document.getElementById('menu-toggle').addEventListener('click', () => {
  document.getElementById('sidebar').classList.toggle('open');
});
document.getElementById('sidebar-close').addEventListener('click', () => {
  document.getElementById('sidebar').classList.remove('open');
});
document.querySelectorAll('.nav-btn').forEach(btn => {
  btn.addEventListener('click', () => showPanel(btn.dataset.panel));
});

/* ════════════════════════════════════════════════
   INIT
════════════════════════════════════════════════ */
async function initAdmin() {
  try {
    const res = await fetch('/api/config');
    state.config = await res.json();
  } catch {
    toast('Error cargando configuración', 'error'); return;
  }
  renderDashboard();
  renderContenido();
  renderApariencia();
  renderFormPanel();
  renderConfigPanel();
}

/* ════════════════════════════════════════════════
   DASHBOARD
════════════════════════════════════════════════ */
async function renderDashboard() {
  try {
    const res = await apiReq('/api/admin/responses');
    state.responses = res.ok ? await res.json() : [];
  } catch { state.responses = []; }

  const total   = state.responses.length;
  const today   = state.responses.filter(r => r.fecha?.startsWith(new Date().toISOString().slice(0,10))).length;
  const last7   = state.responses.filter(r => {
    const d = new Date(r.fecha); const now = new Date();
    return (now - d) / 864e5 <= 7;
  }).length;

  document.getElementById('dash-stats').innerHTML = `
    <div class="stat-card"><div class="stat-number">${total}</div><div class="stat-label">Total respuestas</div></div>
    <div class="stat-card"><div class="stat-number">${today}</div><div class="stat-label">Hoy</div></div>
    <div class="stat-card"><div class="stat-number">${last7}</div><div class="stat-label">Últimos 7 días</div></div>
  `;

  const recent = state.responses.slice(-5).reverse();
  document.getElementById('dash-recent').innerHTML = recent.length
    ? `<table><thead><tr><th>Nombre</th><th>Email</th><th>Exp.</th><th>Fecha</th></tr></thead><tbody>
        ${recent.map(r => `<tr>
          <td>${esc(r.nombre)}</td>
          <td>${esc(r.email)}</td>
          <td><span class="badge ${esc(r.experiencia)}">${esc(r.experiencia)}</span></td>
          <td>${new Date(r.fecha).toLocaleDateString('es-AR')}</td>
        </tr>`).join('')}
      </tbody></table>`
    : '<p class="empty-state">Aún no hay respuestas.</p>';
}

/* ════════════════════════════════════════════════
   CONTENIDO
════════════════════════════════════════════════ */
function renderContenido() {
  const cfg = state.config;
  const accordion = document.getElementById('contenido-accordion');
  accordion.innerHTML = '';

  const sections = [
    {
      id: 'hero', title: '🏆 Hero (Encabezado principal)',
      fields: [
        { key: 'badge',       label: 'Badge (texto pequeño superior)',  type: 'text',  val: cfg.hero?.badge },
        { key: 'headline',    label: 'Headline principal (permite HTML)', type: 'text', val: cfg.hero?.headline },
        { key: 'subheadline', label: 'Subheadline',                     type: 'textarea', val: cfg.hero?.subheadline },
        { key: 'ctaText',     label: 'Texto del botón CTA',             type: 'text',  val: cfg.hero?.ctaText },
        { key: 'bgImage',     label: 'URL imagen de fondo',             type: 'text',  val: cfg.hero?.bgImage },
      ],
    },
    {
      id: 'value', title: '✅ Propuesta de Valor',
      fields: [
        { key: 'label',    label: 'Etiqueta',   type: 'text',     val: cfg.value?.label },
        { key: 'title',    label: 'Título',      type: 'text',     val: cfg.value?.title },
        { key: 'subtitle', label: 'Subtítulo',   type: 'textarea', val: cfg.value?.subtitle },
      ],
      extras: () => {
        const items = cfg.value?.items || [];
        return items.map((item, i) => `
          <div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;padding:14px;margin-bottom:10px">
            <div style="font-size:12px;font-weight:700;color:#64748B;margin-bottom:10px">ÍTEM ${i+1}</div>
            <div class="field-grid">
              <div class="field-wrap"><label>Ícono (emoji)</label><input data-path="value.items[${i}].icon" value="${esc(item.icon||'')}"/></div>
              <div class="field-wrap"><label>Título</label><input data-path="value.items[${i}].title" value="${esc(item.title||'')}"/></div>
            </div>
            <div class="field-wrap"><label>Descripción</label><input data-path="value.items[${i}].description" value="${esc(item.description||'')}"/></div>
          </div>`).join('');
      },
    },
    {
      id: 'pillars', title: '3️⃣ Los 3 Pilares',
      fields: [
        { key: 'label',    label: 'Etiqueta',   type: 'text',     val: cfg.pillars?.label },
        { key: 'title',    label: 'Título',      type: 'text',     val: cfg.pillars?.title },
        { key: 'subtitle', label: 'Subtítulo',   type: 'textarea', val: cfg.pillars?.subtitle },
      ],
      extras: () => {
        const items = cfg.pillars?.items || [];
        return items.map((item, i) => `
          <div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;padding:14px;margin-bottom:10px">
            <div style="font-size:12px;font-weight:700;color:#64748B;margin-bottom:10px">PILAR ${i+1}</div>
            <div class="field-grid">
              <div class="field-wrap"><label>Número</label><input data-path="pillars.items[${i}].number" value="${esc(item.number||'')}"/></div>
              <div class="field-wrap"><label>Título</label><input data-path="pillars.items[${i}].title" value="${esc(item.title||'')}"/></div>
            </div>
            <div class="field-wrap"><label>Descripción</label><textarea data-path="pillars.items[${i}].description">${esc(item.description||'')}</textarea></div>
          </div>`).join('');
      },
    },
    {
      id: 'form', title: '📝 Formulario',
      fields: [
        { key: 'label',          label: 'Etiqueta',              type: 'text',     val: cfg.form?.label },
        { key: 'title',          label: 'Título',                type: 'text',     val: cfg.form?.title },
        { key: 'subtitle',       label: 'Subtítulo',             type: 'textarea', val: cfg.form?.subtitle },
        { key: 'submitText',     label: 'Texto del botón envío', type: 'text',     val: cfg.form?.submitText },
        { key: 'successTitle',   label: 'Título éxito',          type: 'text',     val: cfg.form?.successTitle },
        { key: 'successMessage', label: 'Mensaje éxito',         type: 'textarea', val: cfg.form?.successMessage },
      ],
    },
    {
      id: 'testimonials', title: '⭐ Testimonios',
      fields: [
        { key: 'label',    label: 'Etiqueta',   type: 'text',     val: cfg.testimonials?.label },
        { key: 'title',    label: 'Título',      type: 'text',     val: cfg.testimonials?.title },
        { key: 'subtitle', label: 'Subtítulo',   type: 'textarea', val: cfg.testimonials?.subtitle },
      ],
      extras: () => {
        const items = cfg.testimonials?.items || [];
        return items.map((item, i) => `
          <div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;padding:14px;margin-bottom:10px">
            <div style="font-size:12px;font-weight:700;color:#64748B;margin-bottom:10px">TESTIMONIO ${i+1}</div>
            <div class="field-grid">
              <div class="field-wrap"><label>Nombre</label><input data-path="testimonials.items[${i}].name" value="${esc(item.name||'')}"/></div>
              <div class="field-wrap"><label>Edad</label><input type="number" data-path="testimonials.items[${i}].age" value="${esc(item.age||'')}"/></div>
            </div>
            <div class="field-wrap"><label>Resultado (ej: +8kg en 90 días)</label><input data-path="testimonials.items[${i}].result" value="${esc(item.result||'')}"/></div>
            <div class="field-wrap"><label>Testimonio</label><textarea data-path="testimonials.items[${i}].text">${esc(item.text||'')}</textarea></div>
            <div class="field-grid">
              <div class="field-wrap"><label>Avatar (emoji)</label><input data-path="testimonials.items[${i}].avatar" value="${esc(item.avatar||'')}"/></div>
              <div class="field-wrap"><label>Foto de perfil (URL)</label><input data-path="testimonials.items[${i}].avatarUrl" value="${esc(item.avatarUrl||'')}"/></div>
            </div>
            <div style="background:#EFF6FF;border:1px solid #BFDBFE;border-radius:8px;padding:12px;margin-top:4px">
              <div style="font-size:11px;font-weight:700;color:#2563EB;margin-bottom:10px;text-transform:uppercase;letter-spacing:.05em">📸 Fotos Antes / Después</div>
              <div class="field-grid">
                <div class="field-wrap">
                  <label>Foto ANTES (URL)</label>
                  <input data-path="testimonials.items[${i}].beforeUrl" value="${esc(item.beforeUrl||'')}" placeholder="Pegá la URL de la imagen"/>
                  ${item.beforeUrl ? `<img src="${esc(item.beforeUrl)}" style="margin-top:6px;width:100%;max-height:120px;object-fit:cover;border-radius:6px;border:1px solid #BFDBFE"/>` : ''}
                </div>
                <div class="field-wrap">
                  <label>Foto DESPUÉS (URL)</label>
                  <input data-path="testimonials.items[${i}].afterUrl" value="${esc(item.afterUrl||'')}" placeholder="Pegá la URL de la imagen"/>
                  ${item.afterUrl ? `<img src="${esc(item.afterUrl)}" style="margin-top:6px;width:100%;max-height:120px;object-fit:cover;border-radius:6px;border:1px solid #A7F3D0"/>` : ''}
                </div>
              </div>
              <p style="font-size:11px;color:#3B82F6;margin-top:8px">💡 Subí las fotos en <strong>Imágenes</strong>, copiá la URL y pegala acá.</p>
            </div>
          </div>`).join('');
      },
    },
    {
      id: 'cta', title: '🚀 Banner CTA',
      fields: [
        { key: 'title',      label: 'Título',         type: 'text', val: cfg.cta?.title },
        { key: 'subtitle',   label: 'Subtítulo',      type: 'text', val: cfg.cta?.subtitle },
        { key: 'buttonText', label: 'Texto del botón',type: 'text', val: cfg.cta?.buttonText },
      ],
    },
    {
      id: 'footer', title: '🔗 Footer',
      fields: [
        { key: 'logo',      label: 'Logo (texto)',  type: 'text',     val: cfg.footer?.logo },
        { key: 'tagline',   label: 'Tagline',       type: 'textarea', val: cfg.footer?.tagline },
        { key: 'copyright', label: 'Copyright',     type: 'text',     val: cfg.footer?.copyright },
      ],
    },
  ];

  sections.forEach(sec => {
    const div = document.createElement('div');
    div.className = 'acc-item';
    const fieldsHtml = sec.fields.map(f => `
      <div class="field-wrap">
        <label>${esc(f.label)}</label>
        ${f.type === 'textarea'
          ? `<textarea data-section="${sec.id}" data-key="${f.key}">${esc(f.val || '')}</textarea>`
          : `<input type="text" data-section="${sec.id}" data-key="${f.key}" value="${esc(f.val || '')}" />`
        }
      </div>`).join('');
    div.innerHTML = `
      <div class="acc-header">
        <h3>${sec.title}</h3><span class="acc-chevron">▼</span>
      </div>
      <div class="acc-body">
        ${fieldsHtml}
        ${sec.extras ? sec.extras() : ''}
      </div>`;
    div.querySelector('.acc-header').addEventListener('click', () => div.classList.toggle('open'));
    accordion.appendChild(div);
  });
}

document.getElementById('save-contenido').addEventListener('click', async () => {
  const cfg = state.config;

  // Simple section fields
  document.querySelectorAll('[data-section][data-key]').forEach(el => {
    const sec = el.dataset.section;
    const key = el.dataset.key;
    if (cfg[sec]) cfg[sec][key] = el.value;
  });

  // Deep path fields (e.g. value.items[0].icon)
  document.querySelectorAll('[data-path]').forEach(el => {
    const path = el.dataset.path;
    setNestedValue(cfg, path, el.tagName === 'INPUT' && el.type === 'number' ? Number(el.value) : el.value);
  });

  await saveConfig();
});

/* ════════════════════════════════════════════════
   APARIENCIA
════════════════════════════════════════════════ */
function renderApariencia() {
  const colors = state.config.colors || {};
  const colorDefs = [
    { key: 'primary',       label: 'Primario (botones/CTA)' },
    { key: 'accent',        label: 'Acento (azul)' },
    { key: 'green',         label: 'Verde (Nutrición)' },
    { key: 'purple',        label: 'Púrpura (Comunidad)' },
    { key: 'bgLight',       label: 'Fondo claro' },
    { key: 'bgDark',        label: 'Fondo oscuro' },
    { key: 'textSecondary', label: 'Texto secundario' },
  ];

  document.getElementById('colors-grid').innerHTML = colorDefs.map(c => `
    <div class="color-card">
      <label>${c.label}</label>
      <div class="color-row">
        <input type="color" data-color="${c.key}" value="${colors[c.key] || '#000000'}" />
        <input type="text" data-color-text="${c.key}" value="${colors[c.key] || '#000000'}" maxlength="7" />
      </div>
    </div>`).join('');

  updateColorPreview();

  document.querySelectorAll('[data-color]').forEach(picker => {
    picker.addEventListener('input', () => {
      const key = picker.dataset.color;
      const textInput = document.querySelector(`[data-color-text="${key}"]`);
      if (textInput) textInput.value = picker.value;
      state.config.colors[key] = picker.value;
      updateColorPreview();
    });
  });
  document.querySelectorAll('[data-color-text]').forEach(input => {
    input.addEventListener('input', () => {
      const key = input.dataset.colorText;
      const val = input.value.trim();
      if (/^#[0-9A-Fa-f]{6}$/.test(val)) {
        const picker = document.querySelector(`[data-color="${key}"]`);
        if (picker) picker.value = val;
        state.config.colors[key] = val;
        updateColorPreview();
      }
    });
  });
}

function updateColorPreview() {
  const c = state.config.colors || {};
  const bar = document.getElementById('preview-bar');
  if (bar) { bar.style.background = c.primary || '#1F2937'; }
  const cta = document.getElementById('prev-cta');
  if (cta) { cta.style.background = c.accent || '#2563EB'; }
  const pa = document.getElementById('prev-pill-accent');
  const pg = document.getElementById('prev-pill-green');
  const pp = document.getElementById('prev-pill-purple');
  if (pa) pa.style.background = c.accent  || '#2563EB';
  if (pg) pg.style.background = c.green   || '#10B981';
  if (pp) pp.style.background = c.purple  || '#8B5CF6';
}

document.getElementById('save-colors').addEventListener('click', saveConfig);

/* ════════════════════════════════════════════════
   IMÁGENES
════════════════════════════════════════════════ */
const uploadZone   = document.getElementById('upload-zone');
const imgInput     = document.getElementById('img-input');
const imgUploading = document.getElementById('img-uploading');

document.getElementById('upload-trigger').addEventListener('click', () => imgInput.click());
imgInput.addEventListener('change', () => { if (imgInput.files[0]) uploadImage(imgInput.files[0]); });

uploadZone.addEventListener('dragover',  e => { e.preventDefault(); uploadZone.classList.add('drag-over'); });
uploadZone.addEventListener('dragleave', () => uploadZone.classList.remove('drag-over'));
uploadZone.addEventListener('drop', e => {
  e.preventDefault(); uploadZone.classList.remove('drag-over');
  const file = e.dataTransfer.files[0];
  if (file) uploadImage(file);
});

async function uploadImage(file) {
  if (file.size > 5 * 1024 * 1024) { toast('La imagen supera los 5MB', 'error'); return; }
  uploadZone.style.display = 'none';
  imgUploading.style.display = 'block';
  try {
    const fd = new FormData();
    fd.append('image', file);
    const res = await apiReq('/api/admin/upload', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${state.token}` },
      body: fd,
    });
    // Override Content-Type for FormData
    const json = await res.json();
    if (!res.ok) throw new Error(json.error);
    toast('Imagen subida: ' + json.url);
    addImageToGallery(json.url);
  } catch (err) {
    toast('Error subiendo imagen: ' + err.message, 'error');
  } finally {
    uploadZone.style.display = '';
    imgUploading.style.display = 'none';
    imgInput.value = '';
  }
}

async function uploadImage(file) {
  if (file.size > 5 * 1024 * 1024) { toast('La imagen supera los 5MB', 'error'); return; }
  uploadZone.style.display = 'none';
  imgUploading.style.display = 'block';
  try {
    const fd = new FormData();
    fd.append('image', file);
    const res = await fetch('/api/admin/upload', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${state.token}` },
      body: fd,
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error);
    toast('Imagen subida correctamente');
    addImageToGallery(json.url);
  } catch (err) {
    toast('Error: ' + err.message, 'error');
  } finally {
    uploadZone.style.display = '';
    imgUploading.style.display = 'none';
    imgInput.value = '';
  }
}

function addImageToGallery(url) {
  const gallery = document.getElementById('img-gallery');
  const empty = gallery.querySelector('.empty-state');
  if (empty) empty.remove();
  const card = document.createElement('div');
  card.className = 'img-card';
  card.innerHTML = `
    <img src="${esc(url)}" alt="" loading="lazy" />
    <div class="img-card-footer">
      <span class="img-url">${esc(url)}</span>
      <button class="copy-btn" onclick="copyUrl('${esc(url)}')">Copiar</button>
    </div>`;
  gallery.prepend(card);
}

function copyUrl(url) {
  navigator.clipboard.writeText(url).then(() => toast('URL copiada al portapapeles'));
}

/* ════════════════════════════════════════════════
   FORMULARIO
════════════════════════════════════════════════ */
function renderFormPanel() {
  const f = state.config.form || {};
  document.getElementById('form-meta').innerHTML = `
    <h3>Textos del formulario</h3>
    <div class="field-grid">
      <div class="field-wrap"><label>Etiqueta</label><input id="fm-label"    value="${esc(f.label||'')}"/></div>
      <div class="field-wrap"><label>Título</label>  <input id="fm-title"    value="${esc(f.title||'')}"/></div>
    </div>
    <div class="field-wrap"><label>Subtítulo</label><input id="fm-subtitle" value="${esc(f.subtitle||'')}"/></div>
    <div class="field-grid">
      <div class="field-wrap"><label>Botón envío</label><input id="fm-submit"       value="${esc(f.submitText||'')}"/></div>
      <div class="field-wrap"><label>Título éxito</label><input id="fm-success-title" value="${esc(f.successTitle||'')}"/></div>
    </div>
    <div class="field-wrap"><label>Mensaje éxito</label><input id="fm-success-msg" value="${esc(f.successMessage||'')}"/></div>
  `;
  renderFieldsList();
}

function renderFieldsList() {
  const fields = state.config.form?.fields || [];
  const list = document.getElementById('fields-list');
  if (!fields.length) { list.innerHTML = '<p class="empty-state">No hay campos definidos.</p>'; return; }
  list.innerHTML = fields.map((field, i) => `
    <div class="field-row" data-index="${i}">
      <span class="field-type-badge ${field.type}">${field.type}</span>
      <div class="field-info">
        <div class="field-label">${esc(field.label)}</div>
        <div class="field-id">id: ${esc(field.id)}</div>
      </div>
      ${field.required ? '<span class="field-req">Requerido</span>' : ''}
      <div class="field-actions">
        <button class="btn-ghost" title="Editar" onclick="openFieldModal(${i})">✏️</button>
        <button class="btn-danger" title="Eliminar" onclick="deleteField(${i})">🗑</button>
      </div>
    </div>`).join('');
}

function openFieldModal(index) {
  const field = index >= 0
    ? { ...(state.config.form?.fields?.[index] || {}) }
    : { id: '', type: 'text', label: '', placeholder: '', required: false, options: [] };
  const isNew = index < 0;

  document.getElementById('modal-title').textContent = isNew ? 'Nuevo campo' : 'Editar campo';
  document.getElementById('fe-id').value          = field.id || '';
  document.getElementById('fe-type').value        = field.type || 'text';
  document.getElementById('fe-label').value       = field.label || '';
  document.getElementById('fe-placeholder').value = field.placeholder || '';
  document.getElementById('fe-min').value         = field.min ?? '';
  document.getElementById('fe-required').checked  = !!field.required;

  const opts = (field.options || [])
    .filter(o => o.value !== '')
    .map(o => `${o.value}|${o.label}`).join('\n');
  document.getElementById('fe-options').value = opts;

  toggleFieldModalExtras(field.type);
  document.getElementById('fe-type').onchange = () => toggleFieldModalExtras(document.getElementById('fe-type').value);

  document.getElementById('field-modal').style.display = 'flex';
  document.getElementById('field-modal').dataset.editIndex = index;
}

function toggleFieldModalExtras(type) {
  document.getElementById('fe-options-wrap').style.display = type === 'select' ? 'block' : 'none';
  document.getElementById('fe-placeholder-wrap').style.display = type === 'checkbox' ? 'none' : 'block';
  document.getElementById('fe-min-wrap').style.display = type === 'number' ? 'block' : 'none';
}

document.getElementById('add-field-btn').addEventListener('click', () => openFieldModal(-1));
document.getElementById('modal-close').addEventListener('click', closeModal);
document.getElementById('modal-cancel').addEventListener('click', closeModal);
function closeModal() { document.getElementById('field-modal').style.display = 'none'; }

document.getElementById('modal-save').addEventListener('click', () => {
  const type = document.getElementById('fe-type').value;
  const id   = document.getElementById('fe-id').value.trim().replace(/\s+/g,'_');
  if (!id) { alert('El ID no puede estar vacío'); return; }

  const field = {
    id,
    type,
    label:       document.getElementById('fe-label').value.trim(),
    placeholder: document.getElementById('fe-placeholder').value.trim(),
    required:    document.getElementById('fe-required').checked,
  };
  const minVal = document.getElementById('fe-min').value;
  if (type === 'number' && minVal !== '') field.min = Number(minVal);

  if (type === 'select') {
    const lines = document.getElementById('fe-options').value.trim().split('\n').filter(Boolean);
    field.options = [{ value: '', label: 'Seleccioná una opción' },
      ...lines.map(line => {
        const [val, ...rest] = line.split('|');
        return { value: val.trim(), label: rest.join('|').trim() || val.trim() };
      })];
  }

  const editIndex = parseInt(document.getElementById('field-modal').dataset.editIndex);
  const fields = state.config.form.fields || [];
  if (editIndex >= 0) fields[editIndex] = field;
  else fields.push(field);
  state.config.form.fields = fields;

  renderFieldsList();
  closeModal();
  toast('Campo guardado. Recordá guardar los cambios.');
});

function deleteField(index) {
  if (!confirm('¿Eliminar este campo?')) return;
  state.config.form.fields.splice(index, 1);
  renderFieldsList();
  toast('Campo eliminado. Recordá guardar los cambios.');
}

document.getElementById('save-form-fields').addEventListener('click', async () => {
  const f = state.config.form;
  f.label          = document.getElementById('fm-label').value;
  f.title          = document.getElementById('fm-title').value;
  f.subtitle       = document.getElementById('fm-subtitle').value;
  f.submitText     = document.getElementById('fm-submit').value;
  f.successTitle   = document.getElementById('fm-success-title').value;
  f.successMessage = document.getElementById('fm-success-msg').value;
  await saveConfig();
});

/* ════════════════════════════════════════════════
   CONFIGURACIÓN
════════════════════════════════════════════════ */
function renderConfigPanel() {
  const cfg = state.config;
  document.getElementById('config-sections').innerHTML = `
    <div class="config-card">
      <h3>Redes Sociales</h3>
      <div class="field-grid">
        <div class="field-wrap"><label>Instagram URL</label><input id="cfg-instagram" value="${esc(cfg.social?.instagram||'')}"/></div>
        <div class="field-wrap"><label>YouTube URL</label><input id="cfg-youtube" value="${esc(cfg.social?.youtube||'')}"/></div>
        <div class="field-wrap"><label>LinkedIn URL</label><input id="cfg-linkedin" value="${esc(cfg.social?.linkedin||'')}"/></div>
        <div class="field-wrap"><label>WhatsApp (número: 5493511234567)</label><input id="cfg-whatsapp" value="${esc(cfg.social?.whatsapp||'')}"/></div>
      </div>
      <div class="field-wrap"><label>Email de contacto</label><input id="cfg-email" type="email" value="${esc(cfg.social?.email||'')}"/></div>
    </div>
    <div class="config-card">
      <h3>Integraciones</h3>
      <div class="field-wrap">
        <label>Zapier Webhook URL</label>
        <input id="cfg-zapier" type="url" value="${esc(cfg.integrations?.zapierWebhookUrl||'')}" placeholder="https://hooks.zapier.com/hooks/catch/..."/>
      </div>
      <div class="field-wrap">
        <label>Google Sheet ID</label>
        <input id="cfg-sheetid" value="${esc(cfg.integrations?.googleSheetId||'')}" placeholder="ID de la URL del Sheet"/>
      </div>
      <div class="field-wrap">
        <label>Google Analytics ID</label>
        <input id="cfg-ga" value="${esc(cfg.integrations?.googleAnalyticsId||'')}" placeholder="G-XXXXXXXXXX"/>
      </div>
    </div>
    <div class="config-card">
      <h3>SEO / Meta</h3>
      <div class="field-wrap"><label>Título de la página</label><input id="cfg-meta-title" value="${esc(cfg.meta?.title||'')}"/></div>
      <div class="field-wrap"><label>Descripción</label><textarea id="cfg-meta-desc">${esc(cfg.meta?.description||'')}</textarea></div>
      <div class="field-wrap"><label>OG Image URL</label><input id="cfg-meta-og" value="${esc(cfg.meta?.ogImage||'')}"/></div>
    </div>
  `;
}

document.getElementById('save-config').addEventListener('click', async () => {
  const cfg = state.config;
  cfg.social = {
    instagram: document.getElementById('cfg-instagram').value,
    youtube:   document.getElementById('cfg-youtube').value,
    linkedin:  document.getElementById('cfg-linkedin').value,
    whatsapp:  document.getElementById('cfg-whatsapp').value,
    email:     document.getElementById('cfg-email').value,
  };
  cfg.integrations = {
    zapierWebhookUrl:   document.getElementById('cfg-zapier').value,
    googleSheetId:      document.getElementById('cfg-sheetid').value,
    googleAnalyticsId:  document.getElementById('cfg-ga').value,
  };
  cfg.meta = {
    title:       document.getElementById('cfg-meta-title').value,
    description: document.getElementById('cfg-meta-desc').value,
    ogImage:     document.getElementById('cfg-meta-og').value,
  };
  await saveConfig();
});

/* ════════════════════════════════════════════════
   RESPUESTAS
════════════════════════════════════════════════ */
async function loadResponses() {
  document.getElementById('responses-table-wrap').innerHTML = '<p class="empty-state">Cargando...</p>';
  try {
    const res = await apiReq('/api/admin/responses');
    state.responses = res.ok ? await res.json() : [];
    renderResponsesTable();
  } catch { toast('Error cargando respuestas', 'error'); }
}

function renderResponsesTable() {
  const data = [...state.responses].reverse();
  document.getElementById('responses-stats').innerHTML = `
    <div class="resp-stat-pill">Total: <strong>${data.length}</strong></div>
    <div class="resp-stat-pill">Hoy: <strong>${data.filter(r=>r.fecha?.startsWith(new Date().toISOString().slice(0,10))).length}</strong></div>
  `;
  if (!data.length) {
    document.getElementById('responses-table-wrap').innerHTML = '<p class="empty-state">No hay respuestas todavía. Cuando alguien complete el formulario, aparecerá aquí.</p>';
    return;
  }
  document.getElementById('responses-table-wrap').innerHTML = `
    <table>
      <thead><tr>
        <th>Fecha</th><th>Nombre</th><th>Email</th><th>Edad</th><th>Peso</th>
        <th>Exp.</th><th>Objetivo</th><th>Teléfono</th><th></th>
      </tr></thead>
      <tbody>
        ${data.map(r => `<tr>
          <td>${new Date(r.fecha).toLocaleDateString('es-AR')}</td>
          <td><strong>${esc(r.nombre)}</strong></td>
          <td><a href="mailto:${esc(r.email)}" style="color:#2563EB">${esc(r.email)}</a></td>
          <td>${esc(r.edad)}</td>
          <td>${esc(r.peso)} kg</td>
          <td><span class="badge ${esc(r.experiencia)}">${esc(r.experiencia)}</span></td>
          <td><span class="badge ${esc(r.objetivo)}">${esc(r.objetivo)}</span></td>
          <td>${esc(r.telefono||'—')}</td>
          <td><button class="btn-danger" onclick="deleteResponse(${r.id})">✕</button></td>
        </tr>`).join('')}
      </tbody>
    </table>`;
}

async function deleteResponse(id) {
  if (!confirm('¿Eliminar esta respuesta?')) return;
  try {
    await apiReq(`/api/admin/responses/${id}`, { method: 'DELETE' });
    state.responses = state.responses.filter(r => r.id !== id);
    renderResponsesTable();
    toast('Respuesta eliminada');
  } catch (err) { toast('Error: ' + err.message, 'error'); }
}

document.getElementById('refresh-responses').addEventListener('click', loadResponses);
document.getElementById('export-csv').addEventListener('click', () => {
  if (!state.responses.length) { toast('No hay respuestas para exportar', 'info'); return; }
  const headers = ['Fecha','Nombre','Email','Edad','Peso','Experiencia','Objetivo','Telefono','Acepto'];
  const rows = state.responses.map(r => [
    new Date(r.fecha).toLocaleDateString('es-AR'), r.nombre, r.email,
    r.edad, r.peso, r.experiencia, r.objetivo, r.telefono || '', r.acepto_emails ? 'Sí' : 'No',
  ].map(v => `"${String(v).replace(/"/g,'""')}"`).join(','));
  const csv = [headers.join(','), ...rows].join('\n');
  const a = document.createElement('a');
  a.href = 'data:text/csv;charset=utf-8,﻿' + encodeURIComponent(csv);
  a.download = `allfit-respuestas-${new Date().toISOString().slice(0,10)}.csv`;
  a.click();
  toast('CSV exportado');
});

/* ════════════════════════════════════════════════
   SAVE CONFIG
════════════════════════════════════════════════ */
async function saveConfig() {
  try {
    const res = await apiReq('/api/admin/config', {
      method: 'POST',
      body: JSON.stringify(state.config),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error);
    toast('✅ Cambios guardados correctamente');
    // Notifica a la landing para que recargue el config
    if (window.parent && window.parent !== window) {
      window.parent.postMessage('allfit:config-saved', '*');
    }
  } catch (err) {
    toast('Error guardando: ' + err.message, 'error');
  }
}

/* ════════════════════════════════════════════════
   HELPERS
════════════════════════════════════════════════ */
function esc(s) {
  return String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function setNestedValue(obj, path, value) {
  const parts = path.replace(/\[(\d+)\]/g,'.$1').split('.');
  let cur = obj;
  for (let i = 0; i < parts.length - 1; i++) {
    if (cur[parts[i]] === undefined) cur[parts[i]] = {};
    cur = cur[parts[i]];
  }
  cur[parts[parts.length - 1]] = value;
}

/* ════════════════════════════════════════════════
   BOOT
════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  const token = getToken();
  if (token) {
    state.token = token;
    hideLogin();
    initAdmin();
  } else {
    showLogin();
  }

  // Load responses when switching to that panel
  document.querySelector('[data-panel="respuestas"]').addEventListener('click', loadResponses);
});
