/* WASEL — admin panel (hidden, password 1022) */
import { db, save, money, num, fmtDate, timeAgo, STATUS, STATUS_ORDER, REQUEST_TYPES, EXTRAS, uid, resetDemo, estimatePrice } from '../store.js';
import { icon, esc, stars, statusBadge, modal, toast, confirmDialog, downloadJSON, logoMark } from '../ui.js';

const SESSION_KEY = 'wasel_admin_ok';
let tab = 'overview';

export const adminPage = {
  html() {
    if (sessionStorage.getItem(SESSION_KEY) !== '1') return gateHtml();
    return shellHtml();
  },
  mount() {
    if (sessionStorage.getItem(SESSION_KEY) !== '1') return bindGate();
    bindShell();
  }
};

/* ---------------- gate ---------------- */
function gateHtml() {
  const d = db();
  return `<div style="min-height:100vh;display:flex;flex-direction:column">
    <header class="site-header"><div class="wrap header-in">
      <a href="#/" class="brand">${logoMark(40)}<span class="brand__txt"><span class="brand__ar">${esc(d.settings.brandAr)}</span><span class="brand__en">${esc(d.settings.brandEn)}</span></span></a>
      <div class="header-cta"><a href="#/" class="btn btn--ghost btn--sm">${icon('arrowL', 15)} رجوع للموقع</a></div>
    </div></header>
    <div class="gate">
      <div class="gate__card">
        <div style="width:62px;height:62px;border-radius:18px;background:var(--orange-soft);border:1px solid rgba(244,122,39,.35);display:grid;place-items:center;margin:0 auto 16px;color:var(--orange-2)">${icon('lock', 28)}</div>
        <h2 class="h-sub" style="margin-bottom:6px">لوحة الإدارة</h2>
        <p class="tiny muted" style="margin:0">أدخل كلمة المرور للدخول إلى إدارة الموقع</p>
        <div class="pin" id="pinBox">
          ${[0,1,2,3].map(i => `<input inputmode="numeric" maxlength="1" data-pin="${i}" aria-label="رقم ${i+1}" />`).join('')}
        </div>
        <div class="tiny" id="pinErr" style="color:#FF9A92;height:18px;margin-top:6px"></div>
        <button class="btn btn--primary btn--block" id="pinGo" style="margin-top:10px">دخول</button>
        <p class="tiny muted" style="margin:16px 0 0">هذه الصفحة مخصصة لإدارة واصِل فقط.</p>
      </div>
    </div>
  </div>`;
}

function bindGate() {
  const inputs = [...document.querySelectorAll('[data-pin]')];
  const err = document.getElementById('pinErr');
  inputs[0]?.focus();
  inputs.forEach((inp, i) => {
    inp.oninput = () => {
      inp.value = inp.value.replace(/\D/g, '').slice(0, 1);
      if (inp.value && i < 3) inputs[i + 1].focus();
      if (inputs.every(x => x.value)) tryLogin();
    };
    inp.onkeydown = e => {
      if (e.key === 'Backspace' && !inp.value && i > 0) inputs[i - 1].focus();
      if (e.key === 'Enter') tryLogin();
    };
  });
  function tryLogin() {
    const code = inputs.map(x => x.value).join('');
    if (code === String(db().settings.adminPassword)) {
      sessionStorage.setItem(SESSION_KEY, '1');
      toast('أهلًا بك في لوحة الإدارة', 'ok');
      location.reload();
    } else {
      err.textContent = 'كلمة المرور غلط — جرّب تاني';
      inputs.forEach(x => x.value = '');
      inputs[0].focus();
    }
  }
  document.getElementById('pinGo').onclick = tryLogin;
}

/* ---------------- shell ---------------- */
function shellHtml() {
  const d = db();
  const items = [
    ['overview', 'نظرة عامة', 'dash'],
    ['content', 'محتوى الموقع', 'edit'],
    ['services', 'الخدمات', 'box'],
    ['companies', 'شركات النقل', 'truck'],
    ['requests', 'الطلبات', 'list'],
    ['reviews', 'التقييمات', 'star'],
    ['faqs', 'الأسئلة الشائعة', 'quote'],
    ['settings', 'الإعدادات', 'settings']
  ];
  return `<div class="admin-top">
    <div class="wrap header-in" style="height:66px">
      <div class="brand">${logoMark(38)}<span class="brand__txt"><span class="brand__ar">${esc(d.settings.brandAr)}</span><span class="brand__en">ADMIN PANEL</span></span></div>
      <div class="header-cta">
        <a href="#/" class="btn btn--ghost btn--sm">${icon('eye', 15)} عرض الموقع</a>
        <button class="btn btn--danger btn--sm" id="logoutBtn">${icon('logout', 15)} خروج</button>
      </div>
    </div>
  </div>
  <div class="wrap">
    <div class="admin-shell">
      <aside class="admin-side">
        ${items.map(([id, label, ic]) => `<button data-tab="${id}" class="${tab === id ? 'on' : ''}">${icon(ic, 18)} ${label}</button>`).join('')}
      </aside>
      <main class="admin-main" id="adminMain"></main>
    </div>
  </div>`;
}

