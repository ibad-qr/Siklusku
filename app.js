/* ============================================================
   SIKLUSKU v1.6.1 — application logic (root: app.js)
   • Data awal = riwayat haid nyata 31 Jul – 10 Des 2026
   • Tips self-care = rotasi harian otomatis (31 tips)
   • Kunci PIN default 1234 (info hanya saat masih default)
   • Hari Penting: 6 kategori + CRUD penuh oleh pengguna
   • Pengembang IBDIGITAL ID: logo.webp, support QRIS, pengaduan email
   • Kalender Masehi saja (fitur Hijriah dihapus)
   ============================================================ */
(function(){'use strict';

/* ================= UTIL ================= */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const DAYMS=864e5;
const d2n=s=>{const[a,b,c]=s.split('-').map(Number);return Date.UTC(a,b-1,c)/DAYMS};
const n2d=n=>{const t=new Date(n*DAYMS);return t.getUTCFullYear()+'-'+String(t.getUTCMonth()+1).padStart(2,'0')+'-'+String(t.getUTCDate()).padStart(2,'0')};
const parts=n=>{const t=new Date(n*DAYMS);return{y:t.getUTCFullYear(),m:t.getUTCMonth(),d:t.getUTCDate(),w:t.getUTCDay()}};
const now=new Date();
const TODAY=Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/DAYMS;
const TODAY_STR=n2d(TODAY);
const liveTodayStr=()=>{const t=new Date();return t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0')};
const MO=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
const MS=['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
const DW=['Min','Sen','Sel','Rab','Kam','Jum','Sab'];
const fmtFull=n=>{const p=parts(n);return DW[p.w]+', '+p.d+' '+MO[p.m]+' '+p.y};
const fmtMed=n=>{const p=parts(n);return p.d+' '+MS[p.m]+' '+p.y};
const fmtShort=n=>{const p=parts(n);return p.d+' '+MS[p.m]};
const fmtRange=(a,b)=>{const A=parts(a),B=parts(b);if(b==null)return fmtMed(a);if(A.m===B.m&&A.y===B.y)return A.d+'–'+B.d+' '+MS[B.m]+' '+B.y;if(A.y===B.y)return A.d+' '+MS[A.m]+' – '+B.d+' '+MS[B.m]+' '+B.y;return fmtMed(a)+' – '+fmtMed(b)};
const rel=n=>{const d=n-TODAY;return d===0?'hari ini':d===1?'besok':d===-1?'kemarin':d>0?d+' hari lagi':Math.abs(d)+' hari lalu'};
const uid=()=>(crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2,9));
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const isDateStr=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&!isNaN(d2n(s))&&n2d(d2n(s))===s;
const debounce=(f,ms)=>{let t;return(...a)=>{clearTimeout(t);t=setTimeout(()=>f(...a),ms)}};
const ic=(n,c='')=>'<svg class="ic '+c+'" aria-hidden="true"><use href="#i-'+n+'"/></svg>';
const isDesk=()=>matchMedia('(min-width:1024px)').matches;
const vibrate=()=>{try{if(S.haptics&&navigator.vibrate)navigator.vibrate(12)}catch(e){}};
const isLocked=()=>$('#lockRoot').classList.contains('open');
const LOGO='<img src="icon.svg" alt="" class="wel-logo">';
const VER='1.6.2';

/* ================= PENGEMBANG ================= */
const DEV={name:'IBDIGITAL ID',site:'https://www.ibdigital.web.id',siteLabel:'www.ibdigital.web.id',email:'admin@ibdigital.web.id',logo:'logo.webp'};
const QRIS_SOURCES=['qris.webp','qris.wepb','qris.png','qris.jpg','qris.jpeg'];
const DEFAULT_PIN='1234';
const WEAK_PINS=['0000','1111','2222','1234','4321','1212'];
const pinIsDefault=()=>!!S.pinIsDefault;

/* ================= KATEGORI HARI PENTING ================= */
const EVENT_CATS=[
 {id:'birthday',   label:'Ulang Tahun',   em:'🎂', color:'var(--magenta)', soft:'var(--magenta-soft)'},
 {id:'anniversary',label:'Hari Spesial',  em:'💞', color:'var(--rose)',    soft:'var(--rose-soft)'},
 {id:'holiday',    label:'Libur Nasional',em:'🇮🇩', color:'var(--red)',     soft:'var(--red-soft)'},
 {id:'religious',  label:'Keagamaan',     em:'🕌', color:'var(--teal)',    soft:'var(--teal-soft)'},
 {id:'medical',    label:'Jadwal Medis',  em:'🩺', color:'var(--blue)',    soft:'var(--blue-soft)'},
 {id:'personal',   label:'Pribadi',       em:'⭐', color:'var(--violet)',  soft:'var(--violet-soft)'}
];
const catOf=id=>EVENT_CATS.find(c=>c.id===id)||EVENT_CATS[EVENT_CATS.length-1];
const catIdx=id=>{const i=EVENT_CATS.findIndex(c=>c.id===id);return i<0?99:i};

/* ================= CONSTANTS ================= */
const MOODS=[['Senang','😊'],['Tenang','😌'],['Bersemangat','⚡'],['Sensitif','🥺'],['Sedih','😢'],['Cemas','😰'],['Mudah Marah','😤'],['Lelah','😴']];
const SYMS=[['Kram perut','🌀'],['Sakit kepala','🤕'],['Jerawat','🫧'],['Payudara nyeri','💗'],['Kembung','🎈'],['Mual','🍃'],['Punggung pegal','🧘'],['Nafsu makan naik','🍫'],['Sulit tidur','🌙'],['Keputihan','💧'],['Sembelit','🧱'],['Diare','🌊']];
const FLOWS=['Tidak Haid','Ringan','Sedang','Deras'];
const MOOD_COLORS=['var(--amber)','var(--teal)','var(--rose)','var(--violet)','var(--blue)','var(--magenta)','var(--red)','var(--ink3)'];
const SYM_COLORS=['var(--rose)','var(--teal)','var(--violet)','var(--amber)','var(--blue)','var(--green)','var(--magenta)','var(--peach)'];
const TIPS=[
['Kompres hangat 15 menit di perut bawah membantu meredakan kram.','Menstruasi'],['Minum cukup air — hidrasi yang baik justru mengurangi kembung.',null],['Teh jahe hangat menenangkan mual dan menghangatkan tubuh.','Menstruasi'],['Jalan santai 10–20 menit memicu endorfin, pereda nyeri alami.',null],['Tidur 7–9 jam; hormon memperbaiki diri saat kamu terlelap.',null],['Makanan kaya zat besi (bayam, kacang, daging) mengganti yang hilang saat haid.','Menstruasi'],['Cokelat hitam ≥70% kaya magnesium — teman baik saat kram.','Menstruasi'],['Peregangan lembut sebelum tidur meredakan punggung pegal.',null],['Kurangi kafein berlebih jika payudara terasa nyeri.','Luteal'],['Catat mood hari ini — mengenali pola adalah bentuk merawat diri.',null],['Pisang dan alpukat kaya kalium, membantu menyeimbangkan cairan.',null],['Mandi air hangat merilekskan otot yang tegang.','Menstruasi'],['Energi sedang naik — coba mulai hal baru yang kamu tunda!','Folikuler'],['Latihan kekuatan biasanya terasa lebih ringan di fase folikuler.','Folikuler'],['Yoga atau meditasi 10 menit menenangkan pikiran yang ramai.','Luteal'],['Keputihan bening & elastis biasanya menandai masa subur.','Ovulasi'],['Suhu tubuh sedikit naik setelah ovulasi — itu normal.','Luteal'],['Pilih karbohidrat kompleks saat nafsu makan meningkat.','Luteal'],['Journaling 5 menit: tulis 3 hal yang kamu syukuri hari ini.',null],['Batasi layar 1 jam sebelum tidur demi kualitas istirahat.',null],['Ikan berlemak (salmon, sarden) — omega-3 membantu meredakan nyeri haid.',null],['Ganti pembalut tiap 3–4 jam demi kesehatan area intim.','Menstruasi'],['Celana katun yang longgar membuat area intim lebih nyaman.','Menstruasi'],['Napas 4-7-8: tarik 4 dtk, tahan 7, hembuskan 8 — ulangi 4 kali.',null],['Fase luteal: jangan keras pada diri sendiri, energi memang menurun.','Luteal'],['Libido bisa meningkat saat ovulasi — kenali tubuhmu.','Ovulasi'],['Kram hebat yang mengganggu aktivitas? Konsultasikan ke dokter.',null],['Siklus 21–35 hari umumnya normal; kenali polamu sendiri.',null],['Stres bisa menunda ovulasi — kelola dengan aktivitas yang kamu nikmati.',null],['Siapkan “kit haid”: pembalut, obat nyeri, camilan, dan botol air.',null],['Peluk diri sendiri hari ini — tubuhmu bekerja luar biasa. 🌸',null]];
const PHASES={
 Menstruasi:{em:'🌸',color:'var(--rose)',bg:'var(--rose-soft)',desc:'Lapisan rahim meluruh. Wajar merasa lebih lelah — istirahat, kehangatan, dan hidrasi adalah teman terbaikmu.'},
 Folikuler:{em:'🌱',color:'var(--peach)',bg:'var(--peach-soft)',desc:'Energi mulai menanjak. Waktu yang baik untuk mencoba hal baru, berolahraga, dan bersosialisasi.'},
 Ovulasi:{em:'✨',color:'var(--violet)',bg:'var(--violet-soft)',desc:'Puncak energi dan hari paling subur. Tubuhmu sedang bersinar — kenali tanda-tandanya.'},
 'Masa Subur':{em:'💧',color:'var(--teal)',bg:'var(--teal-soft)',desc:'Jendela subur: peluang pembuahan paling tinggi. Perhatikan perubahan keputihan dan energi.'},
 Luteal:{em:'🌙',color:'var(--amber)',bg:'var(--amber-soft)',desc:'Tubuh bersiap untuk siklus berikutnya. Perhatikan mood, pilih aktivitas yang menenangkan.'}};
const DEFAULTS={name:'',avatar:'🌸',theme:'system',fontSize:'m',reduceMotion:false,haptics:true,weekStart:0,discreet:false,mode:'track',autoCycle:true,cycleLen:25,periodLen:8,luteal:14,showPredict:true,showFertile:true,notifPeriod:false,notifOvu:false,remindDays:2,pinEnabled:true,pinIsDefault:true,pinHash:null,pinSalt:null,pinAlgo:null,symOrder:SYMS.map(s=>s[0]),lastNotifP:'',lastNotifO:'',lastSaved:0};
const KEY='siklusku:v1', UIKEY='siklusku:ui';
const DEF_UI={view:'home',legend:{act:true,pred:true,fert:true,ovu:true,note:true,evt:true},hist:{q:'',sort:'new',filter:'all'},evt:{q:'',cat:'all',sort:'soon'},views:[],installDismissed:false,guideDismissed:false,pinNoticeDismissed:false};

/* ================= STATE ================= */
let S={...DEFAULTS}, DATA={periods:[],notes:{},events:[]}, UI=JSON.parse(JSON.stringify(DEF_UI)), ONBOARDED=true, C=null;
const TMP={queue:[]};

/* ---- DATA AWAL NYATA ---- */
function seedPeriods(){return[
 {id:uid(),start:'2026-07-31',end:'2026-08-06'},
 {id:uid(),start:'2026-08-24',end:'2026-08-31'},
 {id:uid(),start:'2026-09-17',end:'2026-09-24'},
 {id:uid(),start:'2026-10-11',end:'2026-10-18'},
 {id:uid(),start:'2026-11-05',end:'2026-11-12'},
 {id:uid(),start:'2026-12-02',end:'2026-12-10'}]}
function seedEvents(){return[
 {id:uid(),date:'2026-08-17',title:'Hari Proklamasi Kemerdekaan RI',cat:'holiday',annual:true,note:'Libur nasional 🇮🇩'},
 {id:uid(),date:'2026-08-25',title:'Maulid Nabi Muhammad SAW',cat:'religious',annual:false,note:''},
 {id:uid(),date:'2026-10-09',title:'Ulang Tahun',cat:'birthday',annual:true,note:''},
 {id:uid(),date:'2026-10-10',title:'Happy Birthday',cat:'birthday',annual:true,note:''}]}
function seedNotes(){const t=Date.now();const N=(flow,moods,syms,text)=>({flow,moods,syms,text:text||'',updatedAt:t});return{
 '2026-07-31':N(1,['Sensitif'],['Kram perut'],'Hari pertama, flek ringan sore hari.'),
 '2026-08-01':N(2,['Lelah'],['Kram perut','Punggung pegal']),
 '2026-08-02':N(3,['Sensitif'],['Kram perut','Sakit kepala'],'Hari terderas, banyak istirahat.'),
 '2026-08-04':N(2,['Tenang'],['Kembung']),
 '2026-08-06':N(1,['Senang'],[],'Sudah hampir selesai, energi balik.'),
 '2026-08-17':N(0,['Bersemangat','Senang'],[],'Libur kemerdekaan, jalan pagi bareng keluarga 🇮🇩'),
 '2026-08-24':N(2,['Lelah'],['Kram perut']),
 '2026-08-25':N(3,['Sensitif'],['Kram perut','Mual'],'Kram lumayan, kompres hangat membantu.'),
 '2026-08-28':N(2,['Tenang'],['Punggung pegal']),
 '2026-08-31':N(1,['Tenang'],[]),
 '2026-09-10':N(0,['Bersemangat'],['Keputihan'],'Keputihan bening & elastis — mungkin masa subur.'),
 '2026-09-17':N(2,['Sensitif'],['Kram perut','Kembung']),
 '2026-09-18':N(3,['Lelah'],['Kram perut','Sakit kepala'],'Deras hari kedua.'),
 '2026-09-21':N(2,['Tenang'],['Punggung pegal']),
 '2026-09-24':N(1,['Senang'],[],'Hari terakhir, ringan.'),
 '2026-10-05':N(0,['Cemas'],['Jerawat','Nafsu makan naik'],'PMS mulai terasa.'),
 '2026-10-09':N(0,['Senang'],[],'Ulang tahun 🎂'),
 '2026-10-11':N(2,['Sensitif'],['Kram perut']),
 '2026-10-12':N(3,['Lelah'],['Kram perut','Sulit tidur']),
 '2026-10-15':N(2,['Tenang'],['Kembung']),
 '2026-10-18':N(1,['Senang'],[],'Selesai, 8 hari.'),
 '2026-11-01':N(0,['Cemas','Sensitif'],['Payudara nyeri','Sulit tidur'],'PMS minggu ini.'),
 '2026-11-05':N(2,['Lelah'],['Kram perut']),
 '2026-11-06':N(3,['Sensitif'],['Kram perut','Sakit kepala'],'Hari terderas.'),
 '2026-11-09':N(2,['Tenang'],['Punggung pegal']),
 '2026-11-12':N(1,['Senang'],[]),
 '2026-11-28':N(0,['Tenang'],['Jerawat']),
 '2026-12-02':N(2,['Sensitif'],['Kram perut','Kembung'],'Mulai lagi, jarak 27 hari.'),
 '2026-12-03':N(3,['Lelah'],['Kram perut','Sakit kepala'],'Deras, istirahat total.'),
 '2026-12-06':N(2,['Tenang'],['Punggung pegal']),
 '2026-12-10':N(1,['Senang'],[],'Hari terakhir haid.'),
 '2026-12-13':N(0,['Bersemangat'],['Keputihan'],'Tanda ovulasi.'),
 '2026-12-17':N(0,['Cemas'],['Payudara nyeri','Nafsu makan naik'],'PMS ringan.'),
 '2026-12-19':N(0,['Tenang'],[],'Hari ini lebih tenang. Jalan sore 20 menit.')}}

function sanitizePeriods(arr){const out=[];(Array.isArray(arr)?arr:[]).forEach(p=>{if(!p||!isDateStr(p.start))return;const s=d2n(p.start);if(s>TODAY)return;let e=(p.end&&isDateStr(p.end))?p.end:null;if(e&&(d2n(e)<s||d2n(e)>TODAY||d2n(e)-s+1>14))e=null;out.push({id:typeof p.id==='string'?p.id:uid(),start:p.start,end:e})});out.sort((a,b)=>d2n(a.start)-d2n(b.start));return out}
function sanitizeNotes(o){const out={};if(o&&typeof o==='object'){for(const k in o){if(!isDateStr(k)||d2n(k)>TODAY)continue;const v=o[k]||{};out[k]={flow:clamp(parseInt(v.flow)||0,0,3),moods:(Array.isArray(v.moods)?v.moods:[]).filter(m=>MOODS.some(x=>x[0]===m)),syms:(Array.isArray(v.syms)?v.syms:[]).filter(s=>SYMS.some(x=>x[0]===s)),text:String(v.text||'').slice(0,280),updatedAt:+v.updatedAt||Date.now()}}}return out}
function sanitizeEvents(arr){const out=[],seen=new Set();
 (Array.isArray(arr)?arr:[]).forEach(e=>{
  if(!e||!isDateStr(e.date))return;
  const y=parts(d2n(e.date)).y;if(y<1900||y>2100)return;
  const t=String(e.title||'').trim().replace(/\s+/g,' ').slice(0,60);if(!t)return;
  let cat=String(e.cat||'');
  if(!EVENT_CATS.some(c=>c.id===cat))cat=e.type==='birthday'?'birthday':(e.type==='holiday'?'holiday':'personal');
  const key=t.toLowerCase()+'|'+e.date;if(seen.has(key))return;seen.add(key);
  out.push({id:typeof e.id==='string'?e.id:uid(),date:e.date,title:t,cat,annual:!!e.annual,note:String(e.note||'').slice(0,140)});
 });
 return out}
function load(){try{const raw=localStorage.getItem(KEY);
 if(raw){const j=JSON.parse(raw);S={...DEFAULTS,...(j.settings||{})};delete S.hijri;
  S.symOrder=Array.isArray(S.symOrder)&&S.symOrder.length?S.symOrder.filter(x=>SYMS.some(s=>s[0]===x)):DEFAULTS.symOrder.slice();
  SYMS.forEach(s=>{if(!S.symOrder.includes(s[0]))S.symOrder.push(s[0])});
  if(!j.settings||j.settings.pinIsDefault===undefined){S.pinIsDefault=!S.pinHash;S.pinEnabled=true}
  S.pinEnabled=!!S.pinEnabled;S.pinIsDefault=!!S.pinIsDefault;
  if(S.pinIsDefault){S.pinHash=null;S.pinSalt=null;S.pinAlgo=null}
  DATA.periods=sanitizePeriods(j.periods);DATA.notes=sanitizeNotes(j.notes);
  DATA.events=Array.isArray(j.events)?sanitizeEvents(j.events):seedEvents();
  ONBOARDED=j.onboarded!==false;
 }else{DATA.periods=seedPeriods();DATA.notes=seedNotes();DATA.events=seedEvents();ONBOARDED=false;persist()}}
 catch(e){DATA.periods=seedPeriods();DATA.notes=seedNotes();DATA.events=seedEvents();ONBOARDED=false}
 try{const u=localStorage.getItem(UIKEY);if(u){const j=JSON.parse(u);
  UI={...DEF_UI,...j,legend:{...DEF_UI.legend,...(j.legend||{})},hist:{...DEF_UI.hist,...(j.hist||{})},evt:{...DEF_UI.evt,...(j.evt||{})},views:Array.isArray(j.views)?j.views.slice(0,4):[]};
  delete UI.tip;
  if(UI.evt.cat!=='all'&&!EVENT_CATS.some(c=>c.id===UI.evt.cat))UI.evt.cat='all';
  if(!['soon','az','cat'].includes(UI.evt.sort))UI.evt.sort='soon';
 }}catch(e){}}
function persist(){S.lastSaved=Date.now();try{localStorage.setItem(KEY,JSON.stringify({app:'siklusku',version:1,onboarded:ONBOARDED,settings:S,periods:DATA.periods,notes:DATA.notes,events:DATA.events}))}catch(e){toast('Penyimpanan penuh — ekspor lalu hapus data lama.','err')}updateDataMeta()}
const persistUI=debounce(()=>{try{localStorage.setItem(UIKEY,JSON.stringify(UI))}catch(e){}},150);
const snap=()=>JSON.parse(JSON.stringify({periods:DATA.periods,notes:DATA.notes,events:DATA.events}));
function restore(s){DATA.periods=s.periods;DATA.notes=s.notes;DATA.events=s.events||DATA.events;persist();renderAll()}
function undoable(msg,fn,after){const before=snap();fn();persist();renderAll();vibrate();if(after)after();
 toast(msg,'ok',{label:'Urungkan',cb:()=>{restore(before);if(after)after();toast('Dikembalikan ✓','ok')}})}
function afterUnlock(fn){if(S.pinEnabled&&isLocked())TMP.queue.push(fn);else setTimeout(fn,60)}
function runQueue(){const q=TMP.queue.splice(0);q.forEach((fn,i)=>setTimeout(fn,120+i*280))}

/* ================= HARI PENTING: HELPERS ================= */
function eventsOn(n){const p=parts(n);const md=String(p.m+1).padStart(2,'0')+'-'+String(p.d).padStart(2,'0');const ds=n2d(n);
 return DATA.events.filter(ev=>ev.annual?ev.date.slice(5)===md:ev.date===ds).sort((a,b)=>catIdx(a.cat)-catIdx(b.cat))}
function nextOcc(ev){if(!ev.annual)return d2n(ev.date);
 const md=ev.date.slice(5);const y=parts(TODAY).y;
 let n=d2n(y+'-'+md);if(isNaN(n))return d2n(ev.date);
 if(n<TODAY){const n2=d2n((y+1)+'-'+md);if(!isNaN(n2))n=n2}
 return n}
function upcomingEvents(limit){const out=[];for(let i=0;i<90&&out.length<limit;i++){const n=TODAY+i;eventsOn(n).forEach(e=>{if(out.length<limit)out.push({n,e})})}return out}
function monthEvents(y,m){const out=[];const days=new Date(Date.UTC(y,m+1,0)).getUTCDate();
 for(let d=1;d<=days;d++){const n=Date.UTC(y,m,d)/DAYMS;eventsOn(n).forEach(e=>out.push({n,e}))}
 return out}
function evtFiltered(){let arr=DATA.events.slice();
 const f=UI.evt.cat,q=UI.evt.q.trim().toLowerCase();
 if(f!=='all')arr=arr.filter(e=>e.cat===f);
 if(q)arr=arr.filter(e=>{const c=catOf(e.cat);const dn=d2n(e.date);const hay=(e.title+' '+e.note+' '+c.label+' '+fmtMed(dn)+' '+MO[parts(dn).m]+' '+parts(dn).y).toLowerCase();return hay.includes(q)});
 const s=UI.evt.sort;
 arr.sort((a,b)=>s==='az'?a.title.localeCompare(b.title,'id'):s==='cat'?(catIdx(a.cat)-catIdx(b.cat))||(nextOcc(a)-nextOcc(b)):nextOcc(a)-nextOcc(b));
 return arr}

/* ================= TIPS HARIAN ================= */
function tipOfDay(){const n=new Date();
 const doy=Math.round((Date.UTC(n.getFullYear(),n.getMonth(),n.getDate())-Date.UTC(n.getFullYear(),0,1))/DAYMS);
 return ((doy%TIPS.length)+TIPS.length)%TIPS.length;}
function tipCountdownText(){const n=new Date();const mid=new Date(n.getFullYear(),n.getMonth(),n.getDate()+1);
 const ms=mid-n;const h=Math.floor(ms/36e5),m=Math.floor(ms%36e5/6e4);
 return 'tips baru dalam '+h+'j '+m+'m';}
let lastTipDay=liveTodayStr();

/* ================= COMPUTE ================= */
const pEndN=p=>p.end?d2n(p.end):TODAY;
const pDur=p=>pEndN(p)-d2n(p.start)+1;
function compute(){const ps=DATA.periods.slice().sort((a,b)=>d2n(a.start)-d2n(b.start));
 const gaps=[];for(let i=1;i<ps.length;i++){const len=d2n(ps[i].start)-d2n(ps[i-1].start);if(len>0&&len<200)gaps.push({len,from:d2n(ps[i-1].start),to:d2n(ps[i].start),label:MS[parts(d2n(ps[i].start)).m]})}
 const recent=gaps.slice(-6);
 const avgCycle=(S.autoCycle&&recent.length)?Math.round(recent.reduce((a,g)=>a+g.len,0)/recent.length):S.cycleLen;
 const completed=ps.filter(p=>p.end);
 const avgPeriod=completed.length?Math.round(completed.slice(-6).reduce((a,p)=>a+pDur(p),0)/completed.length):S.periodLen;
 const minC=gaps.length?Math.min(...gaps.map(g=>g.len)):null, maxC=gaps.length?Math.max(...gaps.map(g=>g.len)):null;
 const variation=(minC!=null)?maxC-minC:null;
 const reg=variation==null?{label:'Belum cukup data',tone:'gray'}:variation<=4?{label:'Teratur',tone:'green'}:variation<=8?{label:'Cukup teratur',tone:'amber'}:{label:'Bervariasi',tone:'violet'};
 const last=ps[ps.length-1]||null;
 const coversToday=ps.find(p=>d2n(p.start)<=TODAY&&pEndN(p)>=TODAY)||null;
 let pred=null,phase=null,dayInCycle=null;
 if(last){const ls=d2n(last.start);dayInCycle=TODAY-ls+1;
  let next=ls+avgCycle,missed=false;
  while(next<TODAY&&TODAY-next>=avgCycle){next+=avgCycle;missed=true}
  const ovu=next-S.luteal;
  let ovuUp=ovu,fertSUp=ovu-5,fertEUp=ovu+1;
  if(TODAY>fertEUp){ovuUp=next+avgCycle-S.luteal;fertSUp=ovuUp-5;fertEUp=ovuUp+1}
  pred={next,ovu,fertS:ovu-5,fertE:ovu+1,pEnd:next+avgPeriod-1,ovuUp,fertSUp,fertEUp,fertNext:ovuUp!==ovu,
   late:(!coversToday&&TODAY>next)?TODAY-next:0,due:!coversToday&&TODAY===next,missed};
  let key;
  if(coversToday)key='Menstruasi';
  else if(S.showFertile&&TODAY===ovu)key='Ovulasi';
  else if(S.showFertile&&TODAY>=ovu-5&&TODAY<=ovu+1)key='Masa Subur';
  else if(TODAY<ovu)key='Folikuler';else key='Luteal';
  phase={key,...PHASES[key]};}
 C={ps,gaps,avgCycle,avgPeriod,minC,maxC,variation,reg,last,coversToday,pred,phase,dayInCycle,count:ps.length};return C}
function periodCovering(n){return C.ps.find(p=>d2n(p.start)<=n&&(p.end?d2n(p.end):TODAY)>=n)}
function monthMarks(y,m){const first=Date.UTC(y,m,1)/DAYMS;const off=(parts(first).w-S.weekStart+7)%7;const gStart=first-off;const map={};
 const put=(n,k)=>{if(n<gStart||n>=gStart+42)return;(map[n]=map[n]||{})[k]=true};
 const avg=C.avgCycle,ap=C.avgPeriod,lut=S.luteal;
 C.ps.forEach((p,i)=>{const s=d2n(p.start),e=p.end?d2n(p.end):TODAY;for(let n=s;n<=e;n++)put(n,'act');
  if(!p.end){for(let n=TODAY+1;n<=s+ap-1;n++)put(n,'pred')}
  const nx=C.ps[i+1]?d2n(C.ps[i+1].start):(i===C.ps.length-1&&C.pred?C.pred.next:s+avg);
  if(S.showFertile){const ov=nx-lut;put(ov,'ovu');for(let n=ov-5;n<=ov+1;n++)put(n,'fert')}});
 if(C.pred&&S.showPredict){for(let j=0;j<5;j++){const st=C.pred.next+j*avg;for(let n=st;n<=st+ap-1;n++)put(n,'pred');
  if(S.showFertile&&j>0){const ov=st+avg-lut;put(ov,'ovu');for(let n=ov-5;n<=ov+1;n++)put(n,'fert')}}}
 for(const k in DATA.notes){const n=d2n(k);if(n>=gStart&&n<gStart+42)(map[n]=map[n]||{}).note=true}
 for(let i=0;i<42;i++){const n=gStart+i;const evs=eventsOn(n);if(evs.length)(map[n]=map[n]||{}).evt=evs.map(e=>e.cat)}
 return{gStart,map}}

/* ================= PREFS ================= */
const mqDark=matchMedia('(prefers-color-scheme: dark)');
function applyPrefs(){const th=S.theme==='system'?(mqDark.matches?'dark':'light'):S.theme;
 document.documentElement.dataset.theme=th;document.documentElement.dataset.font=S.fontSize;
 document.documentElement.classList.toggle('rm',!!S.reduceMotion);
 document.documentElement.classList.toggle('discreet',!!S.discreet);
 $('#metaTheme').content=th==='dark'?'#1C1120':'#FFF6F1';
 const pb=$('#privBtn');pb.setAttribute('aria-pressed',S.discreet);pb.innerHTML=ic(S.discreet?'eyeOff':'eye','sm');}
try{mqDark.addEventListener('change',()=>{if(S.theme==='system')applyPrefs()})}catch(e){try{mqDark.addListener(()=>{if(S.theme==='system')applyPrefs()})}catch(e2){}}

/* ================= TOASTS & CLIPBOARD ================= */
function toast(msg,type,action,dur){type=type||'ok';dur=dur||(action?8000:4200);const box=$('#toasts');
 while(box.children.length>=3)box.firstChild.remove();
 const icons={ok:'check',warn:'alert',err:'alert',info:'info'};
 const el=document.createElement('div');el.className='toast '+type;
 el.innerHTML=ic(icons[type]||'check')+'<span class="msg">'+esc(msg)+'</span>'+(action?'<button class="act">'+esc(action.label)+'</button>':'')+'<span class="bar" style="animation-duration:'+dur+'ms"></span>';
 box.appendChild(el);let gone=false;
 const kill=()=>{if(gone)return;gone=true;el.classList.add('out');setTimeout(()=>el.remove(),240)};
 const t=setTimeout(kill,dur);
 if(action)el.querySelector('.act').addEventListener('click',()=>{clearTimeout(t);kill();action.cb()});
 el.addEventListener('click',e=>{if(!e.target.closest('.act')){clearTimeout(t);kill()}});}
async function copyText(txt,okMsg){
 try{if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(txt);toast(okMsg||'Disalin ke clipboard ✓','ok');return true}}catch(e){}
 try{const ta=document.createElement('textarea');ta.value=txt;ta.setAttribute('readonly','');ta.style.cssText='position:fixed;left:-9999px;top:0';
  document.body.appendChild(ta);ta.select();const ok=document.execCommand('copy');ta.remove();
  if(ok){toast(okMsg||'Disalin ke clipboard ✓','ok');return true}}catch(e){}
 toast('Tidak bisa menyalin otomatis — salin manual: '+txt,'warn',null,9000);return false}

/* ================= SHEETS ================= */
let lastFocus=null;
function openSheet(html,opts){opts=opts||{};const root=$('#sheetRoot');
 if(!root.classList.contains('open'))lastFocus=document.activeElement;
 root.innerHTML='<div class="scrim" data-action="sheet-close"></div><div class="sheet'+(opts.drawer?' drawer':'')+(opts.wide?' wide':'')+'" role="dialog" aria-modal="true">'+(opts.drawer?'':'<div class="sheet-handle"></div>')+html+'</div>';
 root.classList.remove('closing');root.classList.add('open');document.documentElement.classList.add('sheet-open');
 initDevLogos(root);
 const f=root.querySelector('[autofocus]')||root.querySelector('.btn-icon[data-action="sheet-close"]');if(f)setTimeout(()=>f.focus(),60);}
function closeSheet(){const root=$('#sheetRoot');if(!root.classList.contains('open'))return;
 if(TMP.pinMode){TMP.pinMode=null;const sw=$('#swPin');if(sw)sw.checked=S.pinEnabled}
 TMP.mgrOpen=false;TMP.evtFromMgr=false;TMP.qrisSrc=null;
 root.classList.add('closing');document.documentElement.classList.remove('sheet-open');
 setTimeout(()=>{root.classList.remove('open','closing');root.innerHTML='';if(lastFocus&&lastFocus.focus)try{lastFocus.focus()}catch(e){}},200);}
const sheetHead=(title,sub)=>'<div class="sheet-head"><div class="t"><h2>'+title+'</h2>'+(sub?'<div class="sub">'+sub+'</div>':'')+'</div><button class="btn-icon" data-action="sheet-close" aria-label="Tutup">'+ic('x')+'</button></div>';
function confirmSheet(o){TMP.confirmCb=o.onOk;TMP.confirmGuard=o.guard||null;
 openSheet(sheetHead(esc(o.title))+
 (o.icon?'<div class="confirm-icon" style="background:'+(o.danger?'var(--red-soft)':'var(--rose-soft)')+';color:'+(o.danger?'var(--red)':'var(--rose-deep)')+'">'+ic(o.icon,'lg')+'</div>':'')+
 '<p class="sub" style="font-size:.92rem;line-height:1.6">'+o.body+'</p>'+(o.extra||'')+
 '<div class="err-msg" id="confirmErr"></div>'+
 '<div class="sheet-actions"><button class="btn ghost" data-action="sheet-close">Batal</button><button class="btn '+(o.danger?'danger-solid':'primary')+'" data-action="confirm-ok">'+esc(o.ok||'Ya, Lanjutkan')+'</button></div>');}

/* ================= HOME ================= */
function greeting(){const h=new Date().getHours();const g=h<11?'Selamat pagi':h<15?'Selamat siang':h<18?'Selamat sore':'Selamat malam';return g+(S.name?', '+esc(S.name):'')+' '+S.avatar}
function ringSVG(){const avg=C.avgCycle,ap=clamp(C.avgPeriod,1,avg-4),lut=S.luteal;
 const ovuD=avg-lut+1,fS=Math.max(ap+1,ovuD-5),fE=Math.min(avg,ovuD+1);
 const r=84,cx=108,cy=108,CIRC=2*Math.PI*r;
 const seg=(a,b,col,op)=>{const len=(b-a)/avg*CIRC;if(len<=0)return'';return '<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="none" stroke="'+col+'" stroke-opacity="'+(op||1)+'" stroke-width="13" stroke-linecap="butt" stroke-dasharray="'+len+' '+(CIRC-len)+'" stroke-dashoffset="'+(-(a/avg)*CIRC)+'"/>'};
 const day=clamp(C.dayInCycle||1,1,avg);const ang=((day-.5)/avg)*2*Math.PI-Math.PI/2;
 const dx=cx+r*Math.cos(ang),dy=cy+r*Math.sin(ang);
 const late=C.pred&&C.pred.late>0;
 return '<svg viewBox="0 0 216 216" aria-hidden="true"><g transform="rotate(-90 '+cx+' '+cy+')">'+
 '<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="none" stroke="var(--surface2)" stroke-width="13"/>'+
 seg(0,ap,'var(--rose)')+seg(ap,fS-1,'var(--peach)',.8)+seg(fS-1,fE,'var(--teal)',.85)+seg(fE,avg,'var(--amber)',.6)+
 '</g><circle class="ring-dot" cx="'+dx+'" cy="'+dy+'" r="9" fill="'+(late?'var(--amber)':'var(--rose-deep)')+'" stroke="var(--overlay)" stroke-width="3.5"/></svg>';}
function weekStrip(){const marks={};C.ps.forEach(p=>{for(let n=d2n(p.start);n<=pEndN(p);n++)marks[n]=1});
 let h='';for(let n=TODAY-3;n<=TODAY+3;n++){const p=parts(n);const note=DATA.notes[n2d(n)];const evs=eventsOn(n);
 h+='<button class="wd'+(n===TODAY?' today':'')+(marks[n]?' act':'')+'" data-action="open-note" data-date="'+n+'" aria-label="'+esc(fmtFull(n)+(evs.length?', '+evs[0].title:''))+'"><span class="w">'+DW[p.w]+'</span><span class="n">'+p.d+'</span><span class="m">'+(marks[n]?'<i style="background:var(--rose)"></i>':'')+(note?'<i style="background:var(--amber)"></i>':'')+(evs.length?'<i style="background:'+catOf(evs[0].cat).color+'"></i>':'')+'</span></button>'}
 return h;}
function predCards(){if(!S.showPredict&&!S.showFertile)return'';
 if(!C.pred)return '<div class="card"><div class="empty-mini">'+ic('spark')+'Prediksi muncul setelah periode pertamamu dicatat.</div></div>';
 const p=C.pred;let h='';
 if(S.showPredict){const late=p.late>0;
 h+='<div class="card pred-card hoverable"><div class="pred-ic" style="background:'+(late?'var(--grad-amber)':'var(--grad-brand)')+'">'+ic('drop')+'</div><div><div class="lbl">Haid Berikutnya</div><div class="val" data-priv>'+fmtMed(p.next)+'</div><div class="rel" style="color:'+(late?'var(--amber)':'var(--rose-deep)')+'" data-priv>'+(p.due?'Diprediksi mulai hari ini 🌸':late?'Terlambat '+p.late+' hari':rel(p.next))+(p.missed?' • prediksi disesuaikan':'')+'</div>'+(S.mode==='avoid'?'<div class="tiny" style="margin-top:6px">⚠️ Kalender bukan kontrasepsi yang andal.</div>':'')+'</div></div>';}
 if(S.showFertile){
 h+='<div class="card pred-card hoverable"><div class="pred-ic" style="background:var(--grad-teal)">'+ic('leaf')+'</div><div><div class="lbl">Estimasi Masa Subur'+(p.fertNext?' • siklus berikutnya':'')+'</div><div class="val" data-priv>'+fmtShort(p.fertSUp)+' – '+fmtShort(p.fertEUp)+'</div><div class="rel" style="color:var(--teal)" data-priv>'+(TODAY>=p.fertSUp&&TODAY<=p.fertEUp?'Kamu di jendela subur 💧':rel(p.fertSUp))+(S.mode==='conceive'?' • peluang tertinggi 💫':'')+'</div></div></div>';
 h+='<div class="card pred-card hoverable"><div class="pred-ic" style="background:var(--grad-violet)">'+ic('spark')+'</div><div><div class="lbl">Hari Ovulasi'+(p.fertNext?' • siklus berikutnya':'')+'</div><div class="val" data-priv>'+fmtMed(p.ovuUp)+'</div><div class="rel" style="color:var(--violet)" data-priv>'+rel(p.ovuUp)+'</div></div></div>';}
 h+='<div class="mini-stats"><div class="mini-stat"><div class="v" data-priv>'+C.avgCycle+' <small>hari</small></div><div class="k">Rata-rata Siklus</div></div><div class="mini-stat"><div class="v" data-priv>±'+C.avgPeriod+' <small>hari</small></div><div class="k">Rata-rata Haid</div></div></div>';
 h+='<div class="pred-foot">Estimasi dari rata-rata siklusmu — bukan kepastian medis.</div>';
 return h;}
function todayNoteCard(){const n=DATA.notes[TODAY_STR];
 let inner;if(n){inner='<div class="today-note"><span class="badge rose">'+ic('drop','sm')+FLOWS[n.flow]+'</span>'+n.moods.map(m=>{const e=MOODS.find(x=>x[0]===m);return '<span class="badge violet">'+(e?e[1]:'')+' '+esc(m)+'</span>'}).join('')+n.syms.slice(0,3).map(s=>'<span class="badge amber">'+esc(s)+'</span>').join('')+(n.syms.length>3?'<span class="badge gray">+'+(n.syms.length-3)+' gejala</span>':'')+'</div>'+(n.text?'<p class="sub" style="margin-top:10px;font-style:italic">“'+esc(n.text)+'”</p>':'')+'<button class="btn soft sm btn-mt" data-action="open-note" data-date="'+TODAY+'">'+ic('edit','sm')+'Perbarui Catatan</button>'}
 else inner='<p class="sub" style="margin-bottom:12px">Belum ada catatan hari ini. Bagaimana perasaan & tubuhmu?</p><button class="btn soft sm" data-action="open-note" data-date="'+TODAY+'">'+ic('note','sm')+'Tulis Catatan Harian</button>';
 return '<div class="card today-card"><div class="card-head">'+ic('note')+'<h2>Catatan Hari Ini</h2><span class="badge gray">'+fmtShort(TODAY)+'</span></div>'+inner+'</div>';}
function guideCard(){return '<div class="card guide"><button class="btn-icon guide-x" data-action="guide-dismiss" aria-label="Sembunyikan panduan">'+ic('x','sm')+'</button>'+
 '<div class="eyebrow">Baru di sini?</div><h2 style="margin-top:2px">Mulai dalam 3 langkah 🌷</h2>'+
 '<div class="guide-steps">'+
 '<div class="gstep"><span class="num">1</span><div><b>Catat hari pertama haid</b><span>Lewat tombol “Catat Haid Hari Ini” atau Tambah Periode untuk tanggal lampau.</span></div></div>'+
 '<div class="gstep"><span class="num">2</span><div><b>Lihat fase & prediksi</b><span>Beranda otomatis menghitung hari siklus, haid berikutnya & masa subur.</span></div></div>'+
 '<div class="gstep"><span class="num">3</span><div><b>Catat gejala & hari penting</b><span>Ketuk tanggal di kalender untuk catatan harian, atau tambah ulang tahun & jadwal medis.</span></div></div>'+
 '</div><button class="btn soft sm" data-action="help">'+ic('info','sm')+'Panduan Lengkap</button></div>';}
function pinNotice(){if(!(S.pinEnabled&&pinIsDefault())||UI.pinNoticeDismissed)return'';
 return '<div class="banner warn">'+ic('key')+'<span class="grow">Kunci PIN masih <span class="code">1234</span> (default). Ganti dengan PIN pribadi supaya catatanmu benar-benar privat.</span><button class="btn primary sm" data-action="pin-change">Ganti PIN</button><button class="btn-icon" data-action="pin-notice-dismiss" aria-label="Tutup info">'+ic('x','sm')+'</button></div>';}
function statusBanner(){
 if(C.pred&&C.pred.late>0)return '<div class="banner warn">'+ic('alert')+'<span class="grow"><b data-priv>Terlambat '+C.pred.late+' hari.</b> Stres, tidur, & aktivitas bisa memengaruhi siklus.'+(S.mode!=='track'&&C.pred.late>=7?' Jika ada kemungkinan hamil, pertimbangkan testpack.':'')+'</span><button class="btn primary sm" data-action="log-today">Catat Haid Hari Ini</button></div>';
 if(C.pred&&C.pred.due)return '<div class="banner rose">'+ic('spark')+'<span class="grow">Haid diprediksi mulai <b>hari ini</b>. Siapkan kit haidmu!</span><button class="btn primary sm" data-action="log-today">Catat Haid</button></div>';
 if(C.coversToday){const k=pDur(C.coversToday);
  if(k>10)return '<div class="banner warn">'+ic('alert')+'<span class="grow">Haid berlangsung <b>'+k+' hari</b>. Jika terus berlanjut atau sangat deras, pertimbangkan konsultasi ke dokter.</span><button class="btn ghost sm" data-action="end-ongoing">Tandai Selesai</button></div>';
  return '<div class="banner rose">'+ic('drop')+'<span class="grow">Haid sedang berlangsung — <b data-priv>hari ke-'+k+'</b>. Jangan lupa istirahat & hidrasi 🌸</span><button class="btn ghost sm" data-action="end-ongoing">Tandai Selesai</button></div>';}
 return '';}
function tipsCard(){const ti=tipOfDay(),tip=TIPS[ti];
 return '<div class="card tips-card"><div class="card-head">'+ic('heart')+'<h2>Self-Care Hari Ini</h2><span class="badge amber">Tips '+(ti+1)+'/'+TIPS.length+'</span></div>'+
 '<p class="tip-text" id="tipText">“'+esc(tip[0])+'”</p>'+
 '<div class="tip-row">'+(tip[1]?'<span class="badge rose">Terkait fase '+tip[1]+'</span>':'<span class="badge gray">Untuk semua fase</span>')+'</div>'+
 '<div class="tip-auto">'+ic('clock')+'<span>Berganti otomatis setiap hari</span><span class="sep">•</span><span id="tipCountdown">'+tipCountdownText()+'</span></div></div>';}
function renderHome(){const w=$('#homeWrap');
 const disc=S.discreet?'<span class="priv-hint">'+ic('eyeOff','sm')+'Mode privat — ketuk angka untuk mengintip</span>':'';
 const te=eventsOn(TODAY);
 const ep=te.length?'<button class="evt-pill" data-action="evt-edit" data-id="'+te[0].id+'" style="background:'+catOf(te[0].cat).soft+';color:'+catOf(te[0].cat).color+'">'+catOf(te[0].cat).em+' '+esc(te[0].title)+(te.length>1?' +'+(te.length-1):'')+'</button>':'';
 let top='';
 if(canInstall()&&!UI.installDismissed)top+='<div class="banner violet install-banner">'+ic('phone')+'<span class="grow">Pasang Siklusku — cepat, layar penuh & offline 📲</span><button class="btn primary sm" data-action="install">Pasang</button><button class="btn-icon" data-action="install-dismiss" aria-label="Tutup">'+ic('x','sm')+'</button></div>';
 top+=pinNotice();
 top+=statusBanner();
 if(!UI.guideDismissed)top+=guideCard();
 let hero;
 if(!C.count){hero='<div class="card hero"><div class="hero-top"><span class="eyebrow">'+fmtFull(TODAY)+'</span>'+ep+'</div><div class="greet">'+greeting()+'</div><div class="empty"><div class="fl">🌸</div><b>Mulai kenali siklusmu</b><p>Catat hari pertama haid terakhirmu — prediksi, masa subur & analitik akan langsung hidup.</p><button class="btn primary" data-action="add-period">'+ic('plus','sm')+'Catat Haid Pertamamu</button></div></div>';}
 else{const ph=C.phase;
  const btnLabel=C.coversToday?('Haid Hari ke-'+pDur(C.coversToday)+' • Catat Aliran'):'Catat Haid Hari Ini';
  const track=[['Menstruasi','🌸'],['Folikuler','🌱'],['Ovulasi','✨'],['Luteal','🌙']].map(([k,e])=>{const cur=ph.key===k||(k==='Folikuler'&&ph.key==='Masa Subur');const col=PHASES[k].color;return '<div class="phase-step'+(cur?' cur':'')+'" style="'+(cur?'color:'+col:'')+'"><span class="em">'+e+'</span>'+k+'</div>'}).join('');
  hero='<div class="card hero"><div class="hero-top"><span class="eyebrow">'+fmtFull(TODAY)+'</span>'+ep+disc+'</div><div class="greet">'+greeting()+'</div>'+
  '<div class="hero-body"><div class="ring-wrap">'+ringSVG()+'<div class="ring-center"><span class="l">Hari</span><span class="d" data-priv>'+C.dayInCycle+'</span><span class="of">dari ±'+C.avgCycle+' hari</span></div></div>'+
  '<div class="hero-info"><span class="phase-pill" style="background:'+ph.bg+';color:'+ph.color+'">'+ph.em+' Fase '+ph.key+'</span><p class="phase-desc">'+ph.desc+'</p>'+
  '<div class="hero-cta"><button class="btn primary" data-action="log-today">'+ic('drop','sm')+btnLabel+'</button><button class="btn ghost" data-action="open-note" data-date="'+TODAY+'">'+ic('note','sm')+'Catat Gejala</button></div></div></div>'+
  '<div class="phase-track">'+track+'</div><div class="week-strip">'+weekStrip()+'</div></div>';}
 w.innerHTML='<div class="stack">'+top+'<div class="home-grid">'+hero+'<div class="pred-stack">'+predCards()+'</div>'+tipsCard()+todayNoteCard()+'</div></div>';}

/* ================= CALENDAR ================= */
let calY=parts(TODAY).y, calM=parts(TODAY).m, selDay=TODAY;
function renderCalendar(dir){$('#calTitle').textContent=MO[calM]+' '+calY;
 $('#calWeek').innerHTML=Array.from({length:7},(_,i)=>'<span>'+DW[(i+S.weekStart)%7]+'</span>').join('');
 const{gStart,map}=monthMarks(calY,calM);const L=UI.legend;let h='';
 for(let i=0;i<42;i++){const n=gStart+i,p=parts(n);const mk=map[n]||{};
  const isAct=L.act&&mk.act, isPred=!isAct&&L.pred&&mk.pred;
  const showOvu=L.ovu&&mk.ovu&&!isAct;
  const cls=['day'];if(p.m!==calM)cls.push('out');
  if(isAct)cls.push('act');else if(isPred)cls.push('pred');
  if(L.fert&&mk.fert&&!isAct)cls.push('fert');
  if(showOvu)cls.push('ovu');
  if(n===TODAY)cls.push('today');if(n===selDay)cls.push('sel');
  const evs=eventsOn(n);
  const evDots=(L.evt&&mk.evt)?mk.evt.slice(0,2).map(c=>'<i style="background:'+catOf(c).color+'"></i>').join(''):'';
  const lbl=[fmtFull(n),mk.act?'haid':'',mk.pred?'prediksi haid':'',mk.fert?'masa subur':'',mk.ovu?'ovulasi':'',mk.note?'ada catatan':'',evs.length?evs.map(e=>e.title).join(', '):''].filter(Boolean).join(', ');
  h+='<button class="'+cls.join(' ')+'" data-action="cal-day" data-date="'+n+'" aria-label="'+esc(lbl)+'">'+
     '<span class="dnum">'+p.d+'</span>'+
     '<span class="dots">'+(showOvu?'<span class="o">✦</span>':'')+(L.note&&mk.note?'<i class="n"></i>':'')+evDots+'</span>'+
     '</button>';}
 const g=$('#calGrid');g.innerHTML=h;
 if(dir){g.classList.remove('slide-l','slide-r');void g.offsetWidth;g.classList.add(dir>0?'slide-l':'slide-r')}
 $$('#legendRow .lg-chip').forEach(c=>{const k=c.dataset.key;const dis=(k==='pred'&&!S.showPredict)||((k==='fert'||k==='ovu')&&!S.showFertile);c.disabled=dis;c.setAttribute('aria-pressed',String(!!UI.legend[k]&&!dis));c.style.opacity=dis?.3:''});
 renderCalSide();renderCalStats();renderEvtCard();}
function renderCalSide(){const el=$('#calSide');
 if(selDay==null){const evCt=monthEvents(calY,calM).length;
  el.innerHTML='<div class="eyebrow" style="margin-bottom:4px">Hari Terpilih</div>'+
  '<div class="big">Belum ada tanggal dipilih</div>'+
  '<p class="tiny" style="margin-top:6px;line-height:1.5">Ketuk salah satu tanggal di <b>'+MO[calM]+' '+calY+'</b> untuk melihat detail, menulis catatan harian, atau menandai haid.</p>'+
  '<div class="side-badges"><span class="badge gray">'+evCt+' hari penting bulan ini</span></div>'+
  '<div class="side-actions"><button class="btn ghost sm block" data-action="cal-today">'+ic('target','sm')+'Lompat ke Hari Ini</button>'+
  '<button class="btn ghost sm block" data-action="evt-add">'+ic('cake','sm')+'Tambah Hari Penting</button></div>';
  return}
 const{map}=monthMarks(parts(selDay).y,parts(selDay).m);const mk=map[selDay]||{};const note=DATA.notes[n2d(selDay)];const cov=periodCovering(selDay);const future=selDay>TODAY;const evs=eventsOn(selDay);
 let badges='';if(mk.act)badges+='<span class="badge rose">'+ic('drop','sm')+'Haid'+(cov?' • hari ke-'+(selDay-d2n(cov.start)+1):'')+'</span>';
 if(mk.pred&&!mk.act)badges+='<span class="badge rose">Prediksi Haid</span>';
 if(mk.fert)badges+='<span class="badge teal">Masa Subur</span>';
 if(mk.ovu)badges+='<span class="badge violet">✦ Ovulasi</span>';
 if(future)badges+='<span class="badge gray">Belum terjadi</span>';
 if(!badges)badges='<span class="badge gray">Hari biasa</span>';
 const evH=evs.length?'<div class="evt-list" style="margin-bottom:10px">'+evs.map(e=>{const c=catOf(e.cat);
  return '<div class="evt-item" data-action="evt-edit" data-id="'+e.id+'" role="button" tabindex="0"><span class="ei-ic" style="background:'+c.soft+';color:'+c.color+'">'+c.em+'</span><div class="info"><div class="ei-t">'+esc(e.title)+'</div><div class="meta"><span class="badge" style="background:'+c.soft+';color:'+c.color+'">'+c.label+'</span>'+(e.annual?'<span class="badge gray">'+ic('repeat','sm')+'Tahunan</span>':'')+'</div>'+(e.note?'<div class="note">'+esc(e.note)+'</div>':'')+'</div><div class="acts">'+ic('chevR','sm')+'</div></div>'}).join('')+'</div>':'';
 let noteH=note?'<div class="today-note"><span class="badge rose">'+FLOWS[note.flow]+'</span>'+note.moods.map(m=>{const e=MOODS.find(x=>x[0]===m);return '<span class="badge violet">'+(e?e[1]:'')+' '+esc(m)+'</span>'}).join('')+note.syms.slice(0,2).map(s=>'<span class="badge amber">'+esc(s)+'</span>').join('')+'</div>'+(note.text?'<p class="tiny" style="margin-top:8px;font-style:italic">“'+esc(note.text)+'”</p>':''):(future?'<p class="tiny">Catatan harian hanya untuk hari ini atau sebelumnya.</p>':'<p class="tiny">Belum ada catatan harian di tanggal ini.</p>');
 el.innerHTML='<div class="eyebrow" style="margin-bottom:4px">Hari Terpilih</div><div class="big">'+fmtFull(selDay)+'</div>'+(selDay===TODAY?'<div class="tiny" style="color:var(--amber);font-weight:800;margin-top:2px">● Hari ini</div>':'')+'<div class="side-badges">'+badges+'</div>'+evH+noteH+
 '<div class="side-actions">'+(future?'':'<button class="btn primary sm block" data-action="open-note" data-date="'+selDay+'">'+ic('note','sm')+'Buka Catatan Harian</button>')+
 '<button class="btn ghost sm block" data-action="evt-add" data-date="'+selDay+'">'+ic('cake','sm')+'Tambah Hari Penting di Sini</button>'+
 (cov?'<button class="btn ghost sm block" data-action="hist-open" data-id="'+cov.id+'">'+ic('cal','sm')+'Kelola Periode Ini</button>':(future?'':'<button class="btn soft sm block" data-action="mark-day" data-date="'+selDay+'">'+ic('drop','sm')+'Tandai Sebagai Haid</button>'))+'</div>';}
function renderCalStats(){const{gStart,map}=monthMarks(calY,calM);let act=0,notes=0,fert=0;
 for(let i=0;i<42;i++){const n=gStart+i;if(parts(n).m!==calM)continue;const mk=map[n]||{};if(mk.act)act++;if(mk.note)notes++;if(mk.fert&&!mk.act)fert++}
 const evCt=monthEvents(calY,calM).length;
 $('#calStats').innerHTML='<div class="mini-stat"><div class="v">'+act+' <small>hari</small></div><div class="k">Haid aktual</div></div><div class="mini-stat"><div class="v">'+notes+' <small>hari</small></div><div class="k">Ada catatan</div></div><div class="mini-stat"><div class="v">'+fert+' <small>hari</small></div><div class="k">Masa subur</div></div><div class="mini-stat"><div class="v">'+evCt+'</div><div class="k">Hari penting</div></div>';}
function renderEvtCard(){const list=monthEvents(calY,calM);
 const use=list.length?list:upcomingEvents(3);
 const label=list.length?('Bulan '+MO[calM]):'Terdekat (90 hari)';
 let h;
 if(use.length){h='<div class="evt-count">'+label+' • '+use.length+' acara</div><div>'+use.slice(0,6).map(x=>{const c=catOf(x.e.cat);
  return '<div class="evt-mini"><span class="em">'+c.em+'</span><span class="dt" style="color:'+c.color+'">'+fmtShort(x.n)+'</span><span class="tt">'+esc(x.e.title)+(x.e.annual?' <span class="tiny">• tahunan</span>':'')+'</span><button class="go" data-action="evt-edit" data-id="'+x.e.id+'" aria-label="Edit '+esc(x.e.title)+'">'+ic('edit','sm')+'</button></div>'}).join('')+(use.length>6?'<div class="tiny" style="margin-top:8px">+'+(use.length-6)+' lainnya — buka Kelola Semua.</div>':'')+'</div>';}
 else h='<div class="evt-empty"><span class="em">🎂</span>Belum ada hari penting.<br>Tambahkan ulang tahun, hari jadi, atau jadwal medis.</div>';
 $('#evtMonth').innerHTML=h;
 $('#evtCatLegend').innerHTML=EVENT_CATS.map(c=>{const n=DATA.events.filter(e=>e.cat===c.id).length;
  return '<button class="cat-chip" data-action="evt-manage" data-cat="'+c.id+'" style="background:'+c.soft+';color:'+c.color+';border-color:color-mix(in srgb,'+c.color+' 30%,transparent)">'+c.em+' '+c.label+' · '+n+'</button>'}).join('');}
function calNav(d){calM+=d;if(calM<0){calM=11;calY--}if(calM>11){calM=0;calY++}
 const t=parts(TODAY);
 selDay=(calY===t.y&&calM===t.m)?TODAY:null;
 renderCalendar(d)}

/* ================= HARI PENTING: CRUD UI ================= */
function openEvtManager(cat){if(cat)UI.evt.cat=cat;TMP.mgrOpen=true;persistUI();
 openSheet(sheetHead('Hari Penting','Ulang tahun, hari jadi, libur, keagamaan & jadwal medis')+
 '<div class="hist-tools"><div class="search-wrap">'+ic('search')+'<input class="input" id="evtSearch" type="search" placeholder="Cari judul, kategori, tanggal…" aria-label="Cari hari penting" value="'+esc(UI.evt.q)+'"></div>'+
 '<select class="input hist-sort" id="evtSort" aria-label="Urutkan hari penting"><option value="soon">Terdekat dulu</option><option value="az">Judul A–Z</option><option value="cat">Per kategori</option></select></div>'+
 '<div class="hist-chips" id="evtCats"></div><div id="evtList"></div>'+
 '<div class="sheet-actions"><button class="btn ghost" data-action="sheet-close">Tutup</button><button class="btn primary" style="flex:2" data-action="evt-add" data-from="1">'+ic('plus','sm')+'Tambah Hari Penting</button></div>',{wide:true});
 renderEvtManager();}
function renderEvtManager(){if(!TMP.mgrOpen||!$('#evtList'))return;
 $('#evtCats').innerHTML='<button class="chip'+(UI.evt.cat==='all'?' on':'')+'" data-action="evt-mgr-cat" data-val="all">Semua · '+DATA.events.length+'</button>'+
  EVENT_CATS.map(c=>{const n=DATA.events.filter(e=>e.cat===c.id).length;const on=UI.evt.cat===c.id;
   return '<button class="chip'+(on?' on':'')+'" data-action="evt-mgr-cat" data-val="'+c.id+'" style="'+(on?'background:'+c.soft+';color:'+c.color+';border-color:color-mix(in srgb,'+c.color+' 45%,transparent)':'')+'">'+c.em+' '+c.label+' · '+n+'</button>'}).join('');
 $('#evtSort').value=UI.evt.sort;
 const arr=evtFiltered();
 if(!arr.length){$('#evtList').innerHTML='<div class="empty"><div class="fl">🎉</div><b>'+(DATA.events.length?'Tidak ada yang cocok':'Belum ada hari penting')+'</b><p>'+(DATA.events.length?'Coba ubah pencarian atau filter kategori.':'Tambahkan ulang tahun, hari jadi, libur, atau jadwal medis agar muncul di kalender.')+'</p><button class="btn primary" data-action="evt-add" data-from="1">'+ic('plus','sm')+'Tambah Hari Penting</button></div>';return}
 $('#evtList').innerHTML='<div class="evt-count">'+arr.length+' dari '+DATA.events.length+' hari penting</div><div class="evt-list">'+arr.map(e=>{const c=catOf(e.cat);const nx=nextOcc(e);
  return '<div class="evt-item" data-action="evt-edit" data-id="'+e.id+'" role="button" tabindex="0" aria-label="Edit '+esc(e.title)+'">'+
  '<span class="ei-ic" style="background:'+c.soft+';color:'+c.color+'">'+c.em+'</span>'+
  '<div class="info"><div class="ei-t">'+esc(e.title)+'</div><div class="meta">'+
  '<span class="badge" style="background:'+c.soft+';color:'+c.color+'">'+c.label+'</span>'+
  '<span class="badge gray">'+(e.annual?'Setiap '+fmtShort(nx):fmtMed(d2n(e.date)))+'</span>'+
  '<span class="badge '+(nx===TODAY?'amber':'gray')+'">'+rel(nx)+'</span>'+
  (e.annual?'<span class="badge teal">'+ic('repeat','sm')+'Tahunan</span>':'')+'</div>'+
  (e.note?'<div class="note">'+esc(e.note)+'</div>':'')+'</div>'+
  '<div class="acts"><button class="btn-icon" data-action="evt-del" data-id="'+e.id+'" aria-label="Hapus '+esc(e.title)+'">'+ic('trash','sm')+'</button></div></div>'}).join('')+'</div>';}
function eventSheet(id,presetDateN,fromMgr){const ev=id?DATA.events.find(e=>e.id===id):null;
 if(id&&!ev){toast('Hari penting tidak ditemukan.','err');return}
 TMP.evtFromMgr=!!fromMgr;TMP.evtCat=ev?ev.cat:'personal';
 const dateVal=ev?ev.date:n2d(presetDateN!=null?presetDateN:TODAY);
 openSheet(sheetHead(ev?'Edit Hari Penting':'Tambah Hari Penting',ev?'Perbarui judul, tanggal, atau kategorinya.':'Muncul sebagai titik berwarna di kalender.')+
 '<div class="field"><label for="eTitle">Judul</label><input class="input" id="eTitle" maxlength="60" placeholder="mis. Ulang Tahun Mama" value="'+esc(ev?ev.title:'')+'" autofocus><div class="hint">Maksimal 60 karakter. <span id="eTitleCount" class="tiny">'+(ev?ev.title.length:0)+'/60</span></div></div>'+
 '<div class="field"><label for="eDate">Tanggal</label><input class="input" type="date" id="eDate" min="1900-01-01" max="2100-12-31" value="'+dateVal+'"><div class="hint">Boleh tanggal lampau atau yang akan datang (1900–2100).</div></div>'+
 '<div class="note-sec"><label>'+ic('cake')+'Kategori</label><div class="cat-grid" id="eCats">'+
 EVENT_CATS.map(c=>'<button class="cat-pick" data-action="evt-cat" data-val="'+c.id+'" aria-pressed="'+(TMP.evtCat===c.id)+'" style="'+(TMP.evtCat===c.id?'border-color:'+c.color+';color:'+c.color+';background:'+c.soft:'')+'"><span class="em">'+c.em+'</span><span>'+c.label+'</span></button>').join('')+'</div></div>'+
 '<div class="sw-row sw-solo"><div class="txt"><b>Ulang setiap tahun</b><span>Muncul di kalender setiap tahun pada tanggal yang sama</span></div><label class="sw"><input type="checkbox" id="eAnnual"'+(ev&&ev.annual?' checked':'')+'><i></i></label></div>'+
 '<div class="field field-mt"><label for="eNote">Catatan (opsional)</label><textarea class="input" id="eNote" maxlength="140" placeholder="mis. beli kue & hadiah">'+esc(ev?ev.note:'')+'</textarea><div class="count-note" id="eNoteCount">'+(ev?ev.note.length:0)+'/140</div></div>'+
 '<div class="err-msg" id="eErr"></div>'+
 '<div class="sheet-actions">'+(ev?'<button class="btn danger" data-action="evt-del" data-id="'+ev.id+'" aria-label="Hapus">'+ic('trash','sm')+'</button>':'')+
 '<button class="btn primary" style="flex:2" data-action="evt-save" data-id="'+(ev?ev.id:'')+'">'+ic('check','sm')+'Simpan Hari Penting</button></div>');}
function validateEvent(title,date,editId){const errs=[];
 const t=String(title||'').trim().replace(/\s+/g,' ');
 if(!t)errs.push('Judul wajib diisi.');
 else if(t.length>60)errs.push('Judul maksimal 60 karakter.');
 if(!date||!isDateStr(date))errs.push('Tanggal wajib diisi dengan benar.');
 else{const y=parts(d2n(date)).y;if(y<1900||y>2100)errs.push('Tahun harus antara 1900 dan 2100.')}
 if(!errs.length){const dup=DATA.events.find(e=>e.id!==editId&&e.date===date&&e.title.trim().toLowerCase()===t.toLowerCase());
  if(dup)errs.push('Sudah ada “'+dup.title+'” pada tanggal yang sama. Ubah tanggal atau judulnya.');}
 return{errs,title:t}}
function saveEvent(editId){const tEl=$('#eTitle'),dEl=$('#eDate');if(!tEl||!dEl)return;
 const{errs,title}=validateEvent(tEl.value,dEl.value,editId||null);
 const errEl=$('#eErr');
 if(errs.length){errEl.innerHTML=ic('alert','sm')+'<span>'+errs[0]+'</span>';(!tEl.value.trim()?tEl:dEl).classList.add('err');return}
 errEl.textContent='';tEl.classList.remove('err');dEl.classList.remove('err');
 const cat=EVENT_CATS.some(c=>c.id===TMP.evtCat)?TMP.evtCat:'personal';
 const annual=!!($('#eAnnual')&&$('#eAnnual').checked);
 const note=($('#eNote')?$('#eNote').value:'').trim().slice(0,140);
 const date=dEl.value,back=TMP.evtFromMgr,before=snap();
 if(editId){const e=DATA.events.find(x=>x.id===editId);if(e){e.title=title;e.date=date;e.cat=cat;e.annual=annual;e.note=note}}
 else DATA.events.push({id:uid(),date,title,cat,annual,note});
 persist();renderAll();vibrate();
 if(back){TMP.evtFromMgr=true;openEvtManager()}else closeSheet();
 toast(editId?'Hari penting diperbarui ✓':'Hari penting ditambahkan '+catOf(cat).em,'ok',{label:'Urungkan',cb:()=>{restore(before);if(back)openEvtManager();toast('Dikembalikan ✓')}});}
function deleteEvent(id){const e=DATA.events.find(x=>x.id===id);if(!e)return;
 const back=TMP.mgrOpen;
 confirmSheet({title:'Hapus hari penting?',icon:'trash',danger:true,
  body:'<b>'+esc(e.title)+'</b> ('+catOf(e.cat).label+' • '+(e.annual?'setiap '+fmtShort(nextOcc(e)):fmtMed(d2n(e.date)))+') akan dihapus dari kalender. Bisa diurungkan sesaat setelahnya.',
  ok:'Ya, Hapus',onOk:()=>{undoable('Hari penting dihapus',()=>{DATA.events=DATA.events.filter(x=>x.id!==id)},back?()=>openEvtManager():null)}});}

/* ================= SUPPORT QRIS ================= */
function supportSheet(){TMP.qrisSrc=null;
 openSheet(sheetHead('Dukung Siklusku 💛','Siklusku gratis, tanpa iklan, dan tanpa pelacak.')+
 '<div class="support-hero">'+
 '<span class="qris-badge">'+ic('qr','sm')+'QRIS • Semua bank & e-wallet</span>'+
 '<div class="qris-frame"><img id="qrisImg" alt="Kode QRIS dukungan untuk IBDIGITAL ID" hidden><div class="qris-state" id="qrisState">Memuat QRIS…</div></div>'+
 '<div class="qris-name">'+DEV.name+'</div>'+
 '<p class="qris-cap">Scan kode di atas dengan aplikasi bank atau e-wallet apa pun yang mendukung QRIS. Nominal bebas, seikhlasnya 🌸</p>'+
 '</div>'+
 '<div class="insight teal insight-mt">'+ic('heart')+'<div>Dukunganmu dipakai untuk biaya pengembangan, desain, dan perawatan Siklusku — supaya tetap gratis dan privat untuk semua.</div></div>'+
 '<div class="support-alt"><a class="btn ghost sm" href="'+DEV.site+'" target="_blank" rel="noopener noreferrer">'+ic('external','sm')+DEV.siteLabel+'</a><button class="btn ghost sm" data-action="report">'+ic('mail','sm')+'Kontak Pengembang</button></div>'+
 '<div class="sheet-actions"><button class="btn ghost" data-action="qris-download">'+ic('down','sm')+'Unduh</button><button class="btn primary" style="flex:1.4" data-action="qris-share">'+ic('share','sm')+'Bagikan</button></div>');
 loadQris();}
function loadQris(){const img=$('#qrisImg'),st=$('#qrisState');if(!img||!st)return;
 let i=0;
 const fail=()=>{img.hidden=true;st.hidden=false;st.className='qris-state empty';
  st.innerHTML='<b>QRIS belum tersedia</b>Untuk sementara, kamu bisa mendukung atau bertanya lewat kontak resmi '+DEV.name+'.';
  TMP.qrisSrc=null;
  const d=$('[data-action="qris-download"]'),s=$('[data-action="qris-share"]');
  if(d)d.disabled=true;if(s)s.disabled=true;};
 const next=()=>{if(i>=QRIS_SOURCES.length){fail();return}img.src=QRIS_SOURCES[i++]};
 img.addEventListener('load',()=>{st.hidden=true;img.hidden=false;TMP.qrisSrc=img.getAttribute('src')});
 img.addEventListener('error',next);
 next();}
async function qrisBlob(){if(!TMP.qrisSrc)return null;
 try{const r=await fetch(TMP.qrisSrc,{cache:'force-cache'});if(!r.ok)return null;
  const b=await r.blob();const ext=(TMP.qrisSrc.split('.').pop()||'webp').toLowerCase();
  const type=b.type&&b.type.startsWith('image/')?b.type:(ext==='png'?'image/png':(ext==='jpg'||ext==='jpeg')?'image/jpeg':'image/webp');
  return{blob:b,name:'qris-ibdigital-id.'+(ext==='wepb'?'webp':ext),type}}catch(e){return null}}
async function qrisDownload(){const f=await qrisBlob();
 if(!f){toast('Gambar QRIS belum tersedia untuk diunduh.','warn');return}
 dl(f.blob,f.name);toast('QRIS diunduh ✓ terima kasih! 💛','ok');}
async function qrisShare(){const f=await qrisBlob();
 const text='Dukung pengembangan Siklusku oleh '+DEV.name+' 🌸 Scan QRIS ini untuk berdonasi.';
 if(f&&typeof File!=='undefined'&&navigator.canShare){
  try{const file=new File([f.blob],f.name,{type:f.type});
   if(navigator.canShare({files:[file]})){await navigator.share({files:[file],title:'QRIS Dukungan Siklusku',text});toast('Terima kasih sudah membagikan 💛','ok');return}}
  catch(e){if(e&&e.name==='AbortError')return}}
 if(navigator.share){try{await navigator.share({title:'Siklusku — '+DEV.name,text,url:DEV.site});return}catch(e){if(e&&e.name==='AbortError')return}}
 const ok=await copyText(DEV.site+' — '+text,'Teks & tautan disalin ✓ tempel di chat favoritmu');
 if(ok)toast('Browser ini belum mendukung bagikan langsung — teks sudah disalin.','info',null,6000);}

/* ================= PENGADUAN / SARAN ================= */
const REP_KINDS=[['issue','Kendala / Masalah'],['idea','Saran / Ide'],['question','Pertanyaan']];
function reportSheet(){TMP.report={kind:'issue'};
 openSheet(sheetHead('Pengaduan & Saran','Kirim kendala, saran, atau pertanyaan ke '+DEV.name)+
 '<div class="note-sec"><label>'+ic('alert')+'Jenis laporan</label><div class="seg" id="repKinds">'+
 REP_KINDS.map(([v,l])=>'<button data-action="rep-kind" data-val="'+v+'" aria-pressed="'+(v==='issue')+'">'+l+'</button>').join('')+'</div></div>'+
 '<div class="field"><label for="repSubject">Judul singkat (opsional)</label><input class="input" id="repSubject" maxlength="80" placeholder="mis. tombol simpan tidak merespons"></div>'+
 '<div class="field"><label for="repMsg">Ceritakan detailnya</label><textarea class="input" id="repMsg" maxlength="1000" placeholder="Langkah yang kamu lakukan, apa yang terjadi, dan apa yang kamu harapkan…"></textarea><div class="count-note" id="repCount">0/1000</div><div class="hint">Minimal 10 karakter agar kami bisa menelusuri masalahnya.</div></div>'+
 '<div class="field"><label for="repEmail">Email kamu (opsional, untuk balasan)</label><input class="input" id="repEmail" type="email" maxlength="80" inputmode="email" placeholder="nama@email.com" autocomplete="email"></div>'+
 '<div class="sw-row sw-solo"><div class="txt"><b>Sertakan info teknis</b><span>Versi aplikasi, browser, ukuran layar, jumlah data. <b>Tanpa</b> data haid, catatan, atau nama.</span></div><label class="sw"><input type="checkbox" id="repTech" checked><i></i></label></div>'+
 '<div class="err-msg" id="repErr"></div>'+
 '<div class="report-to">'+ic('mail','sm')+'<span>Dikirim ke</span><a href="mailto:'+DEV.email+'">'+DEV.email+'</a><button class="btn-icon" data-action="copy-email" aria-label="Salin alamat email" style="width:34px;height:34px;border-radius:10px">'+ic('copy','sm')+'</button></div>'+
 '<div class="report-alt"><button class="btn ghost sm" data-action="rep-copy">'+ic('copy','sm')+'Salin isi laporan</button></div>'+
 '<div class="sheet-actions"><button class="btn ghost" data-action="sheet-close">Batal</button><button class="btn primary" style="flex:2" data-action="rep-send">'+ic('mail','sm')+'Kirim via Email</button></div>');}
function reportPayload(){
 const kind=(TMP.report&&TMP.report.kind)||'issue';
 const label=(REP_KINDS.find(k=>k[0]===kind)||REP_KINDS[0])[1];
 const msg=($('#repMsg')?$('#repMsg').value:'').trim();
 const subj=($('#repSubject')?$('#repSubject').value:'').trim().slice(0,80);
 const email=($('#repEmail')?$('#repEmail').value:'').trim().slice(0,80);
 const tech=!!($('#repTech')&&$('#repTech').checked);
 const errs=[];
 if(msg.length<10)errs.push('Ceritakan detailnya minimal 10 karakter ya.');
 if(msg.length>1000)errs.push('Detail maksimal 1000 karakter.');
 if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email))errs.push('Format email belum benar — periksa kembali atau kosongkan.');
 const subject='[Siklusku] '+label+(subj?' — '+subj:'');
 const lines=['Halo '+DEV.name+',','','Jenis laporan: '+label,'','Detail:',msg,''];
 if(email)lines.push('Email untuk balasan: '+email,'');
 if(tech){lines.push('— Info teknis (tanpa data pribadi) —',
  'Versi aplikasi: '+VER,
  'Perangkat/browser: '+navigator.userAgent,
  'Layar: '+screen.width+'×'+screen.height+' px @'+(window.devicePixelRatio||1)+'x',
  'Jendela: '+innerWidth+'×'+innerHeight+' px',
  'Tema: '+S.theme+' • Ukuran teks: '+S.fontSize,
  'Bahasa: '+(navigator.language||'-')+' • Zona waktu: '+(Intl.DateTimeFormat().resolvedOptions().timeZone||'-'),
  'Mode terpasang: '+(standalone()?'ya (PWA)':'tidak (browser)'),
  'Jumlah data: '+DATA.periods.length+' periode, '+Object.keys(DATA.notes).length+' catatan harian, '+DATA.events.length+' hari penting','');}
 lines.push('Dikirim dari aplikasi Siklusku • '+DEV.siteLabel);
 return{errs,subject,body:lines.join('\n')};}
