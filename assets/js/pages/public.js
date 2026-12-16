/* WASEL — public pages */
import { db, money, num, REQUEST_TYPES } from '../store.js';
import { icon, esc, stars, modal, toast, makeMap, markerIcon } from '../ui.js';

const IMG = {
  hero: 'wasel-hero.webp',
  bg: 'wasel-bg.webp',
  furniture: 'wasel-svc-furniture.webp',
  cargo: 'wasel-svc-cargo.webp',
  partial: 'wasel-svc-partial.webp',
  packing: 'wasel-svc-packing.webp'
};

function secHead(eyebrow, title, sub = '', center = false) {
  return `<div class="sec-head ${center ? 'sec-head--center' : ''}">
    <span class="eyebrow">${esc(eyebrow)}</span>
    <h2 class="h-sec">${title}</h2>
    ${sub ? `<p class="lead">${esc(sub)}</p>` : ''}
  </div>`;
}

/* ============================ HOME ============================ */
export const home = {
  html() {
    const d = db();
    const s = d.settings;
    const topCompanies = [...d.companies].filter(c => c.verified && c.active).sort((a,b) => b.rating - a.rating).slice(0, 3);
    const approved = d.reviews.filter(r => r.approved).slice(0, 3);

    return `
    <section class="hero">
      <div class="wrap">
        <div class="hero__grid">
          <div>
            <span class="pill pill--orange">${icon('sparkles', 15)} ${esc(s.heroBadge)}</span>
            <h1 class="h-display hero__title" style="margin-top:18px">${esc(s.heroTitle)}</h1>
            <p class="lead">${esc(s.heroSubtitle)}</p>
            <div class="hero__actions">
              <a href="#/request/new" class="btn btn--primary btn--lg">${icon('plus', 18)} اطلب نقل الآن</a>
              <a href="#/how" class="btn btn--ghost btn--lg">${icon('eye', 18)} إزاي واصِل بيشتغل؟</a>
            </div>
            <div class="hero__trust">
              <span>${icon('shield', 17)} شركات موثقة ومتحقَّق منها</span>
              <span>${icon('pin', 17)} تتبع لحظي للسائق</span>
              <span>${icon('star', 17)} 4.8 متوسط التقييم</span>
            </div>
          </div>
          <div class="hero__media">
            <div class="hero__shot">
              <img src="${IMG.hero}" alt="شاحنة نقل حديثة على طريق مدينة" loading="eager" />
            </div>
            <div class="hero__float hero__float--b">
              <span class="dot-live"></span>
              <div><b>4 عروض</b><div class="tiny muted">وصلوا لطلب في مدينة نصر</div></div>
            </div>
            <div class="hero__float hero__float--a">
              ${icon('truck', 20)}
              <div><b>2.4 ساعة</b><div class="tiny muted">متوسط وقت التسليم</div></div>
            </div>
          </div>
        </div>
        <div class="stats">
          ${s.stats.map(st => `<div class="stat"><div class="stat__v">${esc(st.v)}</div><div class="stat__l">${esc(st.l)}</div></div>`).join('')}
        </div>
      </div>
    </section>

    <section class="section" id="services">
      <div class="wrap">
        ${secHead('خدماتنا', 'كل اللي محتاجه في نقل واحد', 'من الشقة الكاملة لحد قطعة واحدة… اختار نوع النقل وواصِل يجيبلك العروض.', true)}
        <div class="grid g-auto">
          ${d.services.map((sv, i) => `
            <article class="card card--hover svc">
              <div class="svc__icon">${icon(sv.icon, 26)}</div>
              <h3>${esc(sv.title)}</h3>
              <p>${esc(sv.desc)}</p>
              <ul>${(sv.features || []).slice(0, 4).map(f => `<li>${esc(f)}</li>`).join('')}</ul>
              <div class="svc__price">يبدأ من <b>${money(sv.priceFrom)}</b></div>
              <a href="#/request/new" class="btn btn--soft btn--sm" style="margin-top:14px;width:100%">اطلب الخدمة ${icon('arrow', 15)}</a>
            </article>`).join('')}
        </div>
      </div>
    </section>

    <section class="section section--tight">
      <div class="wrap">
        <div class="band">
          <img src="${IMG.furniture}" alt="فريق نقل محترف" loading="lazy" />
          <div class="band__in">
            <span class="eyebrow">من داخل الرحلات</span>
            <h2 class="h-sec" style="margin-bottom:10px">فريق محترف… وشغل بيتنفذ بالكتالوج</h2>
            <p class="lead" style="font-size:16px">كل شركة على واصِل بتلتزم بمعايير التغليف والتحميل، والصور قبل وبعد النقل جزء من إثبات التسليم.</p>
            <a href="#/companies" class="btn btn--ghost">${icon('users', 17)} شوف شركات النقل</a>
          </div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="wrap">
        ${secHead('كيف يعمل', 'من الطلب للتسليم في 4 خطوات', '', true)}
        <div class="steps">
          ${[
            ['وصّف طلبك', 'اختار نوع النقل، حدد العناوين على الخريطة، وضيف المنقولات والخدمات.'],
            ['استلم العروض', 'شركات النقل الموثقة بتقدم عروضها بالسعر والوقت والتقييم.'],
            ['اختار وادفع بأمان', 'قارن العروض واختار الأنسب، والدفع بعد التسليم أو أونلاين.'],
            ['تابع لحد الباب', 'شوف السائق على الخريطة، وتأكد من التسليم وقيّم الخدمة.']
          ].map(([t, dsc], i) => `<div class="step"><div class="step__n">${i+1}</div><h4>${esc(t)}</h4><p>${esc(dsc)}</p></div>`).join('')}
        </div>
        <div class="center" style="margin-top:28px"><a href="#/request/new" class="btn btn--primary btn--lg">${icon('plus', 18)} ابدأ طلبك الأول</a></div>
      </div>
    </section>

    <section class="section section--tight">
      <div class="wrap">
        <div class="card card--pad-lg" style="display:grid;grid-template-columns:1.1fr .9fr;gap:30px;align-items:center" id="aiCard">
          <div>
            <span class="pill pill--orange">${icon('sparkles', 15)} AI Moving Assistant</span>
            <h2 class="h-sec" style="margin:16px 0 10px">ارفع صور أثاثك… وواصِل يعمل القايمة</h2>
            <p class="lead" style="font-size:16px">مساعد واصِل الذكي بيتعرّف على الأغراض من الصور، بيقدّر الحجم، ويقترح حجم العربية المناسب ويحسب نطاق سعر مبدئي — قبل ما تطلب أي حاجة.</p>
            <div class="row" style="margin-top:18px">
              <a href="#/request/new" class="btn btn--primary">${icon('image', 17)} جرّب التحليل بالصور</a>
              <span class="tiny muted">التقدير مبدئي ويحتاج تأكيد شركة النقل</span>
            </div>
          </div>
          <div class="card card--flat" style="background:rgba(8,15,28,.55)">
            <div class="row row--between" style="margin-bottom:14px"><span class="tiny muted">تحليل الصورة</span><span class="pill pill--green tiny">تم التعرف على الأغراض</span></div>
            <div class="stack" style="gap:10px">
              ${[['أريكة','1','1.6 م³'],['طاولة','1','1.3 م³'],['شاشة تلفاز','1','0.35 م³'],['كراتين','6','0.72 م³']].map(([n,q,v]) => `
                <div class="row row--between" style="padding:9px 12px;border:1px solid var(--line);border-radius:10px;background:rgba(255,255,255,.03)">
                  <span style="font-size:14px">${n}</span><span class="num tiny muted">×${q}</span><span class="num tiny" style="color:var(--orange-2)">${v}</span>
                </div>`).join('')}
            </div>
            <div class="row row--between" style="margin-top:16px;padding-top:14px;border-top:1px solid var(--line)">
              <div><div class="tiny muted">الحجم التقديري</div><div class="num" style="font-weight:700">4.0 م³</div></div>
              <div><div class="tiny muted">العربية المقترحة</div><div style="font-weight:700">ربع نقل</div></div>
              <div><div class="tiny muted">نطاق السعر</div><div class="num" style="font-weight:700;color:var(--orange-2)">650–900</div></div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="wrap">
        ${secHead('شركات النقل', 'شركات موثقة بتتنافس على طلبك', 'كل شركة بتعدّي مراجعة السجل التجاري ورخصة السيارة وبطاقة السائق قبل التفعيل.')}
        <div class="grid g-3">
          ${topCompanies.map(c => companyCard(c)).join('')}
        </div>
        <div style="margin-top:24px"><a href="#/companies" class="btn btn--ghost">${icon('users', 17)} كل شركات النقل (${d.companies.filter(c=>c.verified&&c.active).length})</a></div>
      </div>
    </section>

    <section class="section section--tight">
      <div class="wrap">
        ${secHead('آراء العملاء', 'ناس نقلت مع واصِل… ورجعت تاني', '', true)}
        <div class="grid g-3">
          ${approved.map(r => `
            <div class="card">
              <div class="row" style="margin-bottom:12px">${stars(r.rating, 14)}<span class="tiny muted">${esc(r.date ? new Date(r.date).toLocaleDateString('ar-EG', { month:'long', year:'numeric' }) : '')}</span></div>
              <p style="font-size:14.5px;color:#D5E0EE;line-height:1.9">"${esc(r.text)}"</p>
              <div class="row" style="margin-top:14px">
                <div class="avatar" style="width:34px;height:34px;font-size:13px">${esc(r.name.charAt(0))}</div>
                <div><div style="font-size:13.5px;font-weight:600">${esc(r.name)}</div><div class="tiny muted">عميل موثّق</div></div>
              </div>
            </div>`).join('')}
        </div>
      </div>
    </section>

    <section class="section">
      <div class="wrap">
        <div class="grid g-2" style="align-items:start">
          <div>
            ${secHead('الأسئلة الشائعة', 'عندك سؤال؟ الإجابة هنا', '')}
            ${d.faqs.slice(0, 4).map(f => accItem(f)).join('')}
            <a href="#/faq" class="btn btn--ghost btn--sm" style="margin-top:8px">كل الأسئلة ${icon('arrow', 15)}</a>
          </div>
          <div class="card card--pad-lg" style="background:linear-gradient(150deg,rgba(244,122,39,.16),rgba(16,27,45,.8))">
            <span class="eyebrow">جاهز تبدأ؟</span>
            <h2 class="h-sec" style="margin-bottom:12px">اطلب نقلك في دقيقة واحدة</h2>
            <p style="color:#D5E0EE">مش محتاج تكلّم 10 شركات. وصّف طلبك مرة، واستلم العروض، واختار اللي يناسبك.</p>
            <div class="stack" style="margin-top:18px">
              <div class="row">${icon('check', 18)}<span style="font-size:14px">مجاني تمامًا — مش بتدفع غير لما تختار عرض</span></div>
              <div class="row">${icon('check', 18)}<span style="font-size:14px">إلغاء مجاني قبل تأكيد العرض</span></div>
              <div class="row">${icon('check', 18)}<span style="font-size:14px">دعم على واتساب طول الرحلة</span></div>
            </div>
            <a href="#/request/new" class="btn btn--primary btn--lg" style="margin-top:22px;width:100%">${icon('truck', 18)} اطلب نقل الآن</a>
          </div>
        </div>
      </div>
    </section>`;
  },
  mount() {
    bindAcc();
  }
};