function bindShell() {
  document.getElementById('logoutBtn').onclick = () => { sessionStorage.removeItem(SESSION_KEY); location.reload(); };
  document.querySelectorAll('.admin-side [data-tab]').forEach(b => b.onclick = () => {
    tab = b.dataset.tab;
    document.querySelectorAll('.admin-side [data-tab]').forEach(x => x.classList.toggle('on', x === b));
    paint();
  });
  paint();
}

function paint() {
  const main = document.getElementById('adminMain');
  if (!main) return;
  const map = {
    overview: renderOverview, content: renderContent, services: renderServices,
    companies: renderCompanies, requests: renderRequests, reviews: renderReviews,
    faqs: renderFaqs, settings: renderSettings
  };
  main.innerHTML = map[tab]();
  bindPanel(tab);
}

/* ---------------- overview ---------------- */
function renderOverview() {
  const d = db();
  const total = d.requests.length;
  const active = d.requests.filter(r => !['delivered','rated','cancelled'].includes(r.status)).length;
  const revenue = d.requests.filter(r => r.booking && ['delivered','rated'].includes(r.status)).reduce((s, r) => s + r.booking.price, 0);
  const pipeline = d.requests.filter(r => r.booking && !['delivered','rated','cancelled'].includes(r.status)).reduce((s, r) => s + r.booking.price, 0);
  const avgRating = (d.reviews.reduce((s, r) => s + r.rating, 0) / (d.reviews.length || 1)).toFixed(1);
  return `
    <div class="row row--between" style="margin-bottom:18px"><h2 class="h-sub" style="margin:0">نظرة عامة</h2><span class="tiny muted">آخر تحديث ${fmtDate(new Date().toISOString(), true)}</span></div>
    <div class="kpi">
      <div class="kpi__c"><div class="kpi__v num">${total}</div><div class="kpi__l">إجمالي الطلبات</div><div class="kpi__d">+${d.requests.filter(r => Date.now() - new Date(r.createdAt) < 86400000).length} اليوم</div></div>
      <div class="kpi__c"><div class="kpi__v num">${active}</div><div class="kpi__l">طلبات نشطة</div></div>
      <div class="kpi__c"><div class="kpi__v num">${money(revenue)}</div><div class="kpi__l">إيراد مكتمل</div><div class="kpi__d">${money(pipeline)} قيد التنفيذ</div></div>
      <div class="kpi__c"><div class="kpi__v num">${avgRating}</div><div class="kpi__l">متوسط التقييم</div></div>
    </div>
    <div class="grid g-2" style="align-items:start">
      <div class="card">
        <div class="row row--between" style="margin-bottom:12px"><h3 style="margin:0;font-size:16px">أحدث الطلبات</h3><button class="link-btn tiny" data-goto="requests">الكل</button></div>
        ${d.requests.slice(0, 5).map(r => `<div class="row row--between" style="padding:10px 0;border-bottom:1px solid rgba(255,255,255,.06)">
          <div><b style="font-size:13.5px">${esc(r.code)}</b><div class="tiny muted">${esc(r.pickup.city)} ← ${esc(r.drop.city)}</div></div>
          <div style="text-align:end">${statusBadge(r.status)}<div class="tiny muted">${timeAgo(r.createdAt)}</div></div>
        </div>`).join('') || '<div class="tiny muted">مفيش طلبات</div>'}
      </div>
      <div class="card">
        <div class="row row--between" style="margin-bottom:12px"><h3 style="margin:0;font-size:16px">أحدث التقييمات</h3><button class="link-btn tiny" data-goto="reviews">الكل</button></div>
        ${d.reviews.slice(0, 4).map(r => `<div style="padding:10px 0;border-bottom:1px solid rgba(255,255,255,.06)">
          <div class="row row--between"><b style="font-size:13.5px">${esc(r.name)}</b>${stars(r.rating, 12)}</div>
          <div class="tiny muted" style="margin-top:2px">${esc(r.text.slice(0, 80))}…</div>
        </div>`).join('')}
      </div>
    </div>
    <div class="grid g-3" style="margin-top:18px">
      <div class="card"><div class="tiny muted">شركات النقل</div><div class="num" style="font-size:24px;font-weight:800">${d.companies.length}</div><div class="tiny muted">${d.companies.filter(c=>c.verified).length} موثقة</div></div>
      <div class="card"><div class="tiny muted">الخدمات المعروضة</div><div class="num" style="font-size:24px;font-weight:800">${d.services.length}</div></div>
      <div class="card"><div class="tiny muted">عروض الأسعار المقدمة</div><div class="num" style="font-size:24px;font-weight:800">${d.requests.reduce((s,r)=>s+r.quotes.length,0)}</div></div>
    </div>`;
}

