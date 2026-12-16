/* WASEL — data store (client-side persistence) */
const KEY = 'wasel_db_v1';

export const STATUS = {
  pending:   { ar: 'بانتظار العروض', short: 'بانتظار', pct: 8 },
  quoted:    { ar: 'عروض متاحة', short: 'عروض', pct: 22 },
  confirmed: { ar: 'تم تأكيد الحجز', short: 'مؤكد', pct: 36 },
  to_pickup: { ar: 'في الطريق للاستلام', short: 'للاستلام', pct: 52 },
  picked_up: { ar: 'تم استلام الأغراض', short: 'استلام', pct: 66 },
  in_transit:{ ar: 'جاري النقل', short: 'جاري', pct: 82 },
  delivered: { ar: 'تم التسليم', short: 'تسليم', pct: 100 },
  rated:     { ar: 'مكتمل ومُقيَّم', short: 'مكتمل', pct: 100 },
  cancelled: { ar: 'ملغي', short: 'ملغي', pct: 0 }
};
export const STATUS_ORDER = ['pending','quoted','confirmed','to_pickup','picked_up','in_transit','delivered','rated'];

export const REQUEST_TYPES = [
  { id:'apartment', ar:'نقل شقة', desc:'عقار كامل: غرف، مطبخ، أثاث', icon:'home' },
  { id:'office',    ar:'نقل مكتب', desc:'مكاتب، أجهزة، ملفات', icon:'briefcase' },
  { id:'cargo',     ar:'نقل بضائع', desc:'شحنات تجارية وكميات', icon:'box' },
  { id:'single',    ar:'نقل جزئي', desc:'قطعة أو جهاز واحد', icon:'sofa' }
];

export const EXTRAS = [
  { id:'packing',  ar:'تغليف احترافي', price:450, desc:'بلاستيك فقاعي + كراتين + شرائط' },
  { id:'workers',  ar:'عمال تحميل', price:350, desc:'2 عمال محترفين للتحميل والتنزيل' },
  { id:'assembly', ar:'فك وتركيب', price:400, desc:'فك وتركيب غرف النوم والدواليب' },
  { id:'insurance',ar:'تأمين على المنقولات', price:250, desc:'تغطية حتى 20,000 ج.م' },
  { id:'storage',  ar:'تخزين مؤقت', price:300, desc:'مخزن آمن لحد 7 أيام' },
  { id:'cleaning', ar:'تنظيف بعد النقل', price:200, desc:'تنظيف المكان القديم' }
];

export const ITEM_CATALOG = [
  { name:'أريكة 3 مقاعد', m3:1.6, w:70 }, { name:'أريكة 2 مقاعد', m3:1.1, w:50 },
  { name:'سرير مزدوج', m3:2.0, w:90 }, { name:'سرير فردي', m3:1.2, w:55 },
  { name:'دولاب كبير', m3:2.2, w:110 }, { name:'دولاب صغير', m3:1.1, w:60 },
  { name:'طاولة سفرة', m3:1.3, w:65 }, { name:'كرسي', m3:0.25, w:8 },
  { name:'ثلاجة', m3:1.1, w:85 }, { name:'غسالة', m3:0.7, w:70 },
  { name:'تلفاز', m3:0.35, w:15 }, { name:'كرتونة', m3:0.12, w:12 },
  { name:'سجادة', m3:0.2, w:10 }, { name:'مكتب', m3:1.0, w:45 },
  { name:'مكيف', m3:0.4, w:35 }, { name:'بوتاجاز', m3:0.5, w:50 }
];

export const CITIES = {
  'مدينة نصر':      { lat:30.0511, lng:31.3656 },
  'المعادي':        { lat:29.9602, lng:31.2569 },
  'التجمع الخامس':  { lat:30.0131, lng:31.4358 },
  'مدينتي':         { lat:30.0930, lng:31.6350 },
  'الشيخ زايد':     { lat:30.0166, lng:30.9722 },
  '6 أكتوبر':       { lat:29.9285, lng:30.9188 },
  'المهندسين':      { lat:30.0588, lng:31.2001 },
  'الزمالك':        { lat:30.0606, lng:31.2197 },
  'مصر الجديدة':    { lat:30.0910, lng:31.3340 },
  'حلوان':          { lat:29.8500, lng:31.3333 },
  'شبرا':           { lat:30.1240, lng:31.2450 },
  'العبور':         { lat:30.2280, lng:31.4720 }
};

