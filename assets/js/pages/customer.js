/* WASEL — customer pages */
import {
  db, save, createRequest, acceptQuote, advanceStatus, addReview, addReview as _ar,
  money, num, fmtDate, timeAgo, STATUS, STATUS_ORDER, REQUEST_TYPES, EXTRAS,
  ITEM_CATALOG, CITIES, estimatePrice, suggestVehicle, requestVolume, driverPosition,
  currentCompanyFor, haversine, uid, syncTrip
} from '../store.js';
import { icon, esc, stars, statusBadge, statusPill, modal, toast, makeMap, markerIcon, truckIcon, field, select, emptyState } from '../ui.js';

const draft = {
  type: 'apartment', pickup: { address:'', city:'مدينة نصر', lat:30.0511, lng:31.3656, floor:'', elevator:true },
  drop: { address:'', city:'التجمع الخامس', lat:30.0131, lng:31.4358, floor:'', elevator:true },
  items: [], extras: [], date: '', time: '10:00', notes: '', images: [], step: 0
};

/* ==================== NEW REQUEST (wizard) ==================== */
export const newRequest = {
  html() {
    const d = db();
    return `<section class="section section--tight">
      <div class="wrap">
        <div class="sec-head" style="margin-bottom:24px">
          <span class="eyebrow">طلب نقل جديد</span>
          <h1 class="h-sec" style="margin-bottom:6px">وصّف نقلك في 5 خطوات</h1>
          <p class="muted small" style="margin:0">مجاني تمامًا — بتدفع بس لما تختار عرض من عروض شركات النقل.</p>
        </div>
        <div class="wizard">
          <aside class="wsteps" id="wsteps">
            ${[
              ['نوع النقل','شقة / مكتب / بضائع'],['العناوين','الاستلام والتسليم'],['المنقولات','الأغراض والصور'],
              ['الخدمات والموعد','إضافات وتوقيت'],['المراجعة','تأكيد الطلب']
            ].map(([t, s], i) => `<div class="wstep ${i === 0 ? 'on' : ''}" data-ws="${i}"><div class="wstep__n">${i+1}</div><div><b>${t}</b><span>${s}</span></div></div>`).join('')}
          </aside>
          <div class="wpanel">
            <div class="wpanel__head"><h3 id="wTitle">نوع النقل</h3><span class="pill tiny" id="wCount">خطوة 1 من 5</span></div>
            <div id="wBody"></div>
            <div class="wfoot">
              <button class="btn btn--ghost" id="wPrev">${icon('arrowL', 16)} السابق</button>
              <div class="row" style="gap:10px">
                <span class="tiny muted" id="wEstimate"></span>
                <button class="btn btn--primary" id="wNext">التالي ${icon('arrow', 16)}</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>`;
  },
  mount() {
    draft.step = 0; draft.items = []; draft.extras = []; draft.images = [];
    let map = null, mkA = null, mkB = null;

    const body = document.getElementById('wBody');
    const title = document.getElementById('wTitle');
    const count = document.getElementById('wCount');
    const prev = document.getElementById('wPrev');
    const next = document.getElementById('wNext');
    const est = document.getElementById('wEstimate');
    const titles = ['نوع النقل','عناوين الاستلام والتسليم','المنقولات والأغراض','الخدمات الإضافية والموعد','مراجعة الطلب وتأكيده'];

    function paint() {
      title.textContent = titles[draft.step];
      count.textContent = `خطوة ${draft.step + 1} من 5`;
      document.querySelectorAll('.wstep').forEach((el, i) => {
        el.classList.toggle('on', i === draft.step);
        el.classList.toggle('done', i < draft.step);
      });
      prev.disabled = draft.step === 0;
      next.innerHTML = draft.step === 4 ? `${icon('check', 16)} إرسال الطلب` : `التالي ${icon('arrow', 16)}`;
      const e = estimatePrice({ ...draft, distance: haversine(draft.pickup, draft.drop) });
      est.textContent = draft.step >= 2 ? `تقدير مبدئي: ${money(e.min)} – ${money(e.max)}` : '';
      body.innerHTML = [stepType, stepPlaces, stepItems, stepExtras, stepReview][draft.step]();
      bindStep();
    }

    /* --- step 1 --- */
    const stepType = () => `
      <div class="grid g-2">
        ${REQUEST_TYPES.map(t => `
          <label class="check ${draft.type === t.id ? 'on' : ''}" data-type="${t.id}" style="padding:18px">
            <input type="radio" name="rtype" value="${t.id}" ${draft.type === t.id ? 'checked' : ''} />
            <div><strong style="display:flex;align-items:center;gap:8px">${icon(t.icon, 18)} ${t.ar}</strong><span>${t.desc}</span></div>
          </label>`).join('')}
      </div>
      <div class="notice" style="margin-top:18px">${icon('sparkles', 18)}<div>مش متأكد من نوع النقل؟ اختار <b>نقل جزئي</b> لو عندك قطعة واحدة، أو <b>نقل شقة</b> لو بتنقل بيت كامل.</div></div>`;

    /* --- step 2 --- */
    const stepPlaces = () => `
      <div class="grid g-2">
        ${placeBlock('pickup', 'موقع الاستلام', 'من فين هنستلم؟')}
        ${placeBlock('drop', 'موقع التسليم', 'هنوصّل فين؟')}
      </div>
      <div class="field" style="margin-top:16px">
        <label>الخريطة — اضغط على الخريطة لتحديد الموقع</label>
        <div class="map" id="wMap"></div>
        <span class="hint">${icon('pin', 13)} العلامة البرتقالية للاستلام، والخضراء للتسليم. تقدر تسحبهم.</span>
      </div>`;

    const placeBlock = (k, label, ph) => {
      const p = draft[k];
      return `<div class="card card--flat">
        <div class="row row--between" style="margin-bottom:10px"><b style="font-size:15px">${icon(k === 'pickup' ? 'pin' : 'map', 17)} ${label}</b>
          <span class="pill tiny">${k === 'pickup' ? 'البداية' : 'النهاية'}</span></div>
        <div class="field"><label>المدينة / المنطقة</label>
          ${select({ name: k + 'City', value: p.city, options: Object.keys(CITIES).map(c => ({ value: c, label: c })) })}</div>
        <div class="field" style="margin-bottom:10px"><label>العنوان بالتفصيل</label>
          <input class="input" name="${k}Address" value="${esc(p.address)}" placeholder="${esc(ph)}" /></div>
        <div class="form-row">
          <div class="field" style="margin:0"><label>الدور</label><input class="input" name="${k}Floor" value="${esc(p.floor)}" placeholder="مثال: 3" /></div>
          <div class="field" style="margin:0"><label>أسانسير؟</label>
            ${select({ name: k + 'Elev', value: p.elevator ? '1' : '0', options: [{ value:'1', label:'موجود' }, { value:'0', label:'غير موجود' }] })}</div>
        </div>
      </div>`;
    };

    /* --- step 3 --- */
    const stepItems = () => `
      <div class="row row--between" style="margin-bottom:14px">
        <b style="font-size:15px">اختار الأغراض</b>
        <span class="pill tiny" id="volPill">الحجم: ${requestVolume(draft.items).toFixed(1)} م³</span>
      </div>
      <div class="chip-row" style="margin-bottom:18px">
        ${ITEM_CATALOG.map(it => {
          const cur = draft.items.find(x => x.name === it.name);
          return `<button class="chip ${cur ? 'on' : ''}" data-item="${esc(it.name)}" type="button">${esc(it.name)}${cur ? ` <span class="num">×${cur.qty}</span>` : ''}</button>`;
        }).join('')}
      </div>
      <div class="card card--flat">
        <div class="row row--between" style="margin-bottom:10px"><b style="font-size:14.5px">المنقولات المختارة</b><span class="tiny muted" id="itemsTotal">${draft.items.reduce((s,i)=>s+i.qty,0)} قطعة</span></div>
        <div id="itemsList">${itemsListHtml()}</div>
      </div>
      <div class="field" style="margin-top:18px">
        <label>${icon('image', 14)} صور المنقولات (اختياري) — المساعد الذكي بيقرأها ويقترح القايمة</label>
        <div class="file-drop" id="dropZone">
          ${icon('image', 26)}
          <div style="font-size:14px;margin-top:6px">اسحب الصور هنا أو اضغط للاختيار</div>
          <div class="tiny muted">JPG / PNG — لحد 5 صور</div>
          <input type="file" id="fileIn" accept="image/*" multiple hidden />
        </div>
        <div class="thumbs" id="thumbs">${draft.images.map((src, i) => `<div class="thumb"><img src="${src}" alt="" /><button data-rm="${i}" type="button">×</button></div>`).join('')}</div>
      </div>
      <div class="notice" style="margin-top:14px">${icon('sparkles', 18)}<div>التقدير مبدئي — شركة النقل بتأكده في العرض. ${draft.items.length ? `اقتراحنا: <b>${suggestVehicle(draft.items, draft.type).name}</b>` : ''}</div></div>`;

    function itemsListHtml() {
      if (!draft.items.length) return `<div class="tiny muted" style="padding:10px 0">لسه مختارتش حاجة — اختار من القايمة فوق.</div>`;
      return draft.items.map((it, i) => `
        <div class="row row--between" style="padding:9px 0;border-bottom:1px solid rgba(255,255,255,.06)">
          <span style="font-size:14px">${esc(it.name)}</span>
          <div class="row" style="gap:6px">
            <button class="btn btn--sm btn--ghost" data-dec="${i}" type="button">−</button>
            <span class="num" style="min-width:26px;text-align:center">${it.qty}</span>
            <button class="btn btn--sm btn--ghost" data-inc="${i}" type="button">+</button>
            <button class="btn btn--sm btn--danger" data-del="${i}" type="button">${icon('trash', 14)}</button>
          </div>
        </div>`).join('');
    }

    /* --- step 4 --- */
    const stepExtras = () => `
      <b style="font-size:15px">خدمات إضافية</b>
      <div class="grid g-2" style="margin-top:12px">
        ${EXTRAS.map(x => `
          <label class="check ${draft.extras.includes(x.id) ? 'on' : ''}" data-extra="${x.id}">
            <input type="checkbox" ${draft.extras.includes(x.id) ? 'checked' : ''} />
            <div style="min-width:0"><strong>${x.ar}</strong><span>${x.desc}</span></div>
            <span class="num tiny" style="margin-inline-start:auto;color:var(--orange-2);white-space:nowrap">+${money(x.price)}</span>
          </label>`).join('')}
      </div>
      <div class="divider"></div>
      <b style="font-size:15px">موعد النقل</b>
      <div class="form-row" style="margin-top:12px">
        <div class="field"><label>اليوم</label><input class="input" type="date" name="date" value="${esc(draft.date || new Date().toISOString().slice(0,10))}" min="${new Date().toISOString().slice(0,10)}" /></div>
        <div class="field"><label>الساعة</label><input class="input" type="time" name="time" value="${esc(draft.time)}" /></div>
      </div>
      <div class="field"><label>ملاحظات للسائق (اختياري)</label><textarea class="textarea" name="notes" placeholder="مثال: العمارة في آخر الشارع، في ركنة للعربية...">${esc(draft.notes)}</textarea></div>`;

    /* --- step 5 --- */
    const stepReview = () => {
      const e = estimatePrice({ ...draft, distance: haversine(draft.pickup, draft.drop) });
      const extrasSum = draft.extras.reduce((s, id) => s + (EXTRAS.find(x => x.id === id)?.price || 0), 0);
      return `
      <div class="grid g-2">
        <div class="card card--flat">
          <div class="tiny muted">نوع النقل</div>
          <div style="font-weight:700;margin-bottom:12px">${REQUEST_TYPES.find(t => t.id === draft.type).ar}</div>
          <div class="tiny muted">من</div>
          <div style="font-size:14.5px;margin-bottom:10px">${esc(draft.pickup.address || '—')} <span class="muted">· ${esc(draft.pickup.city)}</span></div>
          <div class="tiny muted">إلى</div>
          <div style="font-size:14.5px;margin-bottom:10px">${esc(draft.drop.address || '—')} <span class="muted">· ${esc(draft.drop.city)}</span></div>
          <div class="tiny muted">المسافة التقديرية</div>
          <div class="num" style="font-weight:700">${e.km} كم</div>
        </div>
        <div class="card card--flat">
          <div class="tiny muted">المنقولات (${draft.items.reduce((s,i)=>s+i.qty,0)} قطعة · ${requestVolume(draft.items).toFixed(1)} م³)</div>
          <div style="font-size:14px;margin-bottom:10px">${draft.items.map(i => `${esc(i.name)} ×${i.qty}`).join(' · ') || '—'}</div>
          <div class="tiny muted">الخدمات الإضافية</div>
          <div style="font-size:14px;margin-bottom:10px">${draft.extras.map(id => EXTRAS.find(x=>x.id===id)?.ar).join(' · ') || 'بدون'}</div>
          <div class="tiny muted">الموعد</div>
          <div style="font-size:14px">${esc(draft.date || '')} · ${esc(draft.time)}</div>
        </div>
      </div>
      <div class="card" style="margin-top:16px;background:linear-gradient(140deg,rgba(244,122,39,.16),rgba(16,27,45,.7))">
        <div class="row row--between" style="flex-wrap:wrap;gap:14px">
          <div><div class="tiny muted">العربية المقترحة</div><div style="font-weight:700">${esc(e.vehicle)}</div></div>
          <div><div class="tiny muted">نطاق السعر المتوقع</div><div class="num" style="font-weight:800;font-size:19px;color:var(--orange-2)">${money(e.min)} – ${money(e.max)}</div></div>
          <div><div class="tiny muted">خدمات إضافية</div><div class="num" style="font-weight:700">${money(extrasSum)}</div></div>
        </div>
        <p class="tiny muted" style="margin:12px 0 0">ده تقدير مبدئي بس. السعر النهائي بيجي من عروض شركات النقل بعد ما تشوفها وتقارنها.</p>
      </div>
      <label class="check" style="margin-top:16px"><input type="checkbox" id="agree" /><div><strong>أوافق على شروط الخدمة</strong><span>الطلب مجاني، والدفع بيتم بعد اختيار العرض.</span></div></label>`;
    };

    /* --- bindings --- */
    function bindStep() {
      const s = draft.step;
      if (s === 0) {
        body.querySelectorAll('[data-type]').forEach(el => el.onclick = () => { draft.type = el.dataset.type; paint(); });
      }
      if (s === 1) {
        ['pickup','drop'].forEach(k => {
          const city = body.querySelector(`[name="${k}City"]`);
          const addr = body.querySelector(`[name="${k}Address"]`);
          const fl = body.querySelector(`[name="${k}Floor"]`);
          const el = body.querySelector(`[name="${k}Elev"]`);
          city.onchange = () => {
            draft[k].city = city.value;
            const c = CITIES[city.value]; if (c) { draft[k].lat = c.lat; draft[k].lng = c.lng; syncMarkers(); }
          };
          addr.oninput = () => draft[k].address = addr.value;
          fl.oninput = () => draft[k].floor = fl.value;
          el.onchange = () => draft[k].elevator = el.value === '1';
        });
        drawMap();
      }
      if (s === 2) {
        body.querySelectorAll('[data-item]').forEach(b => b.onclick = () => {
          const name = b.dataset.item;
          const ex = draft.items.find(x => x.name === name);
          if (ex) ex.qty++; else draft.items.push({ name, qty: 1 });
          paint();
        });
        body.querySelectorAll('[data-inc]').forEach(b => b.onclick = () => { draft.items[+b.dataset.inc].qty++; paint(); });
        body.querySelectorAll('[data-dec]').forEach(b => b.onclick = () => { const it = draft.items[+b.dataset.dec]; it.qty--; if (it.qty <= 0) draft.items.splice(+b.dataset.dec, 1); paint(); });
        body.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { draft.items.splice(+b.dataset.del, 1); paint(); });
        const dz = document.getElementById('dropZone'), fi = document.getElementById('fileIn');
        dz.onclick = () => fi.click();
        dz.ondragover = e => { e.preventDefault(); dz.classList.add('over'); };
        dz.ondragleave = () => dz.classList.remove('over');
        dz.ondrop = e => { e.preventDefault(); dz.classList.remove('over'); readFiles(e.dataTransfer.files); };
        fi.onchange = () => readFiles(fi.files);
        body.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { draft.images.splice(+b.dataset.rm, 1); paint(); });
      }
      if (s === 3) {
        body.querySelectorAll('[data-extra]').forEach(el => el.onclick = e => {
          e.preventDefault();
          const id = el.dataset.extra;
          const i = draft.extras.indexOf(id);
          if (i >= 0) draft.extras.splice(i, 1); else draft.extras.push(id);
          paint();
        });
        body.querySelector('[name="date"]').onchange = e => draft.date = e.target.value;
        body.querySelector('[name="time"]').onchange = e => draft.time = e.target.value;
        body.querySelector('[name="notes"]').oninput = e => draft.notes = e.target.value;
      }
      if (s === 4) {
        const agree = document.getElementById('agree');
        agree.onchange = () => next.disabled = !agree.checked;
        next.disabled = !agree.checked;
      } else next.disabled = false;
    }

    function readFiles(files) {
      [...files].slice(0, 5 - draft.images.length).forEach(f => {
        if (!f.type.startsWith('image/')) return;
        const r = new FileReader();
        r.onload = () => {
          draft.images.push(r.result);
          const tw = document.getElementById('thumbs');
          if (tw) { const i = draft.images.length - 1; const div = document.createElement('div'); div.className = 'thumb'; div.innerHTML = `<img src="${r.result}" alt=""/><button data-rm="${i}" type="button">×</button>`; tw.appendChild(div); div.querySelector('button').onclick = () => { draft.images.splice(i,1); paint(); }; }
          // simulated AI recognition
          if (draft.images.length === 1) {
            const guesses = ['أريكة 3 مقاعد','سرير مزدوج','دولاب كبير','كرتونة','طاولة سفرة','تلفاز'];
            const pick = guesses[Math.floor(Math.random()*guesses.length)];
            if (!draft.items.find(x => x.name === pick)) draft.items.push({ name: pick, qty: 1 });
            toast(`المساعد الذكي تعرّف على: ${pick}`, 'ok');
          }
        };
        r.readAsDataURL(f);
      });
    }

    function drawMap() {
      const el = document.getElementById('wMap');
      map = makeMap(el, { center: [30.03, 31.35], zoom: 11, scroll: false });
      if (!map) return;
      mkA = L.marker([draft.pickup.lat, draft.pickup.lng], { icon: markerIcon('#F47A27','أ'), draggable: true }).addTo(map);
      mkB = L.marker([draft.drop.lat, draft.drop.lng], { icon: markerIcon('#24A47B','ب'), draggable: true }).addTo(map);
      mkA.on('dragend', () => { const p = mkA.getLatLng(); draft.pickup.lat = p.lat; draft.pickup.lng = p.lng; });
      mkB.on('dragend', () => { const p = mkB.getLatLng(); draft.drop.lat = p.lat; draft.drop.lng = p.lng; });
      map.on('click', e => {
        // move the closer marker to the click
        const a = map.distance(e.latlng, mkA.getLatLng()), b = map.distance(e.latlng, mkB.getLatLng());
        const target = a < b ? mkA : mkB, key = a < b ? 'pickup' : 'drop';
        target.setLatLng(e.latlng);
        draft[key].lat = e.latlng.lat; draft[key].lng = e.latlng.lng;
      });
      setTimeout(() => map.invalidateSize(), 200);
    }
    function syncMarkers() {
      if (!map) return;
      mkA?.setLatLng([draft.pickup.lat, draft.pickup.lng]);
      mkB?.setLatLng([draft.drop.lat, draft.drop.lng]);
    }

    prev.onclick = () => { if (draft.step > 0) { draft.step--; paint(); } };
    next.onclick = () => {
      // validate
      if (draft.step === 1) {
        if (!draft.pickup.address.trim() || !draft.drop.address.trim()) { toast('اكتب عنوان الاستلام والتسليم', 'err'); return; }
      }
      if (draft.step === 2 && !draft.items.length) { toast('ضيف على الأقل غرض واحد', 'err'); return; }
      if (draft.step === 3) {
        if (!draft.date) draft.date = new Date().toISOString().slice(0,10);
      }
      if (draft.step < 4) { draft.step++; paint(); return; }
      // submit
      const req = createRequest({
        type: draft.type,
        pickup: { ...draft.pickup },
        drop: { ...draft.drop },
        items: [...draft.items],
        extras: [...draft.extras],
        date: draft.date, time: draft.time, notes: draft.notes,
        images: draft.images.slice(0, 3),
        distance: Math.round(haversine(draft.pickup, draft.drop) * 10) / 10
      });
      toast('تم إنشاء الطلب — بنستلم عروض شركات النقل دلوقتي', 'ok');
      location.hash = '#/request/' + req.id;
    };

    paint();
  }
};