/* ---------------- content ---------------- */
function renderContent() {
  const s = db().settings;
  return `
    <h2 class="h-sub" style="margin:0 0 18px">محتوى الموقع</h2>
    <form id="contentForm" class="stack">
      <div class="card">
        <h3 style="font-size:16px;margin-bottom:14px">${icon('edit', 17)} القسم الرئيسي (Hero)</h3>
        <div class="field"><label>الشريط الصغير فوق العنوان</label><input class="input" name="heroBadge" value="${esc(s.heroBadge)}" /></div>
        <div class="field"><label>العنوان الرئيسي</label><input class="input" name="heroTitle" value="${esc(s.heroTitle)}" /></div>
        <div class="field"><label>الوصف</label><textarea class="textarea" name="heroSubtitle">${esc(s.heroSubtitle)}</textarea></div>
        <div class="form-row">
          <div class="field"><label>صورة الهيرو</label>
            <div class="row"><img src="${esc(s.heroImage)}" alt="" style="width:120px;height:70px;object-fit:cover;border-radius:10px;border:1px solid var(--line)" />
              <label class="btn btn--ghost btn--sm">${icon('image', 15)} تغيير<input type="file" id="heroImgIn" accept="image/*" hidden /></label></div>
          </div>
          <div class="field"><label>خلفية الموقع بالكامل</label>
            <div class="row"><img src="${esc(s.bgImage)}" alt="" style="width:120px;height:70px;object-fit:cover;border-radius:10px;border:1px solid var(--line)" />
              <label class="btn btn--ghost btn--sm">${icon('image', 15)} تغيير<input type="file" id="bgImgIn" accept="image/*" hidden /></label></div>
          </div>
        </div>
      </div>

      <div class="card">
        <h3 style="font-size:16px;margin-bottom:14px">${icon('users', 17)} من نحن</h3>
        <div class="field"><label>عنوان القسم</label><input class="input" name="aboutTitle" value="${esc(s.aboutTitle)}" /></div>
        <div class="field"><label>النص</label><textarea class="textarea" name="aboutText" style="min-height:120px">${esc(s.aboutText)}</textarea></div>
        <div class="field"><label>النقاط (سطر لكل نقطة)</label><textarea class="textarea" name="aboutPoints">${esc((s.aboutPoints || []).join('\n'))}</textarea></div>
      </div>

      <div class="card">
        <h3 style="font-size:16px;margin-bottom:14px">${icon('chart', 17)} أرقام وإحصاءات</h3>
        <div class="form-row form-row--3">
          ${s.stats.map((st, i) => `<div class="card card--flat" style="padding:12px">
            <div class="field" style="margin-bottom:8px"><label>الرقم ${i+1}</label><input class="input" name="stat_v_${i}" value="${esc(st.v)}" /></div>
            <div class="field" style="margin:0"><label>الوصف</label><input class="input" name="stat_l_${i}" value="${esc(st.l)}" /></div>
          </div>`).join('')}
        </div>
      </div>

      <div class="card">
        <h3 style="font-size:16px;margin-bottom:14px">${icon('phone', 17)} بيانات التواصل</h3>
        <div class="form-row">
          <div class="field"><label>التليفون</label><input class="input" name="phone" value="${esc(s.phone)}" /></div>
          <div class="field"><label>واتساب (بصيغة دولية)</label><input class="input" name="whatsapp" value="${esc(s.whatsapp)}" /></div>
        </div>
        <div class="form-row">
          <div class="field"><label>البريد</label><input class="input" name="email" value="${esc(s.email)}" /></div>
          <div class="field"><label>مواعيد العمل</label><input class="input" name="workHours" value="${esc(s.workHours)}" /></div>
        </div>
        <div class="field"><label>العنوان</label><input class="input" name="address" value="${esc(s.address)}" /></div>
        <div class="field"><label>الوصف المختصر (Tagline)</label><input class="input" name="tagline" value="${esc(s.tagline)}" /></div>
      </div>

      <div class="row row--end"><button class="btn btn--primary" type="submit">${icon('check', 17)} حفظ التغييرات</button></div>
    </form>`;
}

/* ---------------- services ---------------- */
function renderServices() {
  const d = db();
  return `
    <div class="row row--between" style="margin-bottom:18px"><h2 class="h-sub" style="margin:0">الخدمات</h2>
      <button class="btn btn--primary btn--sm" data-add="service">${icon('plus', 15)} خدمة جديدة</button></div>
    <div class="stack">
      ${d.services.map(sv => `<div class="card">
        <div class="row row--between" style="flex-wrap:wrap;gap:12px">
          <div class="row" style="gap:12px"><div class="svc__icon" style="margin:0;width:42px;height:42px">${icon(sv.icon, 20)}</div>
            <div><b style="font-size:15px">${esc(sv.title)}</b><div class="tiny muted">${esc(sv.desc)}</div></div></div>
          <div class="row" style="gap:12px"><span class="num" style="color:var(--orange-2);font-weight:700">${money(sv.priceFrom)}</span>
            <button class="btn btn--sm btn--ghost" data-edit="service" data-id="${sv.id}">${icon('edit', 14)}</button>
            <button class="btn btn--sm btn--danger" data-del="service" data-id="${sv.id}">${icon('trash', 14)}</button></div>
        </div>
        <div class="tiny muted" style="margin-top:8px">${(sv.features || []).join(' · ')}</div>
      </div>`).join('')}
    </div>`;
}