const now = Date.now();
const iso = (msAgo = 0) => new Date(now - msAgo).toISOString();

const SEED = {
  version: 1,
  settings: {
    brandAr: 'واصِل', brandEn: 'WASEL',
    tagline: 'منصة ذكية لخدمات النقل ونقل الأثاث والبضائع',
    heroTitle: 'نقل أثاثك بأمان… من الباب للباب',
    heroSubtitle: 'اطلب نقل في دقيقة، استلم عروض أسعار من شركات نقل موثقة، اختار الأنسب لك، وتابع الشحنة لحظة بلحظة لحد ما توصل.',
    heroBadge: 'أول منصة نقل بمزاد عروض في مصر',
    heroImage: 'wasel-hero.webp',
    bgImage: 'wasel-bg.webp',
    phone: '19555', whatsapp: '201000000000',
    email: 'hello@wasel.eg', address: 'التجمع الخامس، القاهرة الجديدة، مصر',
    workHours: 'من السبت للخميس · 8 صباحًا – 10 مساءً',
    adminPassword: '',
    aboutTitle: 'بنخلي نقل الأثاث تجربة سهلة… مش يوم كامل من القلق',
    aboutText: 'واصِل بدأت من مشكلة بسيطة: حد عايز ينقل شقة، ومش عارف ياخد سعر مين ولا يثق في مين. عملنا منصة تجمع شركات النقل الموثقة في مكان واحد، العميل يوصف طلبه مرة واحدة، والشركات تتنافس بعروض واضحة، ويقدر يتابع كل خطوة لحد التسليم.',
    aboutPoints: [
      'شركات نقل متحقَّق منها رسميًا قبل ما تظهر على المنصة',
      'عروض أسعار مفتوحة تقدر تقارنها بالسعر والوقت والتقييم',
      'تتبع لحظي للسائق + إثبات استلام وتسليم بالصور',
      'دفع آمن بعد تأكيد التسليم أو أونلاين'
    ],
    stats: [
      { v: '2,480+', l: 'رحلة مكتملة' },
      { v: '86', l: 'شركة نقل موثقة' },
      { v: '4.8', l: 'متوسط تقييم العملاء' },
      { v: '24/7', l: 'دعم ومتابعة' }
    ],
    social: { facebook:'#', instagram:'#', tiktok:'#', whatsapp:'201000000000' }
  },
  services: [
    { id:'s1', icon:'home', title:'نقل الأثاث والشقق', desc:'نقل كامل للشقة أو الفيلا: فك وتركيب، تغليف، وتحميل بعمالة مدرَّبة.', priceFrom: 1200,
      features:['فك وتركيب غرف النوم','تغليف بمواد حماية','عمال تحميل وتنزيل','تأمين على المنقولات'] },
    { id:'s2', icon:'box', title:'نقل البضائع والشحنات', desc:'نقل تجاري للمحلات والمخازن بسيارات مغلقة وحمولات كبيرة.', priceFrom: 900,
      features:['سيارات مغلقة','حمولات لحد 20 طن','فواتير رسمية','مواعيد تحميل مرنة'] },
    { id:'s3', icon:'sofa', title:'النقل الجزئي', desc:'قطعة واحدة أو جهاز؟ اطلب ربع نقل بسعر مناسب بدل عربية كاملة.', priceFrom: 350,
      features:['دفع على القطعة','تحديد موعد دقيق','تغليف القطعة','تسليم نفس اليوم'] },
    { id:'s4', icon:'shield', title:'التغليف والفك والتركيب', desc:'خدمة إضافية قبل النقل: تغليف احترافي وفك وتركيب كل الأثاث.', priceFrom: 450,
      features:['بلاستيك فقاعي وكراتين','نجار متخصص','تركيب على نفس الترتيب','تنظيف بعد الفك'] }
  ],
  vehicles: [
    { id:'v1', name:'ربع نقل', capM3: 6,  capTon: 1.5, base: 350, perKm: 9 },
    { id:'v2', name:'نصف نقل', capM3: 12, capTon: 3,   base: 550, perKm: 13 },
    { id:'v3', name:'جامبو',   capM3: 24, capTon: 7,   base: 900, perKm: 18 },
    { id:'v4', name:'تريلا',   capM3: 45, capTon: 20,  base: 1500, perKm: 26 }
  ],
  companies: [
    { id:'c1', name:'شركة الأمان للنقل', short:'أ', color:'#F47A27', rating:4.9, reviews:312, verified:true, vehicles:['v2','v3'], trips:1480, cities:['القاهرة','الجيزة','القليوبية'], phone:'01000000001', active:true, since:2014 },
    { id:'c2', name:'واصِل للنقل السريع', short:'و', color:'#24A47B', rating:4.7, reviews:198, verified:true, vehicles:['v1','v2'], trips:940, cities:['القاهرة','الجيزة'], phone:'01000000002', active:true, since:2017 },
    { id:'c3', name:'السريع لوجيستيكس', short:'س', color:'#5A8CFF', rating:4.6, reviews:154, verified:true, vehicles:['v3','v4'], trips:720, cities:['القاهرة','الإسكندرية','المنصورة'], phone:'01000000003', active:true, since:2015 },
    { id:'c4', name:'نقل مصر الحديثة', short:'ن', color:'#9B6BFF', rating:4.5, reviews:121, verified:true, vehicles:['v1','v2','v3'], trips:610, cities:['القاهرة','الجيزة','6 أكتوبر'], phone:'01000000004', active:true, since:2019 },
    { id:'c5', name:'السرعة الذهبية', short:'ذ', color:'#F0B429', rating:4.4, reviews:88, verified:false, vehicles:['v1'], trips:210, cities:['القاهرة'], phone:'01000000005', active:true, since:2021 },
    { id:'c6', name:'المحترف للأثاث', short:'م', color:'#E4574C', rating:4.8, reviews:267, verified:true, vehicles:['v2','v3'], trips:1130, cities:['القاهرة','الجيزة'], phone:'01000000006', active:true, since:2012 }
  ],
  faqs: [
    { id:'f1', q:'إزاي بتحددوا سعر النقل؟', a:'السعر بيجي من عروض شركات النقل نفسها: أنت بتوصف الطلب (نوع النقل، العناوين، المنقولات، الخدمات الإضافية) والشركات بتقدم عروضها، وأنت بتختار الأنسب. مفيش رسوم خفية على المنصة.' },
    { id:'f2', q:'هل شركات النقل موثقة؟', a:'كل شركة بترفع السجل التجاري ورخصة السيارة وبطاقة السائق، وفريق واصِل بيراجعها قبل التفعيل. الشركات غير الموثقة مش بتظهر للعملاء.' },
    { id:'f3', q:'أقدر أتابع العربية فين؟', a:'من صفحة تتبع الشحنة: هتشوف موقع السائق على الخريطة، حالة الرحلة لحظة بلحظة، وقت الوصول المتوقع، وتقدر تتواصل مع السائق من نفس الصفحة.' },
    { id:'f4', q:'إيه اللي يحصل لو حاجة اتلفت؟', a:'لما بتختار خدمة التأمين، المنقولات بتتغطى لحد 20,000 ج.م. وبتفتح بلاغ من صفحة الطلب خلال 48 ساعة، وفريق النزاعات بيراجع الصور والإثباتات ويحل الموضوع.' },
    { id:'f5', q:'أقدر ألغي الطلب؟', a:'أي طلب قبل تأكيد العرض يتلغي مجانًا. بعد التأكيد فيه غرامة إلغاء 10% لو الإلغاء قبل أقل من 12 ساعة من الموعد.' },
    { id:'f6', q:'بتشتغلوا في أنهي مناطق؟', a:'القاهرة والجيزة والقليوبية والإسكندرية والمنصورة حاليًا، وبنوسّع كل شهر. لو منطقتك مش موجودة، اطلب وخلّينا نعرف وهنشوف شركة قريبة.' },
    { id:'f7', q:'الدفع بيتم إزاي؟', a:'كاش بعد التسليم، أو تحويل إنستاباي / فودافون كاش، أو أونلاين بالكارت. المبلغ مش بيتحول للشركة غير بعد ما تأكد إن الشحنة وصلت سليمة.' },
    { id:'f8', q:'هل في حد أدنى للسعر؟', a:'أقل طلب نقل جزئي بيبدأ من 350 ج.م، وده بيتحدد حسب المسافة وحجم القطعة. العروض اللي بتوصلك بتوضح السعر النهائي شامل كل حاجة.' }
  ],
  reviews: [
    { id:'r1', name:'منة الله س.', rating:5, text:'نقلت شقة كاملة في يوم واحد، والفريق كان محترم جدًا والغرض كله وصل سليم. أحلى حاجة إني شفت 4 عروض وقارنتهم قبل ما أختار.', date: iso(86400000*4), approved:true, companyId:'c1' },
    { id:'r2', name:'أحمد فتحي', rating:5, text:'كنت خايف على التلفاز والثلاجة، بس التغليف كان ممتاز والتتبع على الخريطة خلاني مطمن.', date: iso(86400000*9), approved:true, companyId:'c6' },
    { id:'r3', name:'كريم مصطفى', rating:4, text:'السعر كان أقل من اللي كنت متوقعه، والتأخير كان نص ساعة بس. تجربة كويسة وهطلب تاني.', date: iso(86400000*14), approved:true, companyId:'c2' },
    { id:'r4', name:'سارة عبد العال', rating:5, text:'نقلت مكتب صغير، والفاتورة كانت واضحة من الأول ومفيش أي مفاجآت.', date: iso(86400000*21), approved:true, companyId:'c3' },
    { id:'r5', name:'محمود الشريف', rating:4, text:'الخدمة كويسة جدًا بس كنت عايز ميعاد أبدر شوية. الكواليتي عوّض.', date: iso(86400000*30), approved:true, companyId:'c4' },
    { id:'r6', name:'هبة نبيل', rating:5, text:'أول مرة أنقل لوحدي وكنت متوترة، بس الدعم رد عليّ بسرعة والسائق اتصل قبل ما يوصل.', date: iso(86400000*38), approved:true, companyId:'c1' }
  ],
  profile: { name:'', phone:'', email:'', address:'' },
  requests: []
};

