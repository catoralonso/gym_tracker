import { useState, useEffect, useRef } from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

// Load Syne font
const fontLink = document.createElement("link");
fontLink.rel = "stylesheet";
fontLink.href = "https://fonts.googleapis.com/css2?family=Orbitron:wght@500;700;900&family=Exo+2:wght@500;600;700&family=Share+Tech+Mono&display=swap";
document.head.appendChild(fontLink);
// Synthwave look: sky gradient, sun, moving neon grid, glowing titles (all styles stay in this file)
const synthStyle = document.createElement("style");
synthStyle.textContent = `
  html { background:#0d0221 !important; }
  body { margin:0; background:transparent !important; color:#f8f1ff; min-height:100vh; }
  #root { width:auto; max-width:none; margin:0; border:none; text-align:left; display:block; font-weight:500; -webkit-font-smoothing:antialiased; }  /* undo Vite starter index.css */
  button, input, select { font-weight:500; }
  body::before { content:""; position:fixed; inset:0; z-index:-2; pointer-events:none;
    background:
      radial-gradient(circle at 50% 62%, #ffd319 0, #ff8c42 8vh, #ff2a6d 15vh, transparent 15.3vh),
      radial-gradient(ellipse at 50% 62%, #ff2a6d55 0, transparent 45%),
      linear-gradient(180deg, #0d0221 0%, #1b0a3d 35%, #541388 61.8%, #0d0221 62%); }
  body::after { content:""; position:fixed; left:-50%; right:-50%; bottom:0; height:38vh; z-index:-1; pointer-events:none;
    background-image: linear-gradient(#ff2a6d88 2px, transparent 2px), linear-gradient(90deg, #ff2a6d88 2px, transparent 2px);
    background-color: #0d0221; background-size: 60px 60px; transform: perspective(280px) rotateX(55deg); transform-origin: top center;
    -webkit-mask-image: linear-gradient(to bottom, transparent, #000 45%); mask-image: linear-gradient(to bottom, transparent, #000 45%);
    animation: synthGrid 3s linear infinite; }
  @keyframes synthGrid { to { background-position: 0 60px; } }
  @media (prefers-reduced-motion: reduce) { body::after { animation:none; } }
  div[style*="font-size: 28px"], div[style*="font-size: 22px"] {
    font-family:'Orbitron', sans-serif !important; letter-spacing:1px; color:#ff6ec7;
    text-shadow: 0 0 6px #ff2a6d, 0 0 18px #ff2a6daa; }
  [style*="monospace"] { font-family:'Share Tech Mono', monospace !important; }
  button[style*="background: rgb(255, 42, 109)"] { box-shadow: 0 0 14px #ff2a6daa, 0 0 2px #fff inset; text-shadow: 0 0 6px #fff8; }
  input:focus, select:focus { border-color:#01cdfe !important; box-shadow: 0 0 0 1px #01cdfe, 0 0 12px #01cdfe88; }
  ::selection { background:#ff2a6d; color:#fff; }
  * { scrollbar-color: #ff2a6d #1a0b2e; }
`;
document.head.appendChild(synthStyle);

const DAYS = {
  1: { name: "Pecho, Espalda y Brazos",
    warmup: [
      { label: "5 min bike o remo",              timer: 300 },
      { label: "Shoulder circles + band pull-aparts" },
      { label: "2 series ligeras de bench" },
      { label: "Deep squat hold 30 seg",         timer: 30  },
    ],
    exercises: [
    { id:"bench_press",         sets:4, reps:"6-8",    weight:42.5, rest:150, note:"Solo si la muñeca está cómoda y estable",     next:"45kg x 6-8",         w4:"45kg x 8" },
    { id:"incline_db_press",    sets:3, reps:"8-10",   weight:32,   rest:90,  note:"Si molesta muñeca cambiar a press sentado",   next:"36kg",               w4:"36kg x 10" },
    { id:"assisted_pullup",     sets:4, reps:"6-10",   weight:15,   rest:120, note:"subir a 20kg asistencia si es necesario",     next:"4x8",                w4:"4x10", isAssist:true },
    { id:"seated_cable_row",    sets:4, reps:"8-12",   weight:50,   rest:90,  note:"Agarre neutro si resulta más cómodo",         next:"50kg x 10",          w4:"50kg x 12" },    
    { id:"pec_fly",             sets:3, reps:"10-15",  weight:50,   rest:45,  note:"Recorrido controlado, sin estirar de más",    next:"55kg x 10",          w4:"55kg x 12" },
    { id:"ez_curl",             sets:3, reps:"10-12",  weight:30,   rest:60,  note:"Mantener 30kg solo si el agarre no molesta",  next:"30kg x 10",          w4:"30kg x 12" },
    { id:"triceps_pushdown",    sets:3, reps:"12-15",  weight:60,   rest:60,  note:"Muñeca alineada con el antebrazo",            next:"60kg con 3 RIR",     w4:"60kg" },
  ]},
  2: { name: "Hombros, Piernas y Glúteos",
    warmup: [
      { label: "5 min bike",       timer: 300 },
      { label: "Hip mobility" },
      { label: "Shoulder mobility" },
    ],
    exercises: [
    { id:"shoulder_press",      sets:3, reps:"8-12",     weight:30, rest:120, note:"Agarre cómodo, sin tensión en muñeca",     next:"30kg x 8",              w4:"30kg x 12" },
    { id:"lateral_raise_machine",sets:3, reps:"12-20",    weight:36, rest:45, note:"Máquina o variante que no moleste",         next:"36kg x 15",             w4:"36kg x 20" },
    { id:"rear_delt_fly",       sets:3, reps:"12-20",    weight:18, rest:45,  note:"Controlar la bajada",                      next:"20kg",                  w4:"20kg x 15-20" },
    { id:"hack_squat",          sets:3, reps:"10-12",    weight:40, rest:90,  note:"Empezar con carga claramente controlable", next:"40kg x 12",             w4:"40kg x 12 + RIR" },
    { id:"glute_kickback",      sets:3, reps:"12-20",    weight:35, rest:45,  note:"Sin arquear la zona lumbar",               next:"35kg x 12",             w4:"35kg x 12 + RIR" },
    { id:"hip_abductor",        sets:3, reps:"15-25",    weight:45, rest:45,  note:"Pausa breve al abrir",                     next:"45kg x 20",             w4:"45kg x 25" },
    { id:"leg_curl",            sets:3, reps:"15-20",    weight:30, rest:60,  note:"Mantenimiento de isquiotibiales",          next:"30kg x 15-20",          w4:"35kg" },
    { id:"calf_raise",          sets:3, reps:"15",       weight:45, rest:45,                                                   next:"50kg",                  w4:"55kg" },
  ]},
  3: { name: "Pecho, Espalda y Brazos",
    warmup: [
      { label: "5 min incline walk / bike / row", timer: 300 },
      { label: "Band pull-aparts ×20" },
      { label: "Shoulder circles" },
      { label: "Light chest stretch" },
      { label: "Hanging bar 20-30 seg",           timer: 25  },
    ],
    exercises: [
    { id:"incline_db_press",    sets:4, reps:"10-12",   weight:30, rest:120, note:"Pendiente de la muñeca",                    next:"30kg x 12",         w4:"30kg x 12 + RIR" },
    { id:"lat_pulldown",        sets:3, reps:"10",      weight:55, rest:75,  note:"Agarre neutro si no provoca tensión",       next:"55kg x 12",         w4:"55kg x 12 + RIR" },      
    { id:"one_arm_db_row",      sets:4, reps:"8-10",    weight:25, rest:75,  note:"Partir de los 25kg registrados",            next:"25kg x 10",         w4:"30kg" },
    { id:"reverse_fly",         sets:3, reps:"10-15",   weight:35, rest:52,  note:"35kg solo si controlas el recorrido",       next:"35kg x 12",         w4:"40kg" },
    { id:"pec_fly",             sets:3, reps:"10-15",   weight:50, rest:45,  note:"Recorrido controlado, sin estirar de más",  next:"55kg",              w4:"55kg x 12" },
    { id:"three_way_curl",      sets:3, reps:"10-15",   weight:18, rest:60,  note:"Sin balanceo y sin tensión de muñeca",      next:"18kg x 10",         w4:"18kg x 12" },
    { id:"triceps_pushdown",    sets:3, reps:"12-15",   weight:65, rest:60,  note:"Muñeca alineada con el antebrazo",          next:"65kg x 12",         w4:"65kg x 15" },
  ]}
};

// ===== Exercise catalog: stable IDs, English display names, equipment =====
// History is logged by ID; the display name lives only here.
const EQUIPMENT = { machine:"Máquina", dumbbell:"Mancuernas", cable:"Polea", barbell:"Barra" };
const EXERCISES = {
  bench_press:           { name:"Bench Press",              equipment:"barbell" },
  incline_db_press:      { name:"Incline DB Press",         equipment:"dumbbell" },
  assisted_pullup:       { name:"Assisted Pull-Up",         equipment:"machine", isAssist:true },
  seated_cable_row:      { name:"Seated Cable Row",         equipment:"cable" },
  pec_fly:               { name:"Pec Fly",                  equipment:"machine" },
  ez_curl:               { name:"EZ Bar Curl",              equipment:"barbell" },
  triceps_pushdown:      { name:"Triceps Pushdown",         equipment:"cable" },
  shoulder_press:        { name:"Seated Shoulder Press",    equipment:"machine" },
  lateral_raise_db:      { name:"Lateral Raise (dumbbell)", equipment:"dumbbell" },
  lateral_raise_machine: { name:"Lateral Raise (machine)",  equipment:"machine" },
  rear_delt_fly:         { name:"Rear Delt Fly",            equipment:"dumbbell" },
  hack_squat:            { name:"Hack Squat",               equipment:"machine" },
  glute_kickback:        { name:"Glute Kickback",           equipment:"machine" },
  hip_abductor:          { name:"Hip Abductor",             equipment:"machine" },
  leg_curl:              { name:"Leg Curl",                 equipment:"machine" },
  calf_raise:            { name:"Standing Calf Raise",      equipment:"machine" },
  lat_pulldown:          { name:"Lat Pulldown",             equipment:"cable" },
  one_arm_db_row:        { name:"One-Arm DB Row",           equipment:"dumbbell", oneArm:true },
  reverse_fly:           { name:"Reverse Fly",              equipment:"machine" },
  three_way_curl:        { name:"3-Way DB Curl",            equipment:"dumbbell" },
  hammer_curl:           { name:"Hammer Curl",              equipment:"dumbbell" },
  incline_db_curl:       { name:"Incline DB Curl",          equipment:"dumbbell" },
  chest_press_machine:   { name:"Chest Press",              equipment:"machine" },
  leg_press:             { name:"Leg Press",                equipment:"machine" },
  assisted_dips:         { name:"Assisted Dips",            equipment:"machine", isAssist:true },
};
// Names shown in the routine come from the catalog
Object.values(DAYS).forEach(d => d.exercises.forEach(e => { e.name = EXERCISES[e.id].name; }));
const ROUTINE_IDS = new Set(Object.values(DAYS).flatMap(d => d.exercises.map(e => e.id)));
const routineDef = id => Object.values(DAYS).flatMap(d => d.exercises).find(e => e.id === id);

// ===== One-time data migration (schema 1 -> 2) =====
export const SCHEMA = 2;
export const BACKUP_KEY = "gym-backup-before-migration-v2";
const DB_SWITCH = new Date(2026, 8, 1).getTime();   // ~1 Sept 2026: dumbbells logged as total from here on
const norm = s => String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/°/g,"").toLowerCase().replace(/\s+/g," ").trim();
// Old names (Spanish/English duplicates) -> catalog ID. "@lateral" is split by weight.
export const NAME_MAP = {
  "bench press":"bench_press", "press de banca":"bench_press",
  "incline db press":"incline_db_press", "incline bench (mancuernas)":"incline_db_press", "incline press bench":"incline_db_press",
  "pull ups asistidas":"assisted_pullup",
  "remo sentado":"seated_cable_row",
  "pec fly":"pec_fly", "fly pecho":"pec_fly",
  "bar ez curl":"ez_curl", "curl ez":"ez_curl",
  "triceps pushdown":"triceps_pushdown", "triceps en polea":"triceps_pushdown",
  "seated db shoulder press":"shoulder_press", "press hombros maquina":"shoulder_press",
  "lateral raises":"@lateral", "elevacion lateral":"lateral_raise_machine",
  "rear delt fly":"rear_delt_fly", "pajaros / deltoides post":"rear_delt_fly",
  "hack squat":"hack_squat", "hack squat 45":"hack_squat",
  "glute kickback":"glute_kickback", "abductor machine":"hip_abductor",
  "leg curl":"leg_curl", "curl femoral":"leg_curl",
  "standing calf raise":"calf_raise", "leg press":"leg_press",
  "hammer curl":"hammer_curl", "curl 3 tiempos":"three_way_curl", "3-way db curl":"three_way_curl",
  "incline db curl":"incline_db_curl", "chest press machine":"chest_press_machine",
  "lat pulldown":"lat_pulldown", "remo unilateral":"one_arm_db_row",
  "fly invertido":"reverse_fly", "dips asistidos":"assisted_dips",
};
const OLD_ID_MAP = {
  incline_db1:"incline_db_press", incline_db3:"incline_db_press", pullups:"assisted_pullup", cable_row:"seated_cable_row",
  pec_fly1:"pec_fly", pec_fly2:"pec_fly", triceps_push:"triceps_pushdown", triceps_push3:"triceps_pushdown",
  lateral_raise:"@lateral", rear_delt:"rear_delt_fly", abductor:"hip_abductor", remo_uni:"one_arm_db_row",
  fly_inv:"reverse_fly", bicep_curl:"three_way_curl",
};
// Logged with one dumbbell's weight before the switch (besides catalog dumbbell moves)
const DB_SOURCE_NAMES = new Set(["seated db shoulder press"]);
const MONTHS_ES = { ene:0, feb:1, mar:2, abr:3, may:4, jun:5, jul:6, ago:7, sep:8, sept:8, oct:9, nov:10, dic:11 };

const median = a => { const b=[...a].sort((x,y)=>x-y); if(!b.length) return null; const m=b.length>>1; return b.length%2?b[m]:(b[m-1]+b[m])/2; };
const mode   = a => { const c={}; a.forEach(v=>c[v]=(c[v]||0)+1); return a.length ? +Object.entries(c).sort((x,y)=>y[1]-x[1])[0][0] : null; };
const round1 = n => Math.round(n*10)/10;
const toNum  = v => (v===""||v==null||isNaN(+v)) ? null : +v;

// Dates: keep valid ISO; parse "18 may" style (no year) as 2026
export function toISO(d, time) {
  if (d == null || d === "") return null;
  const t = new Date(d);
  if (typeof d !== "string" || (!isNaN(t) && /\d{4}/.test(d))) return isNaN(t) ? null : t.toISOString();
  const m = norm(d).match(/^(\d{1,2})\s+([a-z]+)\.?(?:\s+(\d{4}))?$/);
  if (!m || MONTHS_ES[m[2]] == null) return null;
  const [hh, mm] = (time || "12:00").split(":").map(Number);
  return new Date(+(m[3]||2026), MONTHS_ES[m[2]], +m[1], hh||0, mm||0).toISOString();
}