/* ---------------- companies ---------------- */
function renderCompanies() {
  const d = db();
  return `
    <div class="row row--between" style="margin-bottom:18px"><h2 class="h-sub" style="margin:0">شركات النقل</h2>
      <button class="btn btn--primary btn--sm" data-add="company">${icon('plus', 15)} شركة جديدة</button></div>
    <div class="table-wrap"><table>
      <thead><tr><th>الشركة</th><th>التقييم</th><th>الرحلات</th><th>الأسطول</th><th>التوثيق</th><th>الحالة</th><th></th></tr></thead>
      <tbody>${d.companies.map(c => `<tr>
        <td><div class="row" style="gap:9px"><span class="co__logo" style="width:30px;height:30px;font-size:13px;background:${c.color}">${esc(c.short)}</span><b style="font-size:13.5px">${esc(c.name)}</b></div></td>
        <td class="num">${c.rating} ${stars(c.rating, 11)}</td>
        <td class="num">${num(c.trips)}</td>
        <td class="tiny">${c.vehicles.map(id => d.vehicles.find(v=>v.id===id)?.name).filter(Boolean).join(' · ')}</td>
        <td><button class="pill ${c.verified ? 'pill--green' : 'pill--amber'} tiny" data-toggle="verified" data-id="${c.id}">${c.verified ? 'موثقة' : 'قيد المراجعة'}</button></td>
        <td><button class="pill ${c.active ? 'pill--green' : 'pill--red'} tiny" data-toggle="active" data-id="${c.id}">${c.active ? 'ظاهرة' : 'مخفية'}</button></td>
        <td><div class="row" style="gap:6px"><button class="btn btn--sm btn--ghost" data-edit="company" data-id="${c.id}">${icon('edit', 13)}</button>
          <button class="btn btn--sm btn--danger" data-del="company" data-id="${c.id}">${icon('trash', 13)}</button></div></td>
      </tr>`).join('')}</tbody>
    </table></div>`;
}

/* ---------------- requests ---------------- */
function renderRequests() {
  const d = db();
  const counts = {};
  d.requests.forEach(r => counts[r.status] = (counts[r.status] || 0) + 1);
  return `
    <div class="row row--between" style="margin-bottom:14px"><h2 class="h-sub" style="margin:0">الطلبات</h2><span class="tiny muted">${d.requests.length} طلب</span></div>
    <div class="chip-row" style="margin-bottom:16px">
      <button class="chip on" data-filter="all">الكل (${d.requests.length})</button>
      ${Object.keys(STATUS).filter(s => counts[s]).map(s => `<button class="chip" data-filter="${s}">${STATUS[s].ar} (${counts[s]})</button>`).join('')}
    </div>
    <div class="table-wrap"><table>
      <thead><tr><th>الكود</th><th>المسار</th><th>العميل</th><th>السعر</th><th>الحالة</th><th>التاريخ</th><th></th></tr></thead>
      <tbody id="reqBody">${reqRows(d.requests)}</tbody>
    </table></div>`;
}
function reqRows(list) {
  if (!list.length) return `<tr><td colspan="7" class="center muted tiny" style="padding:26px">مفيش طلبات</td></tr>`;
  return list.map(r => `<tr data-status="${r.status}">
    <td><b style="font-size:13px">${esc(r.code)}</b></td>
    <td>${esc(r.pickup.city)} ← ${esc(r.drop.city)}<div class="tiny muted">${r.distance} كم</div></td>
    <td class="tiny">${esc(r.customer?.name || '—')}<div class="muted">${esc(r.customer?.phone || '')}</div></td>
    <td class="num">${r.booking ? money(r.booking.price) : '—'}</td>
    <td>${statusBadge(r.status)}</td>
    <td class="tiny muted">${fmtDate(r.createdAt)}</td>
    <td><div class="row" style="gap:6px">
      <button class="btn btn--sm btn--ghost" data-view="${r.id}">${icon('eye', 13)}</button>
      <button class="btn btn--sm btn--danger" data-delreq="${r.id}">${icon('trash', 13)}</button>
    </div></td>
  </tr>`).join('');
}

/* ---------------- reviews ---------------- */
function renderReviews() {
  const d = db();
  return `<div class="row row--between" style="margin-bottom:18px"><h2 class="h-sub" style="margin:0">التقييمات</h2>
    <span class="tiny muted">${d.reviews.filter(r=>r.approved).length} ظاهر · ${d.reviews.filter(r=>!r.approved).length} مخفي</span></div>
    <div class="stack">${d.reviews.map(r => `<div class="card">
      <div class="row row--between" style="flex-wrap:wrap;gap:10px">
        <div class="row" style="gap:10px"><div class="avatar" style="width:36px;height:36px;font-size:13px">${esc(r.name.charAt(0))}</div>
          <div><b style="font-size:14px">${esc(r.name)}</b><div class="tiny muted">${stars(r.rating, 12)} · ${fmtDate(r.date)}</div></div></div>
        <div class="row" style="gap:6px">
          <button class="pill ${r.approved ? 'pill--green' : 'pill--amber'} tiny" data-approve="${r.id}">${r.approved ? 'ظاهر' : 'مخفي'}</button>
          <button class="btn btn--sm btn--danger" data-delreview="${r.id}">${icon('trash', 13)}</button>
        </div>
      </div>
      <p class="small" style="margin:10px 0 0;color:#C6D4E4">"${esc(r.text)}"</p>
    </div>`).join('')}</div>`;
}