function sendReport(){const p=reportPayload();const errEl=$('#repErr');
 if(p.errs.length){if(errEl)errEl.innerHTML=ic('alert','sm')+'<span>'+p.errs[0]+'</span>';
  const m=$('#repMsg'),e=$('#repEmail');if(m&&m.value.trim().length<10)m.classList.add('err');else if(e)e.classList.add('err');return}
 if(errEl)errEl.textContent='';
 const url='mailto:'+DEV.email+'?subject='+encodeURIComponent(p.subject)+'&body='+encodeURIComponent(p.body);
 try{window.location.href=url}catch(e){}
 vibrate();
 toast('Membuka aplikasi email… Kalau tidak terbuka, salin isi laporannya.','info',{label:'Salin Isi',cb:()=>copyText('Kepada: '+DEV.email+'\nSubjek: '+p.subject+'\n\n'+p.body,'Isi laporan disalin ✓')},9000);}

/* ================= ANALYTICS ================= */
function spark(vals,color){if(vals.length<2)return'';const w=120,h=26,mn=Math.min(...vals),mx=Math.max(...vals),rg=mx-mn||1;
 const pts=vals.map((v,i)=>(i/(vals.length-1)*w).toFixed(1)+','+(h-3-((v-mn)/rg)*(h-6)).toFixed(1)).join(' ');
 return '<svg class="spark" viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="none" aria-hidden="true"><polyline points="'+pts+'" fill="none" stroke="'+color+'" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';}