/* ==================== MY REQUESTS ==================== */
export const myRequests = {
  html() {
    const d = db();
    if (!d.requests.length) {
      return `<section class="section"><div class="wrap">${emptyState('مفيش طلبات لسه', 'ابدأ أول طلب نقل واستلم عروض من شركات موثقة.', 'truck',
        `<a href="#/request/new" class="btn btn--primary">${icon('plus', 17)} اطلب نقل</a>`)}</div></section>`;
    }
    return `<section class="section section--tight">
      <div class="wrap">
        <div class="row row--between" style="margin-bottom:22px">
          <div><span class="eyebrow">طلباتي</span><h1 class="h-sec" style="margin:0">كل طلبات النقل</h1></div>
          <a href="#/request/new" class="btn btn--primary">${icon('plus', 17)} طلب جديد</a>
        </div>
        <div class="stack">
          ${d.requests.map(reqCard).join('')}
        </div>
      </div>
    </section>`;
  }
};

function reqCard(r) {
  const co = currentCompanyFor(r);
  return `<a href="#/${r.status === 'pending' || r.status === 'quoted' ? 'request' : 'track'}/${r.id}" class="card card--hover" style="display:block">
    <div class="row row--between" style="gap:14px;flex-wrap:wrap">
      <div class="row" style="gap:14px">
        <div class="svc__icon" style="margin:0;width:44px;height:44px">${icon(REQUEST_TYPES.find(t=>t.id===r.type)?.icon || 'box', 20)}</div>
        <div>
          <div class="row" style="gap:8px"><b style="font-size:16px">${esc(r.pickup.city)} ← ${esc(r.drop.city)}</b>${statusBadge(r.status)}</div>
          <div class="tiny muted">${esc(r.code)} · ${REQUEST_TYPES.find(t=>t.id===r.type)?.ar || ''} · ${fmtDate(r.createdAt)}</div>
        </div>
      </div>
      <div class="row" style="gap:18px">
        <div class="center"><div class="tiny muted">العروض</div><div class="num" style="font-weight:700">${r.quotes.length}</div></div>
        <div class="center"><div class="tiny muted">${r.booking ? 'السعر' : 'المسافة'}</div><div class="num" style="font-weight:700">${r.booking ? money(r.booking.price) : (r.distance || 0) + ' كم'}</div></div>
        <span class="btn btn--ghost btn--sm">${r.status === 'pending' || r.status === 'quoted' ? 'العروض' : 'تتبع'} ${icon('arrow', 14)}</span>
      </div>
    </div>
  </a>`;
}