/* ---------------- faqs ---------------- */
function renderFaqs() {
  const d = db();
  return `<div class="row row--between" style="margin-bottom:18px"><h2 class="h-sub" style="margin:0">الأسئلة الشائعة</h2>
    <button class="btn btn--primary btn--sm" data-add="faq">${icon('plus', 15)} سؤال جديد</button></div>
    <div class="stack">${d.faqs.map(f => `<div class="card">
      <div class="row row--between" style="gap:12px;align-items:flex-start">
        <div style="min-width:0"><b style="font-size:14.5px">${esc(f.q)}</b><p class="tiny muted" style="margin:6px 0 0">${esc(f.a)}</p></div>
        <div class="row" style="gap:6px;flex-shrink:0"><button class="btn btn--sm btn--ghost" data-edit="faq" data-id="${f.id}">${icon('edit', 13)}</button>
          <button class="btn btn--sm btn--danger" data-del="faq" data-id="${f.id}">${icon('trash', 13)}</button></div>
      </div>
    </div>`).join('')}</div>`;
}

/* ---------------- settings ---------------- */
function renderSettings() {
  const s = db().settings;
  return `<h2 class="h-sub" style="margin:0 0 18px">الإعدادات</h2>
    <div class="stack">
      <form class="card" id="passForm">
        <h3 style="font-size:16px;margin-bottom:14px">${icon('lock', 17)} كلمة مرور اللوحة</h3>
        <div class="form-row">
          <div class="field"><label>كلمة المرور الحالية</label><input class="input" type="password" name="cur" inputmode="numeric" /></div>
          <div class="field"><label>كلمة المرور الجديدة</label><input class="input" type="password" name="next" inputmode="numeric" /></div>
        </div>
        <button class="btn btn--primary" type="submit">تغيير كلمة المرور</button>
        <p class="tiny muted" style="margin:10px 0 0">الافتراضية: 1022 — الصفحة مش مربوطة بأي رابط ظاهر، الدخول من <code>#/admin</code> أو 5 ضغطات على اسم واصِل في الفوتر.</p>
      </form>
      <div class="card">
        <h3 style="font-size:16px;margin-bottom:14px">${icon('download', 17)} النسخ الاحتياطي</h3>
        <div class="row">
          <button class="btn btn--ghost" id="exportBtn">${icon('download', 15)} تصدير بيانات الموقع (JSON)</button>
          <label class="btn btn--ghost">${icon('image', 15)} استيراد<input type="file" id="importIn" accept="application/json" hidden /></label>
        </div>
        <p class="tiny muted" style="margin:10px 0 0">البيانات محفوظة في متصفحك. التصدير بيحفظ نسخة تقدر ترجعها في أي وقت.</p>
      </div>
      <div class="card" style="border-color:rgba(228,87,76,.3)">
        <h3 style="font-size:16px;margin-bottom:10px;color:#FF9A92">${icon('refresh', 17)} إعادة تعيين البيانات</h3>
        <p class="tiny muted">بيرجّع الموقع لحالته الأصلية (بيانات تجريبية) ويمسح كل التعديلات والطلبات.</p>
        <button class="btn btn--danger" id="resetBtn">إعادة تعيين</button>
      </div>
    </div>`;
}

