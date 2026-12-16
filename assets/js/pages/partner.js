/* WASEL — partner portals (company + driver) */
import { db, save, money, num, fmtDate, timeAgo, STATUS, STATUS_ORDER, REQUEST_TYPES, EXTRAS, estimatePrice, makeQuotes, uid, driverPosition } from '../store.js';
import { icon, esc, stars, statusBadge, modal, toast, makeMap, markerIcon, truckIcon, emptyState } from '../ui.js';

let activeCompany = null;

/* ==================== COMPANY PORTAL ==================== */
export const companyPortal = {
  html() {
    const d = db();
    const cos = d.companies.filter(c => c.active);
    activeCompany = activeCompany || cos[0]?.id;
    const co = d.companies.find(c => c.id === activeCompany) || cos[0];
    if (!co) return `<section class="section"><div class="wrap">${emptyState('مفيش شركات مسجلة','','truck')}</div></section>`;

    const openReqs = d.requests.filter(r => ['pending','quoted'].includes(r.status));
    const myQuotes = d.requests.filter(r => r.quotes.some(q => q.companyId === co.id));
    const myJobs = d.requests.filter(r => r.booking?.companyId === co.id);
    const earnings = myJobs.filter(r => ['delivered','rated'].includes(r.status)).reduce((s, r) => s + (r.booking?.price || 0), 0);

    return `<section class="section section--tight">
      <div class="wrap">
        <div class="row row--between" style="margin-bottom:20px;flex-wrap:wrap;gap:12px">
          <div>
            <span class="eyebrow">بوابة شركات النقل</span>
            <h1 class="h-sec" style="margin:0;font-size:clamp(22px,3vw,32px)">${esc(co.name)}</h1>
            <div class="row tiny muted" style="gap:10px;margin-top:4px">${stars(co.rating, 12)} ${co.rating} · ${num(co.reviews)} تقييم · ${co.verified ? 'موثقة ✓' : 'قيد المراجعة'}</div>
          </div>
          <div class="row">
            <span class="tiny muted">عرض شركة:</span>
            <select class="select" id="coSwitch" style="width:auto;min-width:190px">
              ${cos.map(c => `<option value="${c.id}" ${c.id === co.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}
            </select>
          </div>
        </div>

        <div class="kpi">
          <div class="kpi__c"><div class="kpi__v num">${openReqs.length}</div><div class="kpi__l">طلب متاح</div><div class="kpi__d">جاهز لعرض سعر</div></div>
          <div class="kpi__c"><div class="kpi__v num">${myQuotes.length}</div><div class="kpi__l">عرض مقدَّم</div></div>
          <div class="kpi__c"><div class="kpi__v num">${myJobs.length}</div><div class="kpi__l">حجز مؤكد</div></div>
          <div class="kpi__c"><div class="kpi__v num">${money(earnings)}</div><div class="kpi__l">أرباح مكتملة</div></div>
        </div>

        <div class="tabs">
          <button class="tab on" data-tab="open">الطلبات المتاحة</button>
          <button class="tab" data-tab="quotes">عروضي</button>
          <button class="tab" data-tab="jobs">حجوزاتي</button>
          <button class="tab" data-tab="fleet">الأسطول</button>
        </div>

        <div id="coPanel"></div>
      </div>
    </section>`;
  },
  mount() {
    const paint = (tab = 'open') => {
      const d = db();
      const co = d.companies.find(c => c.id === activeCompany);
      const panel = document.getElementById('coPanel');
      if (!co || !panel) return;
      if (tab === 'open') {
        const reqs = d.requests.filter(r => ['pending','quoted'].includes(r.status) && !r.quotes.some(q => q.companyId === co.id));
        panel.innerHTML = reqs.length ? `<div class="stack">${reqs.map(r => {
          const est = estimatePrice(r);
          return `<div class="card">
            <div class="row row--between" style="flex-wrap:wrap;gap:12px">
              <div>
                <div class="row" style="gap:8px"><b>${esc(r.pickup.city)} ← ${esc(r.drop.city)}</b>${statusBadge(r.status)}</div>
                <div class="tiny muted">${esc(r.code)} · ${REQUEST_TYPES.find(t=>t.id===r.type)?.ar} · ${esc(r.date || '')} ${esc(r.time || '')} · ${est.km} كم</div>
                <div class="tiny muted" style="margin-top:6px">${r.items.map(i => esc(i.name) + ' ×' + i.qty).join(' · ')}</div>
              </div>
              <div class="row" style="gap:12px">
                <div style="text-align:end"><div class="tiny muted">تقدير المنصة</div><div class="num" style="font-weight:700">${money(est.min)}–${money(est.max)}</div></div>
                <button class="btn btn--primary btn--sm" data-quote="${r.id}">${icon('plus', 15)} قدّم عرض</button>
              </div>
            </div>
          </div>`;
        }).join('')}</div>` : emptyState('مفيش طلبات متاحة دلوقتي', 'أول ما يجي طلب جديد هيظهر هنا.', 'box');
        panel.querySelectorAll('[data-quote]').forEach(b => b.onclick = () => quoteModal(b.dataset.quote, co));
      }
      if (tab === 'quotes') {
        const rows = [];
        d.requests.forEach(r => r.quotes.filter(q => q.companyId === co.id).forEach(q => rows.push({ r, q })));
        panel.innerHTML = rows.length ? `<div class="table-wrap"><table>
          <thead><tr><th>الطلب</th><th>المسار</th><th>السعر</th><th>العربية</th><th>الحالة</th></tr></thead>
          <tbody>${rows.map(({ r, q }) => `<tr>
            <td>${esc(r.code)}<div class="tiny muted">${timeAgo(q.createdAt)}</div></td>
            <td>${esc(r.pickup.city)} ← ${esc(r.drop.city)}</td>
            <td class="num">${money(q.price)}</td>
            <td>${esc(q.vehicle)}</td>
            <td>${r.booking?.quoteId === q.id ? `<span class="pill pill--green tiny">فزت بالحجز</span>` : r.booking ? `<span class="pill tiny">خسر العرض</span>` : statusBadge(r.status)}</td>
          </tr>`).join('')}</tbody></table></div>` : emptyState('لسه مقدمتش عروض', 'قدّم عرض على طلب متاح.', 'quote');
      }
      if (tab === 'jobs') {
        const jobs = d.requests.filter(r => r.booking?.companyId === co.id);
        panel.innerHTML = jobs.length ? `<div class="stack">${jobs.map(r => `<div class="card">
          <div class="row row--between" style="flex-wrap:wrap;gap:12px">
            <div><div class="row" style="gap:8px"><b>${esc(r.code)}</b>${statusBadge(r.status)}</div>
              <div class="tiny muted">${esc(r.pickup.city)} ← ${esc(r.drop.city)} · ${esc(r.date || '')}</div></div>
            <div class="row" style="gap:14px"><div style="text-align:end"><div class="tiny muted">قيمة الحجز</div><b class="num">${money(r.booking.price)}</b></div>
              <a href="#/track/${r.id}" class="btn btn--ghost btn--sm">تتبع ${icon('arrow', 14)}</a></div>
          </div></div>`).join('')}</div>` : emptyState('مفيش حجوزات مؤكدة', '', 'truck');
      }
      if (tab === 'fleet') {
        const vs = co.vehicles.map(id => d.vehicles.find(v => v.id === id)).filter(Boolean);
        panel.innerHTML = `<div class="grid g-3">${vs.map(v => `<div class="card">
          <div class="row row--between"><b style="font-size:16px">${esc(v.name)}</b>${icon('truck', 22)}</div>
          <div class="tiny muted" style="margin-top:8px">سعة ${v.capM3} م³ · ${v.capTon} طن</div>
          <div class="divider"></div>
          <div class="row row--between tiny"><span class="muted">السائق</span><b>محمد سعيد</b></div>
          <div class="row row--between tiny" style="margin-top:6px"><span class="muted">الحالة</span><span class="pill pill--green tiny">متاحة</span></div>
        </div>`).join('')}</div>`;
      }
    };

    document.querySelectorAll('.tab').forEach(t => t.onclick = () => {
      document.querySelectorAll('.tab').forEach(x => x.classList.remove('on'));
      t.classList.add('on'); paint(t.dataset.tab);
    });
    document.getElementById('coSwitch').onchange = e => { activeCompany = e.target.value; location.reload(); };
    paint('open');
  }
};

function quoteModal(reqId, co) {
  const d = db();
  const r = d.requests.find(x => x.id === reqId);
  const est = estimatePrice(r);
  const vs = co.vehicles.map(id => d.vehicles.find(v => v.id === id)).filter(Boolean);
  modal({
    title: 'تقديم عرض سعر',
    body: `<div class="notice" style="margin-bottom:16px">${icon('pin', 16)}<div><b>${esc(r.pickup.city)} ← ${esc(r.drop.city)}</b><div class="tiny muted">${est.km} كم · ${r.items.reduce((s,i)=>s+i.qty,0)} قطعة · تقدير المنصة ${money(est.min)}–${money(est.max)}</div></div></div>
      <div class="form-row">
        <div class="field"><label>السعر الإجمالي (ج.م)</label><input class="input" id="qPrice" type="number" min="100" step="10" value="${est.min}" /></div>
        <div class="field"><label>العربية</label><select class="select" id="qVeh">${vs.map(v => `<option>${v.name}</option>`).join('')}</select></div>
      </div>
      <div class="form-row">
        <div class="field"><label>عدد العمال</label><input class="input" id="qWorkers" type="number" min="1" max="6" value="2" /></div>
        <div class="field"><label>الوصول المتوقع</label><select class="select" id="qEta"><option>ساعتين</option><option>3 ساعات</option><option>4 ساعات</option><option>نفس اليوم</option></select></div>
      </div>
      <div class="field"><label>ملاحظة للعميل</label><input class="input" id="qNote" placeholder="مثال: السعر شامل التغليف والمواصلات" /></div>
      <label class="check"><input type="checkbox" id="qIns" checked /><div><strong>التأمين مشمول</strong><span>تغطية على المنقولات</span></div></label>`,
    actions: `<button class="btn btn--ghost" data-close>إلغاء</button><button class="btn btn--primary" data-send>إرسال العرض</button>`,
    onMount(el, close) {
      el.querySelector('[data-send]').onclick = () => {
        const price = Number(el.querySelector('#qPrice').value) || est.min;
        const fresh = db().requests.find(x => x.id === reqId);
        fresh.quotes.push({
          id: uid(), companyId: co.id, price, vehicle: el.querySelector('#qVeh').value,
          workers: Number(el.querySelector('#qWorkers').value) || 2,
          insurance: el.querySelector('#qIns').checked,
          eta: el.querySelector('#qEta').value, rating: co.rating,
          createdAt: new Date().toISOString(), note: el.querySelector('#qNote').value.trim()
        });
        fresh.quotes.sort((a, b) => a.price - b.price);
        if (fresh.status === 'pending') { fresh.status = 'quoted'; fresh.events.push({ status:'quoted', at: new Date().toISOString() }); }
        save(); close(); toast('تم إرسال العرض للعميل', 'ok'); location.reload();
      };
    }
  });
}

/* ==================== DRIVER PORTAL ==================== */
export const driverPortal = {
  html() {
    const d = db();
    const jobs = d.requests.filter(r => r.booking && !['cancelled','rated'].includes(r.status));
    const done = d.requests.filter(r => ['delivered','rated'].includes(r.status));
    return `<section class="section section--tight">
      <div class="wrap">
        <div class="row row--between" style="margin-bottom:20px;flex-wrap:wrap;gap:12px">
          <div><span class="eyebrow">بوابة السائق</span><h1 class="h-sec" style="margin:0;font-size:clamp(22px,3vw,32px)">مهامي اليوم</h1>
            <div class="tiny muted">محمد سعيد · نصف نقل · ${esc(jobs.length)} مهمة نشطة</div></div>
          <span class="pill pill--green">${icon('check', 14)} متصل</span>
        </div>

        ${jobs.length ? `<div class="stack">${jobs.map(r => {
          const idx = STATUS_ORDER.indexOf(r.status);
          const nextStatus = ['to_pickup','picked_up','in_transit','delivered'].find(s => STATUS_ORDER.indexOf(s) > idx);
          return `<div class="card">
            <div class="row row--between" style="flex-wrap:wrap;gap:14px">
              <div style="min-width:220px">
                <div class="row" style="gap:8px"><b>${esc(r.code)}</b>${statusBadge(r.status)}</div>
                <div class="tiny muted" style="margin-top:4px">${esc(r.pickup.address)} → ${esc(r.drop.address)}</div>
                <div class="tiny muted">${esc(r.pickup.city)} ← ${esc(r.drop.city)} · ${r.distance} كم · ${esc(r.booking.vehicle)}</div>
              </div>
              <div class="row" style="gap:10px">
                ${nextStatus ? `<button class="btn btn--primary btn--sm" data-next="${r.id}" data-to="${nextStatus}">${icon('arrow', 14)} ${esc(STATUS[nextStatus].ar)}</button>` : ''}
                <button class="btn btn--ghost btn--sm" data-proof="${r.id}">${icon('image', 14)} صور الإثبات</button>
                <a href="#/track/${r.id}" class="btn btn--ghost btn--sm">${icon('map', 14)} المسار</a>
              </div>
            </div>
            <div class="progress" style="margin-top:14px"><i style="width:${STATUS[r.status].pct}%"></i></div>
            ${(r.proofs || []).length ? `<div class="thumbs" style="margin-top:12px">${r.proofs.map(p => `<div class="thumb"><img src="${p}" alt=""/></div>`).join('')}</div>` : ''}
          </div>`;
        }).join('')}</div>` : emptyState('مفيش مهام نشطة', 'المهام المؤكدة من العملاء بتظهر هنا.', 'truck')}

        ${done.length ? `<h3 class="h-sub" style="margin:32px 0 14px;font-size:18px">مهام مكتملة</h3>
          <div class="table-wrap"><table><thead><tr><th>الطلب</th><th>المسار</th><th>القيمة</th><th>الحالة</th></tr></thead>
          <tbody>${done.map(r => `<tr><td>${esc(r.code)}</td><td>${esc(r.pickup.city)} ← ${esc(r.drop.city)}</td><td class="num">${money(r.booking.price)}</td><td>${statusBadge(r.status)}</td></tr>`).join('')}</tbody></table></div>` : ''}
      </div>
    </section>`;
  },
  mount() {
    document.querySelectorAll('[data-next]').forEach(b => b.onclick = () => {
      const r = db().requests.find(x => x.id === b.dataset.next);
      const to = b.dataset.to;
      if (to === 'delivered') {
        modal({ title: 'تأكيد التسليم', body: `<p style="color:#C6D4E4;margin:0">رفعت صور الإثبات؟ تأكيد التسليم بيرجع المبلغ للشركة ويقفل الرحلة.</p>`,
          actions: `<button class="btn btn--ghost" data-close>رجوع</button><button class="btn btn--primary" data-yes>تأكيد التسليم</button>`,
          onMount(el, close) { el.querySelector('[data-yes]').onclick = () => { close(); r.status = 'delivered'; r.events.push({ status:'delivered', at: new Date().toISOString(), note: 'أكد السائق التسليم' }); save(); toast('تم تسجيل التسليم', 'ok'); location.reload(); }; } });
        return;
      }
      r.status = to; r.events.push({ status: to, at: new Date().toISOString(), note: 'تحديث من السائق' });
      save(); toast(`تم تحديث الحالة: ${STATUS[to].ar}`, 'ok'); location.reload();
    });

    document.querySelectorAll('[data-proof]').forEach(b => b.onclick = () => {
      const r = db().requests.find(x => x.id === b.dataset.proof);
      modal({
        title: 'صور إثبات الاستلام/التسليم',
        body: `<div class="file-drop" id="proofDrop">${icon('image', 24)}<div style="font-size:14px;margin-top:6px">اضغط لاختيار صورة</div><input type="file" id="proofIn" accept="image/*" hidden /></div>
          <div class="thumbs" id="proofThumbs">${(r.proofs || []).map(p => `<div class="thumb"><img src="${p}" alt=""/></div>`).join('')}</div>`,
        actions: `<button class="btn btn--ghost" data-close>تم</button>`,
        onMount(el, close) {
          const inp = el.querySelector('#proofIn');
          el.querySelector('#proofDrop').onclick = () => inp.click();
          inp.onchange = () => {
            const f = inp.files[0]; if (!f) return;
            const fr = new FileReader();
            fr.onload = () => {
              r.proofs = r.proofs || []; r.proofs.push(fr.result); save();
              el.querySelector('#proofThumbs').insertAdjacentHTML('beforeend', `<div class="thumb"><img src="${fr.result}" alt=""/></div>`);
              toast('تم رفع الصورة', 'ok');
            };
            fr.readAsDataURL(f);
          };
        }
      });
    });
  }
};