function renderStats(){const g=$('#statGrid');const gv=C.gaps.map(x=>x.len);const dv=C.ps.slice(-8).map(pDur);
 const card=(k,v,unit,sp)=>'<div class="card stat hoverable"><div class="k">'+k+'</div><div class="v" data-priv>'+(v==null?'–':v)+(v!=null?' <small>'+unit+'</small>':'')+'</div>'+(sp||'')+'</div>';
 g.innerHTML=card(ic('target','sm')+'Rata-rata Siklus',C.gaps.length||!S.autoCycle?C.avgCycle:null,'hari',spark(gv,'var(--rose)'))+
 card(ic('drop','sm')+'Rata-rata Haid',C.ps.length?C.avgPeriod:null,'hari',spark(dv,'var(--teal)'))+
 card(ic('chevD','sm')+'Siklus Terpendek',C.minC,'hari')+card(ic('chevR','sm')+'Siklus Terpanjang',C.maxC,'hari');
 const box=$('#insightBox');let cls='gray',icn='info',txt;
 if(C.count<2)txt='Tambahkan minimal <b>2 periode</b> agar Siklusku bisa membaca pola, variasi, dan membuat prediksi yang akurat.';
 else{cls=C.reg.tone;icn=C.reg.tone==='green'?'check':'info';
  txt='Siklusmu <b>'+C.reg.label.toLowerCase()+'</b> — variasi '+C.variation+' hari ('+C.minC+'–'+C.maxC+' hari). ';
  txt+=C.reg.tone==='green'?'Prediksi bekerja paling baik untuk siklus teratur.':C.reg.tone==='amber'?'Prediksi adalah estimasi; beri toleransi ±2–3 hari.':'Siklus bervariasi itu umum — prediksi memakai rata-rata 6 siklus terakhir.';
  if(S.mode==='conceive'&&C.pred)txt+=' 💫 Jendela subur berikutnya: <b>'+fmtShort(C.pred.fertSUp)+' – '+fmtShort(C.pred.fertEUp)+'</b>.';
  if(S.mode==='avoid')txt+=' ⚠️ Metode kalender tidak andal sebagai kontrasepsi.';}
 box.innerHTML='<div class="insight '+cls+'">'+ic(icn)+'<div>'+txt+'</div></div>';}