/* ---- seed demo requests ---- */
function seedRequests() {
  const mk = (o) => Object.assign({
    id: uid(), code: 'WSL-' + Math.floor(10000 + Math.random()*89999),
    createdAt: iso(), type:'apartment',
    pickup:{ address:'مدينة نصر، الحي العاشر، عمارة 14', city:'مدينة نصر', lat:30.0511, lng:31.3656, floor:'3', elevator:true },
    drop:{ address:'التجمع الخامس، بيت الوطن، الحي الثاني', city:'التجمع الخامس', lat:30.0131, lng:31.4358, floor:'1', elevator:true },
    items:[{name:'أريكة 3 مقاعد', qty:1},{name:'سرير مزدوج', qty:1},{name:'دولاب كبير', qty:1},{name:'كرتونة', qty:8}],
    extras:['packing','workers'], date:'', time:'10:00', notes:'',
    images:[], distance: 0, status:'pending', quotes:[], booking:null, events:[],
    review:null, customer:{ name:'عبدالرحمن ح.', phone:'01000000000' }
  }, o);

  const r1 = mk({
    createdAt: iso(1000*60*60*20), status:'in_transit',
    date: new Date(now).toISOString().slice(0,10), distance: 18.4,
    booking: { quoteId:'q1', companyId:'c1', price: 2450, vehicle:'نصف نقل', workers:2, confirmedAt: iso(1000*60*60*16) },
    quotes:[
      { id:'q1', companyId:'c1', price:2450, vehicle:'نصف نقل', workers:2, insurance:true, eta:'3 ساعات', rating:4.9, createdAt: iso(1000*60*60*19), note:'السعر شامل التغليف والعمالة.' },
      { id:'q2', companyId:'c6', price:2690, vehicle:'جامبو', workers:3, insurance:true, eta:'2.5 ساعة', rating:4.8, createdAt: iso(1000*60*60*19), note:'جامبو عشان كل حاجة تروح مرة واحدة.' },
      { id:'q3', companyId:'c2', price:2210, vehicle:'ربع نقل', workers:2, insurance:false, eta:'4 ساعات', rating:4.7, createdAt: iso(1000*60*60*18), note:'أقل سعر، ممكن نحتاج مشوارين.' }
    ],
    events:[
      { status:'pending', at: iso(1000*60*60*20) },
      { status:'quoted', at: iso(1000*60*60*19) },
      { status:'confirmed', at: iso(1000*60*60*16) },
      { status:'to_pickup', at: iso(1000*60*60*2) },
      { status:'picked_up', at: iso(1000*60*40) },
      { status:'in_transit', at: iso(1000*60*20) }
    ]
  });

  const r2 = mk({
    createdAt: iso(86400000*7), status:'rated', distance: 9.2, type:'single',
    pickup:{ address:'المهندسين، شارع جامعة الدول، برج النيل', city:'المهندسين', lat:30.0588, lng:31.2001, floor:'6', elevator:true },
    drop:{ address:'الزمالك، شارع البرازيل', city:'الزمالك', lat:30.0606, lng:31.2197, floor:'2', elevator:false },
    items:[{name:'تلفاز', qty:1},{name:'مكتب', qty:1}], extras:['workers'],
    booking:{ quoteId:'q4', companyId:'c6', price: 780, vehicle:'ربع نقل', workers:2, confirmedAt: iso(86400000*6) },
    quotes:[{ id:'q4', companyId:'c6', price:780, vehicle:'ربع نقل', workers:2, insurance:true, eta:'ساعتين', rating:4.8, createdAt: iso(86400000*6), note:'تسليم نفس اليوم.' }],
    events:[
      { status:'pending', at: iso(86400000*7) }, { status:'quoted', at: iso(86400000*6) },
      { status:'confirmed', at: iso(86400000*6) }, { status:'to_pickup', at: iso(86400000*5) },
      { status:'picked_up', at: iso(86400000*5) }, { status:'in_transit', at: iso(86400000*5) },
      { status:'delivered', at: iso(86400000*5) }, { status:'rated', at: iso(86400000*4) }
    ],
    review:{ rating:5, text:'تسليم سريع وكل حاجة وصلت سليمة.', at: iso(86400000*4) }
  });
  return [r1, r2];
}

