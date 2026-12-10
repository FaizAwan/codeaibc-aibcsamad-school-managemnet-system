/* ==========================================================
   Brightfield Academy - single-file app bootstrap.
   Hash routing, demo auth (localStorage), public site and
   dashboard shell. No imports: every module lives in this file
   so the project works by opening index.html.
   ========================================================== */

/* ---------- Helpers ---------- */
const $ = (sel, root = document) => root.querySelector(sel);

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function initials(name = '') {
  return name.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('') || 'BA';
}

/* ---------- Store (localStorage) ---------- */
const store = {
  get(key, fallback = null) {
    try {
      const raw = localStorage.getItem('bfa_' + key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    localStorage.setItem('bfa_' + key, JSON.stringify(value));
  },
  remove(key) {
    localStorage.removeItem('bfa_' + key);
  },
};

/* ---------- Demo seed data ---------- */
function seedDemoData() {
  if (store.get('seeded')) return;
  store.set('users', [
    { id: 1, name: 'Amara Okafor', email: 'admin@brightfield.test', role: 'admin', phone: '+1 555 0101' },
    { id: 2, name: 'David Mensah', email: 'teacher@brightfield.test', role: 'teacher', phone: '+1 555 0102' },
    { id: 3, name: 'Lena Fischer', email: 'parent@brightfield.test', role: 'parent', phone: '+1 555 0103' },
  ]);
  store.set('students', [
    { id: 1, name: 'Noah Bennett', grade: 'Grade 8', section: 'A', gender: 'Male', status: 'Active', fees: 'Paid' },
    { id: 2, name: 'Mia Johnson', grade: 'Grade 9', section: 'B', gender: 'Female', status: 'Active', fees: 'Pending' },
    { id: 3, name: 'Ethan Park', grade: 'Grade 7', section: 'C', gender: 'Male', status: 'Inactive', fees: 'Overdue' },
    { id: 4, name: 'Sofia Rossi', grade: 'Grade 10', section: 'A', gender: 'Female', status: 'Active', fees: 'Paid' },
    { id: 5, name: 'Liam Carter', grade: 'Grade 8', section: 'B', gender: 'Male', status: 'Active', fees: 'Paid' },
  ]);
  store.set('admissions', [
    { id: 1, applicant: 'Zara Ali', program: 'Grade 6', date: '2025-01-12', status: 'Pending' },
    { id: 2, applicant: 'Kai Nakamura', program: 'Grade 9', date: '2025-01-18', status: 'Approved' },
    { id: 3, applicant: 'Hana Lindqvist', program: 'Grade 4', date: '2025-02-02', status: 'Rejected' },
  ]);
  store.set('seeded', true);
}

/* ---------- Auth (simulated) ---------- */
const Auth = {
  current() {
    return store.get('session', null);
  },
  // Demo login: any registered email is accepted with OTP 123456.
  login(email, role) {
    const user = store.get('users', []).find((u) => u.email === email) ||
      { id: 0, name: 'Guest User', email, role, phone: '' };
    const session = { ...user, role: role || user.role };
    store.set('session', session);
    return session;
  },
  logout() {
    store.remove('session');
  },
};

/* ---------- Theme ---------- */
function applyTheme(mode) {
  document.documentElement.setAttribute('data-theme', mode === 'dark' ? 'dark' : 'light');
}
function toggleTheme() {
  const next = store.get('theme', 'light') === 'dark' ? 'light' : 'dark';
  store.set('theme', next);
  applyTheme(next);
}

/* ---------- Toast & modal ---------- */
function toast(message, type = 'success') {
  const root = $('#toast-root');
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.textContent = message;
  root.appendChild(el);
  setTimeout(() => {
    el.classList.add('leaving');
    setTimeout(() => el.remove(), 260);
  }, 2800);
}

function openModal(html, onMount) {
  const root = $('#modal-root');
  root.innerHTML = `<div class="modal-backdrop"><div class="modal">${html}</div></div>`;
  const backdrop = root.querySelector('.modal-backdrop');
  backdrop.addEventListener('click', (e) => { if (e.target === backdrop) closeModal(); });
  root.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', closeModal));
  if (onMount) onMount(root.querySelector('.modal'));
}
function closeModal() {
  $('#modal-root').innerHTML = '';
}

/* ---------- Public layout ---------- */
const PUBLIC_LINKS = [
  ['home', 'Home'], ['about', 'About'], ['programs', 'Programs'], ['admissions', 'Admissions'],
  ['teachers', 'Teachers'], ['news', 'News'], ['contact', 'Contact'],
];

function renderPublicLayout(app, active) {
  const links = PUBLIC_LINKS.map(([k, label]) =>
    `<a href="#/${k}" class="${active === k ? 'active' : ''}">${label}</a>`).join('');
  app.innerHTML = `
    <header class="public-nav">
      <div class="public-nav-inner">
        <a class="brand" href="#/home"><span class="brand-mark">BA</span>Brightfield Academy</a>
        <nav class="public-links" id="public-links">${links}</nav>
        <div style="display:flex;gap:10px;align-items:center">
          <button class="icon-btn theme-toggle" data-theme-toggle aria-label="Toggle theme">◐</button>
          <a class="btn btn-primary" href="#/login">Sign in</a>
          <button class="icon-btn menu-toggle" id="menu-toggle" aria-label="Open menu">☰</button>
        </div>
      </div>
    </header>
    <main id="public-main"></main>
    <footer class="site-footer">
      <div class="container">
        <div class="footer-grid">
          <div><h4>Brightfield Academy</h4><p>Learning that lights the way.</p></div>
          <div><h4>Explore</h4><a href="#/programs">Programs</a><a href="#/teachers">Teachers</a><a href="#/news">News</a></div>
          <div><h4>Apply</h4><a href="#/admissions">Admissions</a><a href="#/faq">FAQ</a><a href="#/contact">Contact</a></div>
          <div><h4>Visit</h4><p>12 Maple Avenue<br/>hello@brightfield.test</p></div>
        </div>
        <div class="footer-bottom muted">© ${new Date().getFullYear()} Brightfield Academy</div>
      </div>
    </footer>`;
  const toggle = $('#menu-toggle');
  toggle.addEventListener('click', () => $('#public-links').classList.toggle('open'));
}

/* ---------- Public pages ---------- */
const PublicPages = {
  home: {
    title: 'Home',
    render(el, { navigate }) {
      el.innerHTML = `
        <section class="hero"><div class="container hero-inner">
          <div class="fade-in">
            <span class="hero-badge">✦ Admissions open for 2025</span>
            <h1>Where curious minds grow into confident leaders.</h1>
            <p>A modern K-12 school blending rigorous academics, creative arts and strong character education.</p>
            <div class="hero-actions">
              <a class="btn btn-lg btn-accent" href="#/admissions">Apply now</a>
              <a class="btn btn-lg glass" href="#/about">Take a tour</a>
            </div>
          </div>
          <div class="hero-card-stack">
            <div class="glass"><strong>1,240</strong><p>Students enrolled</p></div>
            <div class="glass"><strong>96%</strong><p>University acceptance</p></div>
            <div class="glass"><strong>48</strong><p>Expert teachers</p></div>
          </div>
        </div></section>
        <section class="container stats-band"><div class="grid card">
          <div class="stat-band-item"><div class="num">25+</div><div class="lbl">Years of excellence</div></div>
          <div class="stat-band-item"><div class="num">30:1</div><div class="lbl">Student-teacher ratio</div></div>
          <div class="stat-band-item"><div class="num">40+</div><div class="lbl">Clubs and sports</div></div>
          <div class="stat-band-item"><div class="num">12</div><div class="lbl">Bus routes</div></div>
        </div></section>
        <section class="section container">
          <div class="section-title"><span class="eyebrow">Why Brightfield</span><h2>Everything a great school should be</h2></div>
          <div class="grid grid-3">
            <div class="card feature-card"><div class="feature-icon">📚</div><h3>Academic depth</h3><p>Inquiry-led lessons and small classes.</p></div>
            <div class="card feature-card"><div class="feature-icon">🎨</div><h3>Creative arts</h3><p>Studios for music, drama and design.</p></div>
            <div class="card feature-card"><div class="feature-icon">🛡️</div><h3>Safe community</h3><p>Caring staff and clear wellbeing support.</p></div>
          </div>
        </section>
        <section class="container section"><div class="cta-band">
          <div><h2>Ready to join the Brightfield family?</h2><p>Start your application in under 15 minutes.</p></div>
          <button class="btn btn-lg" style="background:#fff;color:#312E81" id="cta-apply">Start application</button>
        </div></section>`;
      el.querySelector('#cta-apply').addEventListener('click', () => navigate('admissions'));
    },
  },
  about: simplePage('About us', 'Our story', 'Founded in 1999, Brightfield Academy has grown into a community of learners, families and educators committed to whole-child development.'),
  principal: simplePage('Principal\'s message', 'Leadership', 'Our mission is to help every student discover their strengths and act with courage and kindness.'),
  programs: simplePage('Programs', 'Curriculum', 'From early years to senior secondary, our programs combine core subjects with arts, technology and physical education.'),
  facilities: simplePage('Facilities', 'Campus', 'Science labs, a library, sports fields, music studios and a modern makerspace.'),
  events: simplePage('Events', 'Calendar', 'Open days, concerts, science fairs and sports tournaments throughout the year.'),
  faq: simplePage('Frequently asked questions', 'Help', 'Find answers about admissions, fees, transport and school life.'),
  gallery: {
    title: 'Gallery',
    render(el) {
      el.innerHTML = `<section class="page-hero"><div class="container"><h1>Gallery</h1><p>Moments from life at Brightfield.</p></div></section>
        <section class="container section"><div class="gallery">
          ${['Science fair', 'Sports day', 'Music recital', 'Art studio', 'Graduation', 'Library'].map((t) => `<div class="gallery-item" style="background:var(--gradient-primary)"><span>${t}</span></div>`).join('')}
        </div></section>`;
    },
  },
  teachers: {
    title: 'Teachers',
    render(el) {
      el.innerHTML = `<section class="page-hero"><div class="container"><h1>Our teachers</h1><p>Experienced educators who care deeply about every learner.</p></div></section>
        <section class="container section page-body"><div class="grid grid-3">
          ${['David Mensah|Mathematics', 'Priya Shah|Science', 'Tom Walsh|English', 'Aiko Sato|Arts'].map((x) => {
            const [n, s] = x.split('|');
            return `<div class="card teacher-card"><div class="avatar">${initials(n)}</div><h3>${n}</h3><small>${s}</small></div>`;
          }).join('')}
        </div></section>`;
    },
  },
  news: {
    title: 'News',
    render(el) {
      el.innerHTML = `<section class="page-hero"><div class="container"><h1>News</h1><p>What is happening at Brightfield.</p></div></section>
        <section class="container section page-body"><div class="grid grid-3">
          ${[['Robotics team wins regional title', 'March 3, 2025'], ['Spring concert tickets on sale', 'February 20, 2025'], ['New library wing opens', 'January 28, 2025']].map(([t, d]) =>
            `<article class="card news-card"><div class="news-date">${d}</div><h3>${t}</h3><p>Read more about this story and what it means for our community.</p></article>`).join('')}
        </div></section>`;
    },
  },
  admissions: {
    title: 'Admissions',
    render(el) {
      el.innerHTML = `<section class="page-hero"><div class="container"><h1>Admissions</h1><p>Begin your journey with us. Our team responds within two working days.</p></div></section>
        <section class="container section page-body"><div class="card auth-card" style="margin:0 auto;max-width:720px">
          <h2>Start an application</h2>
          <form id="apply-form" novalidate>
            <div class="form-row">
              <div class="form-group"><label for="ap-name">Applicant name</label><input class="form-control" id="ap-name" required /><div class="field-error"></div></div>
              <div class="form-group"><label for="ap-email">Parent email</label><input class="form-control" id="ap-email" type="email" required /><div class="field-error"></div></div>
            </div>
            <div class="form-group"><label for="ap-program">Program</label>
              <select class="form-control" id="ap-program"><option>Grade 6</option><option>Grade 9</option><option>Grade 4</option></select></div>
            <button class="btn btn-primary btn-lg" type="submit">Submit application</button>
          </form>
        </div></section>`;
      el.querySelector('#apply-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const name = el.querySelector('#ap-name').value.trim();
        const email = el.querySelector('#ap-email').value.trim();
        el.querySelectorAll('.field-error').forEach((x) => (x.textContent = ''));
        if (!name) { el.querySelector('#ap-name').nextElementSibling.textContent = 'Name is required'; return; }
        if (!/^\S+@\S+\.\S+$/.test(email)) { el.querySelector('#ap-email').nextElementSibling.textContent = 'Enter a valid email'; return; }
        const list = store.get('admissions', []);
        list.push({ id: Date.now(), applicant: name, program: el.querySelector('#ap-program').value, date: new Date().toISOString().slice(0, 10), status: 'Pending' });
        store.set('admissions', list);
        toast('Application submitted. We will be in touch soon.');
        e.target.reset();
      });
    },
  },
  contact: {
    title: 'Contact',
    render(el) {
      el.innerHTML = `<section class="page-hero"><div class="container"><h1>Contact us</h1><p>We are happy to help with any question.</p></div></section>
        <section class="container section page-body"><div class="grid grid-2">
          <div class="card">
            <div class="contact-info-item"><div class="feature-icon">📍</div><div><strong>Visit</strong><p>12 Maple Avenue</p></div></div>
            <div class="contact-info-item"><div class="feature-icon">📞</div><div><strong>Call</strong><p>+1 555 0100</p></div></div>
            <div class="contact-info-item"><div class="feature-icon">✉️</div><div><strong>Email</strong><p>hello@brightfield.test</p></div></div>
          </div>
          <div class="card"><h3>Send a message</h3>
            <div class="form-group"><label for="ct-msg">Message</label><textarea class="form-control" id="ct-msg"></textarea></div>
            <button class="btn btn-primary" id="ct-send">Send</button>
          </div>
        </div></section>`;
      el.querySelector('#ct-send').addEventListener('click', () => {
        toast('Thank you! Your message has been sent.');
        el.querySelector('#ct-msg').value = '';
      });
    },
  },
};

function simplePage(title, eyebrow, text) {
  return {
    title,
    render(el) {
      el.innerHTML = `<section class="page-hero"><div class="container"><span class="eyebrow">${eyebrow}</span><h1>${title}</h1><p>${text}</p></div></section>
        <section class="container section page-body"><div class="card"><p>${text}</p><p>Brightfield Academy is committed to excellence in education, character and community.</p></div></section>`;
    },
  };
}

/* ---------- Login page ---------- */
const LoginPage = {
  render(el) {
    el.innerHTML = `
      <div class="auth-layout">
        <aside class="auth-visual">
          <a class="brand" href="#/home" style="color:#fff;margin-bottom:40px"><span class="brand-mark">BA</span>Brightfield Academy</a>
          <h1>Welcome back.</h1>
          <p>Sign in to manage students, admissions, fees and more.</p>
        </aside>
        <section class="auth-form-side"><div class="card auth-card fade-in" id="auth-card"></div></section>
      </div>`;
    this.step1(el.querySelector('#auth-card'));
  },
  step1(card) {
    card.innerHTML = `
      <h2>Sign in</h2>
      <p class="muted">Use a demo account: admin@brightfield.test, teacher@brightfield.test or parent@brightfield.test</p>
      <div class="role-grid" id="roles">
        <div class="role-option active" data-role="admin">Admin</div>
        <div class="role-option" data-role="teacher">Teacher</div>
        <div class="role-option" data-role="parent">Parent</div>
      </div>
      <form id="login-form" novalidate>
        <div class="form-group"><label for="lg-email">Email</label><input class="form-control" id="lg-email" type="email" value="admin@brightfield.test" /><div class="field-error"></div></div>
        <button class="btn btn-primary btn-block btn-lg" type="submit">Send code</button>
      </form>`;
    let role = 'admin';
    card.querySelectorAll('.role-option').forEach((opt) => opt.addEventListener('click', () => {
      role = opt.dataset.role;
      card.querySelectorAll('.role-option').forEach((o) => o.classList.toggle('active', o === opt));
      const emails = { admin: 'admin@brightfield.test', teacher: 'teacher@brightfield.test', parent: 'parent@brightfield.test' };
      card.querySelector('#lg-email').value = emails[role];
    }));
    card.querySelector('#login-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const email = card.querySelector('#lg-email').value.trim();
      if (!/^\S+@\S+\.\S+$/.test(email)) { card.querySelector('.field-error').textContent = 'Enter a valid email'; return; }
      this.step2(card, email, role);
    });
  },
  step2(card, email, role) {
    card.innerHTML = `
      <h2>Enter code</h2>
      <p class="muted">A demo code was sent to <strong>${escapeHtml(email)}</strong>. Use <strong>123456</strong>.</p>
      <div class="otp-inputs">${[0, 1, 2, 3, 4, 5].map((i) => `<input class="form-control" maxlength="1" inputmode="numeric" data-otp="${i}" aria-label="Digit ${i + 1}" />`).join('')}</div>
      <button class="btn btn-primary btn-block btn-lg" id="verify">Verify and sign in</button>
      <p style="margin-top:12px"><a href="#/login" id="back">Use a different email</a></p>`;
    const inputs = [...card.querySelectorAll('[data-otp]')];
    inputs.forEach((input, i) => input.addEventListener('input', () => { if (input.value && inputs[i + 1]) inputs[i + 1].focus(); }));
    inputs[0].focus();
    card.querySelector('#back').addEventListener('click', (e) => { e.preventDefault(); this.step1(card); });
    card.querySelector('#verify').addEventListener('click', () => {
      const code = inputs.map((i) => i.value).join('');
      if (code !== '123456') { toast('Incorrect code. Use 123456 for the demo.', 'error'); return; }
      Auth.login(email, role);
      toast('Signed in successfully.');
      location.hash = '#/dashboard';
    });
  },
};

