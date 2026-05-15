/* ── Helpers ── */
function esc(s) {
  return String(s ?? '')
    .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;');
}
function stars(n) { return '★'.repeat(Math.min(5, n || 5)); }

/* ── Color application ── */
function applyColors(c) {
  const r = document.documentElement;
  r.style.setProperty('--color-primary',        c.primary       || '#1F2937');
  r.style.setProperty('--color-accent',         c.accent        || '#2563EB');
  r.style.setProperty('--color-green',          c.green         || '#10B981');
  r.style.setProperty('--color-purple',         c.purple        || '#8B5CF6');
  r.style.setProperty('--color-bg-light',       c.bgLight       || '#F3F4F6');
  r.style.setProperty('--color-bg-dark',        c.bgDark        || '#0F172A');
  r.style.setProperty('--color-text-secondary', c.textSecondary || '#6B7280');
}

/* ── Meta tags ── */
function applyMeta(meta) {
  document.title = meta.title || 'ALLFIT';
  document.getElementById('meta-desc').content = meta.description || '';
  document.getElementById('og-title').content  = meta.title || '';
  document.getElementById('og-desc').content   = meta.description || '';
  document.getElementById('og-image').content  = meta.ogImage || '';
}

/* ── Navbar ── */
function renderNavbar(nav) {
  document.getElementById('nav-logo').innerHTML = nav.logo.replace(/(.{3})(.*)/, '$1<span>$2</span>');
  const links = nav.links.map(l =>
    `<a href="${esc(l.href)}">${esc(l.text)}</a>`
  ).join('') + `<a href="${esc(nav.ctaHref)}" class="nav-cta">${esc(nav.ctaText)}</a>`;
  document.getElementById('nav-links').innerHTML = links;
  const mobile = nav.links.map(l =>
    `<a href="${esc(l.href)}">${esc(l.text)}</a>`
  ).join('') + `<a href="${esc(nav.ctaHref)}" class="nav-cta">${esc(nav.ctaText)}</a>`;
  document.getElementById('mobile-menu').innerHTML = mobile;
}

/* ── Hero ── */
function renderHero(hero) {
  document.getElementById('hero-bg').style.backgroundImage = `url('${esc(hero.bgImage)}')`;
  const statsHtml = (hero.stats || []).map(s =>
    `<div class="hero-stat"><strong>${esc(s.value)}</strong><span>${esc(s.label)}</span></div>`
  ).join('');
  document.getElementById('hero-content').innerHTML = `
    <div class="hero-badge">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
      ${esc(hero.badge)}
    </div>
    <h1>${hero.headline}</h1>
    <p class="hero-sub">${esc(hero.subheadline)}</p>
    <a href="#formulario" class="hero-cta">
      ${esc(hero.ctaText)}
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
    </a>
    ${statsHtml ? `<div class="hero-stats">${statsHtml}</div>` : ''}
  `;
}

/* ── Value section ── */
function renderValue(v) {
  const items = (v.items || []).map(item => `
    <div class="value-item animate">
      <div class="value-icon">${item.icon || '✓'}</div>
      <div>
        <h3>${esc(item.title)}</h3>
        <p>${esc(item.description)}</p>
      </div>
    </div>
  `).join('');
  document.getElementById('value-container').innerHTML = `
    <span class="section-label animate">${esc(v.label)}</span>
    <h2 class="section-title animate">${esc(v.title)}</h2>
    <p class="section-sub animate">${esc(v.subtitle)}</p>
    <div class="value-grid">${items}</div>
  `;
}