function barChart(el,items,band,unit,id,baseColor){if(!items.length){el.innerHTML='<div class="empty-mini">'+ic('chart')+'Belum cukup data.<br><button class="btn soft sm" data-action="add-period">'+ic('plus','sm')+'Tambah Periode</button></div>';return}
 const W=560,H=250,x0=46,x1=546,y0=18,y1=198;
 const mx=Math.max(band[1]+3,...items.map(i=>i.v))+2,mn=Math.max(0,Math.min(band[0]-4,...items.map(i=>i.v))-2);
 const Y=v=>y1-((v-mn)/(mx-mn))*(y1-y0);
 const n=items.length,slot=(x1-x0)/n,bw=Math.min(46,slot*.56);
 const avg=items.reduce((a,i)=>a+i.v,0)/n;
 let s='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Grafik batang '+unit+'">';
 s+='<defs><linearGradient id="g'+id+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+baseColor+'"/><stop offset="1" stop-color="'+baseColor+'" stop-opacity=".55"/></linearGradient><pattern id="p'+id+'" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="var(--amber-soft)"/><rect width="3.5" height="7" fill="var(--amber)"/></pattern></defs>';
 const step=(mx-mn)>18?10:5;for(let v=Math.ceil(mn/step)*step;v<=mx;v+=step){const y=Y(v);s+='<line x1="'+x0+'" y1="'+y+'" x2="'+x1+'" y2="'+y+'" stroke="var(--line)" stroke-width="1"/><text x="'+(x0-7)+'" y="'+(y+4)+'" text-anchor="end" font-size="11" font-weight="600" fill="var(--ink3)">'+v+'</text>'}
 s+='<rect x="'+x0+'" y="'+Y(band[1])+'" width="'+(x1-x0)+'" height="'+(Y(band[0])-Y(band[1]))+'" fill="var(--teal)" opacity=".08"/><line x1="'+x0+'" y1="'+Y(band[1])+'" x2="'+x1+'" y2="'+Y(band[1])+'" stroke="var(--teal)" stroke-dasharray="5 5" opacity=".55"/><line x1="'+x0+'" y1="'+Y(band[0])+'" x2="'+x1+'" y2="'+Y(band[0])+'" stroke="var(--teal)" stroke-dasharray="5 5" opacity=".55"/><text x="'+(x1-4)+'" y="'+(Y(band[1])+14)+'" text-anchor="end" font-size="10.5" font-weight="700" fill="var(--teal)">Normal '+band[0]+'–'+band[1]+'</text>';
 s+='<line x1="'+x0+'" y1="'+Y(avg)+'" x2="'+x1+'" y2="'+Y(avg)+'" stroke="var(--rose-deep)" stroke-dasharray="2 4" stroke-width="1.6"/><text x="'+(x0+4)+'" y="'+(Y(avg)-5)+'" font-size="10.5" font-weight="700" fill="var(--rose-deep)">Rata² '+avg.toFixed(1)+'</text>';
 items.forEach((it,i)=>{const x=x0+slot*i+(slot-bw)/2,y=Y(it.v),h=y1-y;const out=it.v<band[0]||it.v>band[1];
 s+='<g class="grow" style="animation-delay:'+(i*60)+'ms" data-tt="'+esc(it.tip)+'" tabindex="0" aria-label="'+esc(it.tip)+'"><rect x="'+x+'" y="'+y+'" width="'+bw+'" height="'+Math.max(h,2)+'" rx="7" fill="'+(out?'url(#p'+id+')':'url(#g'+id+')')+'" '+(out?'stroke="var(--amber)" stroke-width="1.6"':'')+'/><text x="'+(x+bw/2)+'" y="'+(y-7)+'" text-anchor="middle" font-size="12.5" font-weight="800" fill="'+(out?'var(--amber)':'var(--ink)')+'">'+it.v+'</text></g>';
 s+='<text x="'+(x+bw/2)+'" y="'+(y1+17)+'" text-anchor="middle" font-size="11" font-weight="700" fill="var(--ink2)">'+esc(it.label)+'</text>';});
 s+='<line x1="'+x0+'" y1="'+y1+'" x2="'+x1+'" y2="'+y1+'" stroke="var(--line2)" stroke-width="1.4"/></svg>';
 el.innerHTML=s;}