const cfgPin = () => (typeof window !== 'undefined' && window.WASEL_CONFIG && window.WASEL_CONFIG.adminPin) || '';

/* ---------- helpers ---------- */
export function uid() { return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-3); }
export function money(n) { return new Intl.NumberFormat('en-US').format(Math.round(n || 0)) + ' ج.م'; }
export function num(n) { return new Intl.NumberFormat('en-US').format(n || 0); }
export function fmtDate(isoStr, withTime = false) {
  if (!isoStr) return '—';
  const d = new Date(isoStr);
  const date = new Intl.DateTimeFormat('ar-EG', { day:'numeric', month:'long', year:'numeric' }).format(d);
  if (!withTime) return date;
  const t = new Intl.DateTimeFormat('ar-EG', { hour:'2-digit', minute:'2-digit', hour12:true }).format(d);
  return `${date} · ${t}`;
}
export function timeAgo(isoStr) {
  const diff = Date.now() - new Date(isoStr).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'الآن';
  if (m < 60) return `منذ ${m} دقيقة`;
  const h = Math.floor(m / 60);
  if (h < 24) return `منذ ${h} ساعة`;
  return `منذ ${Math.floor(h / 24)} يوم`;
}
export function haversine(a, b) {
  if (!a || !b || a.lat == null || b.lat == null) return 0;
  const R = 6371, toRad = x => x * Math.PI / 180;
  const dLat = toRad(b.lat - a.lat), dLng = toRad(b.lng - a.lng);
  const s = Math.sin(dLat/2)**2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng/2)**2;
  return 2 * R * Math.asin(Math.sqrt(s));
}
export function requestVolume(items = []) {
  return items.reduce((sum, it) => {
    const cat = ITEM_CATALOG.find(c => c.name === it.name);
    return sum + (cat ? cat.m3 : 0.3) * (Number(it.qty) || 1);
  }, 0);
}
export function suggestVehicle(items = [], type = 'apartment') {
  const db = load();
  const v = requestVolume(items) * (type === 'cargo' ? 1.25 : 1);
  const sorted = [...db.vehicles].sort((a,b) => a.capM3 - b.capM3);
  return sorted.find(x => x.capM3 >= v) || sorted[sorted.length - 1];
}
export function estimatePrice(req) {
  const db = load();
  const veh = suggestVehicle(req.items, req.type);
  const km = req.distance || haversine(req.pickup, req.drop) || 10;
  const extras = (req.extras || []).reduce((s, id) => s + (EXTRAS.find(e => e.id === id)?.price || 0), 0);
  const base = veh.base + km * veh.perKm * 1.0 + extras;
  return { min: Math.round(base * 0.92 / 10) * 10, max: Math.round(base * 1.18 / 10) * 10, vehicle: veh.name, km: Math.round(km * 10) / 10 };
}
export function makeQuotes(req) {
  const db = load();
  const est = estimatePrice(req);
  const eligible = db.companies.filter(c => c.active && c.verified);
  const pool = shuffle(eligible).slice(0, Math.min(4, eligible.length));
  return pool.map((c, i) => {
    const veh = db.vehicles.find(v => c.vehicles.includes(v.id)) || db.vehicles[1];
    const factor = 0.93 + Math.random() * 0.26 + (c.rating - 4.5) * 0.12;
    const price = Math.round((veh.base + est.km * veh.perKm + (req.extras || []).reduce((s,id)=>s+(EXTRAS.find(e=>e.id===id)?.price||0),0)) * factor / 10) * 10;
    return {
      id: uid(), companyId: c.id, price, vehicle: veh.name,
      workers: 2 + Math.floor(Math.random()*2), insurance: Math.random() > 0.3,
      eta: `${2 + Math.floor(Math.random()*3)} ساعات`, rating: c.rating,
      createdAt: new Date().toISOString(),
      note: i === 0 ? 'السعر شامل التغليف والعمالة والمواصلات.' : 'متاحين في الموعد المطلوب.'
    };
  }).sort((a,b) => a.price - b.price);
}
function shuffle(a) { const r = [...a]; for (let i = r.length-1; i>0; i--) { const j = Math.floor(Math.random()*(i+1)); [r[i],r[j]]=[r[j],r[i]]; } return r; }