function accItem(f) {
  return `<div class="acc"><button class="acc__q" type="button">${esc(f.q)} ${icon('chev', 18)}</button>
    <div class="acc__a" hidden>${esc(f.a)}</div></div>`;
}
function bindAcc() {
  document.querySelectorAll('.acc__q').forEach(b => {
    b.onclick = () => {
      const acc = b.parentElement, a = acc.querySelector('.acc__a');
      const open = !a.hasAttribute('hidden');
      a.toggleAttribute('hidden', open);
      acc.classList.toggle('open', !open);
    };
  });
}

function companyCard(c) {
  const d = db();
  const veh = c.vehicles.map(id => d.vehicles.find(v => v.id === id)?.name).filter(Boolean);
  return `<div class="card card--hover">
    <div class="co">
      <div class="co__logo" style="background:${c.color}">${esc(c.short)}</div>
      <div style="min-width:0">
        <div class="row" style="gap:8px"><h4 style="margin:0;font-size:16.5px">${esc(c.name)}</h4>
          ${c.verified ? `<span class="pill pill--green tiny" style="padding:2px 8px">${icon('shield', 12)} موثقة</span>` : `<span class="pill tiny" style="padding:2px 8px">قيد المراجعة</span>`}</div>
        <div class="co__meta">${stars(c.rating, 12)} <span class="num">${c.rating}</span> · <span class="num">${num(c.reviews)}</span> تقييم</div>
      </div>
    </div>
    <div class="divider"></div>
    <div class="row row--between tiny muted">
      <span>${icon('truck', 14)} ${esc(veh.join(' · ') || '—')}</span>
      <span>${icon('map', 14)} ${esc(c.cities.slice(0,2).join(' · '))}</span>
    </div>
    <div class="row row--between" style="margin-top:14px">
      <span class="tiny muted"><span class="num" style="color:#fff;font-weight:700">${num(c.trips)}</span> رحلة</span>
      <span class="tiny muted">منذ ${c.since}</span>
    </div>
  </div>`;
}