function renderCharts(){const gaps=C.gaps.slice(-8).map(g=>({label:g.label,v:g.len,tip:fmtShort(g.from)+' → '+fmtShort(g.to)+' • '+g.len+' hari'}));
 barChart($('#chartCycle'),gaps,[21,35],'panjang siklus','c','var(--rose)');
 const durs=C.ps.slice(-8).map(p=>({label:MS[parts(d2n(p.start)).m],v:pDur(p),tip:fmtRange(d2n(p.start),p.end?d2n(p.end):null)+' • '+pDur(p)+' hari'+(p.end?'':' (berlangsung)')}));
 barChart($('#chartDur'),durs,[3,8],'durasi haid','d','var(--teal)');
 const sc={};Object.values(DATA.notes).forEach(n=>n.syms.forEach(s=>sc[s]=(sc[s]||0)+1));
 const top=Object.entries(sc).sort((a,b)=>b[1]-a[1]).slice(0,6);
 const se=$('#chartSym');
 if(!top.length)se.innerHTML='<div class="empty-mini">'+ic('leaf')+'Catat gejala di catatan harian — grafik ini terisi otomatis.</div>';
 else{const mx=top[0][1];se.innerHTML=top.map(([name,ct],i)=>{const em=(SYMS.find(s=>s[0]===name)||[])[1]||'';return '<div class="sym-row"><span class="nm">'+em+' '+esc(name)+'</span><span class="tr"><i style="width:'+Math.max(8,ct/mx*100)+'%;background:'+SYM_COLORS[i%SYM_COLORS.length]+';animation-delay:'+(i*70)+'ms"></i></span><span class="ct">'+ct+'×</span></div>'}).join('');}
 const mc={};Object.values(DATA.notes).forEach(n=>n.moods.forEach(m=>mc[m]=(mc[m]||0)+1));
 const me=$('#chartMood');const entries=MOODS.map((m,i)=>({name:m[0],em:m[1],ct:mc[m[0]]||0,col:MOOD_COLORS[i]})).filter(e=>e.ct>0);
 const total=entries.reduce((a,e)=>a+e.ct,0);
 if(!total){me.innerHTML='<div class="empty-mini">'+ic('heart')+'Belum ada mood tercatat. Ketuk hari di kalender untuk mulai.</div>';return}
 const r=58,cx=75,cy=75,CIRC=2*Math.PI*r;let off=0;
 let svg='<svg viewBox="0 0 150 150" role="img" aria-label="Distribusi suasana hati"><g transform="rotate(-90 '+cx+' '+cy+')">';
 entries.forEach(e=>{const frac=e.ct/total,len=frac*CIRC;const draw=Math.max(.6,len-1.2);
  svg+=frac>=.999?'<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="none" stroke="'+e.col+'" stroke-width="24"/>':'<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="none" stroke="'+e.col+'" stroke-width="24" stroke-dasharray="'+draw+' '+(CIRC-draw)+'" stroke-dashoffset="'+(-off)+'" data-tt="'+esc(e.em+' '+e.name+': '+e.ct+'× ('+Math.round(frac*100)+'%)')+'" tabindex="0"/>';
  off+=len;});
 svg+='</g><text x="'+cx+'" y="'+(cy-2)+'" text-anchor="middle" font-size="26" font-weight="700" fill="var(--ink)" font-family="Fraunces,serif">'+total+'</text><text x="'+cx+'" y="'+(cy+16)+'" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--ink2)">catatan mood</text></svg>';
 me.innerHTML='<div class="mood-flex">'+svg+'<div class="mood-legend">'+entries.sort((a,b)=>b.ct-a.ct).map(e=>'<div class="ml-row"><i style="background:'+e.col+'"></i><span class="n">'+e.em+' '+esc(e.name)+'</span><span class="c">'+e.ct+'× · '+Math.round(e.ct/total*100)+'%</span></div>').join('')+'</div></div>';}
let selecting=false;const sel=new Set();
function histItems(){let arr=C.ps.map((p,i)=>({p,i,dur:pDur(p),gap:i>0?d2n(p.start)-d2n(C.ps[i-1].start):null}));
 const f=UI.hist.filter,q=UI.hist.q.trim().toLowerCase();
 if(f==='year')arr=arr.filter(x=>parts(d2n(x.p.start)).y===parts(TODAY).y);
 if(f==='irr')arr=arr.filter(x=>x.gap!=null&&(x.gap<21||x.gap>35));
 if(f==='ongoing')arr=arr.filter(x=>!x.p.end);
 if(q)arr=arr.filter(x=>{const s=d2n(x.p.start),e=x.p.end?d2n(x.p.end):null;const A=parts(s),B=e?parts(e):A;const hay=(A.d+' '+MO[A.m]+' '+MS[A.m]+' '+A.y+' '+(e?B.d+' '+MO[B.m]+' '+MS[B.m]+' '+B.y:'berlangsung')).toLowerCase();return hay.includes(q)});
 const s=UI.hist.sort;
 arr.sort((a,b)=>s==='old'?d2n(a.p.start)-d2n(b.p.start):s==='long'?b.dur-a.dur:s==='short'?a.dur-b.dur:d2n(b.p.start)-d2n(a.p.start));
 return arr;}
function renderHistory(){const list=$('#historyList');list.classList.toggle('selecting',selecting);
 const arr=histItems();
 if(!arr.length){list.innerHTML='<div class="empty"><div class="fl">🌷</div><b>'+(C.count?'Tidak ada yang cocok':'Belum ada riwayat')+'</b><p>'+(C.count?'Coba ubah pencarian, filter, atau urutan.':'Tambahkan periode haid pertamamu untuk mulai melacak.')+'</p>'+(!C.count?'<button class="btn primary" data-action="add-period">'+ic('plus','sm')+'Tambah Periode</button>':'')+'</div>';}
 else list.innerHTML=arr.map(x=>{const p=x.p;const irr=x.gap!=null&&(x.gap<21||x.gap>35);const long=x.dur>8;
  const noteCt=Object.keys(DATA.notes).filter(k=>{const n=d2n(k);return n>=d2n(p.start)&&n<=pEndN(p)}).length;
  return '<div class="hist-item'+(sel.has(p.id)?' checked':'')+'" data-action="hist-open" data-id="'+p.id+'" role="button" tabindex="0" aria-label="Periode '+fmtRange(d2n(p.start),p.end?d2n(p.end):null)+'">'+
  '<span class="cb">'+ic('check','sm')+'</span><div class="info"><div class="rng">'+fmtRange(d2n(p.start),p.end?d2n(p.end):null)+'</div><div class="meta">'+
  (p.end?'<span class="badge '+(long?'amber':'teal')+'">'+x.dur+' hari</span>':'<span class="badge rose">'+ic('drop','sm')+'Berlangsung • hari ke-'+x.dur+'</span>')+
  (x.gap!=null?'<span class="badge '+(irr?'amber':'gray')+'">Jarak '+x.gap+' hari</span>':'<span class="badge gray">Periode pertama</span>')+
  (noteCt?'<span class="badge violet">'+noteCt+' catatan</span>':'')+'</div></div>'+
  '<div class="acts"><button class="btn-icon" data-action="hist-edit" data-id="'+p.id+'" aria-label="Edit">'+ic('edit','sm')+'</button><button class="btn-icon" data-action="hist-del" data-id="'+p.id+'" aria-label="Hapus">'+ic('trash','sm')+'</button></div></div>';}).join('');
 $$('#histChips .chip').forEach(c=>c.classList.toggle('on',c.dataset.val===UI.hist.filter));
 $('#histSort').value=UI.hist.sort;
 const bb=$('#bulkBar');bb.classList.toggle('show',selecting);
 $('#bulkCount').textContent=sel.size+' dipilih';
 $('#btnSelectMode').innerHTML=selecting?ic('x','sm')+'Selesai':ic('check','sm')+'Pilih';
 const vis=histItems();$('#histAll').checked=vis.length>0&&vis.every(x=>sel.has(x.p.id));
 renderViewChips();}
function renderViewChips(){$('#viewChips').innerHTML=UI.views.map((v,i)=>'<span class="view-chip"><button class="vc-apply" data-action="view-apply" data-i="'+i+'">'+ic('bookmark','sm')+esc(v.name)+'</button><button data-action="view-del" data-i="'+i+'" aria-label="Hapus tampilan">'+ic('x','sm')+'</button></span>').join('');}
function renderAnalytics(){renderStats();renderCharts();renderHistory()}

/* ================= SETTINGS SYNC ================= */
function updateDataMeta(){const el=$('#dataMeta');if(!el)return;let kb='0';try{kb=(new Blob([localStorage.getItem(KEY)||'']).size/1024).toFixed(1)}catch(e){}
 const t=S.lastSaved?new Date(S.lastSaved).toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'}):'—';
 el.textContent='Terakhir disimpan '+t+' • '+kb+' KB • '+DATA.periods.length+' periode • '+Object.keys(DATA.notes).length+' catatan • '+DATA.events.length+' hari penting';}
function permChip(){const el=$('#permChip');if(!('Notification'in window)){el.textContent='Notifikasi tidak didukung';el.className='badge gray';return}
 const p=Notification.permission;el.textContent='Izin: '+(p==='granted'?'diizinkan ✓':p==='denied'?'diblokir ✕':'belum diminta');el.className='badge '+(p==='granted'?'green':p==='denied'?'red':'gray');}
function renderSymOrder(){$('#symOrderList').innerHTML=S.symOrder.map(name=>{const em=(SYMS.find(s=>s[0]===name)||[])[1]||'';
 return '<div class="so" draggable="true" data-sym="'+esc(name)+'"><span class="grip">'+ic('grip','sm')+'</span><span class="nm">'+em+' '+esc(name)+'</span><span class="mv"><button data-action="sym-move" data-name="'+esc(name)+'" data-dir="-1" aria-label="Naikkan" style="transform:rotate(180deg)">'+ic('chevD','sm')+'</button><button data-action="sym-move" data-name="'+esc(name)+'" data-dir="1" aria-label="Turunkan">'+ic('chevD','sm')+'</button></span></div>'}).join('');}
function syncPinUI(){const pe=S.pinEnabled,pd=pinIsDefault();
 const st=$('#pinState');
 st.className='badge '+(pe?(pd?'amber':'green'):'gray');
 st.textContent=pe?(pd?'PIN default 1234 aktif':'PIN pribadi aktif'):'Kunci PIN nonaktif';
 $('#pinDesc').innerHTML=pe
  ?(pd?'Aplikasi terkunci memakai <b>PIN default 1234</b> — angka ini ditampilkan di layar kunci dan diketahui umum, jadi <b>belum benar-benar privat</b>. Tekan <b>Ganti PIN</b> untuk membuat PIN pribadimu sendiri.'
      :'Aplikasi terkunci memakai <b>PIN pribadimu</b>. PIN disimpan sebagai hash (tidak bisa dibaca) dan <b>tidak ditampilkan di layar kunci</b>. Angka default 1234 tidak berlaku lagi. Jika lupa, satu-satunya jalan adalah reset data.')
  :'Kunci PIN mati — aplikasi langsung terbuka tanpa PIN. Nyalakan untuk memakai <b>PIN default 1234</b> atau membuat PIN pribadi.';
 $('#btnPinChange').hidden=!pe;
 $('#btnPinChange').innerHTML=ic('edit','sm')+(pd?'Ganti PIN Default':'Ganti PIN');
 $('#btnPinDefault').hidden=!(pe&&!pd);
 $('#btnLockNow').hidden=!pe;
 $('#swPin').checked=pe;}
function syncSettings(){$('#setName').value=S.name;
 $('#avatarRow').innerHTML=['🌸','🌷','🪷','🌺','💮','🌙','⭐','🦋'].map(a=>'<button data-action="avatar" data-val="'+a+'" aria-pressed="'+(S.avatar===a)+'" aria-label="Ikon '+a+'">'+a+'</button>').join('');
 $$('#segTheme button').forEach(b=>b.setAttribute('aria-pressed',String(S.theme===b.dataset.val)));
 $$('#segFont button').forEach(b=>b.setAttribute('aria-pressed',String(S.fontSize===b.dataset.val)));
 $('#selWeek').value=String(S.weekStart);$('#selMode').value=S.mode;$('#selRemind').value=String(S.remindDays);
 $('#swReduce').checked=S.reduceMotion;$('#swHaptic').checked=S.haptics;$('#swDiscreet').checked=S.discreet;
 $('#swAuto').checked=S.autoCycle;$('#swPredict').checked=S.showPredict;$('#swFertile').checked=S.showFertile;
 $('#swNotifP').checked=S.notifPeriod;$('#swNotifO').checked=S.notifOvu;
 $('#numCycle').value=S.cycleLen;$('#numPeriod').value=S.periodLen;$('#numLuteal').value=S.luteal;
 $('#numCycle').disabled=S.autoCycle;$('#cycleHint').textContent=S.autoCycle?'Otomatis dari riwayatmu ('+C.avgCycle+' hari saat ini). Matikan untuk mengatur manual.':'Umumnya 21–35 hari. Dipakai saat riwayat belum cukup.';
 $('#notifHint').style.opacity=S.showPredict?1:.5;
 syncPinUI();permChip();updateDataMeta();renderSymOrder();initDevLogos();
 $('#sideHello').textContent=S.name?('Hai, '+S.name+' '+S.avatar):'Hai! 🌸';
 const inst=standalone();
 $('#sideInstall').style.display=inst?'none':'';
 $('#installArea').innerHTML=inst?'<span class="badge green">'+ic('check','sm')+'Siklusku sudah terpasang di perangkat ini 🎉</span>':'<button class="btn primary" data-action="install">'+ic('phone','sm')+'Pasang Siklusku di Perangkat Ini</button><div class="hint">Android/Chrome: tombol instal otomatis. iPhone/iPad (Safari): Bagikan → “Tambah ke Layar Utama”.</div>';}

/* ================= MUTATIONS: PERIOD & NOTE ================= */
function markPeriodDay(n,ongoing){const prev=DATA.periods.find(p=>p.end&&d2n(p.end)===n-1);
 if(prev){prev.end=ongoing?null:n2d(n);return}
 const nxt=DATA.periods.find(p=>d2n(p.start)===n+1);
 if(nxt){nxt.start=n2d(n);return}
 DATA.periods.push({id:uid(),start:n2d(n),end:ongoing?null:n2d(n)});
 DATA.periods.sort((a,b)=>d2n(a.start)-d2n(b.start));}
function logToday(){if(C.coversToday){noteSheet(TODAY);return}
 undoable('Haid hari ini dicatat 🌸',()=>markPeriodDay(TODAY,true));}
function saveNote(dateN){const t=TMP.note;if(!t)return;
 if(dateN>TODAY){$('#noteErr').innerHTML=ic('alert','sm')+'<span>Catatan harian hanya untuk hari ini atau sebelumnya.</span>';return}
 const text=($('#noteText')?$('#noteText').value:'').trim().slice(0,280);
 const mark=$('#noteMark')&&$('#noteMark').checked;
 const key=n2d(dateN);const existing=DATA.notes[key];
 const empty=t.flow===0&&!t.moods.size&&!t.syms.size&&!text;
 if(empty&&!existing&&!mark){$('#noteErr').innerHTML=ic('alert','sm')+'<span>Pilih aliran, suasana hati, gejala, atau tulis catatan dulu ya.</span>';return}
 const before=snap();
 if(empty&&!mark){delete DATA.notes[key];persist();renderAll();closeSheet();vibrate();
  toast('Catatan dihapus','ok',{label:'Urungkan',cb:()=>{restore(before);toast('Dikembalikan ✓')}});return}
 DATA.notes[key]={flow:t.flow,moods:[...t.moods],syms:[...t.syms],text,updatedAt:Date.now()};
 if(mark&&t.flow>0&&!periodCovering(dateN))markPeriodDay(dateN,false);
 persist();renderAll();closeSheet();vibrate();
 toast(mark&&t.flow>0?'Catatan tersimpan & hari ditandai haid 🌸':'Catatan tersimpan 🌸','ok');}
function validatePeriod(startStr,endStr,editId){const errs=[];
 if(!startStr||!isDateStr(startStr)){errs.push('Tanggal mulai wajib diisi dengan benar.');return{errs}}
 const s=d2n(startStr);
 if(s>TODAY)errs.push('Tanggal mulai tidak boleh di masa depan.');
 let e=null;
 if(endStr){if(!isDateStr(endStr)){errs.push('Tanggal selesai tidak valid.');return{errs}}
  e=d2n(endStr);
  if(e>s&&e>TODAY)errs.push('Tanggal selesai tidak boleh di masa depan — kosongkan jika haid masih berlangsung.');
  if(e<s)errs.push('Tanggal selesai tidak boleh sebelum tanggal mulai.');
  if(e-s+1>14)errs.push('Durasi haid maksimal 14 hari — periksa kembali tanggalnya.');}
 const ve=e!=null?e:TODAY;
 const clash=DATA.periods.find(p=>p.id!==editId&&d2n(p.start)<=ve&&pEndN(p)>=s);
 if(clash)errs.push('Tumpang tindih dengan catatan '+fmtRange(d2n(clash.start),clash.end?d2n(clash.end):null)+'. Edit catatan itu atau pilih tanggal lain.');
 return{errs,s,e}}
function savePeriod(editId){const sv=$('#pStart').value,ev=$('#pEnd').value;
 const{errs}=validatePeriod(sv,ev,editId||null);
 const errEl=$('#pErr');
 if(errs.length){errEl.innerHTML=ic('alert','sm')+'<span>'+errs[0]+'</span>';$('#pStart').classList.add('err');return}
 errEl.textContent='';
 const before=snap();
 if(editId){const p=DATA.periods.find(x=>x.id===editId);if(p){p.start=sv;p.end=ev||null}}
 else DATA.periods.push({id:uid(),start:sv,end:ev||null});
 DATA.periods.sort((a,b)=>d2n(a.start)-d2n(b.start));
 persist();compute();
 const idx=DATA.periods.findIndex(p=>p.start===sv);
 let warn='';
 if(idx>0){const gap=d2n(sv)-d2n(DATA.periods[idx-1].start);if(gap>0&&gap<15)warn='Jarak dari haid sebelumnya hanya '+gap+' hari — periksa lagi tanggalnya ya.';else if(gap>90)warn='Jarak '+gap+' hari dari haid sebelumnya — mungkin ada siklus yang belum tercatat.'}
 renderAll();closeSheet();vibrate();
 toast(editId?'Periode diperbarui ✓':'Periode ditambahkan 🌸','ok',{label:'Urungkan',cb:()=>{restore(before);toast('Dikembalikan ✓')}});
 if(warn)setTimeout(()=>toast(warn,'warn',null,6500),450);}
function deletePeriods(ids,msg){undoable(msg,()=>{DATA.periods=DATA.periods.filter(p=>!ids.includes(p.id))});}
function exportJSON(){const payload={app:'siklusku',version:1,appVersion:VER,developer:DEV.name,exportedAt:new Date().toISOString(),periods:DATA.periods,notes:DATA.notes,events:DATA.events,settings:{...S,pinHash:null,pinSalt:null,pinAlgo:null,pinEnabled:true,pinIsDefault:true}};
 dl(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}),'siklusku-cadangan-'+TODAY_STR+'.json');
 toast('Cadangan diunduh ✓ (PIN pribadi tidak diekspor — kembali ke default 1234)','ok',null,6000);}
function exportICS(){if(!C.pred&&!DATA.events.length){toast('Belum ada data untuk diekspor.','warn');return}
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//IBDIGITAL ID//Siklusku//ID','CALSCALE:GREGORIAN'];
 if(C.pred)for(let j=0;j<3;j++){const st=C.pred.next+j*C.avgCycle,en=st+C.avgPeriod;
  lines.push('BEGIN:VEVENT','UID:'+uid()+'@siklusku','DTSTAMP:'+TODAY_STR.replace(/-/g,'')+'T000000Z','DTSTART;VALUE=DATE:'+n2d(st).replace(/-/g,''),'DTEND;VALUE=DATE:'+n2d(en).replace(/-/g,''),'SUMMARY:🌸 Perkiraan Haid (Siklusku)','DESCRIPTION:Estimasi berdasarkan rata-rata siklus '+C.avgCycle+' hari. Bukan kepastian medis.','TRANSP:TRANSPARENT','END:VEVENT');}
 DATA.events.forEach(e=>{const st=nextOcc(e);const c=catOf(e.cat);
  lines.push('BEGIN:VEVENT','UID:'+e.id+'@siklusku','DTSTAMP:'+TODAY_STR.replace(/-/g,'')+'T000000Z','DTSTART;VALUE=DATE:'+n2d(st).replace(/-/g,''),'DTEND;VALUE=DATE:'+n2d(st+1).replace(/-/g,''),'SUMMARY:'+c.em+' '+e.title.replace(/[,;\n]/g,' '),'DESCRIPTION:'+(c.label+(e.note?' — '+e.note.replace(/[,;\n]/g,' '):'')),'TRANSP:TRANSPARENT');
  if(e.annual)lines.push('RRULE:FREQ=YEARLY');
  lines.push('END:VEVENT');});
 lines.push('END:VCALENDAR');
 dl(new Blob([lines.join('\r\n')],{type:'text/calendar'}),'siklusku-kalender.ics');
 toast('Diekspor: '+(C.pred?'3 prediksi haid':'0 prediksi')+' + '+DATA.events.length+' hari penting ✓','ok',null,5500);}