/* ---------- Dashboard layout & shell ---------- */
const NAV = [
  ['Overview', [['dashboard', 'Dashboard', '🏠']]],
  ['Academics', [['students', 'Students', '🎓'], ['teachers-mgmt', 'Teachers', '👩‍🏫'], ['classes', 'Classes', '🏫'], ['attendance', 'Attendance', '🗓️'], ['exams', 'Exams', '📝']]],
  ['Operations', [['admissions-mgmt', 'Admissions', '📥'], ['fees', 'Fees', '💳'], ['accounting', 'Accounting', '🧾'], ['library', 'Library', '📖'], ['transport', 'Transport', '🚌'], ['hr', 'HR', '👥']]],
  ['Communication', [['announcements', 'Announcements', '📣'], ['reports', 'Reports', '📊']]],
  ['Account', [['profile', 'Profile', '🙍'], ['settings', 'Settings', '⚙️']]],
];

function renderDashboardLayout(app, activeKey, session) {
  const navHtml = NAV.map(([section, items]) => `
    <div class="sidebar-section">${section}</div>
    ${items.map(([k, label, icon]) => `<a class="nav-link ${activeKey === k ? 'active' : ''}" href="#/${k}"><span>${icon}</span>${label}</a>`).join('')}
  `).join('');
  const current = NAV.flatMap(([, items]) => items).find(([k]) => k === activeKey);
  app.innerHTML = `
    <div class="app-shell">
      <aside class="sidebar" id="sidebar">
        <a class="brand" href="#/dashboard"><span class="brand-mark">BA</span>Brightfield</a>
        ${navHtml}
        <div class="sidebar-footer">Signed in as ${escapeHtml(session.role)}</div>
      </aside>
      <div class="overlay" id="overlay"></div>
      <div class="main-area">
        <header class="topbar">
          <div class="topbar-left">
            <button class="icon-btn sidebar-toggle" id="sidebar-toggle" aria-label="Open navigation">☰</button>
            <div class="topbar-title"><h2>${current ? current[1] : 'Page'}</h2><p>Brightfield Academy</p></div>
          </div>
          <div class="topbar-right">
            <button class="icon-btn theme-toggle" data-theme-toggle aria-label="Toggle theme">◐</button>
            <div class="user-chip"><div class="avatar">${initials(session.name)}</div><div><strong>${escapeHtml(session.name)}</strong><small>${escapeHtml(session.role)}</small></div></div>
            <button class="btn btn-ghost btn-sm" id="logout">Sign out</button>
          </div>
        </header>
        <main class="dash-content" id="dash-content"></main>
      </div>
    </div>`;
}