/* ---------------- panel bindings ---------------- */
function bindPanel(tab) {
  const main = document.getElementById('adminMain');
  if (!main) return;

  main.querySelectorAll('[data-goto]').forEach(b => b.onclick = () => { tab = b.dataset.goto; document.querySelectorAll('.admin-side [data-tab]').forEach(x => x.classList.toggle('on', x.dataset.tab === tab)); paint(); });

  /* ---- content ---- */
  const cf = document.getElementById('contentForm');
  if (cf) {
    cf.onsubmit = e => {
      e.preventDefault();
      const f = new FormData(cf), d = db(), s = d.settings;
      ['heroBadge','heroTitle','heroSubtitle','aboutTitle','aboutText','phone','whatsapp','email','workHours','address','tagline']
        .forEach(k => s[k] = String(f.get(k) || '').trim());
      s.aboutPoints = String(f.get('aboutPoints') || '').split('\n').map(x => x.trim()).filter(Boolean);
      s.stats = s.stats.map((st, i) => ({ v: String(f.get('stat_v_' + i) || st.v), l: String(f.get('stat_l_' + i) || st.l) }));
      save();
      window.dispatchEvent(new Event('wasel:settings'));
      toast('تم حفظ محتوى الموقع — التغيير ظاهر على الموقع فورًا', 'ok');
    };
    document.getElementById('heroImgIn').onchange = e => pickImage(e.target.files[0], src => { db().settings.heroImage = src; save(); window.dispatchEvent(new Event('wasel:settings')); toast('تم تغيير صورة الهيرو', 'ok'); paint(); });
    document.getElementById('bgImgIn').onchange = e => pickImage(e.target.files[0], src => { db().settings.bgImage = src; save(); window.dispatchEvent(new Event('wasel:settings')); toast('تم تغيير خلفية الموقع', 'ok'); paint(); });
  }

  /* ---- generic add ---- */
  main.querySelectorAll('[data-add]').forEach(b => b.onclick = () => {
    const kind = b.dataset.add;
    if (kind === 'service') editService(null);
    if (kind === 'company') editCompany(null);
    if (kind === 'faq') editFaq(null);
  });
  main.querySelectorAll('[data-edit]').forEach(b => b.onclick = () => {
    const d = db();
    if (b.dataset.edit === 'service') editService(d.services.find(x => x.id === b.dataset.id));
    if (b.dataset.edit === 'company') editCompany(d.companies.find(x => x.id === b.dataset.id));
    if (b.dataset.edit === 'faq') editFaq(d.faqs.find(x => x.id === b.dataset.id));
  });
  main.querySelectorAll('[data-del]').forEach(b => b.onclick = () => {
    const d = db(), kind = b.dataset.del, id = b.dataset.id;
    confirmDialog('متأكد إنك عايز تحذف العنصر ده؟', () => {
      if (kind === 'service') d.services = d.services.filter(x => x.id !== id);
      if (kind === 'company') d.companies = d.companies.filter(x => x.id !== id);
      if (kind === 'faq') d.faqs = d.faqs.filter(x => x.id !== id);
      save(); toast('تم الحذف'); paint();
    });
  });

  /* ---- company toggles ---- */
  main.querySelectorAll('[data-toggle]').forEach(b => b.onclick = () => {
    const c = db().companies.find(x => x.id === b.dataset.id);
    if (!c) return;
    if (b.dataset.toggle === 'verified') c.verified = !c.verified;
    if (b.dataset.toggle === 'active') c.active = !c.active;
    save(); paint();
  });

  /* ---- requests ---- */
  main.querySelectorAll('[data-filter]').forEach(b => b.onclick = () => {
    main.querySelectorAll('[data-filter]').forEach(x => x.classList.toggle('on', x === b));
    const f = b.dataset.filter;
    main.querySelectorAll('#reqBody tr').forEach(tr => tr.style.display = (f === 'all' || tr.dataset.status === f) ? '' : 'none');
  });
  main.querySelectorAll('[data-view]').forEach(b => b.onclick = () => viewRequest(b.dataset.view));
  main.querySelectorAll('[data-delreq]').forEach(b => b.onclick = () => {
    confirmDialog('حذف الطلب نهائيًا؟', () => {
      const d = db(); d.requests = d.requests.filter(r => r.id !== b.dataset.delreq); save(); toast('تم حذف الطلب'); paint();
    });
  });

  /* ---- reviews ---- */
  main.querySelectorAll('[data-approve]').forEach(b => b.onclick = () => {
    const r = db().reviews.find(x => x.id === b.dataset.approve); r.approved = !r.approved; save(); paint();
  });
  main.querySelectorAll('[data-delreview]').forEach(b => b.onclick = () => {
    confirmDialog('حذف التقييم؟', () => { const d = db(); d.reviews = d.reviews.filter(x => x.id !== b.dataset.delreview); save(); paint(); });
  });

  /* ---- settings ---- */
  const pf = document.getElementById('passForm');
  if (pf) pf.onsubmit = e => {
    e.preventDefault();
    const f = new FormData(pf), s = db().settings;
    if (String(f.get('cur')) !== String(s.adminPassword)) { toast('كلمة المرور الحالية غلط', 'err'); return; }
    const next = String(f.get('next') || '').trim();
    if (next.length < 3) { toast('كلمة المرور الجديدة قصيرة', 'err'); return; }
    s.adminPassword = next; save(); pf.reset(); toast('تم تغيير كلمة المرور', 'ok');
  };
  document.getElementById('exportBtn')?.addEventListener('click', () => downloadJSON(`wasel-backup-${new Date().toISOString().slice(0,10)}.json`, db()));
  document.getElementById('importIn')?.addEventListener('change', e => {
    const f = e.target.files[0]; if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const data = JSON.parse(r.result);
        if (!data.settings) throw new Error('bad');
        localStorage.setItem('wasel_db_v1', JSON.stringify(data));
        toast('تم استيراد البيانات', 'ok'); setTimeout(() => location.reload(), 600);
      } catch { toast('الملف مش صالح', 'err'); }
    };
    r.readAsText(f);
  });
  document.getElementById('resetBtn')?.addEventListener('click', () => {
    confirmDialog('إعادة تعيين كل البيانات للنسخة الأصلية؟', () => { resetDemo(); toast('تمت إعادة التعيين'); setTimeout(() => location.reload(), 500); });
  });
}