function dl(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},800);}
function handleImportFile(file){const rd=new FileReader();
 rd.onload=()=>{try{const j=JSON.parse(rd.result);
  const periods=sanitizePeriods(j.periods);const notes=sanitizeNotes(j.notes);
  const events=Array.isArray(j.events)?sanitizeEvents(j.events):null;
  const rawCount=Array.isArray(j.periods)?j.periods.length:0;
  if(!periods.length&&!Object.keys(notes).length&&!(events&&events.length)){toast('File tidak berisi data Siklusku yang valid.','err');return}
  TMP.importData={periods,notes,events};
  openSheet(sheetHead('Impor Cadangan','Pratinjau isi file sebelum menerapkan')+
  '<div class="imp-summary"><div class="mini-stat"><div class="v">'+periods.length+'</div><div class="k">Periode valid'+(rawCount>periods.length?' ('+(rawCount-periods.length)+' dilewati)':'')+'</div></div><div class="mini-stat"><div class="v">'+Object.keys(notes).length+'</div><div class="k">Catatan harian</div></div><div class="mini-stat"><div class="v">'+(events?events.length:'–')+'</div><div class="k">Hari penting</div></div></div>'+
  '<p class="sub" style="font-size:.86rem"><b>Gabungkan</b>: tambah data baru, periode dengan tanggal mulai sama dilewati, catatan lebih baru menang, hari penting duplikat dilewati.<br><b>Ganti Semua</b>: seluruh data saat ini diganti isi file'+(events?'':'; hari penting tetap dipertahankan')+'.<br><b>PIN tidak ikut diimpor.</b></p>'+
  '<div class="sheet-actions"><button class="btn ghost" data-action="import-merge">Gabungkan</button><button class="btn primary" data-action="import-replace">Ganti Semua</button></div>');
 }catch(e){toast('File bukan JSON yang valid.','err')}};
 rd.readAsText(file);}
function applyImport(mode){const d=TMP.importData;if(!d)return;
 const before=snap();
 if(mode==='replace'){DATA.periods=d.periods;DATA.notes=d.notes;if(d.events)DATA.events=d.events}
 else{const have=new Set(DATA.periods.map(p=>p.start));d.periods.forEach(p=>{if(!have.has(p.start))DATA.periods.push({id:uid(),start:p.start,end:p.end})});
  DATA.periods.sort((a,b)=>d2n(a.start)-d2n(b.start));
  for(const k in d.notes){if(!DATA.notes[k]||d.notes[k].updatedAt>=DATA.notes[k].updatedAt)DATA.notes[k]=d.notes[k]}
  if(d.events){const ek=new Set(DATA.events.map(e=>e.date+'|'+e.title.toLowerCase()));d.events.forEach(e=>{if(!ek.has(e.date+'|'+e.title.toLowerCase()))DATA.events.push(e)})}}
 persist();renderAll();closeSheet();vibrate();
 toast('Impor berhasil: '+DATA.periods.length+' periode • '+Object.keys(DATA.notes).length+' catatan • '+DATA.events.length+' hari penting','ok',{label:'Urungkan',cb:()=>{restore(before);toast('Impor diurungkan ✓')}});}

/* ================= SHEET BUILDERS ================= */
function noteSheet(dateN){if(dateN>TODAY){toast('Catatan harian hanya untuk hari ini atau sebelumnya ✨','info');return}
 const key=n2d(dateN);const ex=DATA.notes[key];const cov=periodCovering(dateN);const evs=eventsOn(dateN);
 TMP.note={date:dateN,flow:ex?ex.flow:0,moods:new Set(ex?ex.moods:[]),syms:new Set(ex?ex.syms:[])};
 const flowBtns=FLOWS.map((f,i)=>'<button data-action="note-flow" data-v="'+i+'" aria-pressed="'+(TMP.note.flow===i)+'"><span class="drops">'+(i===0?ic('x','sm'):Array.from({length:i},()=>'<svg viewBox="0 0 24 24"><path d="M12 3c3.5 4.2 6 7.4 6 10.4a6 6 0 1 1-12 0C6 10.4 8.5 7.2 12 3Z"/></svg>').join(''))+'</span>'+f+'</button>').join('');
 const moodChips=MOODS.map(([m,e])=>'<button class="chip'+(TMP.note.moods.has(m)?' on':'')+'" data-action="note-mood" data-v="'+esc(m)+'" aria-pressed="'+TMP.note.moods.has(m)+'">'+e+' '+m+'</button>').join('');
 const symChips=S.symOrder.map(name=>{const em=(SYMS.find(s=>s[0]===name)||[])[1]||'';return '<button class="chip'+(TMP.note.syms.has(name)?' on':'')+'" data-action="note-sym" data-v="'+esc(name)+'" aria-pressed="'+TMP.note.syms.has(name)+'">'+em+' '+esc(name)+'</button>'}).join('');
 const showMark=TMP.note.flow>0&&!cov;
 openSheet(sheetHead('Catatan Harian',fmtFull(dateN)+(cov?' • <b style="color:var(--rose-deep)">haid hari ke-'+(dateN-d2n(cov.start)+1)+'</b>':''))+
 evs.map(e=>{const c=catOf(e.cat);return '<button class="evt-item" data-action="evt-edit" data-id="'+e.id+'" style="margin-bottom:12px"><span class="ei-ic" style="background:'+c.soft+';color:'+c.color+'">'+c.em+'</span><div class="info"><div class="ei-t">'+esc(e.title)+'</div><div class="meta"><span class="badge" style="background:'+c.soft+';color:'+c.color+'">'+c.label+'</span></div></div><div class="acts">'+ic('chevR','sm')+'</div></button>'}).join('')+
 '<div class="note-sec"><label>'+ic('drop')+'Status Haid & Aliran Darah</label><div class="flow-seg">'+flowBtns+'</div></div>'+
 '<div class="mark-wrap'+(showMark?' show':'')+'" id="noteMarkWrap"><input type="checkbox" id="noteMark" checked><span>Hari ini belum tercatat sebagai haid. <b>Tandai juga sebagai hari haid</b> saat menyimpan?</span></div>'+
 '<div class="note-sec"><label>'+ic('heart')+'Suasana Hati <span class="tiny">(boleh lebih dari satu)</span></label><div class="chips-wrap">'+moodChips+'</div></div>'+
 '<div class="note-sec"><label>'+ic('leaf')+'Gejala Fisik</label><div class="chips-wrap">'+symChips+'</div></div>'+
 '<div class="note-sec"><label>'+ic('note')+'Catatan Singkat</label><textarea class="input" id="noteText" maxlength="280" placeholder="mis. kram ringan sejak pagi, lebih baik setelah kompres hangat…">'+esc(ex?ex.text:'')+'</textarea><div class="count-note" id="noteCount">'+(ex?ex.text.length:0)+'/280</div></div>'+
 '<div class="err-msg" id="noteErr"></div>'+
 '<div class="sheet-actions">'+(ex?'<button class="btn danger" data-action="note-delete" data-date="'+dateN+'" aria-label="Hapus catatan">'+ic('trash','sm')+'</button>':'')+'<button class="btn primary" style="flex:2" data-action="note-save" data-date="'+dateN+'">'+ic('check','sm')+'Simpan Catatan</button></div>');}
function periodSheet(editId){const p=editId?DATA.periods.find(x=>x.id===editId):null;
 openSheet(sheetHead(p?'Edit Periode Haid':'Tambah Periode Haid',p?fmtRange(d2n(p.start),p.end?d2n(p.end):null):'Catat rentang hari haidmu')+
 '<div class="field"><label for="pStart">Tanggal mulai</label><input class="input" type="date" id="pStart" max="'+TODAY_STR+'" value="'+(p?p.start:TODAY_STR)+'" autofocus><div class="hint">Hari pertama keluar darah haid.</div></div>'+
 '<div class="field"><label for="pEnd">Tanggal selesai (opsional)</label><input class="input" type="date" id="pEnd" max="'+TODAY_STR+'" min="'+(p?p.start:TODAY_STR)+'" value="'+(p&&p.end?p.end:'')+'"><div class="hint">Kosongkan jika haid masih berlangsung.</div></div>'+
 '<div class="err-msg" id="pErr"></div>'+
 '<div class="sheet-actions"><button class="btn ghost" data-action="sheet-close">Batal</button><button class="btn primary" style="flex:2" data-action="period-save" data-id="'+(editId||'')+'">'+ic('check','sm')+'Simpan Periode</button></div>');}
function detailSheet(id){const p=DATA.periods.find(x=>x.id===id);if(!p)return;
 const i=C.ps.findIndex(x=>x.id===id);const gap=i>0?d2n(p.start)-d2n(C.ps[i-1].start):null;
 const notes=Object.keys(DATA.notes).filter(k=>{const n=d2n(k);return n>=d2n(p.start)&&n<=pEndN(p)}).sort();
 openSheet(sheetHead('Detail Periode','Kelola catatan periode ini')+
 '<div class="detail-hero"><div class="tiny">PERIODE KE-'+(i+1)+'</div><div class="r">'+fmtRange(d2n(p.start),p.end?d2n(p.end):null)+'</div><div class="badges">'+
 (p.end?'<span class="badge">'+pDur(p)+' hari</span>':'<span class="badge">Berlangsung • hari ke-'+pDur(p)+'</span>')+
 (gap!=null?'<span class="badge">Jarak '+gap+' hari</span>':'')+'<span class="badge">'+notes.length+' catatan harian</span></div></div>'+
 (notes.length?'<div class="note-sec"><label>'+ic('note')+'Catatan dalam periode ini</label>'+notes.map(k=>{const n=DATA.notes[k];return '<button class="dn-row" data-action="open-note" data-date="'+d2n(k)+'"><span class="dt">'+fmtShort(d2n(k))+'</span><span class="badge rose">'+FLOWS[n.flow]+'</span><span class="em">'+n.moods.map(m=>(MOODS.find(x=>x[0]===m)||[])[1]||'').join(' ')+'</span><span class="tiny">'+(n.syms.length?n.syms.length+' gejala':'')+'</span>'+ic('chevR','sm')+'</button>'}).join('')+'</div>':'<p class="sub" style="margin-bottom:14px">Belum ada catatan harian dalam rentang ini.</p>')+
 '<div class="sheet-actions"><button class="btn danger" data-action="hist-del" data-id="'+id+'">'+ic('trash','sm')+'Hapus</button><button class="btn primary" style="flex:2" data-action="hist-edit" data-id="'+id+'">'+ic('edit','sm')+'Edit Periode</button></div>',{drawer:isDesk()});}
function quickSheet(){openSheet(sheetHead('Catat Cepat','Pilih yang ingin kamu catat')+
 '<button class="quick-opt" data-action="quick-period"><span class="qi" style="background:var(--grad-brand)">'+ic('drop')+'</span><span><b>Catat Haid Hari Ini</b><span>Mulai / lanjutkan periode & catat aliran</span></span>'+ic('chevR','sm')+'</button>'+
 '<button class="quick-opt" data-action="quick-note"><span class="qi" style="background:var(--grad-violet)">'+ic('note')+'</span><span><b>Catatan Harian</b><span>Mood, gejala & jurnal singkat hari ini</span></span>'+ic('chevR','sm')+'</button>'+
 '<button class="quick-opt" data-action="quick-range"><span class="qi" style="background:var(--grad-teal)">'+ic('cal')+'</span><span><b>Tambah Periode (Rentang)</b><span>Catat haid lampau dengan tanggal mulai–selesai</span></span>'+ic('chevR','sm')+'</button>'+
 '<button class="quick-opt" data-action="quick-event"><span class="qi" style="background:var(--grad-magenta)">'+ic('cake')+'</span><span><b>Tambah Hari Penting</b><span>Ulang tahun, hari jadi, libur & jadwal medis</span></span>'+ic('chevR','sm')+'</button>');}
function devLogoHTML(){return '<span class="dev-logo"><span class="dev-logo-fb" aria-hidden="true">IB</span><img src="'+DEV.logo+'" alt="Logo '+DEV.name+'" width="52" height="52"></span>';}
function initDevLogos(root){
 ((root||document).querySelectorAll('.dev-logo img')).forEach(img=>{
  if(img.dataset.bound)return;img.dataset.bound='1';
  const box=img.closest('.dev-logo');if(!box)return;
  const ok=()=>{if(img.naturalWidth>0)box.classList.add('ok')};
  const bad=()=>{img.hidden=true;box.classList.remove('ok')};
  img.addEventListener('load',ok);
  img.addEventListener('error',bad);
  if(img.complete){img.naturalWidth>0?ok():bad()}
 });}
function devBlockHTML(){return '<div class="dev-card"><div class="dev-top">'+devLogoHTML()+'<div class="dev-id"><div class="eyebrow">Dikembangkan oleh</div><b class="dev-name">'+DEV.name+'</b><a class="dev-link" href="'+DEV.site+'" target="_blank" rel="noopener noreferrer">'+DEV.siteLabel+ic('external','sm')+'</a></div></div>'+
 '<div class="dev-actions"><button class="btn primary sm" data-action="support">'+ic('heart','sm')+'Support QRIS</button><button class="btn ghost sm" data-action="report">'+ic('mail','sm')+'Pengaduan & Saran</button></div>'+
 '<div class="dev-contact">'+ic('mail','sm')+'<div class="dc-txt"><span>Email resmi</span><a href="mailto:'+DEV.email+'">'+DEV.email+'</a></div><button class="btn-icon" data-action="copy-email" aria-label="Salin alamat email">'+ic('copy','sm')+'</button></div></div>';}
function helpSheet(){const rows=C.ps.map((p,i)=>{const gap=i>0?d2n(p.start)-d2n(C.ps[i-1].start):null;
 return '<tr><td>'+fmtRange(d2n(p.start),p.end?d2n(p.end):null)+'</td><td>'+pDur(p)+' hr</td><td>'+(gap!=null?'<b>'+gap+' hr</b>':'–')+'</td></tr>'}).join('');
 openSheet(sheetHead('Cara Pakai Siklusku','Panduan singkat biar langsung paham 🌷')+
 '<div class="help-sec"><label>'+ic('key')+'Kunci PIN — baca dulu</label>'+
 '<div class="pin-default-box"><div><b>PIN default: <span class="pc-code">1234</span></b><span>Berlaku sampai kamu menggantinya. Selama masih default, angkanya tampil di layar kunci.</span></div></div>'+
 '<div class="help-leg" style="margin-top:10px">'+
 '<div class="row"><i style="background:var(--grad-brand)"></i><span><b>Masuk pertama kali:</b> ketik <b>1234</b> di layar kunci.</span></div>'+
 '<div class="row"><i style="background:var(--teal)"></i><span><b>Ganti PIN:</b> Pengaturan → Privasi & Keamanan → <b>Ganti PIN</b>. Setelah diganti, 1234 tidak berlaku dan layar kunci <b>tidak lagi menampilkan info PIN</b>.</span></div>'+
 '<div class="row"><i style="background:var(--amber)"></i><span><b>Lupa PIN pribadi:</b> layar kunci → <b>Lupa PIN?</b> → reset data (permanen, kembali ke data awal).</span></div>'+
 '<div class="row"><i style="background:var(--ink3)"></i><span>Kunci PIN = pelindung privasi ringan di perangkat, <b>bukan enkripsi</b>.</span></div></div></div>'+
 '<div class="help-sec"><label>'+ic('spark')+'Mulai dalam 3 langkah</label><div class="step-list">'+
 '<div class="step"><span class="num">1</span><span><b>Catat hari pertama haid.</b> Tekan “Catat Haid Hari Ini” di Beranda, atau <b>Tambah Periode</b> untuk tanggal lampau. Tanggal selesai boleh dikosongkan.</span></div>'+
 '<div class="step"><span class="num">2</span><span><b>Baca Beranda.</b> Cincin menunjukkan hari siklusmu; kartu menampilkan perkiraan haid berikutnya, masa subur & ovulasi — semua otomatis dari riwayatmu.</span></div>'+
 '<div class="step"><span class="num">3</span><span><b>Catat gejala & hari penting.</b> Ketuk tanggal di kalender untuk catatan harian; tambah ulang tahun atau jadwal medis lewat tombol <b>Hari Penting</b>.</span></div></div>'+
 '<div class="help-actions"><button class="btn primary sm" data-action="quick-period">'+ic('drop','sm')+'Catat Haid</button><button class="btn ghost sm" data-action="quick-event">'+ic('cake','sm')+'Hari Penting</button></div></div>'+
 (C.count?'<div class="help-sec"><label>'+ic('clock')+'Riwayat awalmu</label><table class="help-table"><thead><tr><th>Periode</th><th>Durasi</th><th>Jarak</th></tr></thead><tbody>'+rows+'</tbody></table><p class="hint">Rata-rata siklus <b>'+C.avgCycle+' hari</b> • rata-rata haid <b>'+C.avgPeriod+' hari</b> • variasi '+(C.variation!=null?C.variation+' hari ('+C.reg.label.toLowerCase()+')':'–')+'.</p></div>':'')+
 '<div class="help-sec"><label>'+ic('cake')+'Hari Penting & kategorinya</label><div class="help-leg">'+
 EVENT_CATS.map(c=>'<div class="row"><i style="background:'+c.color+';border-radius:50%"></i><span><b>'+c.em+' '+c.label+'</b> — titik warna ini di kalender.</span></div>').join('')+
 '<div class="row"><i style="background:var(--ink3)"></i><span>Tandai <b>Ulang setiap tahun</b> untuk ulang tahun & hari jadi agar muncul otomatis tiap tahun. Kelola lewat <b>Kalender → Hari Penting → Kelola Semua</b>.</span></div></div></div>'+
 '<div class="help-sec"><label>'+ic('cal')+'Arti warna & penanda di kalender</label><div class="help-leg">'+
 '<div class="row"><i style="background:var(--amber);border-radius:50%"></i><span><b>Angka dalam bulatan kuning</b> — <b>hari ini</b>. Hanya satu tanggal yang punya bulatan ini.</span></div>'+
 '<div class="row"><i style="background:var(--surface2);box-shadow:0 0 0 2px var(--violet)"></i><span><b>Garis ungu di sekeliling kotak</b> — tanggal yang <b>sedang dipilih</b>. Pindah bulan tidak memilih tanggal otomatis; ketuk tanggal untuk memilihnya.</span></div>'+
 '<div class="row"><i style="background:var(--grad-brand)"></i><span><b>Merah muda penuh</b> — hari haid yang kamu catat (aktual).</span></div>'+
 '<div class="row"><i style="background:var(--rose-soft);border:1.5px dashed var(--rose)"></i><span><b>Garis putus-putus</b> — perkiraan haid berikutnya (estimasi).</span></div>'+
 '<div class="row"><i style="background:var(--teal-soft);border:1.5px solid var(--teal)"></i><span><b>Hijau toska</b> — masa subur (5 hari sebelum + 1 hari sesudah ovulasi).</span></div>'+
 '<div class="row"><i style="background:var(--violet-soft);box-shadow:inset 0 0 0 2px var(--violet)"></i><span><b>Cincin ungu di dalam kotak + ✦</b> — perkiraan hari ovulasi.</span></div>'+
 '<div class="row"><i style="background:var(--amber);border-radius:50%"></i><span><b>Titik kuning kecil</b> — ada catatan harian di tanggal itu.</span></div>'+
 '<div class="row"><i style="background:linear-gradient(90deg,var(--magenta) 0 33%,var(--teal) 33% 66%,var(--violet) 66% 100%);border-radius:50%"></i><span><b>Titik berwarna lain</b> — hari penting sesuai kategorinya (maks. 2 titik per tanggal).</span></div>'+
 '<div class="row"><i style="background:var(--ink3)"></i><span>Kalender memakai <b>tanggal Masehi</b>. Hari pertama kalender (Minggu/Senin) bisa diatur di Pengaturan.</span></div></div></div>'+
 '<div class="help-sec"><label>'+ic('flower')+'Memahami 4 fase</label><div class="help-phases">'+
 '<div class="hp"><span class="em">🌸</span><span><b>Menstruasi</b> — haid berlangsung; energi cenderung rendah, perbanyak istirahat.</span></div>'+
 '<div class="hp"><span class="em">🌱</span><span><b>Folikuler</b> — setelah haid; energi & mood biasanya menanjak.</span></div>'+
 '<div class="hp"><span class="em">✨</span><span><b>Ovulasi / Masa Subur</b> — puncak energi & paling subur.</span></div>'+
 '<div class="hp"><span class="em">🌙</span><span><b>Luteal</b> — menjelang haid; PMS mungkin muncul, bersikap lembut pada diri.</span></div></div></div>'+
 '<div class="help-sec"><label>'+ic('heart')+'Tips self-care harian</label><p class="sub" style="font-size:.86rem">Kartu <b>Self-Care Hari Ini</b> memakai rotasi <b>'+TIPS.length+' tips berurutan</b>: satu tips per hari, berganti sendiri tiap pergantian hari (hitungan mundur ada di kartunya).</p></div>'+
 '<div class="help-sec"><label>'+ic('shield')+'Privasi & cadangan</label><p class="sub" style="font-size:.86rem">Semua data hanya di perangkat ini. Aktifkan <b>Mode Privat</b> untuk menyamarkan angka. Unduh <b>Ekspor Cadangan</b> sebelum ganti HP, lalu <b>Impor</b> di perangkat baru. Salah hapus? Tekan <b>Urungkan</b> di notifikasi yang muncul.</p></div>'+
 '<div class="help-sec"><label>'+ic('code')+'Pengembang & dukungan</label>'+devBlockHTML()+'</div>'+
 '<div class="insight amber">'+ic('info')+'<div>Prediksi adalah estimasi statistik — bukan diagnosis atau kontrasepsi yang andal. Keluhan berlanjut? Konsultasikan ke tenaga medis.</div></div>'+
 '<div class="sheet-actions"><button class="btn primary block" data-action="sheet-close">Mengerti, mulai! 🌸</button></div>',{wide:true});}