function bindDashboardLayout(app, session) {
  const sidebar = $('#sidebar', app);
  const overlay = $('#overlay', app);
  const toggle = (open) => {
    sidebar.classList.toggle('open', open);
    overlay.classList.toggle('show', open);
  };
  $('#sidebar-toggle', app).addEventListener('click', () => toggle(true));
  overlay.addEventListener('click', () => toggle(false));
  $('#logout', app).addEventListener('click', () => {
    Auth.logout();
    toast('You have been signed out.');
    location.hash = '#/home';
  });
}

/* ---------- Dashboard pages ---------- */
const DashboardPage = {
  title: 'Dashboard',
  render(el, { session }) {
    const students = store.get('students', []);
    const admissions = store.get('admissions', []);
    const active = students.filter((s) => s.status === 'Active').length;
    const pending = admissions.filter((a) => a.status === 'Pending').length;
    el.innerHTML = `
      <div class="welcome-banner fade-in">
        <div><h2>Welcome back, ${escapeHtml(session.name)}</h2><p>Here is what is happening across campus today.</p></div>
        <a class="btn btn-ghost" href="#/students" style="background:#fff;color:#312E81">View students</a>
      </div>
      <div class="dash-grid-stats">
        ${statCard('🎓', students.length, 'Total students', '▲ 4% this term')}
        ${statCard('✅', active, 'Active students', '▲ 2% this month')}
        ${statCard('📥', pending, 'Pending admissions', '• Review needed')}
        ${statCard('💳', students.filter((s) => s.fees !== 'Paid').length, 'Fees outstanding', '▼ 1 overdue')}
      </div>
      <div class="dash-grid-main">
        <section class="card"><div class="card-header"><h3>Recent admissions</h3><a href="#/admissions-mgmt">View all</a></div>
          ${admissions.slice(0, 5).map((a) => `<div class="list-item"><div><strong>${escapeHtml(a.applicant)}</strong><div class="meta">${escapeHtml(a.program)} · ${escapeHtml(a.date)}</div></div><span class="badge ${statusBadge(a.status)}">${escapeHtml(a.status)}</span></div>`).join('') || '<p class="muted">No admissions yet.</p>'}
        </section>
        <section class="card"><div class="card-header"><h3>Quick actions</h3></div>
          <div class="quick-actions">
            <button class="quick-action" data-go="students"><span>🎓</span><strong>Add student</strong></button>
            <button class="quick-action" data-go="admissions-mgmt"><span>📥</span><strong>Review admissions</strong></button>
            <button class="quick-action" data-go="fees"><span>💳</span><strong>Collect fees</strong></button>
            <button class="quick-action" data-go="reports"><span>📊</span><strong>View reports</strong></button>
          </div>
        </section>
      </div>`;
    el.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => (location.hash = '#/' + b.dataset.go)));
  },
};

