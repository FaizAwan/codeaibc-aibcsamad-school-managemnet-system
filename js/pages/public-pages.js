/* ==========================================================
   Extra public-site pages. Each export is a page object with
   { title, render(el, ctx) } - the same shape the router uses.
   ========================================================== */

const initialsOf = (name = '') =>
  name.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('') || 'BA';

const escape = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

function pageHero(eyebrow, title, text) {
  return `
    <section class="page-hero">
      <div class="container">
        <span class="eyebrow">${escape(eyebrow)}</span>
        <h1>${escape(title)}</h1>
        <p>${escape(text)}</p>
      </div>
    </section>`;
}

/* ---------- About ---------- */
export const AboutPage = {
  title: 'About us',
  render(el) {
    const milestones = [
      ['1999', 'Brightfield opens its doors', 'Twelve students and four teachers in a single building.'],
      ['2008', 'Science and robotics labs', 'Hands-on learning becomes a core part of every program.'],
      ['2016', 'Performing arts centre', 'A 300-seat hall for music, drama and dance.'],
      ['2024', 'Campus-wide digital learning', 'Every classroom connected, every student supported.'],
    ];
    el.innerHTML = `
      ${pageHero('Our story', 'About Brightfield Academy', 'For more than 25 years we have helped children grow into curious, capable and kind young people.')}
      <section class="container section page-body">
        <div class="grid grid-2">
          <div class="card">
            <h2>Our mission</h2>
            <p>We provide a safe, challenging and joyful environment where every learner can discover their strengths.</p>
            <p>Our values are curiosity, integrity, respect and courage. They guide every lesson, every club and every conversation.</p>
          </div>
          <div class="card">
            <h2>Our journey</h2>
            <div class="timeline">
              ${milestones.map(([year, title, text]) => `
                <div class="timeline-item">
                  <span class="badge badge-info">${escape(year)}</span>
                  <h4>${escape(title)}</h4>
                  <p class="muted">${escape(text)}</p>
                </div>`).join('')}
            </div>
          </div>
        </div>
      </section>`;
  },
};

/* ---------- Principal's message ---------- */
export const PrincipalPage = {
  title: "Principal's message",
  render(el) {
    el.innerHTML = `
      ${pageHero('Leadership', "Principal's message", 'A word from our head of school.')}
      <section class="container section page-body">
        <div class="card profile-header">
          <div class="avatar avatar-lg">AO</div>
          <div>
            <h2>Amara Okafor</h2>
            <p class="muted">Principal, Brightfield Academy</p>
          </div>
        </div>
        <div class="card" style="margin-top:20px">
          <p>Dear families, welcome to Brightfield. Education is more than memorising facts; it is about learning how to think, how to collaborate and how to care for others.</p>
          <p>Our teachers know every child by name. They challenge students to aim high while giving them the support to get there, and they celebrate effort as much as achievement.</p>
          <p>I invite you to visit our campus, meet our team and see for yourself the community we are building together.</p>
          <p><em>With warm regards, Amara Okafor</em></p>
        </div>
      </section>`;
  },
};

/* ---------- Facilities ---------- */
export const FacilitiesPage = {
  title: 'Facilities',
  render(el) {
    const facilities = [
      ['🔬', 'Science labs', 'Four fully equipped labs for physics, chemistry and biology.'],
      ['📚', 'Library', 'Over 20,000 titles, quiet study zones and a digital catalogue.'],
      ['🎨', 'Art studios', 'Painting, ceramics and digital design spaces with natural light.'],
      ['🎵', 'Music rooms', 'Soundproofed practice rooms and a 300-seat performing arts hall.'],
      ['⚽', 'Sports fields', 'Football, athletics track, two gyms and an indoor pool.'],
      ['🤖', 'Makerspace', 'Robotics kits, 3D printers and a coding lab for every age.'],
    ];
    el.innerHTML = `
      ${pageHero('Campus', 'Facilities', 'Modern spaces designed to inspire learning in every subject.')}
      <section class="container section page-body">
        <div class="grid grid-3">
          ${facilities.map(([icon, title, text]) => `
            <article class="card feature-card">
              <div class="feature-icon">${icon}</div>
              <h3>${escape(title)}</h3>
              <p>${escape(text)}</p>
            </article>`).join('')}
        </div>
      </section>`;
  },
};

/* ---------- Events ---------- */
const EVENTS = [
  { id: 1, title: 'Spring open day', date: '2025-04-12', place: 'Main hall', category: 'Admissions' },
  { id: 2, title: 'Science fair', date: '2025-04-24', place: 'Science wing', category: 'Academics' },
  { id: 3, title: 'Spring concert', date: '2025-05-08', place: 'Performing arts hall', category: 'Arts' },
  { id: 4, title: 'Inter-school athletics', date: '2025-05-17', place: 'Sports fields', category: 'Sports' },
  { id: 5, title: 'Parent-teacher evening', date: '2025-06-03', place: 'Classrooms', category: 'Academics' },
];