/* ==================== REQUEST DETAIL / QUOTES ==================== */
export const requestDetail = {
  html({ params }) {
    const d = db();
    const r = syncTrip(d.requests.find(x => x.id === params[0]));
    if (!r) return `<section class="section"><div class="wrap">${emptyState('الطلب مش موجود', 'يمكن اتحذف أو اللينك غلط.', 'box', `<a href="#/requests" class="btn btn--primary">طلباتي</a>`)}</div></section>`;
    const est = estimatePrice(r);
    const pending = r.status === 'pending';
    const hasQuotes = r.quotes.length > 0;

    return `<section class="section section--tight">
      <div class="wrap">
        <div class="row row--between" style="margin-bottom:20px;flex-wrap:wrap;gap:12px">
          <div>
            <a href="#/requests" class="tiny muted">${icon('arrowL', 13)} كل الطلبات</a>
            <h1 class="h-sec" style="margin:6px 0 4px;font-size:clamp(22px,3vw,32px)">${esc(r.pickup.city)} ← ${esc(r.drop.city)}</h1>
            <div class="row tiny muted" style="gap:10px"><span>${esc(r.code)}</span>·<span>${fmtDate(r.createdAt, true)}</span>·<span>${REQUEST_TYPES.find(t=>t.id===r.type)?.ar}</span></div>
          </div>
          <div class="row">${statusBadge(r.status)}${r.booking ? `<a href="#/track/${r.id}" class="btn btn--primary btn--sm">${icon('map', 15)} تتبع الشحنة</a>` : ''}</div>
        </div>

        <div class="grid" style="grid-template-columns:1.55fr .95fr;gap:22px;align-items:start">
          <div class="stack">
            ${pending ? `<div class="card" style="text-align:center;padding:34px">
              <span class="loader" style="width:30px;height:30px"></span>
              <h3 style="margin:16px 0 6px;font-size:19px">بنبعت طلبك لشركات النقل</h3>
              <p class="small muted" style="margin:0">العروض بتوصل عادةً في أقل من دقيقة. الصفحة هتتحدث لوحدها.</p>
            </div>` : ''}
            ${hasQuotes ? `
              <div class="card">
                <div class="row row--between" style="margin-bottom:16px">
                  <h3 style="margin:0;font-size:18px">${icon('quote', 18)} ${r.quotes.length} عرض من شركات نقل</h3>
                  <span class="tiny muted">مرتبة بالأقل سعرًا</span>
                </div>
                <div class="stack">
                  ${r.quotes.map((q, i) => quoteRow(r, q, i)).join('')}
                </div>
                ${r.booking ? `<div class="notice notice--ok" style="margin-top:16px">${icon('check', 18)}<div>تم اختيار عرض <b>${esc(currentCompanyFor(r)?.name || '')}</b> — تقدر تتابع الرحلة من صفحة التتبع.</div></div>` : ''}
              </div>` : ''}

            <div class="card">
              <h3 style="font-size:17px;margin-bottom:14px">تفاصيل الطلب</h3>
              <div class="grid g-2" style="gap:16px">
                <div><div class="tiny muted">الاستلام</div><div style="font-size:14px">${esc(r.pickup.address)}<br><span class="muted">${esc(r.pickup.city)} · الدور ${esc(r.pickup.floor || '—')} · ${r.pickup.elevator ? 'أسانسير' : 'بدون أسانسير'}</span></div></div>
                <div><div class="tiny muted">التسليم</div><div style="font-size:14px">${esc(r.drop.address)}<br><span class="muted">${esc(r.drop.city)} · الدور ${esc(r.drop.floor || '—')} · ${r.drop.elevator ? 'أسانسير' : 'بدون أسانسير'}</span></div></div>
              </div>
              <div class="divider"></div>
              <div class="tiny muted">المنقولات</div>
              <div style="font-size:14px;margin-bottom:10px">${r.items.map(i => `${esc(i.name)} ×${i.qty}`).join(' · ')}</div>
              <div class="tiny muted">الخدمات الإضافية</div>
              <div style="font-size:14px;margin-bottom:10px">${r.extras.map(id => EXTRAS.find(x=>x.id===id)?.ar).filter(Boolean).join(' · ') || 'بدون'}</div>
              <div class="tiny muted">الموعد المطلوب</div>
              <div style="font-size:14px">${esc(r.date || '—')} · ${esc(r.time || '—')}</div>
              ${r.notes ? `<div class="tiny muted" style="margin-top:10px">ملاحظات</div><div style="font-size:14px">${esc(r.notes)}</div>` : ''}
            </div>
          </div>

          <div class="stack">
            <div class="card card--flat">
              <div class="tiny muted">نطاق السعر المتوقع</div>
              <div class="num" style="font-size:22px;font-weight:800;color:var(--orange-2)">${money(est.min)} – ${money(est.max)}</div>
              <div class="tiny muted" style="margin-top:4px">${est.km} كم · ${esc(est.vehicle)}</div>
            </div>
            <div class="card card--flat">
              <h4 style="font-size:15px;margin-bottom:10px">${icon('shield', 16)} ليه واصِل؟</h4>
              <div class="stack" style="gap:8px">
                ${['الدفع بعد التسليم','إلغاء مجاني قبل التأكيد','شركات متحقَّق منها','دعم على واتساب'].map(t => `<div class="row tiny" style="gap:8px"><span style="color:var(--green)">${icon('check', 14)}</span>${t}</div>`).join('')}
              </div>
            </div>
            <button class="btn btn--danger btn--block" id="cancelReq">إلغاء الطلب</button>
          </div>
        </div>
      </div>
    </section>`;
  },
  mount({ params }) {
    const r = () => db().requests.find(x => x.id === params[0]);
    const req = r();
    if (!req) return;

    document.querySelectorAll('[data-accept]').forEach(b => b.onclick = () => {
      const qid = b.dataset.accept;
      const q = r().quotes.find(x => x.id === qid);
      const co = db().companies.find(c => c.id === q.companyId);
      modal({
        title: 'تأكيد الحجز',
        body: `<p style="color:#C6D4E4;margin-top:0">هتحجز مع <b>${esc(co.name)}</b> بسعر <b class="num">${money(q.price)}</b>.</p>
          <div class="stack" style="gap:8px;font-size:14px">
            <div class="row row--between"><span class="muted">العربية</span><b>${esc(q.vehicle)}</b></div>
            <div class="row row--between"><span class="muted">العمالة</span><b>${q.workers} أفراد</b></div>
            <div class="row row--between"><span class="muted">التأمين</span><b>${q.insurance ? 'مشمول' : 'غير مشمول'}</b></div>
            <div class="row row--between"><span class="muted">الوصول المتوقع</span><b>${esc(q.eta)}</b></div>
            <div class="row row--between"><span class="muted">الدفع</span><b>بعد التسليم</b></div>
          </div>
          <div class="notice notice--warn" style="margin-top:16px">${icon('clock', 16)}<div>الإلغاء بعد التأكيد قبل أقل من 12 ساعة من الموعد عليه 10% غرامة.</div></div>`,
        actions: `<button class="btn btn--ghost" data-close>رجوع</button><button class="btn btn--primary" data-yes>تأكيد الحجز</button>`,
        onMount(el, close) { el.querySelector('[data-yes]').onclick = () => { close(); acceptQuote(req.id, qid); toast('تم تأكيد الحجز — تقدر تتابع الرحلة', 'ok'); location.hash = '#/track/' + req.id; }; }
      });
    });

    document.getElementById('cancelReq')?.addEventListener('click', () => {
      modal({
        title: 'إلغاء الطلب', body: `<p style="color:#C6D4E4;margin:0">متأكد إنك عايز تلغي الطلب ${esc(req.code)}؟</p>`,
        actions: `<button class="btn btn--ghost" data-close>رجوع</button><button class="btn btn--danger" data-yes>إلغاء الطلب</button>`,
        onMount(el, close) { el.querySelector('[data-yes]').onclick = () => { close(); advanceStatus(req.id, 'cancelled', 'ألغى العميل الطلب'); toast('تم إلغاء الطلب'); location.hash = '#/requests'; }; }
      });
    });

    // poll for incoming quotes
    if (req.status === 'pending') {
      const t = setInterval(() => {
        const cur = r();
        if (!cur || cur.status !== 'pending') { clearInterval(t); if (cur?.quotes.length) location.reload(); }
      }, 2500);
      setTimeout(() => clearInterval(t), 30000);
    }
  }
};