/* ── Pillars ── */
const PILLAR_ICONS = {
  blue:   `<svg viewBox="0 0 24 24" fill="none" stroke="#2563EB" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M2 12h2M20 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>`,
  green:  `<svg viewBox="0 0 24 24" fill="none" stroke="#10B981" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a7 7 0 0 1 7 7c0 5-7 13-7 13S5 14 5 9a7 7 0 0 1 7-7z"/><circle cx="12" cy="9" r="2.5"/></svg>`,
  purple: `<svg viewBox="0 0 24 24" fill="none" stroke="#8B5CF6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
};
function renderPillars(p) {
  const cards = (p.items || []).map(item => `
    <div class="pillar-card ${esc(item.color)} animate">
      <div class="pillar-icon ${esc(item.color)}">${PILLAR_ICONS[item.color] || ''}</div>
      <div class="pillar-number ${esc(item.color)}">Pilar ${esc(item.number)}</div>
      <h3>${esc(item.title)}</h3>
      <p>${esc(item.description)}</p>
    </div>
  `).join('');
  document.getElementById('pillars-container').innerHTML = `
    <span class="section-label animate">${esc(p.label)}</span>
    <h2 class="section-title animate">${esc(p.title)}</h2>
    <p class="section-sub animate">${esc(p.subtitle)}</p>
    <div class="pillars-grid">${cards}</div>
  `;
}

/* ── Form ── */
function renderForm(f) {
  document.getElementById('form-header').innerHTML = `
    <span class="section-label">${esc(f.label)}</span>
    <h2 class="section-title">${esc(f.title)}</h2>
    <p class="section-sub">${esc(f.subtitle)}</p>
  `;

  const fieldsHtml = (f.fields || []).map(field => {
    if (field.type === 'checkbox') {
      return `
        <div class="checkbox-wrap">
          <input type="checkbox" id="f-${esc(field.id)}" name="${esc(field.id)}" />
          <label for="f-${esc(field.id)}">${esc(field.label)}</label>
        </div>`;
    }
    if (field.type === 'select') {
      const opts = (field.options || []).map(o =>
        `<option value="${esc(o.value)}">${esc(o.label)}</option>`
      ).join('');
      return `
        <div class="form-group">
          <label for="f-${esc(field.id)}">${esc(field.label)}${field.required ? '<span class="req">*</span>' : ''}</label>
          <select id="f-${esc(field.id)}" name="${esc(field.id)}">${opts}</select>
          <span class="field-error" id="err-${esc(field.id)}">Seleccioná una opción</span>
        </div>`;
    }
    const isFullWidth = !field.required && field.type === 'tel';
    return `
      <div class="form-group${isFullWidth ? ' full' : ''}">
        <label for="f-${esc(field.id)}">${esc(field.label)}${field.required ? '<span class="req">*</span>' : ''}</label>
        <input
          type="${esc(field.type)}"
          id="f-${esc(field.id)}"
          name="${esc(field.id)}"
          placeholder="${esc(field.placeholder || '')}"
          ${field.min !== undefined ? `min="${esc(field.min)}"` : ''}
          ${field.max !== undefined ? `max="${esc(field.max)}"` : ''}
        />
        <span class="field-error" id="err-${esc(field.id)}">
          ${field.id === 'edad' ? 'Debés tener al menos 25 años' : 'Este campo es requerido'}
        </span>
      </div>`;
  }).join('');

  document.getElementById('lead-form').innerHTML = `
    <div class="form-grid">
      ${fieldsHtml}
      <button type="submit" class="submit-btn" id="submit-btn">
        <span id="btn-text">${esc(f.submitText)}</span>
        <svg id="btn-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
        <svg id="btn-spinner" class="spin" style="display:none" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10" stroke-opacity=".25"/><path d="M12 2a10 10 0 0 1 10 10"/></svg>
      </button>
      <p class="form-note">🔒 Tu información está segura. No compartimos datos con terceros.</p>
    </div>
  `;

  document.getElementById('form-success').innerHTML = `
    <div class="success-icon">
      <svg viewBox="0 0 24 24" fill="none" stroke="#10B981" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
    </div>
    <h3>${esc(f.successTitle)}</h3>
    <p>${esc(f.successMessage)}</p>
  `;

  initForm(f.fields || []);
}

/* ── Form logic ── */
function initForm(fields) {
  const form = document.getElementById('lead-form');

  form.addEventListener('input', e => {
    const field = e.target;
    field.classList.remove('error');
    const err = document.getElementById('err-' + field.name);
    if (err) err.classList.remove('show');
  });

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const data = {};
    let valid = true;

    fields.forEach(field => {
      if (field.type === 'checkbox') {
        const el = form.querySelector(`#f-${field.id}`);
        data[field.id] = el ? el.checked : false;
        if (field.required && el && !el.checked) {
          el.style.outline = '2px solid #EF4444';
          valid = false;
        }
        return;
      }
      const el = form.querySelector(`#f-${field.id}`);
      if (!el) return;
      const val = el.value.trim();
      data[field.id] = val;

      let fieldOk = true;
      if (field.required && !val) fieldOk = false;
      if (field.type === 'email' && val && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) fieldOk = false;
      if (field.id === 'edad' && val && parseInt(val) < 25) fieldOk = false;
      if (field.min !== undefined && val && parseFloat(val) < field.min) fieldOk = false;

      if (!fieldOk) {
        el.classList.add('error');
        const err = document.getElementById('err-' + field.id);
        if (err) err.classList.add('show');
        valid = false;
      }
    });

    if (!valid) {
      const first = form.querySelector('.error');
      if (first) first.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    const btn = document.getElementById('submit-btn');
    const btnText = document.getElementById('btn-text');
    const btnArrow = document.getElementById('btn-arrow');
    const btnSpinner = document.getElementById('btn-spinner');
    btn.disabled = true;
    btnText.textContent = 'Enviando...';
    btnArrow.style.display = 'none';
    btnSpinner.style.display = 'block';

    try {
      const res = await fetch('/api/forms/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Error desconocido');

      form.style.display = 'none';
      document.getElementById('form-success').classList.add('show');
      document.getElementById('form-success').scrollIntoView({ behavior: 'smooth', block: 'center' });

      if (typeof gtag !== 'undefined') {
        gtag('event', 'form_submit', { event_category: 'lead', event_label: 'allfit_lead' });
      }
    } catch (err) {
      alert('Error al enviar: ' + err.message + '\n\nIntentá nuevamente o escribinos a allfit.asesorias@gmail.com');
      btn.disabled = false;
      btnText.textContent = Config.get()?.form?.submitText || 'QUIERO MI PLAN PERSONALIZADO';
      btnArrow.style.display = 'block';
      btnSpinner.style.display = 'none';
    }
  });
}