export function migrateSessions(oldSessions) {
  const report = { sessions:0, sets:0, renamed:{}, deletedRows:[], zeroFilledFromSameDay:0, zeroNotRecorded:[], doubled:0, rirNotRecorded:0, durationUnknown:[], unknownNames:[] };
  const review = [];
  const usedIds = new Set();
  const zeroLogs = [];

  // Pass 1: normalize structure, names -> IDs, dates, RIR, durations, zero weights
  const sessions = (oldSessions||[]).map((s, si) => {
    let id = s.id ?? Date.now()+si; while (usedIds.has(id)) id++; usedIds.add(id);
    const date = toISO(s.date, s.startTime) || new Date().toISOString();
    let endTime = toISO(s.endTime);
    let duration = toNum(s.duration);
    if (duration == null && endTime) duration = Math.round((new Date(endTime)-new Date(date))/1000);
    const exercises = [];
    (s.exercises||[]).forEach(e => {
      const src = e.name || e.id || "";
      let exId = NAME_MAP[norm(e.name)] || OLD_ID_MAP[e.id] || (EXERCISES[e.id] ? e.id : null);
      let sets = (e.sets||[]).map(st => ({
        weight: toNum(st.weight), reps: toNum(st.reps) ?? 0,
        rir: toNum(st.rir),
        skipped: null,            // old flag was unreliable (always "no"): unknown
      }));
      // junk row: 0 kg x <=1 rep
      sets = sets.filter(st => {
        const junk = (st.weight===0 || st.weight==null) && st.reps <= 1;
        if (junk) report.deletedRows.push(`${date.slice(0,10)} ${src}: ${st.weight??0} kg × ${st.reps}`);
        return !junk;
      });
      if (!sets.length) return;
      if (exId === "@lateral") {
        const m = median(sets.map(x=>x.weight).filter(w=>w>0));
        exId = m != null && m <= 12 ? "lateral_raise_db" : "lateral_raise_machine";
      }
      if (!exId) {
        exId = "custom_" + norm(src).replace(/[^a-z0-9]+/g,"_").replace(/^_|_$/g,"");
        if (!report.unknownNames.includes(src)) report.unknownNames.push(src);
      }
      report.renamed[src] = exId;
      const isAssist = EXERCISES[exId]?.isAssist;
      // zero weights: fill from previous set of the same exercise that day; whole exercise at 0 -> not recorded
      if (!isAssist) {
        const nz = sets.filter(x=>x.weight>0);
        if (!nz.length) { sets.forEach(x => x.weight = null); zeroLogs.push([id, exercises.length]); }
        else sets.forEach((x,i) => {
          if (x.weight === 0 || x.weight == null) {
            const prev = [...sets.slice(0,i)].reverse().find(y=>y.weight>0) || sets.slice(i+1).find(y=>y.weight>0);
            x.weight = prev.weight; report.zeroFilledFromSameDay++;
          }
        });
      }
      sets.forEach(x => { if (x.rir == null) report.rirNotRecorded++; });
      report.sets += sets.length;
      const log = { id:exId, srcName:src, sets };
      if (e.note) log.note = e.note;
      exercises.push(log);
    });
    const out = { ...s, id, date, endTime, duration, durationUnknown: !!s.durationUnknown, day:+s.day||s.day, exercises };
    delete out.startTime;
    // Re-entered sessions (data loss) show a fake ~2 min duration
    if (exercises.length && duration != null && duration < 300) {
      out.duration = null; out.endTime = null; out.durationUnknown = true;
      report.durationUnknown.push(date.slice(0,10));
    }
    return out;
  }).sort((a,b) => new Date(a.date) - new Date(b.date));
  report.sessions = sessions.length;

  // Pass 2: dumbbell weights -> total of both dumbbells
  const isDbLog = log => { const c = EXERCISES[log.id]; return (c?.equipment==="dumbbell" && !c.oneArm) || DB_SOURCE_NAMES.has(norm(log.srcName)); };
  const refs = {};
  sessions.forEach(s => { if (new Date(s.date) >= DB_SWITCH) s.exercises.forEach(l => {
    (refs[l.id] ||= []).push(...l.sets.map(x=>x.weight).filter(w=>w>0));
  }); });
  Object.keys(refs).forEach(k => refs[k] = median(refs[k]));
  sessions.forEach(s => s.exercises.forEach((log, xi) => {
    if (!isDbLog(log)) return;
    const ws = log.sets.map(x=>x.weight).filter(w=>w>0);
    if (!ws.length) return;
    const w = median(ws), ref = refs[log.id] ?? null, pre = new Date(s.date) < DB_SWITCH;
    const orig = log.sets.map(x=>x.weight);
    const base = { id:`${s.id}:${xi}:db`, kind:"dumbbell", sessionId:s.id, exIndex:xi, exId:log.id, date:s.date, orig, ref, resolved:false };
    if (pre) {
      let factor = 2, reason = "noref";
      if (ref) {
        const dKeep = Math.abs(Math.log(w/ref)), dDouble = Math.abs(Math.log(2*w/ref));
        factor = dDouble < dKeep ? 2 : 1;
        const ratio = w*factor/ref;
        reason = Math.abs(dKeep-dDouble) < 0.35 ? "borderline" : (ratio > 1.6 || ratio < 0.45) ? "unusual" : null;
      }
      if (factor === 2) { log.sets.forEach(x => { if (x.weight != null) x.weight = round1(x.weight*2); }); report.doubled += log.sets.length; }
      if (reason) review.push({ ...base, reason, factor, options:[1,2] });
    } else if (ref && (w/ref > 1.35 || w/ref < 0.7)) {
      review.push({ ...base, reason:"unusual", factor:1, options: w/ref > 1 ? [1,0.5] : [1,2] });
    }
  }));

  // Pass 3: exercises logged entirely at 0 kg -> "not recorded", suggestion from the previous session
  zeroLogs.forEach(([sid, xi]) => {
    const si = sessions.findIndex(s=>s.id===sid), log = sessions[si].exercises[xi];
    let suggest = null;
    for (let j=si-1; j>=0 && suggest==null; j--) {
      const p = sessions[j].exercises.find(l=>l.id===log.id && l.sets.some(x=>x.weight>0));
      if (p) suggest = mode(p.sets.map(x=>x.weight).filter(w=>w>0));
    }
    report.zeroNotRecorded.push(`${sessions[si].date.slice(0,10)} ${log.srcName}`);
    review.push({ id:`${sid}:${xi}:zero`, kind:"zero", sessionId:sid, exIndex:xi, exId:log.id, date:sessions[si].date, nSets:log.sets.length, suggest, choice:null, resolved:false });
  });

  review.sort((a,b) => a.exId.localeCompare(b.exId) || new Date(a.date)-new Date(b.date));
  return { sessions, review, report };
}

// Apply a review choice. Returns new sessions array (unchanged if the entry no longer matches).
export function applyReview(sessions, item, choice) {
  return sessions.map(s => {
    if (s.id !== item.sessionId) return s;
    const log = s.exercises[item.exIndex];
    if (!log || log.id !== item.exId) return s;
    let sets;
    if (item.kind === "dumbbell") {
      if (log.sets.length !== item.orig.length) return s;
      sets = log.sets.map((x,i) => ({ ...x, weight: item.orig[i]==null ? null : round1(item.orig[i]*choice) }));
    } else {
      sets = log.sets.map(x => ({ ...x, weight: choice }));
    }
    const exercises = [...s.exercises]; exercises[item.exIndex] = { ...log, sets };
    return { ...s, exercises };
  });
}

const maxWeight = sets => { const w = (sets||[]).map(s=>s.weight).filter(w=>w!=null); return w.length ? Math.max(...w) : null; };

const METRICS = [
  { id:"peso",        label:"Peso",        unit:"kg", icon:"⚖️", how:"A diario: en ayunas, tras ir al baño y antes de beber. Mira la media de 7 días, no el dato suelto." },
  { id:"grasa",       label:"% Grasa (calculado)", unit:"%",  icon:"📊", calc:true },
  { id:"cuello",      label:"Cuello",      unit:"cm", icon:"📐", how:"Justo debajo de la nuez, mirando al frente y con el cuello relajado. Cinta un poco inclinada hacia abajo por delante, sin apretar." },
  { id:"cintura",     label:"Cintura",     unit:"cm", icon:"📐", how:"A la altura del ombligo, relajado, al final de una exhalación normal. Cinta paralela al suelo (compruébalo en el espejo)." },
  { id:"pecho",       label:"Pecho",       unit:"cm", icon:"📐", how:"A la altura de los pezones, brazos abajo y relajados. Pasa la cinta por la espalda y mira en el espejo que quede recta." },
  { id:"hombros",     label:"Hombros",     unit:"cm", icon:"📐", how:"Por la parte más ancha de los hombros, brazos caídos. Es la más difícil a solas: sujeta la cinta con una mano al pecho y pásala con la otra, o pide ayuda." },
  { id:"biceps",      label:"Bíceps",      unit:"cm", icon:"💪", how:"Siempre el mismo brazo, flexionado y apretado, en el punto más grueso. Cierra la cinta con la otra mano." },
  { id:"gluteo",      label:"Glúteo",      unit:"cm", icon:"🍑", how:"De pie, pies juntos y glúteos relajados. Por la parte más saliente del glúteo, cinta paralela al suelo: compruébalo de lado en el espejo." },
  { id:"muslo",       label:"Muslo",       unit:"cm", icon:"📐", how:"De pie, peso repartido. A mitad entre la cadera y la rodilla, siempre la misma pierna (marca el punto la primera vez)." },
  { id:"pantorrilla", label:"Pantorrilla", unit:"cm", icon:"📐", how:"De pie, en la parte más ancha de la pantorrilla, misma pierna que el muslo." },
];
const TAPE_DAYS = 28;   // tape measures every 4 weeks
// US Navy method: needs height + waist + neck (women also hip = glúteo). Returns % or null.
const navyBodyFat = (m, p) => {
  const h = +p?.height, w = +m.cintura, n = +m.cuello, hip = +m.gluteo;
  if (!h || !w || !n || !p?.sex) return null;
  let f = null;
  if (p.sex==="h" && w > n) f = 495/(1.0324 - 0.19077*Math.log10(w-n) + 0.15456*Math.log10(h)) - 450;
  if (p.sex==="m" && hip && w+hip > n) f = 495/(1.29579 - 0.35004*Math.log10(w+hip-n) + 0.22100*Math.log10(h)) - 450;
  return f!=null && f>0 && f<70 ? String(Math.round(f*10)/10) : null;
};

const fmtTime = s => `${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`;
const fmtDate = iso => new Date(iso).toLocaleDateString("es-ES",{day:"numeric",month:"short"});
const fmtDateY = iso => new Date(iso).toLocaleDateString("es-ES",{day:"numeric",month:"short",year:"numeric"});
const fmtDur  = s => s==null?"duración desconocida":s>=3600?`${Math.floor(s/3600)}h ${Math.floor((s%3600)/60)}min`:`${Math.floor(s/60)}min`;
const fmtHour = iso => new Date(iso).toLocaleTimeString("es-ES",{hour:"2-digit",minute:"2-digit"});

const C = {
  bg:        "rgba(13,2,33,0.55)",   // see-through so the neon grid shows behind
  surface:   "rgba(26,11,46,0.92)",
  surface2:  "rgba(36,16,64,0.95)",
  border:    "#4a2a80",
  borderHi:  "#ff2a6d",
  text:      "#f8f1ff",
  muted:     "#c9bdf0",
  orange:    "#ff2a6d",   // main accent: hot pink
  orangeHi:  "#ff6ec7",
  orangeDim: "#4a0d33",
  green:     "#05ffa1",   // neon mint
  greenDim:  "#04452f",
  red:       "#ff3864",
  redDim:    "#4d0a20",
  yellow:    "#f9c80e",
  yellowHi:  "#ffe66d",
  accent:    "#01cdfe",   // neon cyan
  accentHi:  "#05d9e8",
  accentDim: "#06304a",
};

const FONT = "'Exo 2', system-ui, sans-serif";
const card  = { background:C.surface,  border:`1px solid ${C.border}`,  borderRadius:14, padding:"14px 18px", boxShadow:`0 0 14px ${C.orange}22, inset 0 0 24px #0006` };
const card2 = { background:C.surface2, border:`1px solid ${C.border}`,  borderRadius:12, padding:"12px 16px", boxShadow:`0 0 10px ${C.accent}1f` };