function quoteRow(r, q, i) {
  const d = db();
  const co = d.companies.find(c => c.id === q.companyId) || {};
  const chosen = r.booking?.quoteId === q.id;
  const best = i === 0;
  return `<div class="quote ${best ? 'best' : ''}">
    <div class="row row--between" style="gap:14px;flex-wrap:wrap">
      <div class="row" style="gap:12px">
        <div class="co__logo" style="background:${co.color || '#F47A27'};width:44px;height:44px;font-size:17px">${esc(co.short || '؟')}</div>
        <div>
          <div class="row" style="gap:8px"><b style="font-size:15px">${esc(co.name || 'شركة')}</b>
            ${co.verified ? `<span class="pill pill--green" style="padding:2px 8px;font-size:11px">${icon('shield', 11)} موثقة</span>` : ''}
            ${best ? `<span class="pill pill--orange" style="padding:2px 8px;font-size:11px">أفضل سعر</span>` : ''}
            ${chosen ? `<span class="pill pill--green" style="padding:2px 8px;font-size:11px">مختار</span>` : ''}</div>
          <div class="co__meta">${stars(co.rating || 0, 12)} <span class="num">${co.rating || 0}</span> · ${esc(q.vehicle)} · ${q.workers} عمال · ${q.insurance ? 'تأمين مشمول' : 'بدون تأمين'}</div>
        </div>
      </div>
      <div class="row" style="gap:16px">
        <div style="text-align:end"><div class="quote__price">${money(q.price)}</div><div class="tiny muted">الوصول: ${esc(q.eta)}</div></div>
        ${r.booking ? (chosen ? `<span class="btn btn--sm btn--ok" style="pointer-events:none">${icon('check', 14)} محجوز</span>` : `<span class="btn btn--sm btn--ghost" style="opacity:.5;pointer-events:none">مغلق</span>`)
          : `<button class="btn btn--primary btn--sm" data-accept="${q.id}">اختار العرض</button>`}
      </div>
    </div>
    ${q.note ? `<div class="tiny muted" style="margin-top:10px;padding-top:10px;border-top:1px solid rgba(255,255,255,.07)">${esc(q.note)}</div>` : ''}
  </div>`;
}