function statCard(icon, value, label, trend) {
  const cls = trend.startsWith('▼') ? 'trend-down' : 'trend-up';
  return `<div class="card stat-card"><div class="stat-icon">${icon}</div><div class="stat-value">${value}</div><div class="stat-label">${label}</div><div class="stat-trend ${cls}">${trend}</div></div>`;
}

function statusBadge(status) {
  return { Active: 'badge-success', Approved: 'badge-success', Paid: 'badge-success', Pending: 'badge-warning', Overdue: 'badge-danger', Rejected: 'badge-danger', Inactive: 'badge-danger' }[status] || 'badge-info';
}

const StudentsPage = {
  title: 'Students',
  render(el) {
    const draw = (query = '') => {
      const rows = store.get('students', []).filter((s) => s.name.toLowerCase().includes(query.toLowerCase()));
      el.querySelector('#student-rows').innerHTML = rows.length ? rows.map((s) => `
        <tr>
          <td><div class="cell-person"><div class="avatar">${initials(s.name)}</div>${escapeHtml(s.name)}</div></td>
          <td>${escapeHtml(s.grade)} ${escapeHtml(s.section)}</td>
          <td>${escapeHtml(s.gender)}</td>
          <td><span class="badge ${statusBadge(s.status)}">${escapeHtml(s.status)}</span></td>
          <td><span class="badge ${statusBadge(s.fees)}">${escapeHtml(s.fees)}</span></td>
          <td><div class="row-actions"><button class="icon-btn" data-del="${s.id}" aria-label="Delete">🗑</button></div></td>
        </tr>`).join('') : `<tr><td colspan="6"><div class="empty-state"><div class="empty-icon">🔍</div><h3>No students found</h3><p>Try another name.</p></div></td></tr>`;
      el.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', () => {
        store.set('students', store.get('students', []).filter((s) => String(s.id) !== b.dataset.del));
        toast('Student removed.', 'warning');
        draw(el.querySelector('#student-search').value);
      }));
    };
    el.innerHTML = `
      <div class="page-head"><div><h2>Students</h2><p>Manage enrolled students.</p></div>
        <div class="page-actions"><button class="btn btn-primary" id="add-student">+ Add student</button></div></div>
      <div class="card">
        <div class="toolbar"><div class="search-box"><span class="search-icon">🔎</span><input class="form-control" id="student-search" placeholder="Search by name" /></div></div>
        <div class="table-wrap"><table class="data-table"><thead><tr><th>Name</th><th>Class</th><th>Gender</th><th>Status</th><th>Fees</th><th></th></tr></thead>
          <tbody id="student-rows"></tbody></table></div>
      </div>`;
    el.querySelector('#student-search').addEventListener('input', (e) => draw(e.target.value));
    el.querySelector('#add-student').addEventListener('click', () => openStudentModal(() => draw()));
    draw();
  },
};