/* ── Testimonials ── */
function renderTestimonials(t) {
  const cards = (t.items || []).map(item => {
    const hasPhotos = item.beforeUrl || item.afterUrl;
    const photosHtml = hasPhotos ? `
      <div class="before-after">
        <div class="ba-photo">
          <div class="ba-label antes">Antes</div>
          ${item.beforeUrl
            ? `<img src="${esc(item.beforeUrl)}" alt="Antes - ${esc(item.name)}" />`
            : `<div class="ba-placeholder">📷</div>`}
        </div>
        <div class="ba-arrow">→</div>
        <div class="ba-photo">
          <div class="ba-label despues">Después</div>
          ${item.afterUrl
            ? `<img src="${esc(item.afterUrl)}" alt="Después - ${esc(item.name)}" />`
            : `<div class="ba-placeholder">📷</div>`}
        </div>
      </div>` : '';

    return `
      <div class="testimonial-card animate">
        ${photosHtml}
        <div class="testimonial-stars">${stars(item.rating)}</div>
        <p class="testimonial-text">"${esc(item.text)}"</p>
        <div class="testimonial-author">
          <div class="author-avatar">${
            item.avatarUrl
              ? `<img src="${esc(item.avatarUrl)}" alt="${esc(item.name)}" />`
              : esc(item.avatar || '👤')
          }</div>
          <div class="author-info">
            <strong>${esc(item.name)}, ${esc(item.age)} años</strong>
            <span>${esc(item.result)}</span>
          </div>
        </div>
      </div>`;
  }).join('');

  document.getElementById('testimonials-container').innerHTML = `
    <span class="section-label animate">${esc(t.label)}</span>
    <h2 class="section-title animate">${esc(t.title)}</h2>
    <p class="section-sub animate">${esc(t.subtitle)}</p>
    <div class="testimonials-grid">${cards}</div>
  `;
}

/* ── CTA Banner ── */
function renderCta(cta) {
  document.getElementById('cta-container').innerHTML = `
    <h2>${esc(cta.title)}</h2>
    <p>${esc(cta.subtitle)}</p>
    <button class="cta-btn-white" onclick="document.getElementById('formulario').scrollIntoView({behavior:'smooth'})">
      ${esc(cta.buttonText)}
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
    </button>
  `;
}