/* ==================== TRACKING ==================== */
export const track = {
  html({ params }) {
    const d = db();
    const r = syncTrip(d.requests.find(x => x.id === params[0]));
    if (!r) return `<section class="section"><div class="wrap">${emptyState('الطلب مش موجود','','box',`<a href="#/requests" class="btn btn--primary">طلباتي</a>`)}</div></section>`;
    const co = currentCompanyFor(r);
    const st = STATUS[r.status] || { ar: r.status, pct: 0 };
    const events = r.events || [];
    const doneStatuses = events.map(e => e.status);

    return `<section class="section section--tight">
      <div class="wrap">
        <div class="row row--between" style="margin-bottom:18px;flex-wrap:wrap;gap:12px">
          <div>
            <a href="#/requests" class="tiny muted">${icon('arrowL', 13)} كل الطلبات</a>
            <h1 class="h-sec" style="margin:6px 0 4px;font-size:clamp(22px,3vw,32px)">تتبع الشحنة</h1>
            <div class="row tiny muted" style="gap:10px"><span>${esc(r.code)}</span>·<span>${esc(r.pickup.city)} ← ${esc(r.drop.city)}</span></div>
          </div>
          <div class="row">${statusPill(r.status)}</div>
        </div>

        <div class="card" style="margin-bottom:18px">
          <div class="row row--between" style="margin-bottom:10px;flex-wrap:wrap;gap:10px">
            <b style="font-size:15px">${esc(st.ar)}</b>
            <span class="tiny muted num">${st.pct}% مكتمل</span>
          </div>
          <div class="progress"><i style="width:${st.pct}%"></i></div>
          <div class="row row--between tiny muted" style="margin-top:8px"><span>${esc(r.pickup.city)}</span><span>${esc(r.drop.city)}</span></div>
          <div class="divider" style="margin:14px 0"></div>
          <div class="row row--between" style="flex-wrap:wrap;gap:12px">
            <div class="row" style="gap:8px">${icon('clock', 16)}<span style="font-size:14px">الوصول المتوقع: <b>${r.status === 'delivered' || r.status === 'rated' ? 'تم التسليم' : ['in_transit','picked_up','to_pickup'].includes(r.status) ? Math.max(5, Math.round((1 - (driverPosition(r)?.pct || 0.3)) * 45)) + ' دقيقة' : 'بعد تأكيد الرحلة'}</b></span></div>
            <div class="row" style="gap:8px">${icon('truck', 16)}<span style="font-size:14px">${esc(r.booking?.vehicle || '—')}</span></div>
          </div>
          ${['confirmed','to_pickup','picked_up'].includes(r.status) ? `<div class="notice" style="margin-top:14px">${icon('bell', 16)}<div>الرحلة لسه مبدأتش. تقدر تحدّث الحالة من <a href="#/driver" style="color:var(--orange-2)">بوابة السائق</a> في النسخة التجريبية.</div></div>` : ''}
        </div>

        <div class="grid" style="grid-template-columns:1.4fr .9fr;gap:20px;align-items:start">
          <div class="stack">
            <div class="map" id="trackMap"></div>
            <div class="card">
              <div class="row row--between" style="margin-bottom:14px"><h3 style="margin:0;font-size:17px">سجل الرحلة</h3><span class="tiny muted">${events.length} تحديث</span></div>
              <div class="tl">
                ${STATUS_ORDER.map(s => {
                  const ev = events.find(e => e.status === s);
                  const idx = STATUS_ORDER.indexOf(r.status);
                  const done = ev && STATUS_ORDER.indexOf(s) <= idx;
                  return `<div class="tl__item ${done ? (s === r.status ? 'on' : 'done') : ''}"><span class="tl__dot"></span>
                    <div class="tl__t">${esc(STATUS[s].ar)}</div>
                    <div class="tl__d">${ev ? fmtDate(ev.at, true) + (ev.note ? ' · ' + esc(ev.note) : '') : 'في الانتظار'}</div></div>`;
                }).join('')}
              </div>
            </div>
          </div>

          <div class="stack">
            <div class="card">
              <div class="row" style="gap:12px">
                <div class="co__logo" style="background:${co?.color || '#F47A27'};width:48px;height:48px">${esc(co?.short || '؟')}</div>
                <div><div class="tiny muted">شركة النقل</div><b>${esc(co?.name || '—')}</b><div class="co__meta">${stars(co?.rating || 0, 12)} ${co?.rating || 0}</div></div>
              </div>
              <div class="divider"></div>
              <div class="row row--between"><div><div class="tiny muted">السائق</div><b style="font-size:14.5px">${esc(r.driver?.name || 'محمد سعيد')}</b></div>
                <div style="text-align:end"><div class="tiny muted">العربية</div><b style="font-size:14.5px">${esc(r.booking?.vehicle || '—')}</b></div></div>
              <div class="row" style="margin-top:14px">
                <a href="tel:${esc(r.driver?.phone || '01000000000')}" class="btn btn--ghost btn--sm" style="flex:1">${icon('phone', 15)} اتصال</a>
                <a href="https://wa.me/${esc((r.driver?.phone || '201000000000').replace(/^0/,'20'))}" target="_blank" rel="noopener" class="btn btn--ok btn--sm" style="flex:1">${icon('whatsapp', 15)} واتساب</a>
              </div>
            </div>

            <div class="card">
              <div class="row row--between" style="margin-bottom:10px"><h4 style="margin:0;font-size:15px">${icon('bell', 16)} تحديثات الطلب</h4><span class="dot-live"></span></div>
              <div class="stack" style="gap:8px">
                ${events.slice(-4).reverse().map(e => `<div class="row tiny" style="gap:8px;align-items:flex-start"><span style="color:var(--orange-2)">${icon('check', 13)}</span><div><b style="font-size:13px">${esc(STATUS[e.status]?.ar || e.status)}</b><div class="muted">${timeAgo(e.at)}</div></div></div>`).join('')}
              </div>
            </div>

            ${['in_transit','picked_up','to_pickup'].includes(r.status) ? `<button class="btn btn--primary btn--block" id="confirmDeliver">${icon('check', 17)} أؤكد استلام الشحنة</button>` : ''}
            ${r.status === 'delivered' ? `<button class="btn btn--primary btn--block" id="rateBtn">${icon('star', 17)} قيّم الخدمة</button>` : ''}
            ${r.status === 'rated' ? `<div class="card card--flat center"><div class="tiny muted">تقييمك</div>${stars(r.review?.rating || 0, 18)}<div class="tiny" style="margin-top:6px">${esc(r.review?.text || '')}</div></div>` : ''}

            <div class="card">
              <h4 style="margin:0 0 10px;font-size:15px">${icon('whatsapp', 16)} محادثة مع السائق</h4>
              <div class="stack" id="chatBox" style="gap:8px;max-height:220px;overflow:auto">
                ${(r.chat || []).map(m => `<div class="tiny" style="align-self:${m.from === 'me' ? 'flex-end' : 'flex-start'};background:${m.from === 'me' ? 'rgba(244,122,39,.18)' : 'rgba(255,255,255,.05)'};padding:8px 12px;border-radius:12px;max-width:85%">${esc(m.text)}</div>`).join('') || '<div class="tiny muted">ابدأ المحادثة لو محتاج تحدد حاجة مع السائق.</div>'}
              </div>
              <div class="row" style="margin-top:10px;gap:8px">
                <input class="input" id="chatIn" placeholder="اكتب رسالة..." />
                <button class="btn btn--primary btn--sm" id="chatSend">${icon('arrow', 15)}</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>`;
  },
  mount({ params }) {
    const r = () => db().requests.find(x => x.id === params[0]);
    const req = r();
    if (!req) return;

    const el = document.getElementById('trackMap');
    const map = makeMap(el, { center: [req.pickup.lat, req.pickup.lng], zoom: 12, scroll: false });
    if (map) {
      const A = L.marker([req.pickup.lat, req.pickup.lng], { icon: markerIcon('#F47A27','أ') }).addTo(map);
      const B = L.marker([req.drop.lat, req.drop.lng], { icon: markerIcon('#24A47B','ب') }).addTo(map);
      const pos = driverPosition(req);
      if (pos) L.marker([pos.lat, pos.lng], { icon: truckIcon() }).addTo(map);
      L.polyline([[req.pickup.lat, req.pickup.lng], [req.drop.lat, req.drop.lng]], { color: '#F47A27', weight: 3, dashArray: '8 8', opacity: .8 }).addTo(map);
      map.fitBounds([[req.pickup.lat, req.pickup.lng], [req.drop.lat, req.drop.lng]], { padding: [40, 40] });
      setTimeout(() => map.invalidateSize(), 250);
    }

    document.getElementById('chatSend')?.addEventListener('click', () => {
      const inp = document.getElementById('chatIn');
      const text = inp.value.trim(); if (!text) return;
      const cur = r();
      cur.chat = cur.chat || [];
      cur.chat.push({ from: 'me', text, at: new Date().toISOString() });
      save();
      inp.value = '';
      const box = document.getElementById('chatBox');
      box.insertAdjacentHTML('beforeend', `<div class="tiny" style="align-self:flex-end;background:rgba(244,122,39,.18);padding:8px 12px;border-radius:12px;max-width:85%">${esc(text)}</div>`);
      box.scrollTop = box.scrollHeight;
      setTimeout(() => {
        const reply = 'تمام يا فندم، أنا في الطريق وهتصل قبل الميعاد بشوية.';
        cur.chat.push({ from: 'driver', text: reply, at: new Date().toISOString() });
        save();
        box.insertAdjacentHTML('beforeend', `<div class="tiny" style="align-self:flex-start;background:rgba(255,255,255,.05);padding:8px 12px;border-radius:12px;max-width:85%">${esc(reply)}</div>`);
        box.scrollTop = box.scrollHeight;
      }, 1400);
    });

    document.getElementById('confirmDeliver')?.addEventListener('click', () => {
      advanceStatus(req.id, 'delivered', 'أكد العميل استلام الشحنة');
      toast('تم تأكيد الاستلام — شكرًا ليك', 'ok');
      location.reload();
    });

    document.getElementById('rateBtn')?.addEventListener('click', () => {
      modal({
        title: 'قيّم الخدمة',
        body: `<div class="center" style="margin-bottom:14px"><div class="tiny muted">إيه رأيك في الرحلة؟</div>
          <div class="row" style="justify-content:center;gap:8px;margin-top:12px" id="rateStars">
            ${[1,2,3,4,5].map(n => `<button type="button" data-r="${n}" style="background:none;border:0;font-size:30px;color:#4B5B72;cursor:pointer;line-height:1">★</button>`).join('')}
          </div></div>
          <textarea class="textarea" id="rateText" placeholder="اكتب تجربتك (اختياري)"></textarea>`,
        actions: `<button class="btn btn--ghost" data-close>لاحقًا</button><button class="btn btn--primary" data-yes>إرسال التقييم</button>`,
        onMount(el, close) {
          let val = 5;
          const btns = [...el.querySelectorAll('[data-r]')];
          const paintStars = () => btns.forEach((b, i) => b.style.color = i < val ? '#F0B429' : '#4B5B72');
          paintStars();
          btns.forEach(b => b.onclick = () => { val = +b.dataset.r; paintStars(); });
          el.querySelector('[data-yes]').onclick = () => {
            addReview(req.id, val, el.querySelector('#rateText').value.trim() || 'خدمة ممتازة');
            close(); toast('شكرًا على تقييمك', 'ok'); location.reload();
          };
        }
      });
    });
  }
};