function openStudentModal(onSave) {
  openModal(`
    <div class="modal-header"><h3>Add student</h3><button class="icon-btn" data-close aria-label="Close">✕</button></div>
    <form id="student-form" novalidate>
      <div class="form-group"><label for="sf-name">Full name</label><input class="form-control" id="sf-name" /><div class="field-error"></div></div>
      <div class="form-row">
        <div class="form-group"><label for="sf-grade">Grade</label><select class="form-control" id="sf-grade"><option>Grade 6</option><option>Grade 7</option><option>Grade 8</option><option>Grade 9</option><option>Grade 10</option></select></div>
        <div class="form-group"><label for="sf-section">Section</label><select class="form-control" id="sf-section"><option>A</option><option>B</option><option>C</option></select></div>
      </div>
      <div class="modal-footer"><button type="button" class="btn btn-outline" data-close>Cancel</button><button class="btn btn-primary" type="submit">Save</button></div>
    </form>`, (modal) => {
    modal.querySelector('#student-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = modal.querySelector('#sf-name').value.trim();
      if (!name) { modal.querySelector('.field-error').textContent = 'Name is required'; return; }
      const list = store.get('students', []);
      list.push({ id: Date.now(), name, grade: modal.querySelector('#sf-grade').value, section: modal.querySelector('#sf-section').value, gender: 'Unspecified', status: 'Active', fees: 'Pending' });
      store.set('students', list);
      closeModal();
      toast('Student added.');
      onSave();
    });
  });
}