function welcomeSheet(){openSheet('<div class="wel-head">'+LOGO+
 '<h2>Selamat datang di Siklusku 🌸</h2><p class="sub">Riwayat haidmu sudah terisi. Tinggal lanjutkan mencatat — fase, prediksi & polanya dihitung otomatis. <b style="color:var(--teal)">100% privat</b>, semua data hanya di perangkat ini.</p></div>'+
 '<div class="wel-data"><div class="wd-row"><span>Periode tercatat</span><b>6 (31 Jul – 10 Des 2026)</b></div><div class="wd-row"><span>Rata-rata siklus</span><b>25 hari</b></div><div class="wd-row"><span>Rata-rata haid</span><b>8 hari</b></div><div class="wd-row"><span>Hari penting</span><b>4 acara</b></div><div class="wd-row"><span>Kunci PIN</span><b><span class="code-inline">1234</span> (default)</b></div><div class="wd-row"><span>Pengembang</span><b>'+DEV.name+'</b></div></div>'+
 '<div class="warn-msg" style="margin-top:12px">'+ic('key','sm')+'<span>PIN masih default <b>1234</b>. Ganti di <b>Pengaturan → Privasi & Keamanan</b> agar catatanmu benar-benar privat.</span></div>'+
 '<div class="field" style="margin-top:16px"><label for="welName">Mau dipanggil siapa? (opsional)</label><input class="input" id="welName" maxlength="24" placeholder="mis. Bunga" autofocus></div>'+
 '<div class="sheet-actions column"><button class="btn primary block" data-action="welcome-demo">'+ic('check','sm')+'Lanjut dengan Data Ini</button><button class="btn ghost block" data-action="welcome-fresh">'+ic('flower','sm')+'Kosongkan & Mulai dari Nol</button></div>'+
 '<p class="tiny wel-note">Panduan lengkap, info PIN, support & pengaduan tersedia lewat tombol ⓘ dan Pengaturan.</p>');}
function installGuide(){const ios=isIOS();
 openSheet(sheetHead('Pasang Siklusku','Biar seperti aplikasi bawaan di HP-mu')+
 (ios?'<div class="step-list"><div class="step"><span class="num">1</span><span>Buka Siklusku di <b>Safari</b>, lalu ketuk tombol <b>Bagikan</b> '+ic('share','sm')+' di bilah bawah.</span></div><div class="step"><span class="num">2</span><span>Gulir dan pilih <b>“Tambah ke Layar Utama”</b> '+ic('plus','sm')+'.</span></div><div class="step"><span class="num">3</span><span>Ketuk <b>Tambah</b> — ikon Siklusku muncul di layar utama, layar penuh & offline! 🎉</span></div></div>'
 :'<div class="step-list"><div class="step"><span class="num">1</span><span>Buka menu browser <kbd>⋮</kbd> (Chrome/Edge) di kanan atas.</span></div><div class="step"><span class="num">2</span><span>Pilih <b>“Instal aplikasi”</b> / <b>“Tambahkan ke layar utama”</b>.</span></div><div class="step"><span class="num">3</span><span>Konfirmasi — selesai! Aplikasi berjalan mandiri & bisa offline. 🎉</span></div></div>')+
 '<div class="insight violet">'+ic('info')+'<div>Tombol instal otomatis muncul di browser yang mendukung (Chrome/Edge Android & desktop). Pastikan situs dibuka via HTTPS.</div></div>'+
 '<div class="sheet-actions"><button class="btn primary block" data-action="sheet-close">Mengerti ✓</button></div>');}
function pinField(id,label,autofocus){return '<div class="field"><label for="'+id+'">'+label+'</label><input class="input pin-input" id="'+id+'" type="password" inputmode="numeric" maxlength="4" pattern="\\d{4}" autocomplete="off"'+(autofocus?' autofocus':'')+' placeholder="••••"></div>'}
function pinSheet(mode){TMP.pinMode=mode;const isChange=mode==='change';
 openSheet(sheetHead(isChange?'Ganti PIN':'Aktifkan Kunci PIN',isChange?'Buat PIN pribadi 4 digit pilihanmu.':'Pakai PIN default 1234, atau langsung buat PIN pribadi.')+
 (isChange
  ?pinField('pinCur','PIN saat ini'+(pinIsDefault()?' — default 1234':''),true)+
   '<div class="hint" style="margin:-6px 0 14px">'+(pinIsDefault()?'PIN saat ini adalah <b>1234</b> (default aplikasi).':'Masukkan PIN pribadi yang sekarang kamu pakai.')+'</div>'
  :'<div class="pin-default-box"><div><b>PIN default: <span class="pc-code">1234</span></b><span>Bisa langsung dipakai, tapi diketahui umum — kurang aman.</span></div><button class="btn soft sm" data-action="pin-use-default">'+ic('key','sm')+'Pakai 1234</button></div><div class="sheet-sep"><span>atau buat PIN pribadi</span></div>')+
 pinField('pinA','PIN baru (4 digit)',false)+pinField('pinB','Ulangi PIN baru',false)+
 '<div class="warn-msg" id="pinWarn"></div><div class="err-msg" id="pinErr"></div>'+
 '<div class="sheet-actions"><button class="btn ghost" data-action="pin-cancel">Batal</button><button class="btn primary" style="flex:2" data-action="pin-save">'+ic('lock','sm')+(isChange?'Simpan PIN Baru':'Aktifkan PIN Pribadi')+'</button></div>');}

/* ================= PIN / LOCK ================= */
async function hashPin(pin,salt){const str=salt+':'+pin;
 try{if(crypto.subtle){const buf=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(str));return{algo:'sha256',hash:[...new Uint8Array(buf)].map(b=>b.toString(16).padStart(2,'0')).join('')}}}catch(e){}
 let h=5381;for(let i=0;i<str.length;i++)h=((h<<5)+h+str.charCodeAt(i))>>>0;return{algo:'fb',hash:h.toString(16)}}
async function verifyPin(pin){
 if(pinIsDefault())return pin===DEFAULT_PIN;
 if(!S.pinHash)return pin===DEFAULT_PIN;
 if(S.pinAlgo==='sha256'&&!crypto.subtle)return false;
 const r=await hashPin(pin,S.pinSalt||'');return r.hash===S.pinHash}
function pinWarnText(v){const el=$('#pinWarn');if(!el)return;
 if(!v){el.innerHTML='';return}
 if(v.length<4){el.innerHTML=ic('info','sm')+'<span>PIN harus tepat 4 digit angka.</span>';return}
 if(v===DEFAULT_PIN){el.innerHTML=ic('alert','sm')+'<span><b>1234</b> adalah PIN default aplikasi ini — semua orang tahu. Pilih kombinasi lain agar privat.</span>';return}
 if(WEAK_PINS.includes(v)){el.innerHTML=ic('alert','sm')+'<span>Kombinasi ini mudah ditebak. Boleh dipakai, tapi disarankan angka yang lebih acak.</span>';return}
 el.innerHTML='';}
async function savePinFlow(){const mode=TMP.pinMode;const err=m=>{const el=$('#pinErr');if(el)el.innerHTML=ic('alert','sm')+'<span>'+m+'</span>'};
 if(mode==='change'){const cur=$('#pinCur')?$('#pinCur').value:'';
  if(!/^\d{4}$/.test(cur))return err('Masukkan PIN saat ini (4 digit)'+(pinIsDefault()?' — default 1234.':'.'));
  if(!(await verifyPin(cur)))return err('PIN saat ini salah.'+(pinIsDefault()?' PIN default aplikasi ini 1234.':''));}
 const a=$('#pinA').value,b=$('#pinB').value;
 if(!/^\d{4}$/.test(a))return err('PIN baru harus tepat 4 digit angka.');
 if(a!==b)return err('PIN baru dan ulangan tidak sama.');
 const salt=uid();const{algo,hash}=await hashPin(a,salt);
 S.pinEnabled=true;S.pinIsDefault=false;S.pinSalt=salt;S.pinHash=hash;S.pinAlgo=algo;
 TMP.pinMode=null;UI.pinNoticeDismissed=false;persistUI();persist();syncSettings();renderHome();closeSheet();vibrate();
 toast(mode==='change'?'PIN pribadi tersimpan 🔒 — 1234 tidak berlaku lagi':'Kunci PIN pribadi aktif 🔒','ok');
 if(a===DEFAULT_PIN||WEAK_PINS.includes(a))setTimeout(()=>toast('PIN ini mudah ditebak — pertimbangkan kombinasi lain.','warn',null,6000),500);}
function activateDefaultPin(){S.pinEnabled=true;S.pinIsDefault=true;S.pinHash=null;S.pinSalt=null;S.pinAlgo=null;
 TMP.pinMode=null;UI.pinNoticeDismissed=false;persistUI();persist();syncSettings();renderHome();closeSheet();vibrate();
 toast('Kunci PIN aktif dengan PIN default 1234 🔑','ok',null,6000);}
let pinBuf='',pinFails=0,pinCoolUntil=0,pinCoolTimer=null;
function lockInfoHTML(){return pinIsDefault()
 ?'<div class="lock-info"><div class="li-head">'+ic('key')+'PIN DEFAULT APLIKASI INI</div><div class="pin-digits"><i>1</i><i>2</i><i>3</i><i>4</i></div><p>Masukkan <b>1234</b> untuk masuk. PIN ini belum diubah — ganti lewat <b>Pengaturan → Privasi & Keamanan → Ganti PIN</b> supaya catatanmu benar-benar privat.</p></div>'
 :'';}
function showLock(){const root=$('#lockRoot');if(root.classList.contains('open'))return;
 closeSheet();pinBuf='';
 root.innerHTML='<div class="lock-box"><img src="icon.svg" alt="" class="lock-logo"><h2>Siklusku terkunci</h2><p class="sub">'+(pinIsDefault()?'Pakai PIN default di bawah ini':'Masukkan PIN pribadimu')+'</p>'+
 lockInfoHTML()+
 '<div class="pin-dots" id="lockDots"><i></i><i></i><i></i><i></i></div><div class="lock-msg" id="lockMsg"></div><div class="keypad" id="keypad">'+
 [1,2,3,4,5,6,7,8,9].map(k=>'<button data-action="pin-key" data-key="'+k+'">'+k+'</button>').join('')+
 '<button class="fn" data-action="pin-forgot">Lupa PIN?</button><button data-action="pin-key" data-key="0">0</button><button class="fn" data-action="pin-key" data-key="del" aria-label="Hapus">'+ic('back')+'</button></div></div>';
 root.classList.add('open');root.classList.remove('out');root.scrollTop=0;
 document.documentElement.classList.add('locked');
 try{$('#app').inert=true}catch(e){}}
function hideLock(){const root=$('#lockRoot');root.classList.add('out');
 document.documentElement.classList.remove('locked');try{$('#app').inert=false}catch(e){}
 setTimeout(()=>{root.classList.remove('open','out');root.innerHTML='';
  toast(pinIsDefault()?'Terbuka 🔓 PIN masih default 1234 — bisa diganti di Pengaturan':'Terbuka 🔓','info',null,pinIsDefault()?6000:3000);
  checkReminders();runQueue()},350);}
function drawDots(){$$('#lockDots i').forEach((d,i)=>d.classList.toggle('f',i<pinBuf.length))}
async function pinKey(k){if(Date.now()<pinCoolUntil)return;
 if(k==='del'){pinBuf=pinBuf.slice(0,-1);drawDots();return}
 if(pinBuf.length>=4)return;
 pinBuf+=k;drawDots();vibrate();
 if(pinBuf.length===4){const ok=await verifyPin(pinBuf);
  if(ok){pinFails=0;hideLock()}
  else{pinFails++;pinBuf='';const dots=$('#lockDots');if(dots){dots.classList.add('shake');setTimeout(()=>{dots.classList.remove('shake');drawDots()},420)}
   const msg=$('#lockMsg');
   if(pinFails>=5){pinCoolUntil=Date.now()+30000;let left=30;
    $$('#keypad button[data-key]').forEach(b=>b.disabled=true);
    const tick=()=>{if(msg)msg.textContent='Terlalu banyak percobaan — tunggu '+left+' dtk';left--;
     if(left<0){clearInterval(pinCoolTimer);pinFails=0;pinCoolUntil=0;if(msg)msg.textContent='';$$('#keypad button[data-key]').forEach(b=>b.disabled=false)}};
    tick();pinCoolTimer=setInterval(tick,1000);}
   else if(msg)msg.textContent=pinIsDefault()?'PIN salah — coba 1234 (default)':'PIN salah ('+pinFails+'/5)';}}}

/* ================= PWA / NOTIF ================= */
let deferredPrompt=null,swReg=null;
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const isIOS=()=>/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const canInstall=()=>!standalone();
async function doInstall(){if(standalone()){toast('Siklusku sudah terpasang ✓','info');return}
 if(deferredPrompt){try{deferredPrompt.prompt();const ch=await deferredPrompt.userChoice;
  toast(ch.outcome==='accepted'?'Terpasang! Cari ikon Siklusku 🎉':'Instal dibatalkan — bisa kapan saja dari Pengaturan.',ch.outcome==='accepted'?'ok':'info');
  deferredPrompt=null;syncSettings();renderHome();}catch(e){installGuide()}}
 else installGuide();}
function makeAppleIcon(){try{const img=new Image();
 img.onload=()=>{try{const c=document.createElement('canvas');c.width=c.height=180;
  const x=c.getContext('2d');x.drawImage(img,0,0,180,180);
  const url=c.toDataURL('image/png');$('#appleIcon').href=url;TMP.notifIcon=url;}catch(e){}};
 img.src='icon.svg';}catch(e){}}
function registerSW(){if(!('serviceWorker'in navigator)||!/^https?:$/.test(location.protocol))return;
 window.addEventListener('load',()=>{navigator.serviceWorker.register('sw.js').then(reg=>{swReg=reg;
  reg.addEventListener('updatefound',()=>{const nw=reg.installing;if(!nw)return;
   nw.addEventListener('statechange',()=>{if(nw.state==='installed'&&navigator.serviceWorker.controller){
    toast('Versi baru Siklusku siap 🌷','info',{label:'Muat ulang',cb:()=>{if(reg.waiting)reg.waiting.postMessage('SKIP_WAITING');else location.reload()}},9000)}})});
 }).catch(()=>{})});
 let reloaded=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(reloaded)return;reloaded=true;location.reload()});}
async function ensureNotifPerm(){if(!('Notification'in window)){toast('Browser ini tidak mendukung notifikasi.','warn');return false}
 if(Notification.permission==='granted')return true;
 if(Notification.permission==='denied'){toast('Notifikasi diblokir — izinkan lewat pengaturan situs di browser.','err');return false}
 try{const p=await Notification.requestPermission();permChip();
  if(p!=='granted'){toast('Izin notifikasi tidak diberikan.','warn');return false}return true}
 catch(e){toast('Izin notifikasi gagal diminta di browser ini.','err');return false}}
async function showNotif(title,body){try{const opts={body,icon:TMP.notifIcon||'icon.svg',badge:TMP.notifIcon||'icon.svg',tag:'siklusku'};
 if(swReg&&swReg.showNotification)await swReg.showNotification(title,opts);else new Notification(title,opts);}catch(e){try{new Notification(title,{body})}catch(e2){toast('Notifikasi gagal ditampilkan.','err')}}}
function checkReminders(){if(isLocked())return;
 if(!('Notification'in window)||Notification.permission!=='granted')return;
 if(C.pred&&S.showPredict){
  if(S.notifPeriod&&C.pred.next-TODAY===S.remindDays&&S.lastNotifP!==TODAY_STR){S.lastNotifP=TODAY_STR;persist();showNotif('Siklusku 🌸','Haid diprediksi mulai '+fmtMed(C.pred.next)+' ('+S.remindDays+' hari lagi). Siapkan kit haidmu!')}
  if(S.notifOvu&&S.showFertile&&C.pred.ovuUp-TODAY===1&&S.lastNotifO!==TODAY_STR){S.lastNotifO=TODAY_STR;persist();showNotif('Siklusku ✨','Perkiraan ovulasi besok, '+fmtMed(C.pred.ovuUp)+'.')}}}

/* ================= RENDER ALL / NAV ================= */
function renderAll(){compute();renderHome();renderCalendar();renderAnalytics();syncSettings();renderEvtManager();
 $('#dateChip').textContent=DW[parts(TODAY).w]+', '+fmtShort(TODAY);
 $('#dayChip').textContent=C.dayInCycle?('Hari '+C.dayInCycle):'Mulai 🌸';}
function switchView(v){UI.view=v;persistUI();
 $$('[data-nav]').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.nav===v)));
 $$('.view').forEach(s=>s.classList.toggle('active',s.id==='view-'+v));
 if(v==='home')renderHome();if(v==='calendar')renderCalendar();if(v==='analytics')renderAnalytics();if(v==='settings')syncSettings();
 window.scrollTo(0,0);}