/* ── Footer ── */
function renderFooter(footer, social) {
  const socialLinks = [
    { key: 'instagram', label: 'Instagram', icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="2" width="20" height="20" rx="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>` },
    { key: 'youtube',   label: 'YouTube',   icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46A2.78 2.78 0 0 0 1.46 6.42 29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58 2.78 2.78 0 0 0 1.95 1.96C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.95-1.96A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z"/><polygon points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02"/></svg>` },
    { key: 'linkedin',  label: 'LinkedIn',  icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>` },
  ].filter(s => social[s.key] && social[s.key] !== '#').map(s =>
    `<a href="${esc(social[s.key])}" class="social-link" aria-label="${esc(s.label)}" target="_blank" rel="noopener">${s.icon}</a>`
  ).join('') || [
    { key: 'instagram', label: 'Instagram', icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="2" width="20" height="20" rx="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/></svg>` },
    { key: 'youtube',   label: 'YouTube',   icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46A2.78 2.78 0 0 0 1.46 6.42 29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58 2.78 2.78 0 0 0 1.95 1.96C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.95-1.96A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z"/><polygon points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02"/></svg>` },
  ].map(s => `<a href="#" class="social-link" aria-label="${esc(s.label)}">${s.icon}</a>`).join('');

  document.getElementById('footer-container').innerHTML = `
    <div class="footer-grid">
      <div>
        <div class="footer-logo">${footer.logo.replace(/(.{3})(.*)/, '$1<span>$2</span>')}</div>
        <p class="footer-tagline">${esc(footer.tagline)}</p>
        <div class="social-links">${socialLinks}</div>
      </div>
      <div class="footer-col">
        <h4>Programa</h4>
        <ul>
          <li><a href="#pilares">Entrenamientos</a></li>
          <li><a href="#pilares">Nutrición</a></li>
          <li><a href="#pilares">Comunidad</a></li>
          <li><a href="#formulario">Empezar</a></li>
        </ul>
      </div>
      <div class="footer-col">
        <h4>Legal</h4>
        <ul>
          <li><a href="#">Política de Privacidad</a></li>
          <li><a href="#">Términos de Servicio</a></li>
          <li><a href="#">Contacto</a></li>
          <li><a href="mailto:${esc(social.email || 'allfit.asesorias@gmail.com')}">${esc(social.email || 'allfit.asesorias@gmail.com')}</a></li>
        </ul>
      </div>
    </div>
    <div class="footer-bottom">
      <p>${esc(footer.copyright)}</p>
      <p><a href="#">Privacidad</a> · <a href="#">Términos</a> · <a href="mailto:${esc(social.email || '')}">${esc(social.email || '')}</a></p>
    </div>
  `;
}

/* ── Navbar / scroll behaviors ── */
function initNavbarScroll() {
  const navbar = document.getElementById('navbar');
  const scrollTop = document.getElementById('scroll-top');
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 20);
    scrollTop.classList.toggle('visible', window.scrollY > 400);
  });
  scrollTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobile-menu');
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    mobileMenu.classList.toggle('open');
  });
  mobileMenu.addEventListener('click', e => {
    if (e.target.tagName === 'A') {
      hamburger.classList.remove('open');
      mobileMenu.classList.remove('open');
    }
  });
}

/* ── Intersection observer for fade-up animations ── */
function initAnimations() {
  const obs = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => entry.target.classList.add('in'), i * 80);
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });
  document.querySelectorAll('.animate').forEach(el => obs.observe(el));
}

/* ── Bootstrap ── */
(async () => {
  const loader = document.getElementById('page-loader');
  try {
    const cfg = await Config.load();
    applyMeta(cfg.meta || {});
    applyColors(cfg.colors || {});
    renderNavbar(cfg.navbar || {});
    renderHero(cfg.hero || {});
    renderValue(cfg.value || {});
    renderPillars(cfg.pillars || {});
    renderForm(cfg.form || {});
    renderTestimonials(cfg.testimonials || {});
    renderCta(cfg.cta || {});
    renderFooter(cfg.footer || {}, cfg.social || {});
    initNavbarScroll();
    initAnimations();
  } catch (err) {
    console.error('Error loading config:', err);
    loader.innerHTML = '<p style="color:#fff;font-family:sans-serif;padding:24px">Error cargando la página. Verificá que el servidor esté corriendo.</p>';
    return;
  }
  loader.classList.add('hidden');
  setTimeout(() => loader.remove(), 500);
})();