/* ---------- persistence ---------- */
let DB = null;
const subs = new Set();

export function load() {
  if (DB) return DB;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) { DB = migrate(JSON.parse(raw)); return DB; }
  } catch (e) { console.warn('store read failed', e); }
  DB = JSON.parse(JSON.stringify(SEED));
  DB.settings.adminPassword = cfgPin();
  DB.requests = seedRequests();
  persist();
  return DB;
}
function migrate(d) {
  const base = JSON.parse(JSON.stringify(SEED));
  const out = {
    ...base, ...d,
    settings: { ...base.settings, ...(d.settings || {}) },
    services: d.services?.length ? d.services : base.services,
    companies: d.companies?.length ? d.companies : base.companies,
    vehicles: d.vehicles?.length ? d.vehicles : base.vehicles,
    faqs: d.faqs?.length ? d.faqs : base.faqs,
    reviews: d.reviews?.length ? d.reviews : base.reviews,
    requests: Array.isArray(d.requests) ? d.requests : [],
    profile: { ...base.profile, ...(d.profile || {}) }
  };
  if (!out.settings.adminPassword) out.settings.adminPassword = cfgPin();
  return out;
}
export function persist() {
  try { localStorage.setItem(KEY, JSON.stringify(DB)); } catch (e) { console.warn('store write failed', e); }
}
export function save() { persist(); subs.forEach(fn => { try { fn(); } catch(e) { console.warn(e); } }); }
export function onChange(fn) { subs.add(fn); return () => subs.delete(fn); }
export function resetDemo() { localStorage.removeItem(KEY); DB = null; load(); }