/* ================= EVENTS ================= */
document.addEventListener('click',async e=>{
 const priv=e.target.closest('[data-priv]');
 if(priv&&S.discreet){priv.classList.toggle('peek');e.stopPropagation();return}
 const nav=e.target.closest('[data-nav]');if(nav){switchView(nav.dataset.nav);return}
 const el=e.target.closest('[data-action]');if(!el)return;
 const a=el.dataset.action;
 switch(a){
 case'sheet-close':closeSheet();break;
 case'help':helpSheet();break;
 case'guide-dismiss':UI.guideDismissed=true;persistUI();renderHome();toast('Panduan disembunyikan — buka lagi lewat tombol ⓘ kapan saja.','info');break;
 case'pin-notice-dismiss':UI.pinNoticeDismissed=true;persistUI();renderHome();toast('Info PIN disembunyikan — statusnya tetap ada di Pengaturan → Privasi & Keamanan.','info');break;
 case'quick-fab':quickSheet();break;
 case'quick-period':closeSheet();setTimeout(logToday,210);break;
 case'quick-note':closeSheet();setTimeout(()=>noteSheet(TODAY),210);break;
 case'quick-range':closeSheet();setTimeout(()=>periodSheet(),210);break;
 case'quick-event':closeSheet();setTimeout(()=>eventSheet(null,selDay,false),210);break;
 case'log-today':logToday();break;
 case'end-ongoing':if(C.coversToday){const id=C.coversToday.id;undoable('Haid ditandai selesai ✓',()=>{const p=DATA.periods.find(x=>x.id===id);if(p)p.end=TODAY_STR})}break;
 case'open-note':{const inSheet=!!el.closest('#sheetRoot');if(inSheet)closeSheet();setTimeout(()=>noteSheet(+el.dataset.date),inSheet?210:0);break}
 case'mark-day':{const n=+el.dataset.date;if(n>TODAY){toast('Tidak bisa menandai haid di masa depan.','warn');break}undoable('Ditandai sebagai haid 🌸',()=>markPeriodDay(n,false));break}
 /* Hari Penting */
 case'evt-manage':openEvtManager(el.dataset.cat||null);break;
 case'evt-add':{const d=el.dataset.date?+el.dataset.date:null;eventSheet(null,d!=null?d:selDay,el.dataset.from==='1');break}
 case'evt-edit':eventSheet(el.dataset.id,null,TMP.mgrOpen);break;
 case'evt-del':deleteEvent(el.dataset.id);break;
 case'evt-save':saveEvent(el.dataset.id||null);break;
 case'evt-cat':{TMP.evtCat=el.dataset.val;$$('#eCats .cat-pick').forEach(b=>{const c=catOf(b.dataset.val);const on=b.dataset.val===TMP.evtCat;
  b.setAttribute('aria-pressed',String(on));b.style.cssText=on?'border-color:'+c.color+';color:'+c.color+';background:'+c.soft:''});break}
 case'evt-mgr-cat':UI.evt.cat=el.dataset.val;persistUI();renderEvtManager();break;
 /* Support & pengaduan */
 case'support':supportSheet();break;
 case'qris-download':qrisDownload();break;
 case'qris-share':qrisShare();break;
 case'report':reportSheet();break;
 case'rep-kind':{TMP.report={kind:el.dataset.val};$$('#repKinds button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.val===el.dataset.val)));break}
 case'rep-send':sendReport();break;
 case'rep-copy':{const p=reportPayload();copyText('Kepada: '+DEV.email+'\nSubjek: '+p.subject+'\n\n'+p.body,'Isi laporan disalin ✓ tempel di email kamu');break}
 case'copy-email':copyText(DEV.email,'Alamat email disalin ✓');break;
 case'install':doInstall();break;
 case'install-dismiss':UI.installDismissed=true;persistUI();renderHome();break;
 case'priv-toggle':S.discreet=!S.discreet;persist();applyPrefs();syncSettings();renderHome();toast(S.discreet?'Mode privat aktif — ketuk angka untuk mengintip 👁️':'Mode privat nonaktif','info');break;
 case'cal-prev':calNav(-1);break;
 case'cal-next':calNav(1);break;
 case'cal-today':calY=parts(TODAY).y;calM=parts(TODAY).m;selDay=TODAY;renderCalendar(0);break;
 case'cal-legend':{const k=el.dataset.key;UI.legend[k]=!UI.legend[k];persistUI();renderCalendar();break}
 case'cal-day':{const n=+el.dataset.date;if(TMP.swiped)break;selDay=n;const p=parts(n);if(p.m!==calM||p.y!==calY){calY=p.y;calM=p.m;renderCalendar()}else renderCalendar();
  if(!isDesk())noteSheet(n);break}
 case'add-period':periodSheet();break;
 case'hist-open':{const id=el.dataset.id;if(selecting){sel.has(id)?sel.delete(id):sel.add(id);renderHistory();break}detailSheet(id);break}
 case'hist-edit':closeSheet();setTimeout(()=>periodSheet(el.dataset.id),210);break;
 case'hist-del':{const id=el.dataset.id;const p=DATA.periods.find(x=>x.id===id);if(!p)break;
  confirmSheet({title:'Hapus periode ini?',icon:'trash',danger:true,body:'Catatan <b>'+fmtRange(d2n(p.start),p.end?d2n(p.end):null)+'</b> akan dihapus. Catatan harian & hari penting dalam rentangnya tetap tersimpan. Bisa diurungkan sesaat setelahnya.',ok:'Ya, Hapus',onOk:()=>{deletePeriods([id],'Periode dihapus')}});break}
 case'hist-select-mode':selecting=!selecting;sel.clear();renderHistory();break;
 case'bulk-cancel':selecting=false;sel.clear();renderHistory();break;
 case'bulk-del':{if(!sel.size){toast('Pilih dulu periode yang ingin dihapus.','warn');break}
  const ids=[...sel];confirmSheet({title:'Hapus '+ids.length+' periode?',icon:'trash',danger:true,body:'Semua periode terpilih akan dihapus dari riwayat. Bisa diurungkan sesaat setelahnya.',ok:'Hapus '+ids.length+' Periode',onOk:()=>{selecting=false;sel.clear();deletePeriods(ids,ids.length+' periode dihapus')}});break}
 case'hist-filter':UI.hist.filter=el.dataset.val;persistUI();renderHistory();break;
 case'view-save':{const fl={all:'Semua',year:'Tahun Ini',irr:'Di Luar Normal',ongoing:'Berlangsung'}[UI.hist.filter];const so={new:'Terbaru',old:'Terlama',long:'Terpanjang',short:'Terpendek'}[UI.hist.sort];
  const name=fl+' · '+so+(UI.hist.q?' · “'+UI.hist.q+'”':'');
  if(UI.views.some(v=>v.name===name)){toast('Tampilan itu sudah tersimpan.','info');break}
  UI.views.push({name,q:UI.hist.q,sort:UI.hist.sort,filter:UI.hist.filter});if(UI.views.length>4)UI.views.shift();persistUI();renderViewChips();toast('Tampilan disimpan 🔖','ok');break}
 case'view-apply':{const v=UI.views[+el.dataset.i];if(!v)break;UI.hist={q:v.q,sort:v.sort,filter:v.filter};$('#histSearch').value=v.q;persistUI();renderHistory();toast('Tampilan diterapkan ✓','info');break}
 case'view-del':UI.views.splice(+el.dataset.i,1);persistUI();renderViewChips();break;
 case'note-flow':{const v=+el.dataset.v;TMP.note.flow=v;$$('.flow-seg button').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.v===v)));
  const wrap=$('#noteMarkWrap');if(wrap)wrap.classList.toggle('show',v>0&&!periodCovering(TMP.note.date));break}
 case'note-mood':{const v=el.dataset.v;TMP.note.moods.has(v)?TMP.note.moods.delete(v):TMP.note.moods.add(v);el.classList.toggle('on');el.setAttribute('aria-pressed',TMP.note.moods.has(v));break}
 case'note-sym':{const v=el.dataset.v;TMP.note.syms.has(v)?TMP.note.syms.delete(v):TMP.note.syms.add(v);el.classList.toggle('on');el.setAttribute('aria-pressed',TMP.note.syms.has(v));break}
 case'note-save':saveNote(+el.dataset.date);break;
 case'note-delete':{const n=+el.dataset.date;const before=snap();delete DATA.notes[n2d(n)];persist();renderAll();closeSheet();toast('Catatan dihapus','ok',{label:'Urungkan',cb:()=>{restore(before);toast('Dikembalikan ✓')}});break}
 case'period-save':savePeriod(el.dataset.id||null);break;
 case'confirm-ok':{const errEl=$('#confirmErr');
  if(TMP.confirmGuard){const err=await TMP.confirmGuard();if(err){if(errEl)errEl.innerHTML=ic('alert','sm')+'<span>'+err+'</span>';break}}
  const cb=TMP.confirmCb;TMP.confirmCb=null;TMP.confirmGuard=null;closeSheet();if(cb)setTimeout(cb,210);break}
 case'name-save':{const v=$('#setName').value.trim().slice(0,24);S.name=v;persist();syncSettings();renderHome();vibrate();
  const ok=$('#nameOk');ok.classList.add('show');setTimeout(()=>ok.classList.remove('show'),1800);toast(v?('Hai, '+v+'! 👋'):'Nama dihapus','ok');break}
 case'avatar':S.avatar=el.dataset.val;persist();syncSettings();renderHome();vibrate();break;
 case'theme':S.theme=el.dataset.val;persist();applyPrefs();syncSettings();break;
 case'font':S.fontSize=el.dataset.val;persist();applyPrefs();syncSettings();break;
 case'sym-move':{const name=el.dataset.name;const dir=+el.dataset.dir;const i=S.symOrder.indexOf(name);const j=i+dir;
  if(i<0||j<0||j>=S.symOrder.length)break;[S.symOrder[i],S.symOrder[j]]=[S.symOrder[j],S.symOrder[i]];persist();renderSymOrder();break}
 case'notif-test':{if(!(await ensureNotifPerm()))break;await showNotif('Siklusku 🌸','Notifikasi uji berhasil! Pengingat akan muncul di hari yang relevan.');toast('Notifikasi uji dikirim ✓','ok');break}
 case'pin-change':pinSheet('change');break;
 case'pin-use-default':activateDefaultPin();break;
 case'pin-reset-default':confirmSheet({title:'Kembali ke PIN default 1234?',icon:'key',
  body:'Kunci PIN akan memakai angka default <b>1234</b> yang diketahui umum dan ditampilkan lagi di layar kunci. Catatanmu jadi kurang terlindungi. Masukkan PIN pribadimu saat ini untuk konfirmasi.',
  ok:'Pakai 1234',extra:'<div class="field" style="margin-top:12px"><label for="pinReset">PIN pribadi saat ini</label><input class="input pin-input" id="pinReset" type="password" inputmode="numeric" maxlength="4" autocomplete="off" autofocus placeholder="••••"></div>',
  guard:async()=>{const v=$('#pinReset')?$('#pinReset').value:'';if(!/^\d{4}$/.test(v))return 'Masukkan 4 digit PIN.';if(!(await verifyPin(v)))return 'PIN salah.';return null},
  onOk:()=>{S.pinIsDefault=true;S.pinHash=null;S.pinSalt=null;S.pinAlgo=null;UI.pinNoticeDismissed=false;persistUI();persist();syncSettings();renderHome();toast('Kunci PIN kembali ke default 1234 🔑','warn',null,6000)}});break;
 case'pin-cancel':TMP.pinMode=null;$('#swPin').checked=S.pinEnabled;closeSheet();break;
 case'pin-save':savePinFlow();break;
 case'lock-now':showLock();break;
 case'pin-key':pinKey(el.dataset.key);break;
 case'pin-forgot':confirmSheet({title:'Lupa PIN?',icon:'alert',danger:true,
  body:pinIsDefault()
   ?'PIN aplikasi ini masih <b>default 1234</b> — coba masukkan angka itu dulu, tidak perlu reset.<br><br>Kalau kamu tetap ingin mengosongkan semuanya, tombol di bawah akan <b>menghapus seluruh data & PIN</b> lalu memulai ulang dari data awal. Tindakan ini permanen.'
   :'Kamu memakai PIN pribadi, dan PIN disimpan sebagai hash sehingga tidak bisa dibaca atau dipulihkan. Satu-satunya jalan adalah <b>menghapus seluruh data & PIN</b> lalu memulai ulang dari data awal. Tindakan ini permanen.',
  ok:'Reset Aplikasi',onOk:()=>{try{localStorage.removeItem(KEY);localStorage.removeItem(UIKEY)}catch(e){}location.reload()}});break;
 case'export-json':exportJSON();break;
 case'export-ics':exportICS();break;
 case'import-open':$('#importFile').click();break;
 case'import-merge':applyImport('merge');break;
 case'import-replace':applyImport('replace');break;
 case'reset-default':confirmSheet({title:'Reset ke data awal?',icon:'undo',body:'Riwayat, catatan harian, dan hari penting dikembalikan ke <b>data awal 31 Jul – 10 Des 2026</b> (6 periode + 4 hari penting). Pengaturan & PIN tetap. Bisa diurungkan sesaat setelahnya.',ok:'Reset Data Awal',onOk:()=>{undoable('Data awal dipulihkan',()=>{DATA.periods=seedPeriods();DATA.notes=seedNotes();DATA.events=seedEvents()})}});break;
 case'wipe-all':confirmSheet({title:'Hapus Semua Data?',icon:'trash',danger:true,body:'Seluruh riwayat haid dan catatan harian akan dihapus dari perangkat ini. <b>Hari penting</b>, pengaturan, serta kunci PIN tetap tersimpan. Kamu punya beberapa detik untuk mengurungkan.',ok:'Ya, Hapus',onOk:()=>{undoable('Semua data haid dihapus',()=>{DATA.periods=[];DATA.notes={}})}});break;
 case'welcome-demo':{const n=$('#welName')?$('#welName').value.trim().slice(0,24):'';if(n)S.name=n;ONBOARDED=true;persist();closeSheet();renderAll();toast('Selamat datang! PIN default 1234 — ganti di Pengaturan 🔑','ok',null,6000);break}
 case'welcome-fresh':{const n=$('#welName')?$('#welName').value.trim().slice(0,24):'';if(n)S.name=n;ONBOARDED=true;
  const before=snap();DATA.periods=[];DATA.notes={};persist();closeSheet();renderAll();
  toast('Siap! Catat haid pertamamu 🌷','ok',{label:'Urungkan',cb:()=>{restore(before);toast('Data awal dikembalikan ✓')}});break}
 }
});
document.addEventListener('change',async e=>{const t=e.target;
 if(t.id==='histSort'){UI.hist.sort=t.value;persistUI();renderHistory();return}
 if(t.id==='evtSort'){UI.evt.sort=t.value;persistUI();renderEvtManager();return}
 if(t.id==='histAll'){const vis=histItems();if(t.checked)vis.forEach(x=>sel.add(x.p.id));else vis.forEach(x=>sel.delete(x.p.id));renderHistory();return}
 if(t.id==='importFile'){if(t.files&&t.files[0])handleImportFile(t.files[0]);t.value='';return}
 if(t.id==='pStart'){const pe=$('#pEnd');if(pe)pe.min=t.value;t.classList.remove('err');return}
 if(t.id==='eDate'||t.id==='eTitle'){t.classList.remove('err');const er=$('#eErr');if(er)er.textContent='';return}
 if(t.id==='repMsg'||t.id==='repEmail'||t.id==='repSubject'){t.classList.remove('err');const er=$('#repErr');if(er)er.textContent='';return}
 if(t.id==='swPin'){
  if(t.checked){t.checked=false;pinSheet('setup')}
  else{t.checked=true;
   confirmSheet({title:'Nonaktifkan kunci PIN?',icon:'unlock',
    body:'Aplikasi akan langsung terbuka tanpa PIN. Masukkan PIN saat ini untuk konfirmasi.'+(pinIsDefault()?' PIN saat ini adalah <b>default 1234</b>.':''),
    ok:'Nonaktifkan',extra:'<div class="field" style="margin-top:12px"><label for="pinOff">PIN saat ini'+(pinIsDefault()?' (default 1234)':'')+'</label><input class="input pin-input" id="pinOff" type="password" inputmode="numeric" maxlength="4" autocomplete="off" autofocus placeholder="••••"></div>',
    guard:async()=>{const v=$('#pinOff')?$('#pinOff').value:'';if(!/^\d{4}$/.test(v))return 'Masukkan 4 digit PIN.';if(!(await verifyPin(v)))return 'PIN salah.'+(pinIsDefault()?' PIN default aplikasi ini 1234.':'');return null},
    onOk:()=>{S.pinEnabled=false;persist();syncSettings();renderHome();toast('Kunci PIN nonaktif 🔓 — aplikasi terbuka tanpa PIN','warn',null,5000)}});}
  return}
 const key=t.dataset?t.dataset.set:null;if(!key)return;
 let val=t.type==='checkbox'?t.checked:t.value;
 if(['weekStart','remindDays','cycleLen','periodLen','luteal'].includes(key))val=parseInt(val,10);
 if(key==='cycleLen'||key==='periodLen'||key==='luteal'){const lim={cycleLen:[15,60],periodLen:[1,14],luteal:[10,17]}[key];
  const errEl=$('#err-'+key);
  if(isNaN(val)||val<lim[0]||val>lim[1]){if(errEl)errEl.innerHTML=ic('alert','sm')+'<span>Nilai harus '+lim[0]+'–'+lim[1]+' hari.</span>';t.classList.add('err');t.value=S[key];return}
  if(errEl)errEl.textContent='';t.classList.remove('err');
  if(key==='cycleLen'&&(val<21||val>35))toast('Di luar rentang umum 21–35 hari — tetap dipakai sesuai isianmu.','warn',null,5000);}
 if(key==='notifPeriod'||key==='notifOvu'){if(val){const ok=await ensureNotifPerm();if(!ok){t.checked=false;return}checkReminders()}}
 S[key]=val;persist();applyPrefs();
 compute();renderHome();renderCalendar();renderAnalytics();
 if(['autoCycle','weekStart','mode','showPredict','showFertile','remindDays'].includes(key))syncSettings();
 vibrate();});
const histSearchDeb=debounce(()=>{UI.hist.q=$('#histSearch').value;persistUI();renderHistory()},140);
const evtSearchDeb=debounce(()=>{const el=$('#evtSearch');if(!el)return;UI.evt.q=el.value;persistUI();renderEvtManager()},140);
document.addEventListener('input',e=>{const t=e.target;
 if(t.id==='histSearch'){histSearchDeb();return}
 if(t.id==='evtSearch'){evtSearchDeb();return}
 if(t.id==='noteText'){const c=$('#noteCount');if(c){c.textContent=t.value.length+'/280';c.className='count-note'+(t.value.length>=280?' max':t.value.length>250?' warn':'')}return}
 if(t.id==='eNote'){const c=$('#eNoteCount');if(c){c.textContent=t.value.length+'/140';c.className='count-note'+(t.value.length>=140?' max':t.value.length>120?' warn':'')}return}
 if(t.id==='eTitle'){const c=$('#eTitleCount');if(c)c.textContent=t.value.length+'/60';t.classList.remove('err');const er=$('#eErr');if(er)er.textContent='';return}
 if(t.id==='repMsg'){const c=$('#repCount');if(c){c.textContent=t.value.length+'/1000';c.className='count-note'+(t.value.length>=1000?' max':t.value.length>900?' warn':'')}t.classList.remove('err');const er=$('#repErr');if(er)er.textContent='';return}
 if(t.id==='pinA'){pinWarnText(t.value.replace(/\D/g,'').slice(0,4));return}
 if(t.id==='pStart'||t.id==='pEnd'){t.classList.remove('err');const err=$('#pErr');if(err)err.textContent=''}});
document.addEventListener('keydown',e=>{
 if(isLocked()){
  if(e.key==='Escape'&&$('#sheetRoot').classList.contains('open')){closeSheet();return}
  if(/^[0-9]$/.test(e.key)){pinKey(e.key);e.preventDefault()}
  else if(e.key==='Backspace'){pinKey('del');e.preventDefault()}
  return}
 if(e.key==='Escape'&&$('#sheetRoot').classList.contains('open')){closeSheet();return}
 if(e.key==='Enter'){const id=e.target.id;
  if(id==='setName'){e.preventDefault();$('[data-action="name-save"]').click()}
  if(id==='welName'){e.preventDefault();$('[data-action="welcome-demo"]').click()}
  if(id==='eTitle'||id==='repSubject'){e.preventDefault();const b=$('[data-action="evt-save"]')||$('[data-action="rep-send"]');if(b)b.click()}
  if(id==='pinA'||id==='pinB'||id==='pinCur'){e.preventDefault();const b=$('[data-action="pin-save"]');if(b)b.click()}
  if(id==='pinOff'||id==='pinReset'){e.preventDefault();const b=$('[data-action="confirm-ok"]');if(b)b.click()}}
 const row=e.target.closest('.hist-item,.evt-item');
 if(row&&(e.key==='Enter'||e.key===' ')){e.preventDefault();row.click()}});
/* calendar swipe */
(function(){const g=$('#calGrid');let sx=0,sy=0,active=false;
 g.addEventListener('pointerdown',e=>{sx=e.clientX;sy=e.clientY;active=true});
 g.addEventListener('pointerup',e=>{if(!active)return;active=false;const dx=e.clientX-sx,dy=e.clientY-sy;
  if(Math.abs(dx)>56&&Math.abs(dy)<44){TMP.swiped=true;setTimeout(()=>TMP.swiped=false,350);calNav(dx<0?1:-1)}});
 g.addEventListener('pointercancel',()=>active=false);})();
/* symptom drag reorder */
(function(){const list=$('#symOrderList');let dragEl=null;
 list.addEventListener('dragstart',e=>{dragEl=e.target.closest('.so');if(dragEl){dragEl.classList.add('dragging');e.dataTransfer.effectAllowed='move';try{e.dataTransfer.setData('text/plain','')}catch(x){}}});
 list.addEventListener('dragover',e=>{e.preventDefault();if(!dragEl)return;const after=[...list.querySelectorAll('.so:not(.dragging)')].find(el=>{const r=el.getBoundingClientRect();return e.clientY<r.top+r.height/2});
  if(after)list.insertBefore(dragEl,after);else list.appendChild(dragEl)});
 list.addEventListener('dragend',()=>{if(!dragEl)return;dragEl.classList.remove('dragging');dragEl=null;
  S.symOrder=[...list.querySelectorAll('.so')].map(el=>el.dataset.sym);persist();toast('Urutan gejala disimpan ✓','ok')});})();
/* chart tooltip */
(function(){const tip=$('#chartTip');
 const show=t=>{const r=t.getBoundingClientRect();tip.textContent=t.dataset.tt;tip.classList.add('show');
  const tw=tip.offsetWidth;let x=r.left+r.width/2-tw/2;x=clamp(x,8,innerWidth-tw-8);
  tip.style.left=x+'px';tip.style.top=Math.max(8,r.top-38)+'px'};
 document.addEventListener('pointerover',e=>{const t=e.target.closest('[data-tt]');if(t)show(t)});
 document.addEventListener('pointerout',e=>{if(e.target.closest('[data-tt]'))tip.classList.remove('show')});
 document.addEventListener('focusin',e=>{const t=e.target.closest('[data-tt]');if(t)show(t)});
 document.addEventListener('focusout',()=>tip.classList.remove('show'));
 document.addEventListener('scroll',()=>tip.classList.remove('show'),true);})();
/* PWA hooks */
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredPrompt=e;syncSettings();renderHome()});
window.addEventListener('appinstalled',()=>{deferredPrompt=null;syncSettings();renderHome();toast('Siklusku terpasang 🎉','ok')});
/* auto-lock, day rollover & reminders */
let hiddenAt=0;
document.addEventListener('visibilitychange',()=>{if(document.hidden){hiddenAt=Date.now()}
 else{
  if(liveTodayStr()!==TODAY_STR&&!$('#sheetRoot').classList.contains('open')){location.reload();return}
  if(S.pinEnabled&&hiddenAt&&Date.now()-hiddenAt>30000&&!isLocked())showLock();
  hiddenAt=0;compute();checkReminders()}});
setInterval(()=>{
 if(liveTodayStr()!==lastTipDay){lastTipDay=liveTodayStr();if($('#homeWrap'))renderHome();return}
 const el=$('#tipCountdown');if(el)el.textContent=tipCountdownText();
},30000);

/* ================= INIT ================= */
load();applyPrefs();compute();renderAll();switchView(['home','calendar','analytics','settings'].includes(UI.view)?UI.view:'home');
$('#histSearch').value=UI.hist.q||'';
$$('.verSpan').forEach(e=>e.textContent=VER);
initDevLogos();
makeAppleIcon();registerSW();
if(S.pinEnabled)showLock();
setTimeout(checkReminders,1500);
if(!ONBOARDED)afterUnlock(welcomeSheet);
(function(){const q=new URLSearchParams(location.search);const v=q.get('view'),act=q.get('action');
 if(v&&['home','calendar','analytics','settings'].includes(v))switchView(v);
 if(act==='note-today')afterUnlock(()=>noteSheet(TODAY));
 if(act==='quick-period')afterUnlock(logToday);
 if(act==='add-event')afterUnlock(()=>eventSheet(null,TODAY,false));
 if(act==='support')afterUnlock(supportSheet);
 if(act==='report')afterUnlock(reportSheet);
 if(v||act)try{history.replaceState(null,'',location.pathname)}catch(e){}})();
})();