/* ============================ SERVICES ============================ */
export const services = {
  html() {
    const d = db();
    return `<section class="section">
      <div class="wrap">
        ${secHead('خدمات النقل', 'اختار نوع النقل اللي يناسبك', 'كل خدمة ليها تسعير مختلف حسب المسافة والحجم والخدمات الإضافية. العروض اللي بتوصلك بتوضح السعر النهائي.', true)}
        <div class="grid g-2">
          ${d.services.map((sv, i) => `
            <article class="card card--photo card--hover">
              <img src="${[IMG.furniture, IMG.cargo, IMG.partial, IMG.packing][i % 4]}" alt="${esc(sv.title)}" loading="lazy" />
              <div class="card__body">
                <div class="row" style="gap:10px;margin-bottom:8px"><div class="svc__icon" style="width:40px;height:40px;margin:0">${icon(sv.icon, 20)}</div><h3 style="margin:0;font-size:19px">${esc(sv.title)}</h3></div>
                <p style="font-size:14.5px;color:var(--muted)">${esc(sv.desc)}</p>
                <ul style="font-size:13.5px;color:#C6D4E4">${(sv.features||[]).map(f => `<li>${esc(f)}</li>`).join('')}</ul>
                <div class="row row--between" style="margin-top:16px">
                  <span class="svc__price">يبدأ من <b>${money(sv.priceFrom)}</b></span>
                  <a href="#/request/new" class="btn btn--primary btn--sm">اطلب ${icon('arrow', 14)}</a>
                </div>
              </div>
            </article>`).join('')}
        </div>

        <div class="card card--pad-lg" style="margin-top:34px">
          <h3 class="h-sub" style="margin-bottom:16px">أنواع السيارات المتاحة على المنصة</h3>
          <div class="grid g-4">
            ${d.vehicles.map(v => `
              <div class="card card--flat">
                <div class="row row--between"><b style="font-size:16px">${esc(v.name)}</b>${icon('truck', 22)}</div>
                <div class="tiny muted" style="margin-top:8px">سعة ${v.capM3} م³ · حتى ${v.capTon} طن</div>
                <div class="tiny" style="margin-top:10px;color:var(--orange-2)">من ${money(v.base)} + ${v.perKm} ج.م/كم</div>
              </div>`).join('')}
          </div>
        </div>
      </div>
    </section>`;
  }
};