export default function GymTracker() {
  const [view,        setView]        = useState("home");
  const [sessions,    setSessions]    = useState([]);
  const [wDay,        setWDay]        = useState(null);
  const [activeExId,  setActiveExId]  = useState(null);
  const [setIdx,      setSetIdx]      = useState(0);
  const [curSets,     setCurSets]     = useState([]);
  const [sessLogs,    setSessLogs]    = useState([]);
  const [inputW,      setInputW]      = useState("");
  const [inputR,      setInputR]      = useState("");
  // Rest timer is stored as timestamps so it survives background/closed app
  const [rest,        setRest]        = useState(null);   // { startAt, endAt, planned } while resting
  const [lastRest,    setLastRest]    = useState(null);   // { planned, actual, ended } attached to the next set
  const [wStart,      setWStart]      = useState(null);
  const [done,        setDone]        = useState(null);
  const [selEx,       setSelEx]       = useState("bench_press");
  const [expanded,    setExpanded]    = useState(null);
  const [wuChecked,   setWuChecked]   = useState(new Set());
  const [wuTimerLeft, setWuTimerLeft] = useState(0);
  const [wuTimerIdx,  setWuTimerIdx]  = useState(null);
  const [bodyMetrics, setBodyMetrics] = useState([]);
  const [metricForm,  setMetricForm]  = useState({});
  const [selMetric,   setSelMetric]   = useState("peso");
  const [profile,     setProfile]     = useState(() => { try { return JSON.parse(localStorage.getItem("gym-profile")||"{}"); } catch(e) { return {}; } });
  const [editMetricId, setEditMetricId] = useState(null);   // measurement being edited
  const saveProfile = p => { setProfile(p); try { localStorage.setItem("gym-profile", JSON.stringify(p)); } catch(e){} };
  const [winW,        setWinW]        = useState(window.innerWidth);
  const [currentRIR,  setCurrentRIR]  = useState(null);
  const [exNote,      setExNote]      = useState("");
  const [progAlerts,  setProgAlerts]  = useState({});
  const [quickWt,     setQuickWt]     = useState(false);
  const [quickWtVal,  setQuickWtVal]  = useState("");
  const [review,      setReview]      = useState([]);
  const [exOverrides, setExOverrides] = useState({});
  const [draft,       setDraft]       = useState(null);   // session being edited / entered manually
  const [draftErr,    setDraftErr]    = useState("");
  const [loaded,      setLoaded]      = useState(false);
  const [painAny,     setPainAny]     = useState(null);   // pain check at the end of each exercise
  const [painWhere,   setPainWhere]   = useState("");
  const [painLevel,   setPainLevel]   = useState(null);
  const [prFlash,     setPrFlash]     = useState(null);   // last PR message
  const [backupSnooze, setBackupSnooze] = useState(() => +localStorage.getItem("gym-backup-snooze") || 0);
  const [lastExport,  setLastExport]  = useState(() => +localStorage.getItem("gym-last-export") || 0);
  const wuTimer  = useRef(null);
  const tickRef  = useRef(null);
  const importRef = useRef(null);
  const [tick, setTick] = useState(0);

  // Load + one-time migration (raw data is backed up first)
  useEffect(() => {
    let sess = [], schema = 1;
    try { const r = localStorage.getItem("gym"); if (r) sess = JSON.parse(r); } catch(e){}
    try { const r = localStorage.getItem("gym-metrics"); if (r) setBodyMetrics(JSON.parse(r)); } catch(e){}
    try { schema = +localStorage.getItem("gym-schema") || 1; } catch(e){}
    let rev = [];
    try { rev = JSON.parse(localStorage.getItem("gym-review") || "[]"); } catch(e){}
    try { setExOverrides(JSON.parse(localStorage.getItem("gym-exercises") || "{}")); } catch(e){}
    if (schema < SCHEMA) {
      try {
        if (!localStorage.getItem(BACKUP_KEY))
          localStorage.setItem(BACKUP_KEY, JSON.stringify({ at:new Date().toISOString(), gym:localStorage.getItem("gym"), metrics:localStorage.getItem("gym-metrics") }));
        const r = migrateSessions(sess);
        sess = r.sessions; rev = r.review;
        localStorage.setItem("gym", JSON.stringify(sess));
        localStorage.setItem("gym-review", JSON.stringify(rev));
        localStorage.setItem("gym-migration-report", JSON.stringify(r.report));
        localStorage.setItem("gym-schema", String(SCHEMA));
      } catch(e) { console.error("Migration failed, data left untouched", e); }
    }
    setSessions(sess); setReview(rev);
    // Resume an unfinished workout
    try {
      const a = JSON.parse(localStorage.getItem("gym-active") || "null");
      if (a && a.wDay) {
        setWDay(a.wDay); setWStart(a.wStart); setSessLogs(a.sessLogs||[]); setActiveExId(a.activeExId||null);
        setSetIdx(a.setIdx||0); setCurSets(a.curSets||[]); setInputW(a.inputW||""); setRest(a.rest||null);
        setLastRest(a.lastRest||null); setWuChecked(new Set(a.wuChecked||[])); setExNote(a.exNote||"");
        setCurrentRIR(a.currentRIR ?? null);
        tickRef.current = setInterval(() => setTick(n => n+1), 1000);
        setView("workout");
      }
    } catch(e){}
    setLoaded(true);
    const onResize = () => setWinW(window.innerWidth);
    const onVis = () => setTick(n => n+1);   // recompute timers immediately when the app comes back
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("focus", onVis);
    return () => { window.removeEventListener("resize", onResize); document.removeEventListener("visibilitychange", onVis); window.removeEventListener("focus", onVis); clearInterval(tickRef.current); };
  }, []);

  // Persist the in-progress workout
  useEffect(() => {
    if (!loaded) return;
    try {
      if (view === "workout" && wDay)
        localStorage.setItem("gym-active", JSON.stringify({ wDay, wStart, sessLogs, activeExId, setIdx, curSets, inputW, rest, lastRest, wuChecked:[...wuChecked], exNote, currentRIR }));
    } catch(e){}
  }, [loaded, view, wDay, wStart, sessLogs, activeExId, setIdx, curSets, inputW, rest, lastRest, wuChecked, exNote, currentRIR]);
  const clearActive = () => { try { localStorage.removeItem("gym-active"); } catch(e){} };

  const save        = s => { setSessions(s);    try { localStorage.setItem("gym",         JSON.stringify(s)); } catch(e){} };
  const saveMetrics = m => { setBodyMetrics(m); try { localStorage.setItem("gym-metrics", JSON.stringify(m)); } catch(e){} };
  const saveReview  = r => { setReview(r);      try { localStorage.setItem("gym-review",  JSON.stringify(r)); } catch(e){} };
  const saveOverrides = o => { setExOverrides(o); try { localStorage.setItem("gym-exercises", JSON.stringify(o)); } catch(e){} };

  const exMeta  = id => ({ name:id, ...(EXERCISES[id]||{}), ...(exOverrides[id]||{}) });
  const exName  = (id, fallback) => EXERCISES[id]?.name || exOverrides[id]?.name || fallback || id;
  const eqChip  = id => { const eq = exMeta(id).equipment; return eq ? (
    <span style={{fontSize:10,color:C.muted,border:`1px solid ${C.border}`,borderRadius:5,padding:"0 6px",marginLeft:6,fontWeight:500,verticalAlign:"middle",whiteSpace:"nowrap"}}>{EQUIPMENT[eq]}</span>
  ) : null; };
  const rirLabel = r => r!=null ? ` RIR${r}` : " · RIR no registrado";

  const lastW = (day, id, def) => {
    const has = s => s.exercises?.some(e=>e.id===id && maxWeight(e.sets)!=null);
    const ds = sessions.filter(s=>s.day===day && has(s));
    const src = ds.length ? ds : sessions.filter(has);
    if (!src.length) return String(def);
    const w = src[src.length-1].exercises.find(e=>e.id===id).sets.find(s=>s.weight!=null)?.weight;
    return w!=null ? String(w) : String(def);
  };

  const startWorkout = day => {
    setWDay(day);
    setWuChecked(new Set()); setWuTimerLeft(0); setWuTimerIdx(null);
    setView("warmup");
  };

  const beginWorkout = () => {
    setSessLogs([]); setActiveExId(null);
    setWStart(Date.now());
    setRest(null); setLastRest(null);
    if (wuTimer.current) clearInterval(wuTimer.current);
    if (tickRef.current) clearInterval(tickRef.current);
    tickRef.current = setInterval(() => setTick(n => n+1), 1000);
    setView("workout");
  };

  const selectExercise = id => {
    const ex = DAYS[wDay].exercises.find(e=>e.id===id);
    setActiveExId(id); setSetIdx(0); setCurSets([]);
    setInputW(lastW(wDay, id, ex.weight)); setInputR("");
    setRest(null); setLastRest(null);
    setCurrentRIR(null); setExNote("");
    setPainAny(null); setPainWhere(""); setPainLevel(null); setPrFlash(null);
  };

  const skipExercise = () => {
    setActiveExId(null); setSetIdx(0); setCurSets([]);
    setRest(null); setLastRest(null);
  };

  const finishSession = (logs) => {
    clearInterval(tickRef.current);
    const endTime = new Date().toISOString();
    const warmupLog = DAYS[wDay].warmup.map((item,i) => ({ label:item.label, done:wuChecked.has(i) }));
    const sess = { id:Date.now(), date:new Date(wStart).toISOString(), endTime, day:wDay, duration:Math.round((Date.now()-wStart)/1000), durationUnknown:false, warmup:warmupLog, exercises:logs };
    save([...sessions, sess]);
    clearActive(); setRest(null);
    setDone(sess); setView("done");
  };

  const startRest = secs => {
    const now = Date.now();
    setRest({ startAt:now, endAt:now+secs*1000, planned:secs });
  };
  // ended: "auto" (timer reached 0), "done" (tapped "Ya descansé"), "skip" (tapped "Saltar").
  // A set only counts as rest skipped if the real elapsed time was clearly short (<80% of planned),
  // so tapping "done" after the full time never shows up as a skip.
  const endRest = ended => {
    if (!rest) return;
    const planned = rest.planned;
    const actual  = Math.round(((ended==="auto" ? rest.endAt : Math.min(Date.now(), rest.endAt)) - rest.startAt)/1000);
    setLastRest({ planned, actual, ended });
    setRest(null);
  };
  const restLeft = rest ? Math.max(0, Math.ceil((rest.endAt - Date.now())/1000)) : 0;
  useEffect(() => {
    if (rest && Date.now() >= rest.endAt) {
      endRest("auto");
      try { navigator.vibrate?.([200,100,200]); } catch(e){}
    }
  }, [tick, rest]);
  const addRestTime = secs => setRest(r => r && ({ ...r, endAt:r.endAt+secs*1000, planned:r.planned+secs }));

  const checkProgression = (exId, sets) => {
    const exDef = DAYS[wDay]?.exercises.find(e=>e.id===exId);
    if (!exDef) return null;
    const upper = parseInt(exDef.reps.match(/(\d+)$/)?.[1]);
    if (!upper) return null;
    if (!sets.every(s=>s.reps>=upper)) return null;
    const prev = sessions.filter(s=>s.day===wDay && s.exercises?.some(e=>e.id===exId));
    if (prev.length>=1) {
      const prevEx = prev[prev.length-1].exercises.find(e=>e.id===exId);
      if (!prevEx?.sets.every(s=>s.reps>=upper)) return null;
    }
    return exDef.next;
  };

  // ----- PRs: heaviest weight, most reps at that weight or heavier, best estimated 1RM (Epley) -----
  const e1rm = s => s.weight!=null && s.reps ? s.weight*(1+s.reps/30) : 0;
  const findPRs = (exId, set, earlier) => {
    const past = [...sessions.flatMap(s => (s.exercises||[]).filter(e=>e.id===exId).flatMap(e=>e.sets)), ...earlier].filter(s=>s.weight!=null);
    if (!past.length || set.weight==null) return [];          // first time doing it: no PR noise
    const assist = exMeta(exId).isAssist;                    // assisted: less weight = stronger
    const prs = [];
    const bestW = assist ? Math.min(...past.map(s=>s.weight)) : Math.max(...past.map(s=>s.weight));
    if (assist ? set.weight < bestW : set.weight > bestW) prs.push(assist ? "menos asistencia" : "peso");
    const harder = past.filter(s => assist ? s.weight <= set.weight : s.weight >= set.weight);
    if (harder.length && set.reps > Math.max(...harder.map(s=>s.reps))) prs.push("reps");
    if (!assist && e1rm(set) > Math.max(...past.map(e1rm))) prs.push("1RM est.");
    return prs;
  };

  // ----- Next-weight suggestion from last time's reps + RIR -----
  const weightStep = id => exMeta(id).equipment==="barbell" ? 2.5 : exMeta(id).equipment==="dumbbell" ? 2 : 5;
  const suggestNext = (day, id) => {
    const def = DAYS[day]?.exercises.find(e=>e.id===id); if (!def) return null;
    const nums = (def.reps.match(/\d+/g)||[]).map(Number); const lo = nums[0], top = nums[nums.length-1];
    const has = s => s.exercises?.some(e=>e.id===id && maxWeight(e.sets)!=null);
    const same = sessions.filter(s=>s.day===day && has(s)), pool = same.length ? same : sessions.filter(has);
    if (!pool.length || !top) return null;
    const all = pool[pool.length-1].exercises.find(e=>e.id===id && maxWeight(e.sets)!=null).sets.filter(s=>s.weight!=null);
    const cnt = {}; all.forEach(s => cnt[s.weight] = (cnt[s.weight]||0)+1);
    const w = Math.max(...all.map(s=>s.weight).filter(x => cnt[x]===Math.max(...Object.values(cnt))));   // working weight = most used
    const sets = all.filter(s=>s.weight===w);
    if (sets.some(s=>s.rir==null)) return { text:"La última vez faltó el RIR, así que no hay sugerencia." };
    const step = weightStep(id), assist = exMeta(id).isAssist;
    const up = assist ? Math.max(0, w-step) : w+step, down = assist ? w+step : Math.max(0, w-step);
    const minRIR = Math.min(...sets.map(s=>s.rir)), avgRIR = sets.reduce((a,s)=>a+s.rir,0)/sets.length;
    const allTop = sets.every(s=>s.reps>=top), belowLo = sets.filter(s=>s.reps<lo).length;
    if (allTop && minRIR>=1) return { weight:up, text:`Todas las series a ${top} reps con RIR ≥1 → ${up} kg.` };
    if (avgRIR>=3)          return { weight:up, text:`RIR medio ${avgRIR.toFixed(1)}, te sobró margen → ${up} kg.` };
    if (belowLo > sets.length/2 && minRIR===0) return { weight:down, text:`La mayoría por debajo de ${lo} reps y al fallo → ${down} kg.` };
    if (allTop)             return { weight:w, text:`Llegaste a ${top} reps pero al fallo → repite ${w} kg buscando RIR 1.` };
    return { weight:w, text:`Mantén ${w} kg y suma reps hasta ${top}.` };
  };

  const submitSet = () => {
    const w = parseFloat(inputW), r = parseInt(inputR)||0;
    if (!r || currentRIR==null || isNaN(w)) return;
    if (setIdx+1 >= DAYS[wDay].exercises.find(e=>e.id===activeExId).sets && (painAny==null || (painAny && painLevel==null))) return;
    const ex = DAYS[wDay].exercises.find(e=>e.id===activeExId);
    const restInfo = setIdx===0 ? null : lastRest;
    const newSet = { weight:w, reps:r, rir:currentRIR,
      skipped: restInfo ? (restInfo.ended!=="auto" && restInfo.actual < restInfo.planned*0.8) : (setIdx===0 ? false : null),
      ...(restInfo ? { rest:restInfo } : {}) };
    const prs = findPRs(ex.id, newSet, curSets);
    if (prs.length) { newSet.pr = prs; setPrFlash(`🏆 PR de ${prs.join(" + ")} en ${ex.name}: ${w} kg × ${r}`); }
    setCurrentRIR(null); setLastRest(null);
    const updSets = [...curSets, newSet];
    const lastSet = setIdx+1 >= ex.sets;
    if (lastSet) {
      const alert = checkProgression(ex.id, updSets);
      if (alert) setProgAlerts(p=>({...p, [ex.id]: alert}));
      const exLog = { id:ex.id, sets:updSets, note:exNote.trim()||undefined,
        pain: painAny ? { any:true, where:painWhere.trim()||undefined, level:painLevel } : { any:false } };
      setPainAny(null); setPainWhere(""); setPainLevel(null);
      const updLogs = [...sessLogs, exLog];
      setSessLogs(updLogs);
      setActiveExId(null); setSetIdx(0); setCurSets([]);
      setExNote("");
      setRest(null);
    } else {
      setCurSets(updSets); setSetIdx(setIdx+1);
      setInputW(String(w)); setInputR("");
      startRest(ex.rest);
    }
  };

  const progressData = id => sessions
    .filter(s=>s.exercises?.some(e=>e.id===id && maxWeight(e.sets)!=null))
    .map(s => {
      const w = Math.max(...s.exercises.filter(e=>e.id===id).map(e=>maxWeight(e.sets) ?? -Infinity));
      return { date:fmtDate(s.date), weight:w };
    });

  // ----- Session editor helpers (edit past sessions + manual entry) -----
  const pad = n => String(n).padStart(2,"0");
  const localDate = iso => { const d=new Date(iso); return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`; };
  const localHM   = iso => { const d=new Date(iso); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
  const emptySet  = () => ({ weight:"", reps:"", rir:"" });
  const routineDraftExercises = day => DAYS[day].exercises.map(e => ({ id:e.id, note:"", sets:[emptySet()] }));
  const openEditor = s => {
    setDraftErr("");
    setDraft({
      id:s.id, isNew:false, day:s.day, date:localDate(s.date), start:localHM(s.date),
      end: s.endTime && !s.durationUnknown ? localHM(s.endTime) : "",
      exercises: (s.exercises||[]).map(e => ({ id:e.id, srcName:e.srcName, note:e.note||"", pain:e.pain, sets:e.sets.map(x => ({ ...x, weight:x.weight??"", reps:x.reps??"", rir:x.rir??"" })) })),
    });
    setView("edit");
  };
  const openManual = () => {
    setDraftErr("");
    const now = new Date();
    setDraft({ id:null, isNew:true, day:1, date:localDate(now.toISOString()), start:"09:00", end:"10:00", exercises:routineDraftExercises(1) });
    setView("edit");
  };
  const saveDraft = () => {
    const d = draft;
    if (!d.date || !d.start) { setDraftErr("Falta la fecha o la hora de inicio."); return; }
    const start = new Date(`${d.date}T${d.start}:00`);
    let end = d.end ? new Date(`${d.date}T${d.end}:00`) : null;
    if (end && end < start) end = new Date(end.getTime()+864e5);   // finished after midnight
    const exercises = d.exercises.map(e => ({
      ...e,
      note: e.note?.trim() || undefined,
      sets: e.sets.filter(x => x.reps!=="" && +x.reps>0).map(x => ({
        ...x, weight: x.weight==="" ? null : +x.weight, reps:+x.reps, rir: x.rir==="" ? null : +x.rir,
        skipped: x.skipped ?? null,
      })),
    })).filter(e => e.sets.length);
    if (!exercises.length) { setDraftErr("Añade al menos una serie con repeticiones."); return; }
    if (d.isNew && exercises.some(e => e.sets.some(x => x.rir==null))) { setDraftErr("Indica el RIR de cada serie."); return; }
    exercises.forEach(e => { if (!e.srcName) delete e.srcName; });
    const base = d.isNew ? { id:Date.now(), warmup:[], manual:true } : sessions.find(s=>s.id===d.id);
    const sess = { ...base, day:d.day, date:start.toISOString(), endTime: end ? end.toISOString() : null,
      duration: end ? Math.round((end-start)/1000) : null, durationUnknown: !end, exercises };
    const next = (d.isNew ? [...sessions, sess] : sessions.map(s => s.id===d.id ? sess : s))
      .sort((a,b) => new Date(a.date)-new Date(b.date));
    save(next);
    // review entries point at exercise positions; drop pending ones for an edited session
    if (!d.isNew) saveReview(review.map(it => it.sessionId===d.id && !it.resolved ? { ...it, resolved:true, stale:true } : it));
    setDraft(null); setView(d.isNew ? "home" : "history");
  };
  const deleteSession = id => {
    if (!window.confirm("¿Borrar esta sesión? No se puede deshacer (salvo con una copia exportada).")) return;
    save(sessions.filter(s=>s.id!==id));
    saveReview(review.filter(it=>it.sessionId!==id));
    setDraft(null); setView("history");
  };

  // ----- Backup / export / import -----
  const download = (blob, name) => { const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download=name; a.click(); };
  const exportJSON = () => {
    download(new Blob([JSON.stringify({ app:"gym-tracker", schema:SCHEMA, exportedAt:new Date().toISOString(), sessions, metrics:bodyMetrics, exercises:exOverrides, review }, null, 1)], {type:"application/json"}), `gym-backup-${localDate(new Date().toISOString())}.json`);
    const t = Date.now(); setLastExport(t); try { localStorage.setItem("gym-last-export", String(t)); } catch(e){}
  };
  const importJSON = async file => {
    try {
      const data = JSON.parse(await file.text());
      const incoming = Array.isArray(data) ? data : data.sessions;
      if (!Array.isArray(incoming)) throw new Error("formato");
      if (!window.confirm(`¿Reemplazar los datos actuales por ${incoming.length} sesiones del archivo? Se guarda una copia de los datos actuales.`)) return;
      localStorage.setItem("gym-backup-before-import", JSON.stringify({ at:new Date().toISOString(), gym:localStorage.getItem("gym"), metrics:localStorage.getItem("gym-metrics"), review:localStorage.getItem("gym-review") }));
      if ((data.schema||1) < SCHEMA) { const r = migrateSessions(incoming); save(r.sessions); saveReview(r.review); }
      else { save(incoming); saveReview(data.review||[]); }
      if (data.metrics) saveMetrics(data.metrics);
      if (data.exercises) saveOverrides(data.exercises);
      window.alert("Datos importados.");
    } catch(e) { window.alert("No se pudo importar el archivo: " + e.message); }
  };
  const exportCSV = () => {
    const rows=[["Fecha","Hora inicio","Hora fin","Día","Ejercicio","Equipo","Serie","Peso (kg, total)","Reps","RIR","Descanso saltado","Descanso (s)","Nota"]];
    sessions.forEach(s=>{ s.exercises?.forEach(ex=>{ ex.sets.forEach((set,i)=>{ rows.push([
      localDate(s.date), fmtHour(s.date), s.endTime&&!s.durationUnknown?fmtHour(s.endTime):"", `Día ${s.day}`, exName(ex.id, ex.srcName),
      EQUIPMENT[exMeta(ex.id).equipment]||"", i+1, set.weight??"no registrado", set.reps, set.rir??"no registrado",
      set.skipped==null?"desconocido":set.skipped?"sí":"no", set.rest?.actual??"", i===0?(ex.note||""):""]); }); }); });
    const csv=rows.map(r=>r.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(",")).join("\n");
    download(new Blob(["﻿"+csv],{type:"text/csv"}), "gym-tracker.csv");
  };
  const pendingReview = review.filter(it=>!it.resolved).length;
  const daysSinceExport = lastExport ? Math.floor((Date.now()-lastExport)/864e5) : null;
  const needBackup = sessions.length > 0 && Date.now() > backupSnooze && (daysSinceExport==null || daysSinceExport >= 7);
  const weighedToday = bodyMetrics.find(m => m.peso && new Date(m.date).toDateString()===new Date().toDateString());
  const weekWeights = bodyMetrics.filter(m => m.peso && Date.now()-new Date(m.date) < 7*864e5).map(m => +m.peso);
  const weekAvg = weekWeights.length ? (weekWeights.reduce((a,b)=>a+b,0)/weekWeights.length).toFixed(1) : null;
  const lastTape = bodyMetrics.filter(m => METRICS.some(x => x.unit==="cm" && m[x.id])).slice(-1)[0];
  const tapeDays = lastTape ? Math.floor((Date.now()-new Date(lastTape.date))/864e5) : null;
  const tapeDue = tapeDays==null || tapeDays >= TAPE_DAYS;
  const logTodayWeight = () => { if (!quickWtVal) return; saveMetrics([...bodyMetrics, { id:Date.now(), date:new Date().toISOString(), peso:quickWtVal }]); setQuickWtVal(""); };
  const snoozeBackup = () => { const t = Date.now()+3*864e5; setBackupSnooze(t); try { localStorage.setItem("gym-backup-snooze", String(t)); } catch(e){} };

  const ex    = (wDay && activeExId) ? DAYS[wDay].exercises.find(e=>e.id===activeExId) : null;
  const total = wDay ? DAYS[wDay].exercises.length : 0;
  const mob   = winW < 768;

  // Desktop top nav (info views only)
  const infoViews = ["home","history","progress","stats","medidas"];
  const desktopNav = !mob && infoViews.includes(view) ? (
    <div style={{background:C.surface, borderBottom:`1px solid ${C.border}`, padding:"0 40px", display:"flex", alignItems:"center", gap:4, position:"sticky", top:0, zIndex:10}}>
      <span style={{fontFamily:"monospace", fontWeight:700, color:C.orange, fontSize:15, marginRight:20, letterSpacing:1}}>AB</span>
      {[["🏠 Inicio","home"],["📋 Historial","history"],["📈 Progreso","progress"],["📊 Estadísticas","stats"],["📏 Medidas","medidas"]].map(([l,v]) => (
        <button key={v} onClick={()=>setView(v)}
          style={{background:"none", border:"none", borderBottom:`2px solid ${view===v?C.orange:"transparent"}`, color:view===v?C.orange:C.muted, padding:"16px 14px 14px", cursor:"pointer", fontSize:13, fontFamily:FONT, fontWeight:view===v?600:400, transition:"color 0.15s"}}>
          {l}
        </button>
      ))}
    </div>
  ) : null;

  // Phone frame wrapper for workout views on desktop
  const phoneWrap = (content) => !mob ? (
    <div style={{background:"transparent", display:"flex", justifyContent:"center", alignItems:"flex-start", minHeight:"100vh", padding:"28px 20px"}}>
      <div style={{width:400, background:"rgba(13,2,33,0.85)", borderRadius:44, overflow:"hidden", border:`3px solid ${C.orange}`, boxShadow:`0 0 24px ${C.orange}aa, 0 0 60px ${C.accent}44, inset 0 0 20px ${C.orange}33`, minHeight:700}}>
        {content}
      </div>
    </div>
  ) : content;

  // Responsive wrappers
  const iW = { maxWidth: mob?520:1140, margin:"0 auto", padding: mob?"20px 16px":"28px 40px" };

  // === WARMUP ===
  if (view === "warmup" && wDay) {
    const items = DAYS[wDay].warmup;
    const allDone = items.every((_,i) => wuChecked.has(i));
    const toggleCheck = i => { const s = new Set(wuChecked); s.has(i)?s.delete(i):s.add(i); setWuChecked(s); };
    const startWuTimer = i => {
      if (wuTimer.current) clearInterval(wuTimer.current);
      setWuTimerIdx(i); setWuTimerLeft(items[i].timer);
      wuTimer.current = setInterval(() => {
        setWuTimerLeft(p => {
          if (p <= 1) {
            clearInterval(wuTimer.current); setWuTimerIdx(null);
            setWuChecked(prev => new Set([...prev, i]));
            return 0;
          }
          return p - 1;
        });
      }, 1000);
    };
    const stopWuTimer = () => { clearInterval(wuTimer.current); setWuTimerIdx(null); setWuTimerLeft(0); };

    return phoneWrap(
      <div style={{fontFamily:FONT,background:C.bg,color:C.text,padding:"16px"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
          <button onClick={()=>{ clearInterval(wuTimer.current); setView("home"); }}
            style={{background:"none",border:"none",color:C.muted,cursor:"pointer",fontSize:13,fontFamily:FONT}}>
            ✕ Salir
          </button>
          <span style={{background:C.orangeDim,color:C.orange,borderRadius:8,padding:"2px 12px",fontSize:13,fontWeight:600}}>DÍA {wDay}</span>
          <span style={{fontSize:13,color:C.muted}}>{wuChecked.size}/{items.length}</span>
        </div>

        <div style={{fontSize:11,color:C.muted,letterSpacing:3,textTransform:"uppercase",marginBottom:14}}>Warmup</div>

        {items.map((item, i) => {
          const checked = wuChecked.has(i);
          const running = wuTimerIdx === i;
          return (
            <div key={i} style={{...card, marginBottom:8, opacity: checked?0.55:1, transition:"opacity 0.2s"}}>
              <div style={{display:"flex",alignItems:"center",gap:12}}>
                <div onClick={()=>toggleCheck(i)} style={{
                  width:22,height:22,borderRadius:6,flexShrink:0,cursor:"pointer",
                  border:`2px solid ${checked?C.green:C.border}`,
                  background:checked?C.green:"transparent",
                  display:"flex",alignItems:"center",justifyContent:"center"
                }}>
                  {checked && <span style={{color:"#000",fontSize:13,fontWeight:700,lineHeight:1}}>✓</span>}
                </div>
                <div style={{flex:1}}>
                  <div style={{fontSize:14,color:checked?C.muted:C.text,textDecoration:checked?"line-through":"none"}}>
                    {item.label}
                  </div>
                  {item.timer && (
                    <div style={{marginTop:6,display:"flex",alignItems:"center",gap:10}}>
                      {running ? (
                        <>
                          <span style={{fontFamily:"monospace",fontSize:16,fontWeight:700,color:C.orange}}>{fmtTime(wuTimerLeft)}</span>
                          <button onClick={stopWuTimer} style={{background:C.surface2,border:`1px solid ${C.border}`,color:C.muted,borderRadius:6,padding:"2px 10px",cursor:"pointer",fontSize:12,fontFamily:FONT}}>Parar</button>
                        </>
                      ) : (
                        <button onClick={()=>startWuTimer(i)} style={{background:"none",border:`1px solid ${C.orange}55`,color:C.orange,borderRadius:6,padding:"3px 12px",cursor:"pointer",fontSize:12,fontFamily:FONT}}>
                          ▶ {fmtTime(item.timer)}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        <button onClick={beginWorkout} style={{
          width:"100%",marginTop:18,
          background: allDone ? C.orange : C.surface,
          border: allDone ? "none" : `1px solid ${C.border}`,
          color: allDone ? "#000" : C.text,
          borderRadius:10,padding:"14px",fontFamily:FONT,fontWeight:700,fontSize:15,cursor:"pointer",transition:"all 0.2s"
        }}>
          {allDone ? "¡Listo! Empezar entrenamiento →" : "Empezar entrenamiento →"}
        </button>
        <div onClick={beginWorkout} style={{textAlign:"center",marginTop:10,fontSize:12,color:C.muted,cursor:"pointer",textDecoration:"underline"}}>
          Saltar warmup
        </div>
      </div>
    );
  }

  // === HOME ===
  if (view === "home") {
    const week = sessions.filter(s=>Date.now()-new Date(s.date).getTime()<7*864e5).length;
    const stats = [["Sesiones totales",sessions.length],["Esta semana",week],["Día 1",sessions.filter(s=>s.day===1).length],["Día 2",sessions.filter(s=>s.day===2).length],["Día 3",sessions.filter(s=>s.day===3).length]];
    return (
      <div style={{fontFamily:FONT,background:C.bg,color:C.text,minHeight:"100vh"}}>
        {desktopNav}
        <div style={iW}>
          {mob && (
            <div style={{marginBottom:24}}>
              <div style={{fontSize:11,color:C.muted,letterSpacing:3,textTransform:"uppercase",marginBottom:4}}>Alonso Arredondo</div>
              <div style={{fontSize:28,fontWeight:700,letterSpacing:-0.5}}>Gym Tracker</div>
            </div>
          )}

          <div style={{display:"grid", gridTemplateColumns: mob?"1fr":"1fr 340px", gap:32, alignItems:"start"}}>
            {/* Left: days */}
            <div>
              <div style={{...card2,marginBottom:14,fontSize:13}}>
                {weighedToday ? (
                  <span>⚖️ Hoy: <b>{weighedToday.peso} kg</b>{weekAvg && <span style={{color:C.muted}}> · media 7 días: <b style={{color:C.accentHi}}>{weekAvg} kg</b> ({weekWeights.length} pesajes)</span>}</span>
                ) : (
                  <div style={{display:"flex",alignItems:"center",gap:8,flexWrap:"wrap"}}>
                    <span style={{flex:"1 1 160px"}}>⚖️ Peso de hoy <span style={{color:C.muted}}>(en ayunas, tras ir al baño){weekAvg && ` · media 7 días ${weekAvg} kg`}</span></span>
                    <input type="number" step="0.1" value={quickWtVal} onChange={e=>setQuickWtVal(e.target.value)} placeholder="kg"
                      style={{width:80,background:C.surface,border:`1px solid ${C.border}`,borderRadius:8,padding:"6px",color:C.text,fontSize:16,fontFamily:"monospace",textAlign:"center",outline:"none"}}/>
                    <button onClick={logTodayWeight} style={{background:C.orange,border:"none",borderRadius:8,padding:"7px 14px",color:"#fff",fontWeight:700,cursor:"pointer",fontFamily:FONT}}>OK</button>
                  </div>
                )}
              </div>
              {tapeDue && (
                <div onClick={()=>setView("medidas")} style={{...card2,marginBottom:14,fontSize:13,cursor:"pointer",border:`1px solid ${C.accent}66`,color:C.accentHi}}>
                  📏 {tapeDays==null ? "Aún no tienes medidas con cinta." : `Última medición con cinta hace ${tapeDays} días.`} Toca medir (cada 4 semanas) →
                </div>
              )}
              {needBackup && (
                <div style={{...card2,marginBottom:14,border:`1px solid ${C.orange}66`,fontSize:13,display:"flex",alignItems:"center",gap:8,flexWrap:"wrap"}}>
                  <span style={{flex:1}}>💾 {daysSinceExport==null ? "Aún no has descargado ninguna copia de seguridad." : `Última copia hace ${daysSinceExport} días.`}</span>
                  <button onClick={exportJSON} style={{...{background:C.surface2,border:`1px solid ${C.border}`,borderRadius:8,padding:"6px 12px",color:C.text,cursor:"pointer",fontSize:12,fontFamily:FONT},background:C.orange,color:"#fff",border:"none"}}>Descargar copia</button>
                  <button onClick={snoozeBackup} style={{background:C.surface2,border:`1px solid ${C.border}`,borderRadius:8,padding:"6px 12px",color:C.text,cursor:"pointer",fontSize:12,fontFamily:FONT}}>Más tarde</button>
                </div>
              )}
              {pendingReview > 0 && (
                <div onClick={()=>setView("review")}
                  style={{...card2,marginBottom:14,cursor:"pointer",border:`1px solid ${C.yellow}66`,color:C.yellow,fontSize:13}}>
                  ⚠ {pendingReview} registros antiguos para revisar (peso de mancuernas / 0 kg) →
                </div>
              )}
              <div style={{fontSize:11,color:C.muted,letterSpacing:3,textTransform:"uppercase",marginBottom:10}}>Empezar entrenamiento</div>
              {[1,2,3].map(day => {
                const ds = sessions.filter(s=>s.day===day), last = ds[ds.length-1];
                return (
                  <div key={day} onClick={()=>startWorkout(day)}
                    style={{...card,marginBottom:10,cursor:"pointer",display:"flex",justifyContent:"space-between",alignItems:"center",transition:"border-color 0.15s"}}
                    onMouseOver={e=>e.currentTarget.style.borderColor=C.orange}
                    onMouseOut={e=>e.currentTarget.style.borderColor=C.border}>
                    <div>
                      <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:4}}>
                        <span style={{background:C.orangeDim,color:C.orange,borderRadius:6,padding:"1px 8px",fontSize:12,fontWeight:600}}>DÍA {day}</span>
                        <span style={{fontSize:13,fontWeight:500}}>{DAYS[day].name}</span>
                      </div>
                      <div style={{fontSize:12,color:C.muted}}>
                        {last ? `${fmtDate(last.date)} · ${fmtHour(last.date)}${last.endTime?" → "+fmtHour(last.endTime):""} · ${fmtDur(last.duration)}` : "Sin sesiones aún"}
                      </div>
                    </div>
                    <div style={{fontSize:12,color:C.muted,textAlign:"right",flexShrink:0,marginLeft:12}}>
                      <div>{DAYS[day].exercises.length} ejercicios</div>
                      {last && <div style={{color:C.green,fontSize:11}}>{ds.length} sesiones</div>}
                    </div>
                  </div>
                );
              })}
              {mob && (
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginTop:20}}>
                  {[["📋 Historial","history"],["📈 Progreso","progress"],["📊 Estadísticas","stats"],["📏 Medidas","medidas"]].map(([l,v]) => (
                    <button key={v} onClick={()=>setView(v)}
                      style={{...card2,border:`1px solid ${C.border}`,cursor:"pointer",color:C.text,fontSize:14,fontFamily:FONT,padding:"14px"}}>
                      {l}
                    </button>
                  ))}
                </div>
              )}
              <div onClick={openManual}
                style={{marginTop:12,padding:"10px 16px",background:"none",border:`1px dashed ${C.border}`,borderRadius:10,cursor:"pointer",textAlign:"center",fontSize:13,color:C.muted}}
                onMouseOver={e=>e.currentTarget.style.borderColor=C.orange}
                onMouseOut={e=>e.currentTarget.style.borderColor=C.border}>
                + Registrar sesión pasada
              </div>
            </div>

            {/* Right: stats panel (desktop only) */}
            {!mob && (
              <div>
                <div style={{fontSize:11,color:C.muted,letterSpacing:3,textTransform:"uppercase",marginBottom:10}}>Resumen</div>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:16}}>
                  {stats.map(([l,v]) => (
                    <div key={l} style={{...card2,textAlign:"center"}}>
                      <div style={{fontSize:22,fontWeight:700,color:C.orange}}>{v}</div>
                      <div style={{fontSize:11,color:C.muted,marginTop:2}}>{l}</div>
                    </div>
                  ))}
                </div>
                {sessions.length > 0 && (
                  <div style={{...card2,marginTop:12}}>
                    <div style={{fontSize:11,color:C.muted,letterSpacing:2,textTransform:"uppercase",marginBottom:10}}>Última sesión</div>
                    {(() => { const last = sessions[sessions.length-1]; return (
                      <>
                        <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:6}}>
                          <span style={{background:C.orangeDim,color:C.orange,borderRadius:6,padding:"1px 8px",fontSize:12,fontWeight:600}}>DÍA {last.day}</span>
                          <span style={{fontSize:13}}>{fmtDate(last.date)}</span>
                        </div>
                        <div style={{fontSize:12,color:C.muted}}>{fmtHour(last.date)}{last.endTime?" → "+fmtHour(last.endTime):""} · {fmtDur(last.duration)}</div>
                        <div style={{fontSize:12,color:C.muted,marginTop:4}}>{last.exercises?.length} ejercicios completados</div>
                      </>
                    ); })()}
                  </div>
                )}
                <div style={{...card2,marginTop:12}}>
                  <div style={{fontSize:11,color:C.muted,letterSpacing:2,textTransform:"uppercase",marginBottom:8}}>⚖️ Peso corporal rápido</div>
                  {quickWt ? (
                    <div style={{display:"flex",gap:8}}>
                      <input type="number" step="0.1" value={quickWtVal} onChange={e=>setQuickWtVal(e.target.value)} placeholder="kg" autoFocus
                        style={{flex:1,background:C.surface,border:`1px solid ${C.border}`,borderRadius:8,padding:"8px",color:C.text,fontSize:18,fontFamily:"monospace",textAlign:"center",outline:"none"}}/>
                      <button onClick={()=>{ if(!quickWtVal) return; const e={id:Date.now(),date:new Date().toISOString(),peso:quickWtVal}; saveMetrics([...bodyMetrics,e]); setQuickWtVal(""); setQuickWt(false); }}
                        style={{background:C.orange,border:"none",borderRadius:8,padding:"8px 14px",color:"#000",fontWeight:700,cursor:"pointer",fontFamily:FONT}}>OK</button>
                      <button onClick={()=>{setQuickWt(false);setQuickWtVal("");}}
                        style={{background:C.surface2,border:`1px solid ${C.border}`,borderRadius:8,padding:"8px 10px",color:C.muted,cursor:"pointer",fontFamily:FONT}}>✕</button>
                    </div>
                  ) : (
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                      <span style={{fontSize:13,color:C.muted}}>
                        {bodyMetrics.filter(m=>m.peso).slice(-1)[0]
                          ? `Último: ${bodyMetrics.filter(m=>m.peso).slice(-1)[0].peso}kg`
                          : "Sin datos aún"}
                      </span>
                      <button onClick={()=>setQuickWt(true)}
                        style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:8,padding:"6px 14px",color:C.text,cursor:"pointer",fontSize:13,fontFamily:FONT}}>
                        + Registrar
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // === WORKOUT ===
  if (view === "workout" && wDay) {
    const completedIds = new Set(sessLogs.map(l=>l.id));
    const allExercises = DAYS[wDay].exercises;

    // -- EXERCISE LIST --
    if (!activeExId) {
      const done2 = completedIds.size;
      return phoneWrap(
        <div style={{fontFamily:FONT,background:C.bg,color:C.text,padding:"16px"}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
            <button onClick={()=>{ if(window.confirm("¿Abandonar la sesión?")){ clearInterval(tickRef.current); setRest(null); clearActive(); setView("home"); }}}
              style={{background:"none",border:"none",color:C.muted,cursor:"pointer",fontSize:13,fontFamily:FONT}}>
              ✕ Salir
            </button>
            <span style={{background:C.orangeDim,color:C.orange,borderRadius:8,padding:"2px 12px",fontSize:13,fontWeight:600}}>DÍA {wDay}</span>
            <span style={{fontSize:13,color:C.muted}}>{done2}/{total} hechos</span>
          </div>

          <div style={{height:3,background:C.surface2,borderRadius:2,marginBottom:12,overflow:"hidden"}}>
            <div style={{height:"100%",width:`${(done2/total)*100}%`,background:C.orange,transition:"width 0.4s ease",borderRadius:2}}/>
          </div>

          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16,padding:"8px 12px",background:C.surface2,borderRadius:8}}>
            <span style={{fontSize:12,color:C.muted}}>🕐 Inicio: <span style={{color:C.text,fontWeight:500}}>{wStart ? fmtHour(new Date(wStart).toISOString()) : "--:--"}</span></span>
            <span style={{fontSize:12,color:C.orange,fontFamily:"monospace",fontWeight:600}}>{wStart ? fmtDur(Math.round((Date.now()-wStart)/1000)) : "0min"}</span>
          </div>

          <div style={{fontSize:11,color:C.muted,letterSpacing:3,textTransform:"uppercase",marginBottom:10}}>Elige ejercicio</div>

          {prFlash && <div style={{background:C.yellow+"22",border:`1px solid ${C.yellow}55`,borderRadius:8,padding:"8px 12px",marginBottom:12,fontSize:13,color:C.yellowHi}}>{prFlash}</div>}
          {Object.entries(progAlerts).length > 0 && (
            <div style={{marginBottom:12}}>
              {Object.entries(progAlerts).map(([id,next]) => (
                <div key={id} style={{background:C.greenDim+"55",border:`1px solid ${C.green}44`,borderRadius:8,padding:"8px 12px",marginBottom:6,fontSize:13,color:C.green}}>
                  🔥 <strong>{DAYS[wDay].exercises.find(e=>e.id===id)?.name}</strong> — listo para subir a <strong>{next}</strong>
                </div>
              ))}
            </div>
          )}

          {allExercises.map(exercise => {
            const done = completedIds.has(exercise.id);
            const log = sessLogs.find(l=>l.id===exercise.id);
            const maxW = log ? maxWeight(log.sets) : null;
            return (
              <div key={exercise.id} onClick={()=>!done && selectExercise(exercise.id)}
                style={{...card, marginBottom:8, cursor:done?"default":"pointer",
                  opacity:done?0.5:1,
                  border:`1px solid ${done?C.green+"44":C.border}`,
                  transition:"border-color 0.15s, opacity 0.2s"
                }}
                onMouseOver={e=>{ if(!done) e.currentTarget.style.borderColor=C.orange; }}
                onMouseOut={e=>{ if(!done) e.currentTarget.style.borderColor=C.border; }}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                  <div style={{display:"flex",alignItems:"center",gap:10}}>
                    <div style={{width:20,height:20,borderRadius:5,flexShrink:0,
                      border:`2px solid ${done?C.green:C.border}`,
                      background:done?C.green:"transparent",
                      display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:700,color:"#000"
                    }}>{done?"✓":""}</div>
                    <div>
                      <div style={{fontSize:14,fontWeight:500,textDecoration:done?"line-through":"none",color:done?C.muted:C.text}}>{exercise.name}{eqChip(exercise.id)}</div>
                      <div style={{fontSize:12,color:C.muted}}>{exercise.sets} series × {exercise.reps}</div>
                    </div>
                  </div>
                  {done && maxW!=null
                    ? <span style={{fontFamily:"monospace",fontSize:14,color:C.green,fontWeight:600}}>{maxW}kg</span>
                    : <span style={{fontSize:18,color:C.muted}}>→</span>
                  }
                </div>
              </div>
            );
          })}

          {sessLogs.length > 0 && (
            <button onClick={()=>finishSession(sessLogs)}
              style={{width:"100%",marginTop:16,background:C.orange,border:"none",borderRadius:10,padding:"14px",color:"#000",fontFamily:FONT,fontWeight:700,fontSize:15,cursor:"pointer"}}>
              🏁 Finalizar sesión ({done2}/{total} ejercicios)
            </button>
          )}
        </div>
      );
    }

    // -- ACTIVE EXERCISE --
    if (ex) {
      const R=44, Circ=2*Math.PI*R;
      const dashOff = rest ? Circ*(1-restLeft/rest.planned) : 0;
      const painOk = setIdx+1 < ex.sets || painAny===false || (painAny===true && painLevel!=null);
      const ok = inputW!=="" && inputR && currentRIR!=null && painOk;
      return phoneWrap(
        <div style={{fontFamily:FONT,background:C.bg,color:C.text,padding:"16px"}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
            <button onClick={skipExercise}
              style={{background:"none",border:"none",color:C.muted,cursor:"pointer",fontSize:13,fontFamily:FONT}}>
              ← Lista
            </button>
            <span style={{background:C.orangeDim,color:C.orange,borderRadius:8,padding:"2px 12px",fontSize:13,fontWeight:600}}>DÍA {wDay}</span>
            <span style={{fontSize:13,color:C.muted}}>{completedIds.size}/{total}</span>
          </div>

          <div style={{height:3,background:C.surface2,borderRadius:2,marginBottom:18,overflow:"hidden"}}>
            <div style={{height:"100%",width:`${(completedIds.size/total)*100}%`,background:C.orange,transition:"width 0.4s ease",borderRadius:2}}/>
          </div>

          {rest && (
            <div style={{...card,textAlign:"center",padding:"28px 0",marginBottom:14}}>
              <div style={{fontSize:11,color:C.muted,letterSpacing:3,textTransform:"uppercase",marginBottom:12}}>Descanso</div>
              <svg width={100} height={100} style={{display:"block",margin:"0 auto 14px"}}>
                <circle cx={50} cy={50} r={R} fill="none" stroke={C.surface2} strokeWidth={6}/>
                <circle cx={50} cy={50} r={R} fill="none" stroke={C.orange} strokeWidth={6}
                  strokeDasharray={Circ} strokeDashoffset={dashOff}
                  strokeLinecap="round" transform="rotate(-90 50 50)"
                  style={{transition:"stroke-dashoffset 1s linear"}}/>
                <text x={50} y={56} textAnchor="middle" fill={C.text} fontSize={20} fontWeight={700} fontFamily="monospace">{fmtTime(restLeft)}</text>
              </svg>
              <div style={{fontSize:13,color:C.muted,marginBottom:10}}>Siguiente: serie {setIdx+1} de {ex.sets} · termina {fmtHour(new Date(rest.endAt).toISOString())}</div>
              <div style={{display:"flex",gap:8,justifyContent:"center",marginBottom:10}}>
                {[30,60].map(s => (
                  <button key={s} onClick={()=>addRestTime(s)}
                    style={{background:C.surface2,border:`1px solid ${C.border}`,color:C.orange,borderRadius:8,padding:"4px 14px",cursor:"pointer",fontSize:13,fontFamily:FONT,fontWeight:600}}>
                    +{fmtTime(s)}
                  </button>
                ))}
              </div>
              <div style={{display:"flex",gap:8,justifyContent:"center"}}>
                <button onClick={()=>endRest("done")}
                  style={{background:C.greenDim,border:`1px solid ${C.green}44`,color:C.green,borderRadius:8,padding:"6px 16px",cursor:"pointer",fontSize:13,fontFamily:FONT,fontWeight:600}}>
                  ✓ Ya descansé
                </button>
                <button onClick={()=>endRest("skip")}
                  style={{background:C.surface2,border:`1px solid ${C.border}`,color:C.muted,borderRadius:8,padding:"6px 16px",cursor:"pointer",fontSize:13,fontFamily:FONT}}>
                  Saltar
                </button>
              </div>
            </div>
          )}

          <div style={{...card,marginBottom:10}}>
            <div style={{fontSize:20,fontWeight:700,marginBottom:6}}>{ex.name}{eqChip(ex.id)}</div>
            <div style={{display:"flex",flexWrap:"wrap",gap:"4px 16px",fontSize:13,color:C.muted,marginBottom:ex.note?8:0}}>
              <span>🎯 {ex.sets} series × {ex.reps}</span>
              <span>⏱ {fmtTime(ex.rest)} descanso</span>
            </div>
            {ex.note && <div style={{fontSize:12,color:C.yellow,marginBottom:6}}>💡 {ex.note}</div>}
            <div style={{display:"flex",gap:16,fontSize:12,marginTop:6,marginBottom:6}}>
              <span style={{color:C.muted}}>Prox: <span style={{color:C.green,fontWeight:600}}>{ex.next}</span></span>
              <span style={{color:C.muted}}>4 sem: <span style={{color:C.yellow,fontWeight:600}}>{ex.w4}</span></span>
            </div>
            {(() => { const sg = suggestNext(wDay, ex.id); if (!sg) return null; return (
              <div style={{fontSize:12,color:C.accentHi,background:C.accentDim+"66",borderRadius:8,padding:"6px 10px",margin:"6px 0",display:"flex",justifyContent:"space-between",alignItems:"center",gap:8}}>
                <span>💡 {sg.text}</span>
                {sg.weight!=null && setIdx===0 && String(sg.weight)!==inputW &&
                  <button onClick={()=>setInputW(String(sg.weight))} style={{...{background:C.surface2,border:`1px solid ${C.border}`,borderRadius:8,padding:"6px 12px",color:C.text,cursor:"pointer",fontSize:12,fontFamily:FONT},padding:"3px 10px"}}>Usar</button>}
              </div>); })()}
            {(() => {
              const prev = sessions.filter(s=>s.day===wDay && s.exercises?.some(e=>e.id===activeExId));
              if (!prev.length) return null;
              const prevEx = prev[prev.length-1].exercises.find(e=>e.id===activeExId);
              if (!prevEx?.sets?.length) return null;
              return (
                <div style={{borderTop:`1px solid ${C.border}`,paddingTop:8,marginTop:4}}>
                  <div style={{fontSize:11,color:C.muted,letterSpacing:1,textTransform:"uppercase",marginBottom:4}}>Última vez ({fmtDate(prev[prev.length-1].date)})</div>
                  <div style={{display:"flex",flexWrap:"wrap",gap:5}}>
                    {prevEx.sets.map((s,i) => (
                      <span key={i} style={{background:C.surface2,border:`1px solid ${C.border}`,borderRadius:6,padding:"2px 9px",fontSize:12,fontFamily:"monospace",color:C.muted}}>
                        {s.weight??"—"}×{s.reps}{rirLabel(s.rir)}
                      </span>
                    ))}
                    {prevEx.note && <span style={{fontSize:11,color:C.yellow,alignSelf:"center"}}>"{prevEx.note}"</span>}
                  </div>
                </div>
              );
            })()}
          </div>

          {/* RIR */}
          <div style={{...card2,marginBottom:10}}>
            <div style={{fontSize:11,color:C.muted,textTransform:"uppercase",letterSpacing:2,marginBottom:8}}>
              RIR — reps en recámara{currentRIR!=null && <span style={{color:C.accentHi,marginLeft:8}}>({currentRIR} seleccionado)</span>}
            </div>
            <div style={{display:"flex",gap:6}}>
              {[0,1,2,3,4].map(r => (
                <button key={r} onClick={()=>setCurrentRIR(currentRIR===r?null:r)}
                  style={{flex:1,padding:"10px 0",background:currentRIR===r?C.orange:C.surface,border:`2px solid ${currentRIR===r?C.orange:C.border}`,borderRadius:10,color:currentRIR===r?"#fff":C.muted,fontFamily:FONT,fontWeight:700,fontSize:18,cursor:"pointer",transition:"all 0.15s",boxShadow:currentRIR===r?`0 0 12px ${C.orange}66`:"none"}}>
                  {r}
                </button>
              ))}
            </div>
          </div>

          {prFlash && <div style={{background:C.yellow+"22",border:`1px solid ${C.yellow}55`,borderRadius:8,padding:"8px 12px",marginBottom:10,fontSize:13,color:C.yellowHi}}>{prFlash}</div>}
          {curSets.length > 0 && (
            <div style={{...card2,marginBottom:10}}>
              <div style={{fontSize:11,color:C.muted,letterSpacing:2,textTransform:"uppercase",marginBottom:8}}>Series completadas</div>
              {curSets.map((s,i) => (
                <div key={i} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"4px 0",borderBottom:i<curSets.length-1?`1px solid ${C.border}`:"none"}}>
                  <span style={{fontSize:13,color:C.muted}}>Serie {i+1}</span>
                  <span style={{fontFamily:"monospace",fontSize:15,fontWeight:600}}>
                    {s.weight}<span style={{fontSize:12,color:C.muted}}>kg</span> × {s.reps}<span style={{fontSize:12,color:C.muted}}>r</span>
                  </span>
                  <span style={{fontSize:12,color:C.muted,fontFamily:"monospace"}}>RIR{s.rir}{s.pr?" 🏆":""}</span>
                  {s.skipped ? <span style={{fontSize:11,color:C.red}}>desc. corto{s.rest?` ${fmtTime(s.rest.actual)}`:""}</span> : <span style={{color:C.green,fontSize:14}}>✓</span>}
                </div>
              ))}
            </div>
          )}

          {!rest && (
            <div style={{...card,border:`1px solid ${C.orange}55`}}>
              <div style={{fontSize:12,color:C.orange,fontWeight:700,letterSpacing:2,textTransform:"uppercase",marginBottom:14}}>
                Serie {setIdx+1} de {ex.sets}
              </div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:12}}>
                {[["Peso (kg)",inputW,setInputW,"0.5"],["Reps",inputR,setInputR,"1"]].map(([lbl,val,set,step]) => (
                  <div key={lbl}>
                    <div style={{fontSize:11,color:C.muted,textTransform:"uppercase",letterSpacing:2,marginBottom:6}}>{lbl}</div>
                    <input type="number" step={step} value={val} onChange={e=>set(e.target.value)} placeholder="0"
                      style={{width:"100%",background:C.surface2,border:`1px solid ${C.border}`,borderRadius:8,padding:"12px",color:C.text,fontSize:24,fontFamily:"monospace",fontWeight:700,textAlign:"center",outline:"none",boxSizing:"border-box"}}/>
                  </div>
                ))}
              </div>
              {setIdx+1 === ex.sets && (
                <div style={{marginBottom:12}}>
                  <div style={{fontSize:11,color:C.muted,textTransform:"uppercase",letterSpacing:2,marginBottom:6}}>Nota del ejercicio (opcional)</div>
                  <input type="text" value={exNote} onChange={e=>setExNote(e.target.value)} placeholder="PR, técnica, dolor, etc."
                    style={{width:"100%",background:C.surface2,border:`1px solid ${C.border}`,borderRadius:8,padding:"10px",color:C.text,fontSize:14,fontFamily:FONT,outline:"none",boxSizing:"border-box"}}/>
                </div>
              )}
              {setIdx+1 === ex.sets && (
                <div style={{marginBottom:12}}>
                  <div style={{fontSize:11,color:C.muted,textTransform:"uppercase",letterSpacing:2,marginBottom:6}}>¿Algún dolor en este ejercicio?</div>
                  <div style={{display:"flex",gap:8,marginBottom:painAny?8:0}}>
                    {[[false,"No"],[true,"Sí"]].map(([v,l]) => (
                      <button key={l} onClick={()=>{ setPainAny(v); if(!v){ setPainWhere(""); setPainLevel(null); } }}
                        style={{flex:1,padding:"8px 0",background:painAny===v?(v?C.red:C.green):C.surface2,border:`1px solid ${painAny===v?(v?C.red:C.green):C.border}`,borderRadius:8,color:painAny===v?"#fff":C.muted,fontFamily:FONT,fontWeight:600,cursor:"pointer"}}>{l}</button>
                    ))}
                  </div>
                  {painAny && (
                    <>
                      <input type="text" value={painWhere} onChange={e=>setPainWhere(e.target.value)} placeholder="¿Dónde? (muñeca izquierda, hombro…)"
                        style={{width:"100%",background:C.surface2,border:`1px solid ${C.border}`,borderRadius:8,padding:"10px",color:C.text,fontSize:14,fontFamily:FONT,outline:"none",boxSizing:"border-box",marginBottom:8}}/>
                      <div style={{fontSize:11,color:C.muted,marginBottom:4}}>¿Cuánto? (1 = leve, 10 = muy fuerte)</div>
                      <div style={{display:"grid",gridTemplateColumns:"repeat(10,1fr)",gap:4}}>
                        {[1,2,3,4,5,6,7,8,9,10].map(n => (
                          <button key={n} onClick={()=>setPainLevel(n)}
                            style={{padding:"6px 0",background:painLevel===n?C.red:C.surface2,border:`1px solid ${painLevel===n?C.red:C.border}`,borderRadius:6,color:painLevel===n?"#fff":C.muted,fontFamily:"monospace",fontWeight:700,cursor:"pointer"}}>{n}</button>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              )}
              {lastRest && lastRest.ended!=="auto" && lastRest.actual < lastRest.planned*0.8 &&
                <div style={{fontSize:12,color:C.red,background:C.redDim,borderRadius:6,padding:"5px 10px",marginBottom:10}}>⚠ Descanso corto: {fmtTime(lastRest.actual)} de {fmtTime(lastRest.planned)}</div>}
              {currentRIR==null && inputR && <div style={{fontSize:12,color:C.yellow,marginBottom:10}}>Elige el RIR para guardar la serie</div>}
              <button onClick={submitSet} disabled={!ok}
                style={{width:"100%",background:ok?C.orange:C.surface2,border:"none",borderRadius:10,padding:"14px",color:ok?"#fff":C.muted,fontFamily:FONT,fontWeight:700,fontSize:15,cursor:ok?"pointer":"not-allowed",transition:"all 0.15s",marginBottom:8}}>
                {setIdx+1<ex.sets ? "Completar serie →" : "Fin ejercicio ✓"}
              </button>
              <button onClick={skipExercise}
                style={{width:"100%",background:"none",border:`1px solid ${C.border}`,borderRadius:10,padding:"10px",color:C.muted,fontFamily:FONT,fontSize:13,cursor:"pointer",marginBottom:8}}>
              Saltar ejercicio (máquina ocupada)
              </button>
            </div>
          )}
        </div>
      );
    }
  }

  // === DONE ===
  if (view === "done" && done) {
    return phoneWrap(
      <div style={{fontFamily:FONT,background:C.bg,color:C.text,padding:"32px 16px",textAlign:"center"}}>
        <div style={{fontSize:52,marginBottom:8}}>🏆</div>
        <div style={{fontSize:28,fontWeight:700,color:C.green,marginBottom:4}}>¡Sesión completada!</div>
        <div style={{color:C.muted,marginBottom:28}}>
          <div style={{fontSize:14}}>{fmtDate(done.date)} · {fmtDur(done.duration)}</div>
          <div style={{fontSize:13,marginTop:4}}>
            🕐 {fmtHour(done.date)} → {done.endTime ? fmtHour(done.endTime) : "—"}
          </div>
        </div>
        <div style={{...card,textAlign:"left",marginBottom:24}}>
          {done.exercises.map((ex,i) => {
            const maxW = maxWeight(ex.sets);
            const totalR = ex.sets.reduce((a,s)=>a+s.reps,0);
            const allGood = ex.sets.every(s=>!s.skipped);
            return (
              <div key={i} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"10px 0",borderBottom:i<done.exercises.length-1?`1px solid ${C.border}`:"none"}}>
                <div>
                  <div style={{fontSize:14}}>{exName(ex.id, ex.srcName)}{eqChip(ex.id)}</div>
                  <div style={{fontSize:12,color:C.muted}}>{ex.sets.length} series · {totalR} reps totales</div>
                  {ex.sets.some(s=>s.pr) && <div style={{fontSize:12,color:C.yellow}}>🏆 PR: {[...new Set(ex.sets.flatMap(s=>s.pr||[]))].join(", ")}</div>}
                  {ex.pain?.any && <div style={{fontSize:12,color:C.red}}>🩹 Dolor {ex.pain.level}/10{ex.pain.where?` · ${ex.pain.where}`:""}</div>}
                </div>
                <div style={{display:"flex",alignItems:"center",gap:8}}>
                  <span style={{fontFamily:"monospace",fontSize:17,fontWeight:700}}>{maxW??"—"}<span style={{fontSize:12,color:C.muted}}>kg</span></span>
                  {allGood && <span style={{color:C.green,fontSize:14}} title="Descansos respetados">✓</span>}
                </div>
              </div>
            );
          })}
        </div>
        <button onClick={()=>setView("home")}
          style={{background:C.orange,border:"none",borderRadius:12,padding:"14px 40px",color:"#000",fontFamily:FONT,fontWeight:700,fontSize:16,cursor:"pointer"}}>
          Volver al inicio
        </button>
      </div>
    );
  }

  // === HISTORY ===
  if (view === "history") {
    const sorted = [...sessions].reverse();
    const hBtn = {background:C.surface2,border:`1px solid ${C.border}`,borderRadius:8,padding:"6px 12px",color:C.muted,cursor:"pointer",fontSize:12,fontFamily:FONT};
    return (
      <div style={{fontFamily:FONT,background:C.bg,color:C.text,minHeight:"100vh"}}>
        {desktopNav}
        <div style={iW}>
        <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:24,flexWrap:"wrap"}}>
          <button onClick={()=>setView("home")} style={{background:"none",border:"none",color:C.muted,cursor:"pointer",fontSize:mob?20:0,fontFamily:FONT,display:mob?"block":"none"}}>←</button>
          <div style={{fontSize:22,fontWeight:700,flex:1}}>Historial</div>
          {pendingReview > 0 && <button onClick={()=>setView("review")} style={{...hBtn,color:C.yellow,borderColor:C.yellow+"66"}}>⚠ Revisar ({pendingReview})</button>}
          {sessions.length > 0 && <button onClick={exportCSV} style={hBtn}>⬇ CSV</button>}
          <button onClick={exportJSON} style={hBtn} title="Copia completa para guardar o mover a otro dispositivo">⬇ Copia JSON</button>
          <button onClick={()=>importRef.current?.click()} style={hBtn}>⬆ Importar JSON</button>
          <input ref={importRef} type="file" accept="application/json,.json" style={{display:"none"}}
            onChange={e=>{ const f=e.target.files?.[0]; if(f) importJSON(f); e.target.value=""; }}/>
        </div>
        <div style={{display:"grid", gridTemplateColumns: mob?"1fr":"1fr 1fr", gap:12}}>
        {sorted.length===0
          ? <div style={{color:C.muted,textAlign:"center",marginTop:60,gridColumn:"1/-1"}}>Aún no hay sesiones registradas</div>
          : sorted.map(s => (
            <div key={s.id} style={{...card,marginBottom:10,overflow:"hidden",padding:0}}>
              <div onClick={()=>setExpanded(expanded===s.id?null:s.id)}
                style={{padding:"14px 18px",cursor:"pointer",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                <div style={{display:"flex",alignItems:"center",gap:10}}>
                  <span style={{background:C.orangeDim,color:C.orange,borderRadius:6,padding:"1px 8px",fontSize:12,fontWeight:600}}>DÍA {s.day}</span>
                  <div>
                    <div style={{fontSize:14}}>{fmtDateY(s.date)}</div>
                    <div style={{fontSize:11,color:C.muted}}>{fmtHour(s.date)}{s.endTime && !s.durationUnknown ? ` → ${fmtHour(s.endTime)}` : ""}</div>
                  </div>
                </div>
                <div style={{display:"flex",alignItems:"center",gap:10}}>
                  <span style={{fontSize:12,color:s.durationUnknown?C.yellow:C.muted}}>{fmtDur(s.durationUnknown?null:s.duration)}</span>
                  <span style={{color:C.muted}}>{expanded===s.id?"▲":"▼"}</span>
                </div>
              </div>
              {expanded===s.id && (
                <div style={{borderTop:`1px solid ${C.border}`,padding:"12px 18px",background:C.surface2}}>
                  {s.warmup?.length > 0 && (
                    <div style={{marginBottom:14}}>
                      <div style={{fontSize:11,color:C.muted,letterSpacing:2,textTransform:"uppercase",marginBottom:8}}>Warmup</div>
                      <div style={{display:"flex",flexWrap:"wrap",gap:5}}>
                        {s.warmup.map((w,i) => (
                          <span key={i} style={{fontSize:12,borderRadius:6,padding:"2px 9px",border:`1px solid ${w.done?C.green+"55":C.border}`,color:w.done?C.green:C.muted,background:w.done?C.greenDim+"33":C.surface}}>
                            {w.done?"✓ ":""}{w.label}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {s.exercises?.map((ex,i) => {
                    const maxW = maxWeight(ex.sets);
                    return (
                      <div key={i} style={{marginBottom:12}}>
                        <div style={{fontSize:13,fontWeight:600,marginBottom:5}}>{exName(ex.id, ex.srcName)}{eqChip(ex.id)}</div>
                        <div style={{display:"flex",flexWrap:"wrap",gap:5,alignItems:"center"}}>
                          {ex.sets.map((set,j) => (
                            <span key={j} title={set.rest?`Descanso ${fmtTime(set.rest.actual)} de ${fmtTime(set.rest.planned)}`:""} style={{
                              background:set.skipped?C.redDim:C.surface,
                              border:`1px solid ${set.skipped?"#7f1d1d":C.border}`,
                              borderRadius:6,padding:"2px 9px",fontSize:12,fontFamily:"monospace",
                              color:set.skipped?C.red:C.text
                            }}>
                              {set.weight??"—"}×{set.reps}{set.rir!=null?` RIR${set.rir}`:<span style={{color:C.muted}}> RIR n/r</span>}{set.pr?" 🏆":""}
                            </span>
                          ))}
                          {maxW!=null && <span style={{fontSize:11,color:C.green,fontWeight:600}}>max {maxW}kg</span>}
                        </div>
                        {ex.note && <div style={{fontSize:11,color:C.yellow,marginTop:4}}>💬 {ex.note}</div>}
                        {ex.pain?.any && <div style={{fontSize:11,color:C.red,marginTop:4}}>🩹 Dolor {ex.pain.level}/10{ex.pain.where?` · ${ex.pain.where}`:""}</div>}
                      </div>
                    );
                  })}
                  <div style={{fontSize:11,color:C.muted,marginBottom:10}}>“—” = peso no registrado · “RIR n/r” = RIR no registrado</div>
                  <button onClick={()=>openEditor(s)}
                    style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:8,padding:"6px 14px",color:C.text,cursor:"pointer",fontSize:13,fontFamily:FONT}}>
                    ✏️ Editar sesión
                  </button>
                </div>
              )}
            </div>
          ))
        }
        </div>{/* end grid */}
        </div>{/* end iW */}
      </div>
    );
  }

  // === PROGRESS ===
  if (view === "progress") {
    const data = progressData(selEx);
    const exInfo = { ...routineDef(selEx), ...exMeta(selEx) };
    const seen = new Set();
    const firstW = data.length ? data[0].weight : null;
    const lastW  = data.length ? data[data.length-1].weight : null;
    const change = firstW && lastW && firstW!==0 ? ((lastW-firstW)/firstW*100).toFixed(1) : null;
    const up = parseFloat(change) >= 0;

    return (
      <div style={{fontFamily:FONT,background:C.bg,color:C.text,minHeight:"100vh"}}>
        {desktopNav}
        <div style={iW}>
        <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:24}}>
          <button onClick={()=>setView("home")} style={{background:"none",border:"none",color:C.muted,cursor:"pointer",fontSize:mob?20:0,fontFamily:FONT,display:mob?"block":"none"}}>←</button>
          <div style={{fontSize:22,fontWeight:700}}>Progreso</div>
        </div>

        <select value={selEx} onChange={e=>setSelEx(e.target.value)}
          style={{width:"100%",background:C.surface,border:`1px solid ${C.border}`,borderRadius:10,padding:"11px 14px",color:C.text,fontSize:13,fontFamily:FONT,marginBottom:20,outline:"none",cursor:"pointer",boxSizing:"border-box"}}>
          {Object.entries(DAYS).map(([day,d]) => (
            <optgroup key={day} label={`Día ${day} — ${d.name}`}>
              {d.exercises.filter(e => !seen.has(e.id) && seen.add(e.id)).map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
            </optgroup>
          ))}
          <optgroup label="Archivados (fuera de la rutina)">
            {Object.keys(EXERCISES).filter(id=>!ROUTINE_IDS.has(id)).map(id => <option key={id} value={id}>{EXERCISES[id].name}</option>)}
          </optgroup>
        </select>

        <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:16,fontSize:13,color:C.muted}}>
          Equipo:
          <select value={exInfo.equipment||""} onChange={e=>saveOverrides({ ...exOverrides, [selEx]: { ...(exOverrides[selEx]||{}), equipment:e.target.value||undefined } })}
            style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:8,padding:"6px 10px",color:C.text,fontSize:13,fontFamily:FONT,outline:"none"}}>
            <option value="">—</option>
            {Object.entries(EQUIPMENT).map(([k,v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          {!ROUTINE_IDS.has(selEx) && <span style={{color:C.yellow}}>Archivado: no está en la rutina, el historial se conserva.</span>}
        </div>

        {exInfo?.isAssist && (
          <div style={{fontSize:12,color:C.yellow,background:"#422006",borderRadius:8,padding:"6px 12px",marginBottom:14}}>
            💡 Ejercicio asistido — menor peso = mayor fuerza
          </div>
        )}

        {data.length >= 2 ? (
          <>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8,marginBottom:18}}>
              {[["Inicio",`${firstW}kg`,C.muted],["Actual",`${lastW}kg`,C.green],["Cambio",change?`${up?"+":""}${change}%`:"—",up?C.green:C.red]].map(([l,v,col]) => (
                <div key={l} style={{...card2,textAlign:"center"}}>
                  <div style={{fontSize:20,fontWeight:700,color:col,fontVariantNumeric:"tabular-nums"}}>{v}</div>
                  <div style={{fontSize:11,color:C.muted,marginTop:2}}>{l}</div>
                </div>
              ))}
            </div>
            <div style={{...card,padding:"16px 6px 8px",marginBottom:12}}>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={data} margin={{top:5,right:10,left:-22,bottom:5}}>
                  <XAxis dataKey="date" tick={{fontSize:11,fill:C.muted}} axisLine={false} tickLine={false}/>
                  <YAxis tick={{fontSize:11,fill:C.muted,fontFamily:"monospace"}} axisLine={false} tickLine={false} domain={["auto","auto"]}/>
                  <Tooltip contentStyle={{background:C.surface2,border:`1px solid ${C.border}`,borderRadius:8,fontSize:13,color:C.text}} formatter={v=>[`${v}kg`,"Peso máx"]}/>
                  <Line type="monotone" dataKey="weight" stroke={C.orange} strokeWidth={2.5} dot={{fill:C.orange,r:4,strokeWidth:0}} activeDot={{r:6,strokeWidth:0}}/>
                </LineChart>
              </ResponsiveContainer>
            </div>
            {exInfo.next && (
              <div style={{...card2,fontSize:13}}>
                <span style={{color:C.muted}}>Objetivo próximo: </span><span style={{color:C.green,fontWeight:600}}>{exInfo.next}</span>
                <span style={{color:C.muted,marginLeft:16}}>4 semanas: </span><span style={{color:C.yellow,fontWeight:600}}>{exInfo.w4}</span>
              </div>
            )}
          </>
        ) : (
          <div style={{textAlign:"center",padding:"60px 20px",color:C.muted}}>
            <div style={{fontSize:40,marginBottom:12}}>📊</div>
            <div style={{fontSize:14}}>{data.length===0?"Sin datos para este ejercicio aún":"Necesitas al menos 2 sesiones para ver la tendencia"}</div>
          </div>
        )}
        </div>{/* end iW */}
      </div>
    );
  }

  // === STATS ===
  if (view === "stats") {
    // Racha
    const days = [...new Set(sessions.map(s=>s.date.slice(0,10)))].sort();
    let curStreak = 0, maxStreak = 0;
    if (days.length) {
      const today = new Date().toISOString().slice(0,10);
      const yesterday = new Date(Date.now()-864e5).toISOString().slice(0,10);
      const last = days[days.length-1];
      if (last === today || last === yesterday) {
        let streak = 1;
        for (let i=days.length-1; i>0; i--) {
          if ((new Date(days[i])-new Date(days[i-1]))/864e5 === 1) streak++;
          else break;
        }
        curStreak = streak;
      }
      let streak = 1;
      for (let i=1; i<days.length; i++) {
        if ((new Date(days[i])-new Date(days[i-1]))/864e5 === 1) { streak++; maxStreak = Math.max(maxStreak,streak); }
        else streak = 1;
      }
      maxStreak = Math.max(maxStreak, days.length===1?1:streak);
    }

    // Distribución por día
    const dist = {1:0,2:0,3:0};
    sessions.forEach(s=>{ if(dist[s.day]!==undefined) dist[s.day]++; });
    const distMax = Math.max(...Object.values(dist), 1);

    // Volumen semanal (series × reps × peso)
    const weekVol = {};
    sessions.forEach(s => {
      const d = new Date(s.date);
      const dow = d.getDay();
      const diff = d.getDate() - dow + (dow===0?-6:1);
      const ws = new Date(new Date(s.date).setDate(diff)).toISOString().slice(0,10);
      const vol = s.exercises?.reduce((a,ex)=>a+ex.sets.reduce((b,set)=>b+(set.weight??0)*set.reps,0),0)||0;
      weekVol[ws] = (weekVol[ws]||0) + vol;
    });
    const volData = Object.entries(weekVol).sort(([a],[b])=>a.localeCompare(b)).slice(-8)
      .map(([w,vol])=>({ week: fmtDate(w+"T12:00:00"), vol: Math.round(vol) }));

    return (
      <div style={{fontFamily:FONT,background:C.bg,color:C.text,minHeight:"100vh"}}>
        {desktopNav}
        <div style={iW}>
        <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:24}}>
          <button onClick={()=>setView("home")} style={{background:"none",border:"none",color:C.muted,cursor:"pointer",fontSize:mob?20:0,fontFamily:FONT,display:mob?"block":"none"}}>←</button>
          <div style={{fontSize:22,fontWeight:700}}>Estadísticas</div>
        </div>

        {/* Racha */}
        <div style={{fontSize:11,color:C.muted,letterSpacing:3,textTransform:"uppercase",marginBottom:10}}>Racha</div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:20}}>
          {[["Racha actual",curStreak,"días",C.orange],["Racha máxima",maxStreak,"días",C.yellow]].map(([l,v,u,col])=>(
            <div key={l} style={{...card,textAlign:"center"}}>
              <div style={{fontSize:36,fontWeight:700,color:col}}>{v}</div>
              <div style={{fontSize:12,color:C.muted}}>{u}</div>
              <div style={{fontSize:11,color:C.muted,marginTop:2}}>{l}</div>
            </div>
          ))}
        </div>

        {/* Distribución */}
        <div style={{fontSize:11,color:C.muted,letterSpacing:3,textTransform:"uppercase",marginBottom:10}}>Sesiones por día</div>
        <div style={{...card,marginBottom:20}}>
          {[1,2,3].map(day=>(
            <div key={day} style={{marginBottom:day<3?12:0}}>
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:5}}>
                <span style={{fontSize:13}}>Día {day} — {DAYS[day].name.split(" + ")[0]}</span>
                <span style={{fontFamily:"monospace",fontSize:13,color:C.orange,fontWeight:600}}>{dist[day]}</span>
              </div>
              <div style={{height:6,background:C.surface2,borderRadius:3,overflow:"hidden"}}>
                <div style={{height:"100%",width:`${(dist[day]/distMax)*100}%`,background:C.orange,borderRadius:3,transition:"width 0.4s"}}/>
              </div>
            </div>
          ))}
        </div>

        {/* Volumen semanal */}
        <div style={{fontSize:11,color:C.muted,letterSpacing:3,textTransform:"uppercase",marginBottom:10}}>Volumen semanal (kg·reps)</div>
        {volData.length >= 2 ? (
          <div style={{...card,padding:"16px 6px 8px"}}>
            <ResponsiveContainer width="100%" height={180}>
              <LineChart data={volData} margin={{top:5,right:10,left:-10,bottom:5}}>
                <XAxis dataKey="week" tick={{fontSize:10,fill:C.muted}} axisLine={false} tickLine={false}/>
                <YAxis tick={{fontSize:10,fill:C.muted}} axisLine={false} tickLine={false} domain={["auto","auto"]}/>
                <Tooltip contentStyle={{background:C.surface2,border:`1px solid ${C.border}`,borderRadius:8,fontSize:13,color:C.text}} formatter={v=>[`${v.toLocaleString()} kg·r`,"Volumen"]}/>
                <Line type="monotone" dataKey="vol" stroke={C.yellow} strokeWidth={2.5} dot={{fill:C.yellow,r:4,strokeWidth:0}} activeDot={{r:6}}/>
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div style={{...card,textAlign:"center",padding:"30px",color:C.muted,fontSize:14}}>Necesitas más sesiones para ver la tendencia</div>
        )}
        {/* Semanas de entrenamiento */}
        <div style={{marginTop:24}}>
          <div style={{fontSize:11,color:C.muted,letterSpacing:3,textTransform:"uppercase",marginBottom:10}}>Semanas de entrenamiento (últimas 8)</div>
          {(() => {
            const getWS = iso => { const d=new Date(iso),dow=d.getDay(),diff=d.getDate()-dow+(dow===0?-6:1); return new Date(d.getFullYear(),d.getMonth(),diff).toISOString().slice(0,10); };
            const weeks = {}; sessions.forEach(s=>{ const ws=getWS(s.date); if(!weeks[ws]) weeks[ws]=[]; if(!weeks[ws].includes(s.day)) weeks[ws].push(s.day); });
            const sorted = Object.entries(weeks).sort(([a],[b])=>a.localeCompare(b)).slice(-8);
            if (!sorted.length) return <div style={{color:C.muted,fontSize:13}}>Sin datos aún</div>;
            return sorted.map(([ws,days]) => (
              <div key={ws} style={{display:"flex",alignItems:"center",gap:10,marginBottom:8}}>
                <span style={{fontSize:12,color:C.muted,minWidth:70}}>{fmtDate(ws)}</span>
                <div style={{display:"flex",gap:5,flex:1}}>
                  {[1,2,3].map(d => (
                    <div key={d} style={{flex:1,height:22,borderRadius:5,background:days.includes(d)?C.orange:C.surface2,border:`1px solid ${days.includes(d)?C.orange:C.border}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,color:days.includes(d)?"#000":C.muted,fontWeight:days.includes(d)?600:400}}>
                      {days.includes(d)?`D${d}`:""}
                    </div>
                  ))}
                </div>
                <span style={{fontSize:11,color:days.length===3?C.green:C.muted,fontWeight:600,minWidth:30}}>{days.length}/3</span>
              </div>
            ));
          })()}
        </div>
        </div>{/* end iW */}
      </div>
    );
  }
  // === MEDIDAS ===
  if (view === "medidas") {
    const last = bodyMetrics[bodyMetrics.length-1];
    const first = bodyMetrics[0];
    const selM = METRICS.find(m=>m.id===selMetric);
    const chartData = bodyMetrics.filter(e=>e[selMetric]!=null&&e[selMetric]!=="").map(e=>({ date:fmtDate(e.date), val:parseFloat(e[selMetric]) }));
    const firstVal = chartData.length ? chartData[0].val : null;
    const lastVal  = chartData.length ? chartData[chartData.length-1].val : null;
    const change   = firstVal && lastVal && firstVal!==0 ? ((lastVal-firstVal)/firstVal*100).toFixed(1) : null;

    const logMetrics = () => {
      const hasAny = METRICS.some(m=>metricForm[m.id]!=null&&metricForm[m.id]!=="");
      if (!hasAny) return;
      const vals = Object.fromEntries(Object.entries(metricForm).filter(([k,v]) => v!=="" && v!=null && k!=="grasa"));
      const fat = navyBodyFat(vals, profile);
      if (editMetricId) {
        saveMetrics(bodyMetrics.map(e => e.id!==editMetricId ? e : { id:e.id, date:e.date, ...vals, ...(fat ? { grasa:fat } : (e.grasa && !(vals.cintura && vals.cuello)) ? { grasa:e.grasa } : {}) }));   // keep an old scale reading
        setEditMetricId(null);
      } else {
        saveMetrics([...bodyMetrics, { id:Date.now(), date:new Date().toISOString(), ...vals, ...(fat ? { grasa:fat } : {}) }]);
      }
      setMetricForm({});
    };

    return (
      <div style={{fontFamily:FONT,background:C.bg,color:C.text,minHeight:"100vh"}}>
        {desktopNav}
        <div style={iW}>
        <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:24}}>
          <button onClick={()=>setView("home")} style={{background:"none",border:"none",color:C.muted,cursor:"pointer",fontSize:mob?20:0,fontFamily:FONT,display:mob?"block":"none"}}>←</button>
          <div style={{fontSize:22,fontWeight:700}}>Medidas corporales</div>
        </div>
        <div style={{display:"grid", gridTemplateColumns: mob?"1fr":"1fr 1fr", gap:32, alignItems:"start"}}>
        <div>

        {/* Última medición */}
        {last && (
          <div style={{marginBottom:20}}>
            <div style={{fontSize:11,color:C.muted,letterSpacing:3,textTransform:"uppercase",marginBottom:10}}>Última medición — {fmtDate(last.date)}</div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:8}}>
              {METRICS.map(m => last[m.id]!=null&&last[m.id]!=="" ? (
                <div key={m.id} style={{...card2,textAlign:"center",padding:"10px 6px"}}>
                  <div style={{fontSize:15,fontWeight:700,color:C.orange}}>{last[m.id]}</div>
                  <div style={{fontSize:10,color:C.muted}}>{m.unit}</div>
                  <div style={{fontSize:10,color:C.muted,marginTop:1}}>{m.label}</div>
                </div>
              ) : null)}
            </div>
          </div>
        )}

        {/* Registrar medición */}
        <div style={{fontSize:11,color:C.muted,letterSpacing:3,textTransform:"uppercase",marginBottom:10}}>Registrar medición</div>
        <div style={{fontSize:13,color:C.muted,marginBottom:10}}>
          {weekAvg ? <>Peso medio 7 días: <b style={{color:C.accentHi}}>{weekAvg} kg</b> · </> : null}
          {tapeDue ? <span style={{color:C.accentHi}}>Toca medir con cinta hoy.</span> : <>Próxima medición con cinta en {TAPE_DAYS-tapeDays} días.</>}
          {" "}Mide cada cosa 2 veces y apunta la media.
        </div>
        <div style={{...card2,marginBottom:12,fontSize:13,display:"flex",gap:8,alignItems:"center",flexWrap:"wrap"}}>
          <span>📊 % grasa automático:</span>
          <input type="number" placeholder="altura cm" value={profile.height||""} onChange={e=>saveProfile({ ...profile, height:e.target.value })}
            style={{width:90,background:C.surface,border:`1px solid ${C.border}`,borderRadius:8,padding:"6px",color:C.text,fontSize:15,fontFamily:"monospace",textAlign:"center",outline:"none"}}/>
          <select value={profile.sex||""} onChange={e=>saveProfile({ ...profile, sex:e.target.value })}
            style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:8,padding:"6px",color:C.text,fontSize:14,fontFamily:FONT,outline:"none"}}>
            <option value="">fórmula…</option><option value="h">hombre</option><option value="m">mujer</option>
          </select>
          <span style={{color:C.muted,fontSize:12,flexBasis:"100%"}}>Se calcula al guardar con cintura + cuello{profile.sex==="m" ? " + glúteo" : ""} (método US Navy).</span>
        </div>
        <div style={{...card,marginBottom:20}}>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:14}}>
            {METRICS.filter(m=>!m.calc).map(m=>(
              <div key={m.id}>
                <div style={{fontSize:11,color:C.muted,marginBottom:4}}>{m.icon} {m.label} ({m.unit})</div>
                <div style={{fontSize:11,color:C.accentHi,lineHeight:1.35,marginBottom:6}}>{m.how}</div>
                <input type="number" step="0.1" value={metricForm[m.id]||""} onChange={e=>setMetricForm(p=>({...p,[m.id]:e.target.value}))} placeholder="—"
                  style={{width:"100%",background:C.surface2,border:`1px solid ${C.border}`,borderRadius:8,padding:"8px",color:C.text,fontSize:16,fontFamily:"monospace",textAlign:"center",outline:"none",boxSizing:"border-box"}}/>
              </div>
            ))}
          </div>
          <button onClick={logMetrics}
            style={{width:"100%",background:METRICS.some(m=>metricForm[m.id]!=null&&metricForm[m.id]!=="")?C.orange:C.surface2,border:"none",borderRadius:10,padding:"13px",color:METRICS.some(m=>metricForm[m.id]!=null&&metricForm[m.id]!=="")?C.bg:C.muted,fontFamily:FONT,fontWeight:700,fontSize:14,cursor:"pointer",transition:"all 0.15s"}}>
            {editMetricId ? `Guardar cambios (${fmtDateY(bodyMetrics.find(e=>e.id===editMetricId)?.date)})` : "Guardar medición"}
          </button>
        </div>

        {/* Gráfica por métrica */}
        {bodyMetrics.length > 0 && (
          <>
            <div style={{fontSize:11,color:C.muted,letterSpacing:3,textTransform:"uppercase",marginBottom:10}}>Evolución</div>
            <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:14}}>
              {METRICS.map(m=>(
                <button key={m.id} onClick={()=>setSelMetric(m.id)}
                  style={{background:selMetric===m.id?C.orange:C.surface2,border:`1px solid ${selMetric===m.id?C.orange:C.border}`,color:selMetric===m.id?C.bg:C.muted,borderRadius:20,padding:"4px 12px",fontSize:12,cursor:"pointer",fontFamily:FONT}}>
                  {m.label}
                </button>
              ))}
            </div>

            {chartData.length >= 2 ? (
              <>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8,marginBottom:14}}>
                  {[["Inicio",firstVal?`${firstVal}${selM.unit}`:"—",C.muted],["Actual",lastVal?`${lastVal}${selM.unit}`:"—",C.green],["Cambio",change?`${parseFloat(change)>=0?"+":""}${change}%`:"—",parseFloat(change)>=0?C.green:C.red]].map(([l,v,col])=>(
                    <div key={l} style={{...card2,textAlign:"center"}}>
                      <div style={{fontSize:18,fontWeight:700,color:col}}>{v}</div>
                      <div style={{fontSize:11,color:C.muted,marginTop:2}}>{l}</div>
                    </div>
                  ))}
                </div>
                <div style={{...card,padding:"16px 6px 8px"}}>
                  <ResponsiveContainer width="100%" height={180}>
                    <LineChart data={chartData} margin={{top:5,right:10,left:-22,bottom:5}}>
                      <XAxis dataKey="date" tick={{fontSize:10,fill:C.muted}} axisLine={false} tickLine={false}/>
                      <YAxis tick={{fontSize:10,fill:C.muted,fontFamily:"monospace"}} axisLine={false} tickLine={false} domain={["auto","auto"]}/>
                      <Tooltip contentStyle={{background:C.surface2,border:`1px solid ${C.border}`,borderRadius:8,fontSize:13,color:C.text}} formatter={v=>[`${v}${selM.unit}`,selM.label]}/>
                      <Line type="monotone" dataKey="val" stroke={C.green} strokeWidth={2.5} dot={{fill:C.green,r:4,strokeWidth:0}} activeDot={{r:6}}/>
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </>
            ) : (
              <div style={{...card,textAlign:"center",padding:"30px",color:C.muted,fontSize:14}}>
                {chartData.length===0?`Sin datos de ${selM.label} aún`:"Necesitas al menos 2 registros para ver la tendencia"}
              </div>
            )}
          </>
        )}
        {bodyMetrics.length > 0 && (
          <div style={{marginTop:20}}>
            <div style={{fontSize:11,color:C.muted,letterSpacing:3,textTransform:"uppercase",marginBottom:10}}>Registros</div>
            {[...bodyMetrics].reverse().map(e => (
              <div key={e.id} style={{...card2,marginBottom:6,fontSize:13,display:"flex",gap:8,alignItems:"center",border:`1px solid ${editMetricId===e.id?C.orange:C.border}`}}>
                <div style={{flex:1}}>
                  <b>{fmtDateY(e.date)}</b>
                  <span style={{color:C.muted}}> · {METRICS.filter(m=>e[m.id]!=null&&e[m.id]!=="").map(m=>`${m.label.replace(" (calculado)","")} ${e[m.id]}${m.unit}`).join(" · ")}</span>
                </div>
                <button onClick={()=>{ const { id, date, ...vals } = e; setMetricForm(vals); setEditMetricId(e.id); window.scrollTo({ top:0, behavior:"smooth" }); }}
                  style={{background:"none",border:`1px solid ${C.border}`,borderRadius:8,padding:"4px 10px",color:C.text,cursor:"pointer",fontFamily:FONT}}>✏️</button>
                <button onClick={()=>{ if (window.confirm("¿Borrar este registro?")) { saveMetrics(bodyMetrics.filter(x=>x.id!==e.id)); if (editMetricId===e.id) { setEditMetricId(null); setMetricForm({}); } } }}
                  style={{background:"none",border:`1px solid ${C.red}66`,borderRadius:8,padding:"4px 10px",color:C.red,cursor:"pointer",fontFamily:FONT}}>✕</button>
              </div>
            ))}
            {editMetricId && <div onClick={()=>{ setEditMetricId(null); setMetricForm({}); }} style={{fontSize:12,color:C.muted,textDecoration:"underline",cursor:"pointer",marginTop:6}}>Cancelar edición</div>}
          </div>
        )}
        </div>{/* right col */}
        </div>{/* 2-col grid */}
        </div>{/* iW */}
      </div>
    );
  }

  // === EDIT / MANUAL ENTRY ===
  if (view === "edit" && draft) {
    const d = draft;
    const upd = patch => setDraft(p => ({ ...p, ...patch }));
    const updEx = (xi, patch) => setDraft(p => ({ ...p, exercises: p.exercises.map((e,i) => i===xi ? { ...e, ...patch } : e) }));
    const updSet = (xi, si, field, val) => setDraft(p => ({ ...p, exercises: p.exercises.map((e,i) => i!==xi ? e : { ...e, sets: e.sets.map((x,j) => j===si ? { ...x, [field]:val } : x) }) }));
    const anyReps = d.exercises.some(e => e.sets.some(x => x.reps!==""));
    const inp = {background:C.surface,border:`1px solid ${C.border}`,borderRadius:8,padding:"8px",color:C.text,fontSize:15,fontFamily:"monospace",textAlign:"center",outline:"none",width:"100%",boxSizing:"border-box"};
    const lbl = {fontSize:11,color:C.muted,textTransform:"uppercase",letterSpacing:2,marginBottom:6};
    const catalogIds = Object.keys(EXERCISES);
    const exOptions = (cur) => (
      <>
        {!EXERCISES[cur] && <option value={cur}>{exName(cur)}</option>}
        <optgroup label="Rutina">{catalogIds.filter(id=>ROUTINE_IDS.has(id)).map(id=><option key={id} value={id}>{EXERCISES[id].name}</option>)}</optgroup>
        <optgroup label="Archivados">{catalogIds.filter(id=>!ROUTINE_IDS.has(id)).map(id=><option key={id} value={id}>{EXERCISES[id].name}</option>)}</optgroup>
      </>
    );
    return (
      <div style={{fontFamily:FONT,background:C.bg,color:C.text,minHeight:"100vh"}}>
        {desktopNav}
        <div style={iW}>
          <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:24}}>
            <button onClick={()=>{ setDraft(null); setView(d.isNew?"home":"history"); }} style={{background:"none",border:"none",color:C.muted,cursor:"pointer",fontSize:20,fontFamily:FONT}}>←</button>
            <div style={{fontSize:22,fontWeight:700,flex:1}}>{d.isNew ? "Registrar sesión pasada" : "Editar sesión"}</div>
            {!d.isNew && <button onClick={()=>deleteSession(d.id)} style={{background:"none",border:`1px solid ${C.red}66`,color:C.red,borderRadius:8,padding:"6px 12px",cursor:"pointer",fontSize:12,fontFamily:FONT}}>Borrar sesión</button>}
          </div>

          <div style={{...card,marginBottom:16}}>
            <div style={{display:"grid",gridTemplateColumns:mob?"1fr 1fr":"1fr 1fr 1fr 1fr",gap:12,marginBottom:8}}>
              <div>
                <div style={lbl}>Día</div>
                <select value={d.day} onChange={e=>{ const day=+e.target.value; upd(d.isNew && !anyReps ? { day, exercises:routineDraftExercises(day) } : { day }); }}
                  style={{...inp,fontFamily:FONT,textAlign:"left"}}>
                  {[1,2,3].map(n=><option key={n} value={n}>Día {n}</option>)}
                </select>
              </div>
              <div>
                <div style={lbl}>Fecha</div>
                <input type="date" value={d.date} onChange={e=>upd({date:e.target.value})} style={{...inp,fontFamily:FONT}}/>
              </div>
              <div>
                <div style={lbl}>Inicio</div>
                <input type="time" value={d.start} onChange={e=>upd({start:e.target.value})} style={inp}/>
              </div>
              <div>
                <div style={lbl}>Fin</div>
                <input type="time" value={d.end} onChange={e=>upd({end:e.target.value})} style={inp}/>
              </div>
            </div>
            <div style={{fontSize:12,color:C.muted}}>
              {d.end && d.start
                ? (() => { let m = (new Date(`2000-01-01T${d.end}`)-new Date(`2000-01-01T${d.start}`))/60000; if (m<0) m+=1440; return `Duración: ${fmtDur(m*60)}`; })()
                : "Sin hora de fin → duración desconocida"}
              {d.end && <span onClick={()=>upd({end:""})} style={{marginLeft:10,textDecoration:"underline",cursor:"pointer"}}>marcar duración desconocida</span>}
            </div>
          </div>

          <div style={{fontSize:11,color:C.muted,letterSpacing:3,textTransform:"uppercase",marginBottom:10}}>Ejercicios</div>
          {d.exercises.map((e, xi) => (
            <div key={xi} style={{...card,marginBottom:10}}>
              <div style={{display:"flex",gap:8,alignItems:"center",marginBottom:10}}>
                <select value={e.id} onChange={ev=>updEx(xi,{id:ev.target.value, srcName:undefined})} style={{...inp,fontFamily:FONT,textAlign:"left",flex:1}}>
                  {exOptions(e.id)}
                </select>
                {eqChip(e.id)}
                <button onClick={()=>setDraft(p=>({...p, exercises:p.exercises.filter((_,i)=>i!==xi)}))}
                  style={{background:"none",border:"none",color:C.red,cursor:"pointer",fontSize:13,fontFamily:FONT,whiteSpace:"nowrap"}}>Quitar</button>
              </div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr 28px",gap:8,marginBottom:4,fontSize:10,color:C.muted,textTransform:"uppercase",letterSpacing:1}}>
                <span>Peso kg (total)</span><span>Reps</span><span>RIR</span><span/>
              </div>
              {e.sets.map((x, si) => (
                <div key={si} style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr 28px",gap:8,marginBottom:6,alignItems:"center"}}>
                  <input type="number" step="0.5" placeholder="—" value={x.weight} onChange={ev=>updSet(xi,si,"weight",ev.target.value)} style={inp}/>
                  <input type="number" placeholder="reps" value={x.reps} onChange={ev=>updSet(xi,si,"reps",ev.target.value)} style={inp}/>
                  <select value={x.rir} onChange={ev=>updSet(xi,si,"rir",ev.target.value)} style={{...inp,color:x.rir===""?C.muted:C.text}}>
                    <option value="">{d.isNew ? "elige" : "no registrado"}</option>
                    {[0,1,2,3,4,5].map(r=><option key={r} value={String(r)}>{r}</option>)}
                  </select>
                  <button onClick={()=>updEx(xi,{sets:e.sets.filter((_,j)=>j!==si)})}
                    style={{background:"none",border:"none",color:C.red,cursor:"pointer",fontSize:18,padding:0,fontFamily:FONT}}>×</button>
                </div>
              ))}
              <div style={{display:"flex",gap:8,marginTop:6}}>
                <button onClick={()=>{ const last=e.sets[e.sets.length-1]; updEx(xi,{sets:[...e.sets, { weight:last?.weight??"", reps:"", rir:"" }]}); }}
                  style={{background:"none",border:`1px dashed ${C.border}`,borderRadius:8,padding:"6px",flex:1,color:C.muted,cursor:"pointer",fontSize:13,fontFamily:FONT}}>
                  + Añadir serie
                </button>
              </div>
              <input type="text" value={e.note} onChange={ev=>updEx(xi,{note:ev.target.value})} placeholder="Nota (opcional)"
                style={{...inp,fontFamily:FONT,textAlign:"left",fontSize:13,marginTop:8}}/>
            </div>
          ))}
          <select value="" onChange={ev=>{ if(ev.target.value) setDraft(p=>({...p, exercises:[...p.exercises, { id:ev.target.value, note:"", sets:[emptySet()] }]})); }}
            style={{...inp,fontFamily:FONT,textAlign:"left",color:C.muted,marginBottom:16}}>
            <option value="">+ Añadir ejercicio…</option>
            {exOptions("")}
          </select>

          {draftErr && <div style={{fontSize:13,color:C.red,background:C.redDim,borderRadius:8,padding:"8px 12px",marginBottom:10}}>{draftErr}</div>}
          <button onClick={saveDraft}
            style={{width:"100%",background:C.orange,border:"none",borderRadius:10,padding:"14px",color:"#fff",fontFamily:FONT,fontWeight:700,fontSize:15,cursor:"pointer"}}>
            Guardar sesión
          </button>
        </div>
      </div>
    );
  }

  // === REVIEW (doubtful migrated records) ===
  if (view === "review") {
    const groups = {};
    review.forEach(it => (groups[it.exId] ||= []).push(it));
    const setChoice = (it, choice) => {
      const next = applyReview(sessions, it, choice);
      save(next);
      saveReview(review.map(r => r.id===it.id ? { ...r, ...(it.kind==="zero" ? { choice } : { factor:choice }), resolved:true } : r));
    };
    const confirmAll = items => saveReview(review.map(r => items.some(i=>i.id===r.id) ? { ...r, resolved:true } : r));
    const reasonText = it => it.kind==="zero"
      ? `Todo a 0 kg (${it.nSets} series). Ahora: peso no registrado.${it.suggest!=null?` Sesión anterior: ${it.suggest} kg.`:""}`
      : it.reason==="noref" ? `Sin datos desde septiembre para comparar. Anotado ${it.orig.join("/")} kg.`
      : it.reason==="unusual" ? `Valor inusual frente al nivel actual (~${it.ref} kg). Anotado ${it.orig.join("/")} kg.`
      : `Dudoso: ¿una mancuerna o ya el total? Anotado ${it.orig.join("/")} kg, nivel actual ~${it.ref} kg.`;
    const opts = it => it.kind==="zero"
      ? [[null,"No registrado"], ...(it.suggest!=null ? [[it.suggest,`Usar ${it.suggest} kg`]] : [])]
      : it.options.map(f => [f, f===1 ? `Dejar ${it.orig[0]} kg` : f===2 ? `Duplicar → ${round1(it.orig[0]*2)} kg` : `Mitad → ${round1(it.orig[0]/2)} kg`]);
    const cur = it => it.kind==="zero" ? it.choice : it.factor;
    return (
      <div style={{fontFamily:FONT,background:C.bg,color:C.text,minHeight:"100vh"}}>
        {desktopNav}
        <div style={iW}>
          <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:8}}>
            <button onClick={()=>setView("home")} style={{background:"none",border:"none",color:C.muted,cursor:"pointer",fontSize:20,fontFamily:FONT}}>←</button>
            <div style={{fontSize:22,fontWeight:700}}>Revisar registros antiguos</div>
          </div>
          <div style={{fontSize:13,color:C.muted,marginBottom:20}}>
            Desde septiembre el peso de mancuernas es el total de las dos. Estos registros antiguos no estaban claros. La opción marcada es la que se aplicó; toca otra para cambiarla. {pendingReview} pendientes.
          </div>
          {review.length===0 && <div style={{color:C.muted}}>Nada que revisar.</div>}
          {Object.entries(groups).map(([exId, items]) => (
            <div key={exId} style={{...card,marginBottom:14}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
                <div style={{fontSize:15,fontWeight:600}}>{exName(exId)}{eqChip(exId)}</div>
                {items.some(i=>!i.resolved) && <button onClick={()=>confirmAll(items)} style={{background:C.greenDim,border:`1px solid ${C.green}44`,color:C.green,borderRadius:8,padding:"4px 12px",cursor:"pointer",fontSize:12,fontFamily:FONT}}>✓ Confirmar todo</button>}
              </div>
              {items.map(it => (
                <div key={it.id} style={{borderTop:`1px solid ${C.border}`,padding:"10px 0",opacity:it.resolved?0.6:1}}>
                  <div style={{fontSize:13,marginBottom:4}}>{fmtDateY(it.date)} {it.resolved && <span style={{color:C.green,fontSize:12}}>✓ {it.stale?"sesión editada a mano":"confirmado"}</span>}</div>
                  <div style={{fontSize:12,color:C.muted,marginBottom:8}}>{reasonText(it)}</div>
                  {!it.stale && (
                    <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
                      {opts(it).map(([val,label]) => (
                        <button key={String(val)} onClick={()=>setChoice(it, val)}
                          style={{background:cur(it)===val?C.orange:C.surface2,border:`1px solid ${cur(it)===val?C.orange:C.border}`,color:cur(it)===val?"#fff":C.text,borderRadius:8,padding:"5px 12px",cursor:"pointer",fontSize:12,fontFamily:FONT}}>
                          {label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    );
  }

  return null;
}

    