export function db() { return load(); }
export function update(fn) { fn(load()); save(); }

/* ---------- domain actions ---------- */
export function createRequest(data) {
  const d = load();
  const req = {
    id: uid(), code: 'WSL-' + Math.floor(10000 + Math.random()*89999),
    createdAt: new Date().toISOString(), status: 'pending',
    quotes: [], booking: null, review: null, events: [{ status:'pending', at: new Date().toISOString() }],
    customer: { name: d.profile.name || 'عميل واصِل', phone: d.profile.phone || '' },
    ...data
  };
  req.distance = Math.round(haversine(req.pickup, req.drop) * 10) / 10;
  d.requests.unshift(req);
  save();
  // simulated incoming quotes
  setTimeout(() => {
    const fresh = load().requests.find(r => r.id === req.id);
    if (!fresh || fresh.status !== 'pending') return;
    fresh.quotes = makeQuotes(fresh);
    fresh.status = 'quoted';
    fresh.events.push({ status:'quoted', at: new Date().toISOString() });
    save();
  }, 4500);
  return req;
}
export function acceptQuote(requestId, quoteId) {
  const d = load();
  const r = d.requests.find(x => x.id === requestId); if (!r) return null;
  const q = r.quotes.find(x => x.id === quoteId); if (!q) return null;
  const co = d.companies.find(c => c.id === q.companyId);
  r.booking = { quoteId: q.id, companyId: q.companyId, price: q.price, vehicle: q.vehicle, workers: q.workers, confirmedAt: new Date().toISOString() };
  r.status = 'confirmed';
  r.events.push({ status:'confirmed', at: new Date().toISOString(), note: `تم اختيار عرض ${co?.name || ''}` });
  save();
  return r;
}
export function advanceStatus(requestId, status, note = '') {
  const d = load();
  const r = d.requests.find(x => x.id === requestId); if (!r) return null;
  r.status = status;
  r.events.push({ status, at: new Date().toISOString(), note });
  if (status === 'delivered') {
    const co = d.companies.find(c => c.id === r.booking?.companyId);
    if (co) co.trips = (co.trips || 0) + 1;
  }
  save();
  return r;
}
export function addReview(requestId, rating, text) {
  const d = load();
  const r = d.requests.find(x => x.id === requestId); if (!r) return;
  r.review = { rating, text, at: new Date().toISOString() };
  r.status = 'rated';
  r.events.push({ status:'rated', at: new Date().toISOString() });
  d.reviews.unshift({ id: uid(), name: d.profile.name || 'عميل واصِل', rating, text, date: new Date().toISOString(), approved: true, companyId: r.booking?.companyId });
  const co = d.companies.find(c => c.id === r.booking?.companyId);
  if (co) { co.reviews = (co.reviews || 0) + 1; co.rating = Math.round(((co.rating * (co.reviews-1) + rating) / co.reviews) * 10) / 10; }
  save();
}
export function driverPosition(req) {
  if (!req?.pickup || !req?.drop) return null;
  const idx = STATUS_ORDER.indexOf(req.status);
  const pct = req.status === 'to_pickup' ? 0.12
    : req.status === 'picked_up' ? 0.3
    : req.status === 'in_transit' ? 0.62
    : req.status === 'delivered' || req.status === 'rated' ? 1
    : idx >= 0 ? 0 : 0;
  const { lat: a1, lng: o1 } = req.pickup, { lat: a2, lng: o2 } = req.drop;
  return { lat: a1 + (a2-a1)*pct, lng: o1 + (o2-o1)*pct, pct };
}

/* auto-advance a booked trip over time (demo pacing) */
export function syncTrip(req) {
  if (!req?.booking) return req;
  const stages = ['confirmed','to_pickup','picked_up','in_transit'];
  if (!stages.includes(req.status)) return req;
  const since = new Date(req.booking.confirmedAt || Date.now()).getTime();
  const mins = (Date.now() - since) / 60000;
  const target = mins >= 6 ? 'in_transit' : mins >= 4 ? 'picked_up' : mins >= 2 ? 'to_pickup' : 'confirmed';
  const cur = STATUS_ORDER.indexOf(req.status), tgt = STATUS_ORDER.indexOf(target);
  if (tgt > cur) {
    for (let i = cur + 1; i <= tgt; i++) {
      req.events = req.events || [];
      req.events.push({ status: STATUS_ORDER[i], at: new Date().toISOString(), note: 'تحديث تلقائي من السائق' });
    }
    req.status = target;
    save();
  }
  return req;
}

export function currentCompanyFor(req) {
  const d = load();
  return d.companies.find(c => c.id === req?.booking?.companyId) || null;
}