const AdmissionsPage = {
  title: 'Admissions',
  render(el) {
    const draw = () => {
      const list = store.get('admissions', []);
      el.querySelector('#adm-rows').innerHTML = list.length ? list.map((a) => `
        <tr>
          <td>${escapeHtml(a.applicant)}</td><td>${escapeHtml(a.program)}</td><td>${escapeHtml(a.date)}</td>
          <td><span class="badge ${statusBadge(a.status)}">${escapeHtml(a.status)}</span></td>
          <td><div class="row-actions">
            <button class="btn btn-sm btn-primary" data-act="approve" data-id="${a.id}">Approve</button>
            <button class="btn btn-sm btn-outline" data-act="reject" data-id="${a.id}">Reject</button>
          </div></td>
        </tr>`).join('') : `<tr><td colspan="5"><div class="empty-state"><div class="empty-icon">📥</div><h3>No applications</h3><p>New applications will appear here.</p></div></td></tr>`;
      el.querySelectorAll('[data-act]').forEach((b) => b.addEventListener('click', () => {
        const next = b.dataset.act === 'approve' ? 'Approved' : 'Rejected';
        store.set('admissions', store.get('admissions', []).map((a) => (String(a.id) === b.dataset.id ? { ...a, status: next } : a)));
        toast(`Application ${next.toLowerCase()}.`, next === 'Approved' ? 'success' : 'warning');
        draw();
      }));
    };
    el.innerHTML = `
      <div class="page-head"><div><h2>Admissions</h2><p>Review and decide on new applications.</p></div></div>
      <div class="card"><div class="table-wrap"><table class="data-table">
        <thead><tr><th>Applicant</th><th>Program</th><th>Date</th><th>Status</th><th></th></tr></thead>
        <tbody id="adm-rows"></tbody></table></div></div>`;
    draw();
  },
};