/* ==================== PROFILE ==================== */
export const profile = {
  html() {
    const d = db();
    const p = d.profile;
    return `<section class="section section--tight">
      <div class="wrap" style="max-width:760px">
        <div class="row" style="margin-bottom:20px">
          <div class="avatar" style="width:58px;height:58px;font-size:22px">${esc((p.name || 'و').charAt(0))}</div>
          <div><h1 class="h-sec" style="margin:0;font-size:26px">${esc(p.name || 'عميل واصِل')}</h1><div class="tiny muted">${esc(p.phone || 'ضيف بياناتك عشان الطلبات تتعرف عليك')}</div></div>
        </div>
        <form class="card card--pad-lg" id="profileForm">
          <h3 class="h-sub" style="font-size:18px">بياناتي</h3>
          <div class="form-row">
            <div class="field"><label>الاسم</label><input class="input" name="name" value="${esc(p.name)}" placeholder="اسمك بالكامل" /></div>
            <div class="field"><label>الموبايل</label><input class="input" name="phone" value="${esc(p.phone)}" placeholder="01xxxxxxxxx" inputmode="tel" /></div>
          </div>
          <div class="field"><label>البريد الإلكتروني</label><input class="input" name="email" type="email" value="${esc(p.email)}" placeholder="you@mail.com" /></div>
          <div class="field"><label>العنوان الافتراضي</label><input class="input" name="address" value="${esc(p.address)}" placeholder="المدينة، الشارع، رقم العمارة" /></div>
          <button class="btn btn--primary" type="submit">${icon('check', 17)} حفظ البيانات</button>
        </form>
        <div class="card" style="margin-top:18px">
          <h4 style="font-size:15px;margin-bottom:12px">حساباتي</h4>
          <div class="grid g-2">
            <a href="#/requests" class="card card--flat card--hover" style="padding:16px">${icon('list', 20)} <b style="font-size:14.5px">طلباتي</b><div class="tiny muted">${db().requests.length} طلب</div></a>
            <a href="#/company" class="card card--flat card--hover" style="padding:16px">${icon('truck', 20)} <b style="font-size:14.5px">بوابة الشركات</b><div class="tiny muted">عندك شركة نقل؟</div></a>
          </div>
        </div>
      </div>
    </section>`;
  },
  mount() {
    document.getElementById('profileForm')?.addEventListener('submit', e => {
      e.preventDefault();
      const f = new FormData(e.target);
      const d = db();
      d.profile = { name: f.get('name').trim(), phone: f.get('phone').trim(), email: f.get('email').trim(), address: f.get('address').trim() };
      save();
      toast('تم حفظ بياناتك', 'ok');
      location.reload();
    });
  }
};