/* ============================ HOW ============================ */
export const how = {
  html() {
    const d = db();
    const flow = [
      ['حدد نوع النقل', 'شقة، مكتب، بضائع أو قطعة واحدة — كل نوع ليه أسئلة مختلفة.', 'home'],
      ['حدد العناوين على الخريطة', 'موقع الاستلام والتسليم، الدور، وجود أسانسير من عدمه.', 'pin'],
      ['ضيف المنقولات', 'من كتالوج الأغراض أو ارفع صور وخلي المساعد الذكي يعمل القايمة.', 'box'],
      ['اختار الخدمات الإضافية', 'تغليف، عمال تحميل، فك وتركيب، تأمين، تخزين.', 'shield'],
      ['حدد الموعد', 'اليوم والساعة اللي تناسبك، والشركات بتأكد التوفر.', 'clock'],
      ['استلم العروض', 'بتوصلك عروض من شركات موثقة بالسعر والعربية والعمالة والتقييم.', 'quote'],
      ['اختار وادفع بأمان', 'الدفع بعد التسليم أو أونلاين — المبلغ محفوظ لحد تأكيد الاستلام.', 'check'],
      ['تابع وقيّم', 'تتبع السائق على الخريطة، إثبات تسليم بالصور، وتقييم للشركة.', 'star']
    ];
    return `<section class="section">
      <div class="wrap">
        ${secHead('كيف يعمل واصِل', 'رحلة العميل من أول طلب لحد التقييم', 'كل خطوة واضحة، ومفيش مفاجآت في السعر.', true)}
        <div class="grid g-2">
          ${flow.map(([t, dsc, ic], i) => `
            <div class="card">
              <div class="row" style="align-items:flex-start">
                <div class="step__n" style="margin:0">${i+1}</div>
                <div><h4 style="font-size:16.5px;margin-bottom:4px">${esc(t)}</h4><p class="small muted" style="margin:0">${esc(dsc)}</p></div>
                <div class="spacer"></div><span style="color:var(--orange-2);opacity:.8">${icon(ic, 24)}</span>
              </div>
            </div>`).join('')}
        </div>

        <div class="grid g-2" style="margin-top:34px;align-items:start">
          <div class="card card--pad-lg">
            <h3 class="h-sub">حالات الطلب على واصِل</h3>
            <p class="small muted">كل تغيير في الحالة بيتسجل بالتاريخ والوقت، والعميل بيشوفه لحظة بلحظة.</p>
            <div class="tl" style="margin-top:18px">
              ${['بانتظار العروض','عروض متاحة','تم تأكيد الحجز','في الطريق للاستلام','تم استلام الأغراض','جاري النقل','تم التسليم','تقييم الخدمة'].map((t,i) =>
                `<div class="tl__item ${i < 3 ? 'done' : i === 3 ? 'on' : ''}"><span class="tl__dot"></span><div class="tl__t">${t}</div><div class="tl__d">${i < 3 ? 'مكتمل' : i === 3 ? 'الحالة الحالية' : 'لم تبدأ'}</div></div>`).join('')}
            </div>
          </div>
          <div class="card card--pad-lg">
            <h3 class="h-sub">حسابات المنصة</h3>
            <p class="small muted">كل نوع حساب بيشوف واجهة وصلاحيات مختلفة — نفس الموقع، نفس اللينك.</p>
            <div class="stack" style="margin-top:16px">
              ${[
                ['العميل','إنشاء الطلبات، مقارنة العروض، التتبع، التقييم','users'],
                ['شركة النقل','السيارات والسائقين، تقديم العروض، الحجوزات والأرباح','truck'],
                ['السائق','المهام، تحديث حالة الرحلة، رفع صور الإثبات','map'],
                ['الإدارة','مراجعة الشركات، الطلبات والنزاعات، التقارير','shield']
              ].map(([t, dsc, ic]) => `
                <div class="row" style="align-items:flex-start;padding:12px;border:1px solid var(--line);border-radius:12px;background:rgba(255,255,255,.03)">
                  <span style="color:var(--orange-2)">${icon(ic, 20)}</span>
                  <div><b style="font-size:14.5px">${t}</b><div class="tiny muted">${dsc}</div></div>
                </div>`).join('')}
            </div>
            <div class="row" style="margin-top:16px">
              <a href="#/company" class="btn btn--ghost btn--sm">بوابة الشركات</a>
              <a href="#/driver" class="btn btn--ghost btn--sm">بوابة السائقين</a>
            </div>
          </div>
        </div>
      </div>
    </section>`;
  }
};