const ProfilePage = {
  title: 'Profile',
  render(el, { session }) {
    el.innerHTML = `
      <div class="card profile-header"><div class="avatar avatar-lg">${initials(session.name)}</div>
        <div><h2>${escapeHtml(session.name)}</h2><p class="muted">${escapeHtml(session.role)} · ${escapeHtml(session.email)}</p></div></div>
      <div class="card" style="margin-top:20px"><h3>Details</h3>
        <dl class="kv-grid">
          <div><dt>Email</dt><dd>${escapeHtml(session.email)}</dd></div>
          <div><dt>Phone</dt><dd>${escapeHtml(session.phone || 'Not set')}</dd></div>
          <div><dt>Role</dt><dd>${escapeHtml(session.role)}</dd></div>
          <div><dt>Campus</dt><dd>Main Campus</dd></div>
        </dl></div>`;
  },
};

const SettingsPage = {
  title: 'Settings',
  render(el) {
    const dark = store.get('theme', 'light') === 'dark';
    el.innerHTML = `
      <div class="page-head"><div><h2>Settings</h2><p>Personalise your workspace.</p></div></div>
      <div class="card">
        <div class="setting-row"><div><strong>Dark mode</strong><p class="muted" style="margin:0">Switch between light and dark themes.</p></div>
          <button class="btn btn-outline" id="dark-toggle">${dark ? 'Use light' : 'Use dark'}</button></div>
        <div class="setting-row"><div><strong>Email notifications</strong><p class="muted" style="margin:0">Receive updates about admissions and fees.</p></div>
          <button class="btn btn-outline" id="notify">Enabled</button></div>
      </div>`;
    el.querySelector('#dark-toggle').addEventListener('click', () => {
      toggleTheme();
      this.render(el);
    });
    el.querySelector('#notify').addEventListener('click', (e) => {
      e.currentTarget.textContent = e.currentTarget.textContent === 'Enabled' ? 'Disabled' : 'Enabled';
      toast('Notification preference saved.');
    });
  },
};