export const EventsPage = {
  title: 'Events',
  render(el) {
    const categories = ['All', ...new Set(EVENTS.map((e) => e.category))];
    let active = 'All';

    const draw = () => {
      const list = EVENTS.filter((e) => active === 'All' || e.category === active);
      el.querySelector('#event-list').innerHTML = list.length
        ? list.map((e) => {
            const d = new Date(e.date + 'T00:00:00');
            return `
              <article class="card list-event">
                <div class="event-date">
                  <strong>${d.getDate()}</strong>
                  <span>${d.toLocaleString('en', { month: 'short' })}</span>
                </div>
                <div class="event-body">
                  <h3>${escape(e.title)}</h3>
                  <p class="muted">${escape(e.place)}</p>
                </div>
                <span class="badge badge-info">${escape(e.category)}</span>
              </article>`;
          }).join('')
        : '<p class="muted">No events in this category.</p>';
    };

    el.innerHTML = `
      ${pageHero('Calendar', 'Upcoming events', 'Mark your diary. There is always something happening at Brightfield.')}
      <section class="container section page-body">
        <div class="card">
          <div class="chip-select" id="event-filters" style="margin-bottom:16px">
            ${categories.map((c) => `<button class="btn btn-sm ${c === active ? 'btn-primary' : 'btn-outline'}" data-cat="${escape(c)}">${escape(c)}</button>`).join('')}
          </div>
          <div id="event-list" class="events-stack"></div>
        </div>
      </section>`;

    el.querySelector('#event-filters').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-cat]');
      if (!btn) return;
      active = btn.dataset.cat;
      el.querySelectorAll('[data-cat]').forEach((b) => {
        const on = b.dataset.cat === active;
        b.classList.toggle('btn-primary', on);
        b.classList.toggle('btn-outline', !on);
      });
      draw();
    });
    draw();
  },
};

/* ---------- Gallery ---------- */
export const GalleryPage = {
  title: 'Gallery',
  render(el) {
    const items = [
      ['Science fair', 'Academics'], ['Sports day', 'Sports'], ['Music recital', 'Arts'],
      ['Art studio', 'Arts'], ['Graduation', 'Community'], ['Library', 'Campus'],
    ];
    let filter = 'All';
    const draw = () => {
      el.querySelector('#gallery-grid').innerHTML = items
        .filter(([, cat]) => filter === 'All' || cat === filter)
        .map(([title]) => `<div class="gallery-item"><span>${escape(title)}</span></div>`)
        .join('');
    };
    el.innerHTML = `
      ${pageHero('Life at Brightfield', 'Gallery', 'Moments from our classrooms, fields and stages.')}
      <section class="container section page-body">
        <div class="chip-select" id="gallery-filters" style="margin-bottom:16px">
          ${['All', 'Academics', 'Sports', 'Arts', 'Community', 'Campus'].map((c) => `<button class="btn btn-sm btn-outline" data-f="${c}">${c}</button>`).join('')}
        </div>
        <div class="gallery" id="gallery-grid"></div>
      </section>`;
    el.querySelector('#gallery-filters').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-f]');
      if (!btn) return;
      filter = btn.dataset.f;
      draw();
    });
    draw();
  },
};

/* ---------- Teachers ---------- */
export const TeachersPage = {
  title: 'Teachers',
  render(el) {
    const teachers = [
      { name: 'David Mensah', subject: 'Mathematics', bio: '15 years teaching maths from middle school to advanced placement.' },
      { name: 'Priya Shah', subject: 'Science', bio: 'Chemist and mentor who leads our science fair and robotics club.' },
      { name: 'Tom Walsh', subject: 'English', bio: 'Literature specialist and drama coach with a love of storytelling.' },
      { name: 'Aiko Sato', subject: 'Arts', bio: 'Painter and ceramicist who runs our after-school studio.' },
    ];
    el.innerHTML = `
      ${pageHero('Our people', 'Meet our teachers', 'Experienced educators who know every learner by name.')}
      <section class="container section page-body">
        <div class="grid grid-2">
          ${teachers.map((t) => `
            <article class="card teacher-card">
              <div class="avatar">${initialsOf(t.name)}</div>
              <h3>${escape(t.name)}</h3>
              <small>${escape(t.subject)}</small>
              <p class="muted" style="margin-top:10px">${escape(t.bio)}</p>
            </article>`).join('')}
        </div>
      </section>`;
  },
};

/* ---------- FAQ ---------- */
export const FaqPage = {
  title: 'Frequently asked questions',
  render(el) {
    const faqs = [
      ['What ages do you accept?', 'We welcome students from Grade 1 through Grade 12.'],
      ['How do I apply?', 'Start an application online from the Admissions page. Our team replies within two working days.'],
      ['Do you offer transport?', 'Yes. We run 12 bus routes covering the city. Ask the office for your nearest stop.'],
      ['What are the school fees?', 'Fees depend on the grade. Request the full fee schedule from the admissions team.'],
      ['Can I book a campus tour?', 'Of course. Tours run every weekday morning and during our spring open day.'],
    ];
    el.innerHTML = `
      ${pageHero('Help centre', 'Frequently asked questions', 'Quick answers to the questions families ask most.')}
      <section class="container section page-body">
        <div class="card faq">
          ${faqs.map(([q, a]) => `<details><summary>${escape(q)}</summary><p>${escape(a)}</p></details>`).join('')}
        </div>
      </section>`;
  },
};