/* ============================ COMPANIES ============================ */
export const companies = {
  html() {
    const d = db();
    const list = d.companies.filter(c => c.active);
    return `<section class="section">
      <div class="wrap">
        ${secHead('شركات النقل', `${list.filter(c=>c.verified).length} شركة موثقة على المنصة`, 'كل شركة بترفع السجل التجاري ورخصة السيارة وبطاقة السائق، وفريق واصِل بيراجعها قبل التفعيل.', true)}
        <div class="grid g-3">${list.map(companyCard).join('')}</div>
        <div class="card card--pad-lg" style="margin-top:32px;text-align:center">
          <h3 class="h-sub">عندك شركة نقل؟</h3>
          <p class="muted small" style="max-width:56ch;margin-inline:auto">انضم لواصِل، استلم طلبات جاهزة من عملاء حقيقيين، وقدّم عروضك على الطلبات اللي تناسب سياراتك.</p>
          <a href="#/company" class="btn btn--primary" style="margin-top:12px">${icon('plus', 17)} سجّل شركتك</a>
        </div>
      </div>
    </section>`;
  }
};

/* ============================ ABOUT ============================ */
export const about = {
  html() {
    const d = db();
    const s = d.settings;
    return `<section class="section">
      <div class="wrap">
        ${secHead('من نحن', s.aboutTitle, '')}
        <div class="grid g-2" style="align-items:start">
          <div>
            <p class="lead">${esc(s.aboutText)}</p>
            <div class="stack" style="margin-top:20px">
              ${s.aboutPoints.map(p => `<div class="row" style="align-items:flex-start"><span style="color:var(--green)">${icon('check', 19)}</span><span style="font-size:14.5px;color:#D5E0EE">${esc(p)}</span></div>`).join('')}
            </div>
            <div class="stats" style="grid-template-columns:repeat(2,1fr);margin-top:26px">
              ${s.stats.map(st => `<div class="stat"><div class="stat__v">${esc(st.v)}</div><div class="stat__l">${esc(st.l)}</div></div>`).join('')}
            </div>
          </div>
          <div class="card card--photo">
            <img src="${IMG.cargo}" alt="عمليات نقل" style="height:280px" loading="lazy" />
            <div class="card__body">
              <h3 style="font-size:18px;margin-bottom:8px">فلسفتنا في الشغل</h3>
              <p class="small muted" style="margin:0">النقل مش مجرد عربية تشيل حاجة. هو تنسيق بين العميل والشركة والسائق، ووضوح في السعر والوقت، وإثبات إن كل حاجة وصلت سليمة.</p>
              <div class="divider"></div>
              <div class="row row--between tiny muted"><span>${icon('pin', 14)} ${esc(s.address)}</span><span>${icon('clock', 14)} ${esc(s.workHours)}</span></div>
            </div>
          </div>
        </div>
      </div>
    </section>`;
  }
};