/* ---------------- editors ---------------- */
function editService(sv) {
  const isNew = !sv;
  const s = sv || { id: uid(), icon: 'box', title: '', desc: '', priceFrom: 500, features: [] };
  modal({
    title: isNew ? 'خدمة جديدة' : 'تعديل الخدمة',
    wide: true,
    body: `<div class="field"><label>العنوان</label><input class="input" id="svTitle" value="${esc(s.title)}" /></div>
      <div class="field"><label>الوصف</label><textarea class="textarea" id="svDesc">${esc(s.desc)}</textarea></div>
      <div class="form-row">
        <div class="field"><label>السعر يبدأ من</label><input class="input" type="number" id="svPrice" value="${s.priceFrom}" /></div>
        <div class="field"><label>الأيقونة</label><select class="select" id="svIcon">
          ${['home','box','sofa','shield','truck','star','map'].map(i => `<option value="${i}" ${s.icon === i ? 'selected' : ''}>${i}</option>`).join('')}</select></div>
      </div>
      <div class="field"><label>المميزات (سطر لكل ميزة)</label><textarea class="textarea" id="svFeat">${esc((s.features || []).join('\n'))}</textarea></div>`,
    actions: `<button class="btn btn--ghost" data-close>إلغاء</button><button class="btn btn--primary" data-save>حفظ</button>`,
    onMount(el, close) {
      el.querySelector('[data-save]').onclick = () => {
        const d = db();
        s.title = el.querySelector('#svTitle').value.trim() || 'خدمة';
        s.desc = el.querySelector('#svDesc').value.trim();
        s.priceFrom = Number(el.querySelector('#svPrice').value) || 0;
        s.icon = el.querySelector('#svIcon').value;
        s.features = el.querySelector('#svFeat').value.split('\n').map(x => x.trim()).filter(Boolean);
        if (isNew) d.services.push(s);
        save(); close(); toast('تم الحفظ', 'ok'); paint();
      };
    }
  });
}

function editCompany(c) {
  const isNew = !c;
  const d = db();
  const co = c || { id: uid(), name: '', short: '', color: '#F47A27', rating: 4.5, reviews: 0, verified: false, vehicles: ['v2'], trips: 0, cities: ['القاهرة'], phone: '', active: true, since: new Date().getFullYear() };
  modal({
    title: isNew ? 'شركة نقل جديدة' : 'تعديل الشركة', wide: true,
    body: `<div class="form-row">
        <div class="field"><label>اسم الشركة</label><input class="input" id="coName" value="${esc(co.name)}" /></div>
        <div class="field"><label>الحرف المختصر</label><input class="input" id="coShort" maxlength="1" value="${esc(co.short)}" /></div>
      </div>
      <div class="form-row form-row--3">
        <div class="field"><label>التقييم</label><input class="input" type="number" step="0.1" min="1" max="5" id="coRating" value="${co.rating}" /></div>
        <div class="field"><label>عدد التقييمات</label><input class="input" type="number" id="coReviews" value="${co.reviews}" /></div>
        <div class="field"><label>سنوات الخبرة (منذ)</label><input class="input" type="number" id="coSince" value="${co.since}" /></div>
      </div>
      <div class="form-row">
        <div class="field"><label>التليفون</label><input class="input" id="coPhone" value="${esc(co.phone)}" /></div>
        <div class="field"><label>اللون</label><input class="input" type="color" id="coColor" value="${co.color}" style="height:46px;padding:6px" /></div>
      </div>
      <div class="field"><label>الأسطول</label><div class="chip-row" id="coVeh">
        ${d.vehicles.map(v => `<button type="button" class="chip ${co.vehicles.includes(v.id) ? 'on' : ''}" data-v="${v.id}">${v.name}</button>`).join('')}
      </div></div>
      <div class="field"><label>مناطق التغطية (فاصلة بينهم)</label><input class="input" id="coCities" value="${esc(co.cities.join('، '))}" /></div>
      <div class="row" style="gap:10px">
        <label class="check" style="flex:1"><input type="checkbox" id="coVerified" ${co.verified ? 'checked' : ''} /><div><strong>موثقة</strong><span>تظهر بشعار التوثيق</span></div></label>
        <label class="check" style="flex:1"><input type="checkbox" id="coActive" ${co.active ? 'checked' : ''} /><div><strong>ظاهرة</strong><span>تظهر للعملاء</span></div></label>
      </div>`,
    actions: `<button class="btn btn--ghost" data-close>إلغاء</button><button class="btn btn--primary" data-save>حفظ</button>`,
    onMount(el, close) {
      const chips = [...el.querySelectorAll('#coVeh [data-v]')];
      chips.forEach(ch => ch.onclick = () => ch.classList.toggle('on'));
      el.querySelector('[data-save]').onclick = () => {
        co.name = el.querySelector('#coName').value.trim() || 'شركة نقل';
        co.short = el.querySelector('#coShort').value.trim() || co.name.charAt(0);
        co.rating = Number(el.querySelector('#coRating').value) || 4.5;
        co.reviews = Number(el.querySelector('#coReviews').value) || 0;
        co.since = Number(el.querySelector('#coSince').value) || 2020;
        co.phone = el.querySelector('#coPhone').value.trim();
        co.color = el.querySelector('#coColor').value;
        co.vehicles = chips.filter(c => c.classList.contains('on')).map(c => c.dataset.v);
        co.cities = el.querySelector('#coCities').value.split(/[،,]/).map(x => x.trim()).filter(Boolean);
        co.verified = el.querySelector('#coVerified').checked;
        co.active = el.querySelector('#coActive').checked;
        if (isNew) db().companies.push(co);
        save(); close(); toast('تم الحفظ', 'ok'); paint();
      };
    }
  });
}