function placeholderModule(title, description) {
  return {
    title,
    render(el) {
      el.innerHTML = `
        <div class="page-head"><div><h2>${title}</h2><p>${description}</p></div></div>
        <div class="card empty-state"><div class="empty-icon">🧩</div><h3>${title} is coming soon</h3>
          <p>This module is part of the Brightfield ERP roadmap. Use Students and Admissions to explore the working features.</p></div>`;
    },
  };
}

const OtherModules = {
  teachers: placeholderModule('Teachers', 'Staff directory and assignments.'),
  classes: placeholderModule('Classes', 'Timetables and class lists.'),
  attendance: placeholderModule('Attendance', 'Daily registers and reports.'),
  exams: placeholderModule('Exams', 'Schedules, grades and results.'),
  fees: placeholderModule('Fees', 'Invoices, payments and balances.'),
  accounting: placeholderModule('Accounting', 'Ledgers and budgets.'),
  library: placeholderModule('Library', 'Books, loans and returns.'),
  transport: placeholderModule('Transport', 'Routes, buses and drivers.'),
  hr: placeholderModule('HR', 'Staff contracts and leave.'),
  announcements: placeholderModule('Announcements', 'Broadcast notices to families.'),
  reports: placeholderModule('Reports', 'Analytics and exports.'),
};

/* ---------- Router ---------- */
const app = $('#app');

const PUBLIC_ROUTES = {
  '': () => PublicPages.home,
  home: () => PublicPages.home,
  about: () => PublicPages.about,
  principal: () => PublicPages.principal,
  teachers: () => PublicPages.teachers,
  programs: () => PublicPages.programs,
  admissions: () => PublicPages.admissions,
  facilities: () => PublicPages.facilities,
  gallery: () => PublicPages.gallery,
  news: () => PublicPages.news,
  events: () => PublicPages.events,
  contact: () => PublicPages.contact,
  faq: () => PublicPages.faq,
};

const DASH_ROUTES = {
  dashboard: DashboardPage,
  students: StudentsPage,
  'admissions-mgmt': AdmissionsPage,
  profile: ProfilePage,
  settings: SettingsPage,
  'teachers-mgmt': OtherModules.teachers,
  classes: OtherModules.classes,
  attendance: OtherModules.attendance,
  exams: OtherModules.exams,
  fees: OtherModules.fees,
  accounting: OtherModules.accounting,
  library: OtherModules.library,
  transport: OtherModules.transport,
  hr: OtherModules.hr,
  announcements: OtherModules.announcements,
  reports: OtherModules.reports,
};

function currentRoute() {
  return (location.hash || '').replace(/^#\/?/, '');
}

function setTitle(text) {
  document.title = text ? `${text} | Brightfield Academy` : 'Brightfield Academy | School ERP';
}

function renderNotFound(isDash) {
  return {
    title: 'Page not found',
    html: `<div class="empty-state"><div class="empty-icon">?</div><h3>Page not found</h3><p>The page you are looking for does not exist.</p><a class="btn btn-primary" href="#/${isDash ? 'dashboard' : 'home'}">Go back</a></div>`,
  };
}

function render() {
  const route = currentRoute();
  const key = route.split('/')[0] || 'home';
  const session = Auth.current();

  if (key === 'login') {
    if (session) { location.hash = '#/dashboard'; return; }
    LoginPage.render(app);
    setTitle('Sign in');
    return;
  }

  if (DASH_ROUTES[key]) {
    if (!session) { location.hash = '#/login'; return; }
    const pageModule = DASH_ROUTES[key];
    renderDashboardLayout(app, key, session);
    bindDashboardLayout(app, session);
    const content = $('#dash-content');
    setTitle(pageModule.title);
    pageModule.render(content, { session, route, rerender: render });
    return;
  }

  // Public site
  const resolver = PUBLIC_ROUTES[key];
  renderPublicLayout(app, key);
  const main = $('#public-main');
  if (!resolver) {
    const nf = renderNotFound(false);
    main.innerHTML = nf.html;
    setTitle(nf.title);
    return;
  }
  const page = resolver();
  setTitle(page.title);
  page.render(main, { route, navigate: (r) => (location.hash = '#/' + r) });
  window.scrollTo({ top: 0, behavior: 'instant' });
}

window.addEventListener('hashchange', render);
document.addEventListener('click', (e) => {
  if (e.target.closest('[data-theme-toggle]')) {
    toggleTheme();
    render();
  }
});

seedDemoData();
applyTheme(store.get('theme', 'light'));
if (!location.hash) location.hash = '#/home';
render();