/* ============================ FAQ ============================ */
export const faq = {
  html() {
    const d = db();
    return `<section class="section">
      <div class="wrap" style="max-width:900px">
        ${secHead('الأسئلة الشائعة', 'كل حاجة محتاج تعرفها قبل النقل', 'لو سؤالك مش موجود، كلّمنا على واتساب وهنرد عليك فورًا.', true)}
        ${d.faqs.map(accItem).join('')}
        <div class="card" style="margin-top:24px;text-align:center">
          <h3 class="h-sub" style="font-size:18px">لسه عندك سؤال؟</h3>
          <div class="row" style="justify-content:center;margin-top:10px">
            <a href="https://wa.me/${esc(d.settings.whatsapp)}" target="_blank" rel="noopener" class="btn btn--ok">${icon('whatsapp', 17)} واتساب</a>
            <a href="#/contact" class="btn btn--ghost">${icon('mail', 17)} صفحة التواصل</a>
          </div>
        </div>
      </div>
    </section>`;
  },
  mount() { bindAcc(); }
};

/* ============================ CONTACT ============================ */
export const contact = {
  html() {
    const d = db();
    return `<section class="section">
      <div class="wrap">
        ${secHead('تواصل معنا', 'إحنا هنا نساعدك', 'اختار الطريقة اللي تريحك — واتساب، تليفون، أو ابعتلنا رسالة.', true)}
        <div class="grid g-2" style="align-items:start">
          <div class="stack">
            ${[
              ['واتساب', d.settings.whatsapp, 'whatsapp', `https://wa.me/${d.settings.whatsapp}`],
              ['التليفون', d.settings.phone, 'phone', `tel:${d.settings.phone}`],
              ['البريد', d.settings.email, 'mail', `mailto:${d.settings.email}`],
              ['العنوان', d.settings.address, 'pin', '']
            ].map(([t, v, ic, href]) => `
              <div class="card">
                <div class="row"><span style="color:var(--orange-2)">${icon(ic, 22)}</span>
                  <div><div class="tiny muted">${t}</div>
                  ${href ? `<a href="${href}" target="_blank" rel="noopener" style="font-weight:600;font-size:15px">${esc(v)}</a>` : `<div style="font-weight:600;font-size:15px">${esc(v)}</div>`}</div>
                </div>
              </div>`).join('')}
            <div class="card"><div class="tiny muted">مواعيد العمل</div><div style="font-weight:600;font-size:15px">${esc(d.settings.workHours)}</div></div>
          </div>
          <form class="card card--pad-lg" id="contactForm">
            <h3 class="h-sub" style="font-size:19px">ابعتلنا رسالة</h3>
            <p class="tiny muted">هنرد عليك على واتساب في أقل من ساعة.</p>
            <div class="form-row">
              <div class="field"><label>الاسم</label><input class="input" name="name" required placeholder="اسمك" /></div>
              <div class="field"><label>الموبايل</label><input class="input" name="phone" required placeholder="01xxxxxxxxx" inputmode="tel" /></div>
            </div>
            <div class="field"><label>الموضوع</label>
              <select class="select" name="topic">
                <option>استفسار عن خدمة</option><option>مشكلة في طلب</option><option>الانضمام كشركة نقل</option><option>شراكة أو تعاون</option>
              </select>
            </div>
            <div class="field"><label>الرسالة</label><textarea class="textarea" name="msg" required placeholder="اكتب تفاصيل استفسارك..."></textarea></div>
            <button class="btn btn--primary btn--block" type="submit">${icon('mail', 17)} إرسال الرسالة</button>
          </form>
        </div>
      </div>
    </section>`;
  },
  mount() {
    document.getElementById('contactForm')?.addEventListener('submit', e => {
      e.preventDefault();
      e.target.reset();
      toast('وصلتنا رسالتك، هنرد عليك قريب', 'ok');
    });
  }
};

/* helper used elsewhere */
export { secHead, IMG };