function editFaq(f) {
  const isNew = !f;
  const item = f || { id: uid(), q: '', a: '' };
  modal({
    title: isNew ? 'سؤال جديد' : 'تعديل السؤال',
    body: `<div class="field"><label>السؤال</label><input class="input" id="fqQ" value="${esc(item.q)}" /></div>
      <div class="field"><label>الإجابة</label><textarea class="textarea" id="fqA" style="min-height:130px">${esc(item.a)}</textarea></div>`,
    actions: `<button class="btn btn--ghost" data-close>إلغاء</button><button class="btn btn--primary" data-save>حفظ</button>`,
    onMount(el, close) {
      el.querySelector('[data-save]').onclick = () => {
        item.q = el.querySelector('#fqQ').value.trim();
        item.a = el.querySelector('#fqA').value.trim();
        if (!item.q) { toast('اكتب السؤال', 'err'); return; }
        if (isNew) db().faqs.push(item);
        save(); close(); toast('تم الحفظ', 'ok'); paint();
      };
    }
  });
}

function viewRequest(id) {
  const d = db();
  const r = d.requests.find(x => x.id === id);
  if (!r) return;
  const nextOpts = STATUS_ORDER.map(s => `<option value="${s}" ${r.status === s ? 'selected' : ''}>${STATUS[s].ar}</option>`).join('');
  modal({
    title: `الطلب ${esc(r.code)}`, wide: true,
    body: `<div class="grid g-2" style="gap:14px">
        <div><div class="tiny muted">من</div><div style="font-size:14px">${esc(r.pickup.address)}<br><span class="muted">${esc(r.pickup.city)}</span></div></div>
        <div><div class="tiny muted">إلى</div><div style="font-size:14px">${esc(r.drop.address)}<br><span class="muted">${esc(r.drop.city)}</span></div></div>
      </div>
      <div class="divider"></div>
      <div class="grid g-3" style="gap:12px">
        <div><div class="tiny muted">النوع</div><b>${esc(REQUEST_TYPES.find(t=>t.id===r.type)?.ar || r.type)}</b></div>
        <div><div class="tiny muted">المسافة</div><b class="num">${r.distance} كم</b></div>
        <div><div class="tiny muted">الموعد</div><b>${esc(r.date || '—')} ${esc(r.time || '')}</b></div>
        <div><div class="tiny muted">العميل</div><b>${esc(r.customer?.name || '—')}</b></div>
        <div><div class="tiny muted">الموبايل</div><b class="num">${esc(r.customer?.phone || '—')}</b></div>
        <div><div class="tiny muted">السعر</div><b class="num">${r.booking ? money(r.booking.price) : '—'}</b></div>
      </div>
      <div class="divider"></div>
      <div class="tiny muted">المنقولات</div><div style="font-size:14px">${r.items.map(i => esc(i.name) + ' ×' + i.qty).join(' · ')}</div>
      <div class="tiny muted" style="margin-top:8px">العروض (${r.quotes.length})</div>
      <div class="stack" style="gap:6px;margin-top:6px">${r.quotes.map(q => `<div class="row row--between tiny" style="padding:7px 10px;border:1px solid var(--line);border-radius:9px">
        <span>${esc(d.companies.find(c=>c.id===q.companyId)?.name || '')}</span><span class="num">${money(q.price)}</span></div>`).join('') || '<span class="tiny muted">لا يوجد</span>'}</div>
      <div class="field" style="margin-top:16px"><label>تحديث حالة الطلب</label><select class="select" id="adStatus">${nextOpts}</select></div>`,
    actions: `<button class="btn btn--ghost" data-close>إغلاق</button><button class="btn btn--primary" data-save>تحديث الحالة</button>`,
    onMount(el, close) {
      el.querySelector('[data-save]').onclick = () => {
        const to = el.querySelector('#adStatus').value;
        if (to !== r.status) {
          r.status = to; r.events = r.events || [];
          r.events.push({ status: to, at: new Date().toISOString(), note: 'تحديث من الإدارة' });
          save();
        }
        close(); toast('تم تحديث الطلب', 'ok'); paint();
      };
    }
  });
}

/* ---------------- image helper ---------------- */
function pickImage(file, cb) {
  if (!file) return;
  if (!file.type.startsWith('image/')) { toast('اختار صورة', 'err'); return; }
  const fr = new FileReader();
  fr.onload = () => {
    const img = new Image();
    img.onload = () => {
      const maxW = 1600;
      const scale = Math.min(1, maxW / img.width);
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      cb(c.toDataURL('image/jpeg', 0.82));
    };
    img.src = fr.result;
  };
  fr.readAsDataURL(file);
}
