const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const USERS_KEY = "vs_studio_users_v2";
const SESSION_KEY = "vs_studio_session_v2";
const DATA_PREFIX = "vs_studio_data_v2_";

const methods = [
  { id: "desk", icon: "⌕", name: "Deskresearch", text: "Bestaande bronnen, trends en context analyseren.", prompts: ["Welke vraag wil je met bronnen beantwoorden?", "Welke bronnen zijn betrouwbaar en waarom?", "Welke patronen, verschillen en gaten zie je?", "Wat betekent dit voor je ontwerpbeslissing?"] },
  { id: "interview", icon: "◌", name: "Interview", text: "Motivaties en ervaringen diepgaand begrijpen.", prompts: ["Wie spreek je en waarom juist deze persoon?", "Welke open hoofdvragen stel je?", "Waar vroeg je door op gedrag in plaats van mening?", "Welke citaten en inzichten wil je bewaren?"] },
  { id: "survey", icon: "▥", name: "Enquête", text: "Patronen toetsen bij een grotere groep.", prompts: ["Welke hypothese toets je?", "Wie is je doelgroep en hoe groot is de steekproef?", "Zijn vragen neutraal, enkelvoudig en meetbaar?", "Wat zijn de opvallendste resultaten en beperkingen?"] },
  { id: "observation", icon: "◉", name: "Observatie", text: "Echt gedrag in de natuurlijke context zien.", prompts: ["Welk gedrag observeer je?", "Waar en wanneer vindt dit plaats?", "Wat gebeurde er feitelijk, zonder interpretatie?", "Welke frictie en workarounds zag je?"] },
  { id: "usability", icon: "◇", name: "Usability test", text: "Taken, begrip en frictie in een prototype testen.", prompts: ["Wat test je en in welke staat is het prototype?", "Welke realistische taken geef je zonder te sturen?", "Waar twijfelde of stopte de deelnemer?", "Welke wijziging heeft nu de hoogste prioriteit?"] },
  { id: "benchmark", icon: "↗", name: "Benchmark", text: "Vergelijkbare oplossingen systematisch vergelijken.", prompts: ["Welke alternatieven vergelijk je?", "Welke criteria zijn voor je gebruiker relevant?", "Wat werkt aantoonbaar goed of slecht?", "Waar ligt ruimte om je te onderscheiden?"] },
  { id: "journey", icon: "〰", name: "Customer journey", text: "Ervaring, emoties en kansen door de tijd plotten.", prompts: ["Wat is het scenario en wie is de gebruiker?", "Welke fasen en contactmomenten zijn er?", "Waar piekt frustratie of vertrouwen?", "Welke kans heeft de meeste impact?"] },
  { id: "persona", icon: "♙", name: "Persona", text: "Onderzoeksinzichten bundelen tot een gedragspatroon.", prompts: ["Op welke echte data baseer je dit profiel?", "Wat wil deze persoon bereiken?", "Wat belemmert of motiveert hen?", "Welke ontwerpprincipes volgen hieruit?"] },
  { id: "cocreation", icon: "✦", name: "Co-creatie", text: "Samen met stakeholders ideeën en criteria vormen.", prompts: ["Wie moeten deelnemen voor verschillende perspectieven?", "Wat is het concrete doel van de sessie?", "Welke werkvorm voorkomt dat één stem domineert?", "Welke keuzes en vervolgstappen zijn gemaakt?"] },
  { id: "experiment", icon: "△", name: "Experiment / A-B", text: "Eén variabele gecontroleerd toetsen.", prompts: ["Wat is je falsifieerbare hypothese?", "Welke ene variabele verander je?", "Welke meetwaarde bepaalt succes?", "Wat concludeer je en wat kun je nog niet concluderen?"] },
  { id: "expert", icon: "※", name: "Expert review", text: "Een ontwerp toetsen aan principes en expertise.", prompts: ["Welke expert of heuristieken gebruik je?", "Welke onderdelen en scenario's beoordeel je?", "Hoe ernstig en frequent is elk probleem?", "Welke aanbevelingen neem je over en waarom?"] },
  { id: "reflection", icon: "↺", name: "Reflectie", text: "Keuzes, leerpunten en bewijs expliciet maken.", prompts: ["Wat was je doel en aanpak?", "Wat ging anders dan verwacht?", "Welk bewijs laat je ontwikkeling zien?", "Wat doe je een volgende iteratie concreet anders?"] }
];
const methodMeta = {
  desk:{phase:"Ontdekken",duration:"2-4 uur",people:"1 onderzoeker",output:"Bronnenmatrix",steps:["Baken vraag en zoektermen af","Verzamel meerdere betrouwbare bronsoorten","Noteer claims met bron en datum","Synthetiseer patronen en kennishiaten"]},
  interview:{phase:"Ontdekken",duration:"30-45 min p.p.",people:"5-8 deelnemers",output:"Inzichtclusters",steps:["Selecteer deelnemers op gedrag","Maak een neutrale topiclijst","Vraag door op concrete voorbeelden","Codeer quotes en terugkerende patronen"]},
  survey:{phase:"Valideren",duration:"3-7 dagen",people:"30+ reacties",output:"Resultatenoverzicht",steps:["Formuleer één meetdoel","Test vragen vooraf bij twee mensen","Verspreid via relevante kanalen","Analyseer patronen én vertekening"]},
  observation:{phase:"Ontdekken",duration:"45-90 min",people:"3-5 sessies",output:"Gedragslogboek",steps:["Bepaal observeerbaar gedrag","Leg context en tijd vast","Scheid waarneming van interpretatie","Markeer frictie en workarounds"]},
  usability:{phase:"Valideren",duration:"45 min p.p.",people:"5 deelnemers",output:"Issues op ernst",steps:["Definieer taken en succescriteria","Laat hardop denken zonder te sturen","Meet voltooiing, tijd en twijfel","Prioriteer problemen op impact"]},
  benchmark:{phase:"Definiëren",duration:"2-3 uur",people:"5-8 alternatieven",output:"Vergelijkingsmatrix",steps:["Kies relevante alternatieven","Definieer criteria vóór beoordeling","Verzamel bewijs per criterium","Vertaal kansen naar principes"]},
  journey:{phase:"Definiëren",duration:"2-4 uur",people:"Team + data",output:"Journey map",steps:["Kies persona en scenario","Plot fasen, acties en kanalen","Voeg bewijs en emoties toe","Prioriteer momenten die ertoe doen"]},
  persona:{phase:"Definiëren",duration:"2-3 uur",people:"Onderzoeksdata",output:"Gedragspersona",steps:["Cluster gedrag uit echte data","Beschrijf doelen en barrières","Vermijd demografische aannames","Koppel ontwerpprincipes"]},
  cocreation:{phase:"Idee vormen",duration:"90-120 min",people:"5-10 deelnemers",output:"Gedeelde concepten",steps:["Bepaal concrete ontwerpuitdaging","Zorg voor diverse perspectieven","Werk eerst individueel, dan samen","Leg criteria en eigenaars vast"]},
  experiment:{phase:"Valideren",duration:"1-2 weken",people:"2 varianten",output:"Hypothesebesluit",steps:["Maak hypothese falsifieerbaar","Wijzig één variabele","Bepaal metriek en drempel vooraf","Rapporteer onzekerheid"]},
  expert:{phase:"Valideren",duration:"1-2 uur",people:"1-3 experts",output:"Heuristische audit",steps:["Kies passende principes","Beoordeel vaste scenario's","Score ernst en frequentie","Maak aanbevelingen toetsbaar"]},
  reflection:{phase:"Reflecteren",duration:"30-60 min",people:"Individu/team",output:"Leerlogboek",steps:["Vergelijk doel met uitkomst","Onderbouw met bewijs","Benoem aannames en invloed","Plan één concrete verbetering"]}
};

let users = read(USERS_KEY, []);
let session = read(SESSION_KEY, null);
let currentUser = null;
let data = null;
let route = "home";
let notesTab = "notes";
let plannerTab = "board";
let calendarCursor = new Date();
let profileFilter = "all";
let authMode = "login";
let captureDraft = [];

function read(key, fallback) { try { const value = JSON.parse(localStorage.getItem(key)); return value ?? fallback; } catch { return fallback; } }
function write(key, value) { localStorage.setItem(key, JSON.stringify(value)); }
function uid() { return crypto.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`; }
function esc(value = "") { return String(value).replace(/[&<>'"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[c]); }
function isoDate(date = new Date()) { return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 10); }
function prettyDate(value, withTime = false) { if (!value) return "Geen datum"; const d = new Date(value.length === 10 ? `${value}T12:00:00` : value); return new Intl.DateTimeFormat("nl-NL", { day: "numeric", month: "short", ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}) }).format(d); }
function saveData() {
  try {
    if (currentUser && data) write(DATA_PREFIX + currentUser.id, data);
    updateBadges();
    return true;
  } catch (error) {
    console.error("Opslaan mislukt", error);
    toast("Opslaan lukt niet: de lokale browseropslag is mogelijk vol.");
    return false;
  }
}
function blankData() { return { tasks: [], notes: [], research: [], migrated: false }; }
function getInitials(name = "V") { return name.split(/\s+/).slice(0, 2).map(x => x[0]).join("").toUpperCase(); }
function methodName(id) { return methods.find(m => m.id === id)?.name || id; }
function icon(name, size = 18) { const paths={task:'<rect x="4" y="4" width="16" height="16" rx="4"/><path d="m8 12 2.5 2.5L16 9"/>',note:'<path d="M5 3h11l3 3v15H5zM9 11h6M9 15h6"/>',research:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5M8 10h5M10.5 7.5v5"/>',calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/>',spark:'<path d="m12 3 1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5L12 3ZM19 15l.7 2.3L22 18l-2.3.7L19 21l-.7-2.3L16 18l2.3-.7L19 15Z"/>',bell:'<path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9ZM10 21h4"/>',check:'<path d="m5 12 4 4L19 6"/>',arrow:'<path d="M5 12h14m-5-5 5 5-5 5"/>',image:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="m4 18 5-5 4 4 3-3 5 5"/>'};return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]||paths.spark}</svg>`; }

function migrateLegacy() {
  if (data.migrated) return;
  const legacyNotes = read("vs_notes_v1", []);
  const legacyResearch = read("vs_research_v1", []);
  const legacyDeadlines = read("vs_deadlines_v1", []);
  data.notes.push(...legacyNotes.map(n => ({ id: n.id || uid(), title: n.title || "Oude notitie", content: n.content || "", status: n.status || "active", createdAt: n.createdAt || new Date().toISOString(), updatedAt: n.updatedAt || n.createdAt || new Date().toISOString() })));
  data.research.push(...legacyResearch.map(r => ({ id: r.id || uid(), method: r.method || "desk", title: r.title || "Oud onderzoek", content: [r.materials, r.notes].filter(Boolean).join("\n\n"), answers: [], createdAt: r.createdAt || new Date().toISOString(), updatedAt: r.updatedAt || r.createdAt || new Date().toISOString() })));
  data.tasks.push(...legacyDeadlines.map(d => ({ id: d.id || uid(), title: d.title || "Oude deadline", description: d.desc || "", date: d.date || isoDate(), time: d.time || "17:00", priority: d.priority || "normal", status: d.status === "done" ? "done" : d.status === "in_progress" ? "doing" : "todo", createdAt: d.createdAt || new Date().toISOString() })));
  data.migrated = true;
  saveData();
}

function migrateOldSession() {
  if (users.length || !read("authUser", null)?.loggedIn) return;
  const old = read("authUser", null);
  const user = { id: uid(), name: old.username || "Trev", email: `${(old.username || "trev").toLowerCase()}@lokaal.nl`, password: "Guest123", photo: "" };
  users.push(user); write(USERS_KEY, users); session = { userId: user.id }; write(SESSION_KEY, session);
}

function boot() {
  migrateOldSession();
  currentUser = users.find(u => u.id === session?.userId) || null;
  if (currentUser) showApp(); else showAuth();
}

function showAuth() { $("#authScreen").classList.remove("is-hidden"); $("#app").classList.add("is-hidden"); }
function showApp() {
  $("#authScreen").classList.add("is-hidden"); $("#app").classList.remove("is-hidden");
  data = read(DATA_PREFIX + currentUser.id, blankData()); migrateLegacy(); applyTheme(currentUser.theme || "light"); updateIdentity(); navigate(location.hash.replace("#", "") || "home");
}
function applyTheme(theme) { document.documentElement.dataset.theme = theme; document.documentElement.style.colorScheme = theme; }
function toggleTheme() { currentUser.theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark"; write(USERS_KEY, users); applyTheme(currentUser.theme); toast(currentUser.theme === "dark" ? "Dark mode actief." : "Light mode actief."); }
function updateIdentity() {
  $$('[data-user-name]').forEach(el => el.textContent = currentUser.name);
  $$('[data-avatar]').forEach(el => { el.textContent = currentUser.photo ? "" : getInitials(currentUser.name); el.style.backgroundImage = currentUser.photo ? `url(${currentUser.photo})` : ""; });
}

function notifications() {
  const today = new Date(`${isoDate()}T00:00:00`);
  return data.tasks.filter(t => t.status !== "done" && t.date).map(t => {
    const days = Math.ceil((new Date(`${t.date}T23:59:00`) - today) / 86400000);
    return { ...t, days, urgent: days <= 2, label: days < 0 ? `${Math.abs(days)} dag(en) te laat` : days === 0 ? "Vandaag voor " + (t.time || "17:00") : days === 1 ? "Morgen" : `Over ${days} dagen` };
  }).filter(t => t.days <= Number(t.reminder ?? 7)).sort((a, b) => a.days - b.days);
}
function updateBadges() { if (!data) return; const count = notifications().length; [$("#notificationBadge"), $("#topBadge")].forEach(el => { if (el) { el.textContent = count; el.classList.toggle("is-hidden", !count); } }); }

function navigate(next) {
  const allowed = ["home", "smart", "planner", "notes", "notifications", "profile"];
  route = allowed.includes(next) ? next : "home";
  if (location.hash !== `#${route}`) history.replaceState(null, "", `#${route}`);
  const labels = { home: "Overzicht", smart: "Slimme inbox", planner: "Planner", notes: "Notes & onderzoek", notifications: "Meldingen", profile: "Profiel" };
  $("#routeLabel").textContent = labels[route];
  $$("[data-route]").forEach(el => el.classList.toggle("is-active", el.dataset.route === route));
  render(); window.scrollTo({ top: 0, behavior: "smooth" });
}
function render() {
  $("#view").style.animation = "none"; requestAnimationFrame(() => $("#view").style.animation = "");
  ({ home: renderHome, smart: renderSmart, planner: renderPlanner, notes: renderNotes, notifications: renderNotifications, profile: renderProfile })[route](); updateBadges();
}
function greeting() { const h = new Date().getHours(); return h < 12 ? "Goedemorgen" : h < 18 ? "Goedemiddag" : "Goedenavond"; }
function nextTask() { return data.tasks.filter(t => t.status !== "done").sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`))[0]; }

function renderHome() {
  $("#pageTitle").textContent = `${greeting()}, ${currentUser.name.split(" ")[0]}`;
  const open = data.tasks.filter(t => t.status !== "done"); const done = data.tasks.filter(t => t.status === "done").length; const doing = data.tasks.filter(t => t.status === "doing").length; const todo = data.tasks.filter(t => t.status === "todo").length; const projects = new Set(data.tasks.map(t=>t.project).filter(Boolean)); const progress = data.tasks.length ? Math.round((done * 100 + doing * 55 + todo * 10) / data.tasks.length) : 0; const upcoming = nextTask();
  $("#view").innerHTML = `
    <div class="hero-grid">
      <section class="welcome-card"><span class="eyebrow eyebrow--light">Vandaag in je studio</span><h2>${upcoming ? `Eerstvolgende focus: ${esc(upcoming.title)}` : "Maak ruimte voor je volgende goede idee."}</h2><p>${upcoming ? `${upcoming.project?`Project ${esc(upcoming.project)} · `:""}${prettyDate(upcoming.date)} om ${esc(upcoming.time || "17:00")} · ${esc(upcoming.description || "Klaar om ermee aan de slag te gaan?")}` : "Start met een taak, vang een losse gedachte of zet je onderzoek op."}</p><button class="button" data-action="new-task">Plan een taak <span>→</span></button></section>
      <section class="focus-card"><span class="eyebrow">Projectvoortgang</span><div class="focus-ring" style="--progress:${progress}%"><strong>${progress}%</strong></div><p>${todo} gepland · ${doing} bezig · ${done} afgerond</p></section>
    </div>
    <div class="section-head"><div><h2>Je workspace in één oogopslag</h2><p>Alles wat aandacht nodig heeft, zonder ruis.</p></div></div>
    <div class="stats">
      <button class="stat" data-route="planner"><span class="stat-icon">${icon("task")}</span><span><strong>${open.length}</strong><small>Open taken · ${projects.size} projecten</small></span></button>
      <button class="stat" data-route="notifications"><span class="stat-icon">${icon("bell")}</span><span><strong>${notifications().length}</strong><small>Deze week</small></span></button>
      <button class="stat" data-route="notes"><span class="stat-icon">${icon("note")}</span><span><strong>${data.notes.length}</strong><small>Notities</small></span></button>
      <button class="stat" data-route="notes"><span class="stat-icon">${icon("research")}</span><span><strong>${data.research.length}</strong><small>Onderzoeken</small></span></button>
    </div>
    <div class="content-grid">
      <div><div class="section-head"><div><h2>Slimme inbox</h2><p>Van losse input naar gecontroleerde structuur.</p></div></div><button class="card smart-launch" data-route="smart" style="width:100%;text-align:left"><span class="eyebrow">Analyseer · controleer · verdeel</span><h2>Drop alles. De studio maakt er orde van. ${icon("arrow",22)}</h2><p class="hint">Taken, deadlines, onderzoeksvragen, feedback, bronnen en losse ideeën worden eerst herkend en pas na jouw akkoord opgeslagen.</p></button></div>
      <div><div class="section-head"><div><h2>Binnenkort</h2><p>Je eerstvolgende aandachtspunten.</p></div><button data-route="planner" class="chip">Alles</button></div><section class="card item-list">${renderUpcoming(open.slice().sort((a,b)=>a.date.localeCompare(b.date)).slice(0,4))}</section></div>
    </div>`;
}
function renderUpcoming(items) { return items.length ? items.map(t => `<button class="list-item" data-action="edit-task" data-id="${t.id}"><span class="list-icon">${t.status === "done" ? "✓" : "□"}</span><span><h4>${esc(t.title)}</h4><p>${prettyDate(t.date)} · ${esc(t.time || "17:00")}</p></span><span class="badge ${t.priority === "urgent" ? "badge--urgent" : ""}">${priorityLabel(t.priority)}</span></button>`).join("") : `<div class="empty"><span>✓</span><h3>Ruimte in je hoofd</h3><p>Nog geen open taken.</p></div>`; }
function priorityLabel(p) { return ({ low: "Laag", normal: "Normaal", high: "Hoog", urgent: "Urgent" })[p] || "Normaal"; }

function renderSmart() {
  $("#pageTitle").textContent = "Slimme inbox";
  $("#view").innerHTML = `<section class="smart-hero"><div><span class="eyebrow eyebrow--light">Vormvrij intelligence</span><h2>Van informatiestroom naar actie.</h2><p>Plak projectbriefings, feedback, notulen of een brain dump. De analyse herkent intentie, datums, urgentie en onderzoeksmethodes. Jij houdt altijd de laatste check.</p></div><div class="smart-signal"><span>${icon("task",14)} Taken & deadlines</span><span>${icon("research",14)} Onderzoek</span><span>${icon("note",14)} Notes & ideeën</span></div></section><div class="smart-grid"><section class="card capture-console"><span class="eyebrow">01 · Input</span><label class="field"><textarea id="smartInput" placeholder="Plak hier alles door elkaar…\n\nVoorbeeld:\n- Presentatie inleveren 26-06 om 16:00, hoge prioriteit\n- Interview met drie studenten over onboarding\n- Feedback: de navigatie voelt nog onduidelijk\n- https://bron.nl bewaren voor deskresearch"></textarea></label><p class="hint">Privacy: analyse gebeurt volledig in deze browser.</p><button class="button button--primary button--wide" data-action="analyze-capture">${icon("spark")} Analyse starten</button></section><section class="card"><span class="eyebrow">02 · Menselijke check</span><div id="analysisResult">${analysisHtml()}</div></section></div>`;
}
function analysisHtml() {
  if (!captureDraft.length) return `<div class="empty"><span>${icon("spark",34)}</span><h3>Nog niets geanalyseerd</h3><p>Na de scan zie je hier per item de voorgestelde bestemming en reden.</p></div>`;
  const counts = captureDraft.reduce((a,x)=>(a[x.type]=(a[x.type]||0)+1,a),{});
  return `<div class="analysis-list">${captureDraft.map((x,i)=>`<div class="analysis-item" style="animation-delay:${i*45}ms"><span class="analysis-index">${String(i+1).padStart(2,"0")}</span><span class="analysis-copy"><input data-draft-title="${i}" value="${esc(x.title)}"><small>${esc(x.reason)} <span class="confidence">${x.confidence}% zekerheid</span>${x.date?` · ${prettyDate(x.date)}`:""}</small></span><select class="control" data-draft-type="${i}" aria-label="Bestemming"><option value="task" ${x.type==='task'?'selected':''}>Taak / deadline</option><option value="research" ${x.type==='research'?'selected':''}>Onderzoek</option><option value="note" ${x.type==='note'?'selected':''}>Note / idee</option></select></div>`).join("")}</div><div class="review-footer"><span class="hint">${captureDraft.length} items · ${counts.task||0} taken · ${counts.research||0} onderzoeken · ${counts.note||0} notes</span><button class="button button--primary" data-action="commit-capture">Controle akkoord ${icon("arrow")}</button></div>`;
}
function analyzeCapture() {
  const raw = $("#smartInput")?.value.trim(); if (!raw) { toast("Plak eerst informatie om te analyseren."); return; }
  const chunks = raw.split(/\n(?=\s*(?:[-*•]|\d+[.)])\s*)|\n{2,}/).flatMap(p=>p.split(/\n/)).map(s=>s.replace(/^\s*(?:[-*•]|\d+[.)])\s*/,"").trim()).filter(Boolean);
  captureDraft = chunks.map(classifyCapture); $("#analysisResult").innerHTML = analysisHtml(); toast(`${captureDraft.length} onderdelen gevonden. Controleer de indeling.`);
}
function classifyCapture(text) {
  const lower=text.toLowerCase(), parsedDate=parseDate(text), date=parsedDate && parsedDate>=isoDate()?parsedDate:(parsedDate?isoDate():""), time=(text.match(/\b([01]?\d|2[0-3])[:.]([0-5]\d)\b/)||[]).slice(1).join(":")||"17:00";
  const taskSignals=[/deadline|inlever|oplever|afspraak|actiepunt|todo|taak|moet|voor \d/,date&&/.*/].filter(Boolean); const researchSignals=[/onderzoek|interview|enqu[eê]te|test|observ|persona|doelgroep|bron|hypothese|feedback|respondent|benchmark/];
  const taskScore=taskSignals.reduce((n,r)=>n+(r.test(lower)?1:0),0), researchScore=researchSignals.reduce((n,r)=>n+(r.test(lower)?1:0),0);
  if(taskScore){return {type:"task",title:cleanCaptureTitle(text),original:text,date:date||isoDate(new Date(Date.now()+7*86400000)),time,priority:/(urgent|zsm|hoog|belangrijk)/.test(lower)?"urgent":"normal",reason:date?"Datum en actie-intentie herkend":"Actie-intentie herkend; datum voorlopig over 7 dagen",confidence:date?96:82};}
  if(researchScore){const method=/interview/.test(lower)?"interview":/enqu/.test(lower)?"survey":/observ/.test(lower)?"observation":/test/.test(lower)?"usability":/persona/.test(lower)?"persona":/benchmark/.test(lower)?"benchmark":"desk";return {type:"research",title:text.slice(0,90),original:text,method,reason:`Onderzoekstaal herkend · ${methodName(method)}`,confidence:90};}
  return {type:"note",title:text.replace(/^idee\s*:/i,"").slice(0,80),original:text,reason:/feedback/.test(lower)?"Feedback zonder concrete planning":"Geen harde datum of onderzoekshandeling; bewaard als note",confidence:76};
}
function commitCapture() {
  if(!captureDraft.length)return; const now=new Date().toISOString();
  captureDraft.forEach(x=>{if(x.type==="task")data.tasks.push({id:uid(),title:x.title,description:x.original,date:x.date||isoDate(new Date(Date.now()+7*86400000)),time:x.time||"17:00",priority:x.priority||"normal",status:"todo",createdAt:now});else if(x.type==="research")data.research.push({id:uid(),method:x.method||"desk",title:x.title,content:x.original,answers:[],status:"opzet",createdAt:now,updatedAt:now});else data.notes.push({id:uid(),title:x.title,content:x.original,status:"idea",createdAt:now,updatedAt:now});});
  const total=captureDraft.length;captureDraft=[];saveData();render();toast(`${total} gecontroleerde items zijn verdeeld.`);
}

function renderPlanner() {
  $("#pageTitle").textContent = "Planner";
  $("#view").innerHTML = `<div class="section-head"><div><span class="eyebrow">Van plan naar gedaan</span><h2>Houd grip op je projecten</h2><p>Werk visueel op het bord of bekijk je maand in de agenda.</p></div><button class="button button--primary" data-action="new-task">+ Nieuwe taak</button></div><div class="tabs"><button class="tab ${plannerTab === "board" ? "is-active" : ""}" data-planner-tab="board">Kanbanbord</button><button class="tab ${plannerTab === "calendar" ? "is-active" : ""}" data-planner-tab="calendar">Agenda</button></div>${plannerTab === "board" ? boardHtml() : calendarHtml()}`;
}
function boardHtml() {
  const cols = [{ id: "todo", label: "Te doen" }, { id: "doing", label: "Bezig" }, { id: "done", label: "Afgerond" }];
  return `<div class="kanban">${cols.map(c => { const tasks = data.tasks.filter(t => t.status === c.id); return `<section class="kanban-column"><header class="column-head"><h3>${c.label}</h3><span>${tasks.length}</span></header>${tasks.map(taskCard).join("") || `<div class="empty"><p>Nog leeg</p></div>`}</section>`; }).join("")}</div>`;
}
function taskCard(t) { return `<article class="task-card"><span class="badge ${t.priority === "urgent" ? "badge--urgent" : t.priority === "high" ? "badge--warning" : ""}">${priorityLabel(t.priority)}</span>${t.project?`<span class="badge badge--blue">${esc(t.project)}</span>`:""}<h4>${esc(t.title)}</h4><p>${esc(t.description || "Geen omschrijving")}</p><div class="task-meta"><small>${icon("calendar",13)} ${prettyDate(t.date)} · ${esc(t.time)}</small><span class="task-actions"><button data-action="advance-task" data-id="${t.id}" title="Naar volgende kolom">${icon("arrow",15)}</button><button data-action="edit-task" data-id="${t.id}" title="Taak bewerken">✎</button><button data-action="delete-task" data-id="${t.id}" title="Taak verwijderen">×</button></span></div></article>`; }
function calendarHtml() {
  const y = calendarCursor.getFullYear(), m = calendarCursor.getMonth(); const start = new Date(y, m, 1); const gridStart = new Date(y, m, 1 - ((start.getDay() + 6) % 7)); const days = Array.from({ length: 42 }, (_, i) => new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + i));
  return `<section class="card"><div class="section-head" style="margin-top:0"><div><h2>Maandoverzicht</h2><p>Klik op een taak om deze te bewerken.</p></div><div class="month-nav"><button class="icon-button" data-action="month-prev">‹</button><h3>${new Intl.DateTimeFormat("nl-NL", { month: "long", year: "numeric" }).format(calendarCursor)}</h3><button class="icon-button" data-action="month-next">›</button></div></div><div class="calendar-grid">${["Ma","Di","Wo","Do","Vr","Za","Zo"].map(d=>`<div class="calendar-dayname">${d}</div>`).join("")}${days.map(d => { const key=isoDate(d), tasks=data.tasks.filter(t=>t.date===key), isPast=key<isoDate(); return `<button class="calendar-day ${d.getMonth()!==m?"is-muted":""} ${key===isoDate()?"is-today":""} ${isPast?"is-past":""}" data-action="day-task" data-date="${key}" ${isPast&&!tasks.length?"disabled":""}><b>${d.getDate()}</b>${tasks.slice(0,2).map(t=>`<span class="calendar-dot">${esc(t.title)}</span>`).join("")}</button>`; }).join("")}</div></section>`;
}

function renderNotes() {
  $("#pageTitle").textContent = "Notes & onderzoek";
  $("#view").innerHTML = `<div class="section-head"><div><span class="eyebrow">Kennis die terug te vinden is</span><h2>Leg vast, onderzoek en bewijs</h2><p>Een traceerbare lijn van vraag naar methode, bewijs en vervolgstap.</p></div><button class="button button--primary" data-action="${notesTab === "notes" ? "new-note" : "new-research"}">+ ${notesTab === "notes" ? "Nieuwe note" : "Onderzoek opzetten"}</button></div>${notesTab!=="notes"?`<div class="research-intro"><div><strong>Onderzoekscyclus</strong><p class="hint" style="margin:5px 0 0">Kies de methode op basis van je vraag, niet omdat hij bekend voelt.</p></div><div class="research-phases"><span class="phase-dot">Ontdekken</span><span class="phase-dot">Definiëren</span><span class="phase-dot">Valideren</span><span class="phase-dot">Reflecteren</span></div></div>`:""}<div class="tabs"><button class="tab ${notesTab === "notes" ? "is-active" : ""}" data-notes-tab="notes">Notes (${data.notes.length})</button><button class="tab ${notesTab === "research" ? "is-active" : ""}" data-notes-tab="research">Dossiers (${data.research.length})</button><button class="tab ${notesTab === "methods" ? "is-active" : ""}" data-notes-tab="methods">Methodenbibliotheek</button></div>${notesTab === "methods" ? methodsHtml() : savedContentHtml()}`;
}
function methodsHtml() { return `<div class="method-grid">${methods.map(m => {const meta=methodMeta[m.id];return `<button class="method-card" data-action="method-detail" data-method="${m.id}"><span>${m.icon}</span><h3>${m.name}</h3><p>${m.text}</p><div class="method-meta"><small>${meta.phase}</small><small>${meta.duration}</small></div></button>`;}).join("")}</div>`; }
function savedContentHtml() {
  const items = notesTab === "notes" ? data.notes : data.research;
  return `<div class="toolbar"><input id="contentSearch" class="control search" type="search" placeholder="Zoek op titel of inhoud..." /><select id="contentSort" class="control"><option value="new">Nieuwste eerst</option><option value="old">Oudste eerst</option><option value="title">Op titel</option></select></div><div id="savedContent">${contentCards(items)}</div>`;
}
function contentCards(items, preserveOrder = false) {
  const ordered = preserveOrder ? items : items.slice().sort((a,b)=>(b.updatedAt||b.createdAt).localeCompare(a.updatedAt||a.createdAt));
  return ordered.length ? ordered.map(x => {const score=researchQuality(x);return `<article class="note-card"><div class="note-card-head"><div>${notesTab === "research" ? `<span class="badge badge--blue">${esc(methodName(x.method))}</span><span class="badge">${esc(x.status||"Opzet")}</span>` : `<span class="badge">${esc(x.status || "Actief")}</span>`}<h3>${esc(x.title)}</h3></div><div class="task-actions"><button data-action="edit-${notesTab === "research" ? "research" : "note"}" data-id="${x.id}" title="Bewerken">✎</button><button data-action="delete-${notesTab === "research" ? "research" : "note"}" data-id="${x.id}" title="Verwijderen">×</button></div></div><p>${esc(x.conclusion||x.content||answerPreview(x.answers))}</p>${notesTab==="research"?`<div class="quality-meter" title="Dossiervulling ${score}%"><i style="width:${score}%"></i></div>`:""}<footer><time>Bijgewerkt ${prettyDate(x.updatedAt || x.createdAt, true)}${notesTab==='research'?` · dossier ${score}%`:''}</time><span>${icon("arrow",14)}</span></footer></article>`;}).join("") : `<div class="card empty"><span>${notesTab === "notes" ? icon("note",34) : icon("research",34)}</span><h3>Nog niets opgeslagen</h3><p>Begin klein; je kunt alles later aanpassen.</p></div>`;
}
function researchQuality(x){const checks=[x.title,x.objective,x.hypothesis,x.participants,x.content,x.evidence,x.conclusion,x.nextStep,(x.answers||[]).some(a=>a.answer)];return Math.round(checks.filter(Boolean).length/checks.length*100);}
function answerPreview(answers = []) { return answers.filter(a => a.answer).map(a => `${a.question}: ${a.answer}`).join("\n\n"); }

function renderNotifications() {
  $("#pageTitle").textContent = "Meldingen"; const list = notifications();
  $("#view").innerHTML = `<div class="section-head"><div><span class="eyebrow">Wat vraagt je aandacht?</span><h2>Komende deadlines</h2><p>Automatisch opgebouwd uit je planner.</p></div></div><section class="card notification-group">${list.length ? list.map(n => `<button class="notification" data-action="edit-task" data-id="${n.id}"><span class="notification-icon">${n.days < 0 ? "!" : n.days <= 1 ? "◷" : "□"}</span><span><h3>${esc(n.title)}</h3><p>${esc(n.description || "Deze taak staat binnenkort gepland.")}</p></span><time><span class="badge ${n.urgent ? "badge--urgent" : ""}">${esc(n.label)}</span></time></button>`).join("") : `<div class="empty"><span>✓</span><h3>Alles rustig</h3><p>Er zijn geen deadlines binnen zeven dagen.</p></div>`}</section>`;
}

function renderProfile() {
  $("#pageTitle").textContent = "Profiel"; const all = [...data.tasks.map(x=>({...x,type:"Taak"})),...data.notes.map(x=>({...x,type:"Note"})),...data.research.map(x=>({...x,type:"Onderzoek"}))]; const filtered=profileFilter==="all"?all:all.filter(x=>x.type.toLowerCase()===profileFilter);
  $("#view").innerHTML = `<div class="profile-hero" ${currentUser.banner?`style="background-image:url('${currentUser.banner}')"`:""}><button class="button banner-upload" data-action="upload-banner">${icon("image")} Banner wijzigen</button><button class="avatar profile-avatar" data-avatar data-action="upload-photo"></button><button class="button profile-upload" data-action="upload-photo" style="background:var(--paper)">Foto wijzigen</button><input id="photoInput" type="file" accept="image/png,image/jpeg,image/webp" hidden><input id="bannerInput" type="file" accept="image/png,image/jpeg,image/webp" hidden></div><div class="profile-grid"><section class="card profile-summary"><span class="eyebrow">Mijn profiel</span><h2>${esc(currentUser.name)}</h2><p>${esc(currentUser.email)}</p><div class="stats" style="grid-template-columns:1fr 1fr;margin:22px 0"><div class="stat"><span><strong>${data.tasks.filter(t=>t.status==='done').length}</strong><small>Afgerond</small></span></div><div class="stat"><span><strong>${data.notes.length+data.research.length}</strong><small>Opgeslagen</small></span></div></div><button class="button button--soft button--wide" data-action="edit-profile">Gegevens bewerken</button><button class="button button--danger button--wide" data-action="logout" style="margin-top:9px">Uitloggen</button></section><section><div class="section-head" style="margin-top:0"><div><h2>Mijn opgeslagen werk</h2><p>Filter snel door je recente inhoud.</p></div></div><div class="filter-chips">${[["all","Alles"],["taak","Taken"],["note","Notes"],["onderzoek","Onderzoek"]].map(([id,l])=>`<button class="chip ${profileFilter===id?'is-active':''}" data-profile-filter="${id}">${l}</button>`).join("")}</div><div class="item-list">${filtered.slice().sort((a,b)=>(b.updatedAt||b.createdAt||b.date).localeCompare(a.updatedAt||a.createdAt||a.date)).slice(0,8).map(x=>`<button class="list-item" data-action="profile-open" data-kind="${x.type}" data-id="${x.id}"><span class="list-icon">${x.type==='Taak'?icon('task'):x.type==='Note'?icon('note'):icon('research')}</span><span><h4>${esc(x.title)}</h4><p>${x.type} · ${prettyDate(x.updatedAt||x.createdAt||x.date,true)}</p></span><span>${icon("arrow",14)}</span></button>`).join('')||`<div class="card empty"><p>Nog geen opgeslagen items.</p></div>`}</div></section></div>`; updateIdentity();
}

function showModal(html) { $("#modalContent").innerHTML = html; $("#modal").classList.remove("is-hidden"); setTimeout(() => $("#modalContent input, #modalContent textarea")?.focus(), 40); }
function closeModal() { $("#modal").classList.add("is-hidden"); $("#modalContent").innerHTML = ""; }
function toast(message) { const el=$("#toast"); el.textContent=message; el.classList.add("is-visible"); clearTimeout(toast.timer); toast.timer=setTimeout(()=>el.classList.remove("is-visible"),2600); }

function taskModal(task = {}, presetDate = "") {
  const selectedDate = task.date >= isoDate() ? task.date : (presetDate >= isoDate() ? presetDate : isoDate());
  showModal(`<span class="eyebrow">Planner · concrete afspraak</span><h2>${task.id ? "Taak bewerken" : "Nieuwe taak inplannen"}</h2><p class="hint">Datum en tijd worden direct zichtbaar in Kanban, agenda en meldingen.</p><form id="taskForm" class="form-grid"><input type="hidden" name="id" value="${esc(task.id||"")}"><label class="field field--wide">Titel<input name="title" required maxlength="100" value="${esc(task.title||"")}" placeholder="Wat moet er concreet af zijn?"></label><label class="field">Project<input name="project" value="${esc(task.project||"")}" placeholder="Bijv. Examenproject"></label><label class="field">Eerstvolgende status<select name="status"><option value="todo" ${(task.status||'todo')==='todo'?'selected':''}>Te doen</option><option value="doing" ${task.status==='doing'?'selected':''}>Bezig</option><option value="done" ${task.status==='done'?'selected':''}>Afgerond</option></select></label><label class="field field--wide">Omschrijving<textarea name="description" placeholder="Context, gewenste uitkomst en eerstvolgende stap">${esc(task.description||"")}</textarea></label><label class="field">Deadline<input name="date" type="date" min="${isoDate()}" required value="${esc(selectedDate)}"></label><label class="field">Uiterlijk om<input name="time" type="time" required value="${esc(task.time||"17:00")}"></label><label class="field">Prioriteit<select name="priority"><option value="low" ${task.priority==='low'?'selected':''}>Laag</option><option value="normal" ${(task.priority||'normal')==='normal'?'selected':''}>Normaal</option><option value="high" ${task.priority==='high'?'selected':''}>Hoog</option><option value="urgent" ${task.priority==='urgent'?'selected':''}>Urgent</option></select></label><label class="field">Herinnering<select name="reminder"><option value="7" ${task.reminder==='7'?'selected':''}>7 dagen vooraf</option><option value="3" ${(task.reminder||'3')==='3'?'selected':''}>3 dagen vooraf</option><option value="1" ${task.reminder==='1'?'selected':''}>1 dag vooraf</option><option value="0" ${task.reminder==='0'?'selected':''}>Alleen op de dag</option></select></label><p id="taskError" class="form-message field--wide"></p><div class="form-actions field--wide"><button type="button" class="button button--soft" data-close-modal>Annuleren</button><button type="button" data-action="save-task" class="button button--primary">${icon("calendar")} ${task.id?"Planning bijwerken":"Taak inplannen"}</button></div></form>`);
}
function noteModal(note = {}) { showModal(`<span class="eyebrow">Note</span><h2>${note.id?"Note bewerken":"Nieuwe note"}</h2><form id="noteForm" class="stack-form"><input type="hidden" name="id" value="${esc(note.id||"")}"><label class="field">Titel<input name="title" required value="${esc(note.title||"")}" placeholder="Een herkenbare titel"></label><label class="field">Status<select name="status"><option value="active" ${note.status==='active'?'selected':''}>Actief</option><option value="idea" ${note.status==='idea'?'selected':''}>Idee</option><option value="archived" ${note.status==='archived'?'selected':''}>Gearchiveerd</option></select></label><label class="field">Inhoud<textarea name="content" required placeholder="Schrijf vrij; je kunt dit later altijd aanscherpen.">${esc(note.content||"")}</textarea></label><p id="noteError" class="form-message"></p><div class="form-actions"><button type="button" class="button button--soft" data-close-modal>Annuleren</button><button type="button" data-action="save-note" class="button button--primary">Bewaren</button></div></form>`); }
function researchModal(item = {}, selectedMethod = "") {
  const method = methods.find(m=>m.id===(item.method||selectedMethod)) || methods[0]; const oldAnswers = Object.fromEntries((item.answers||[]).map(a=>[a.question,a.answer]));
  const meta=methodMeta[method.id];
  showModal(`<span class="eyebrow">Onderzoeksdossier · ${meta.phase}</span><h2>${item.id?"Onderzoek aanscherpen":"Onderzoek opzetten"}</h2><form id="researchForm" class="stack-form"><input type="hidden" name="id" value="${esc(item.id||"")}"><div class="form-grid"><label class="field">Methode<select name="method" id="researchMethod">${methods.map(m=>`<option value="${m.id}" ${(item.method||selectedMethod||'desk')===m.id?'selected':''}>${m.name}</option>`).join("")}</select></label><label class="field">Fase / status<select name="status"><option value="opzet" ${(item.status||'opzet')==='opzet'?'selected':''}>Opzet</option><option value="uitvoering" ${item.status==='uitvoering'?'selected':''}>In uitvoering</option><option value="analyse" ${item.status==='analyse'?'selected':''}>Analyse</option><option value="afgerond" ${item.status==='afgerond'?'selected':''}>Afgerond</option></select></label><label class="field field--wide">Hoofdonderzoeksvraag<input name="title" required value="${esc(item.title||"")}" placeholder="Hoe kunnen we… / Waarom gebeurt…?"></label><label class="field field--wide">Doel en besliscontext<textarea name="objective" required placeholder="Welke ontwerpbeslissing moet dit onderzoek mogelijk maken?">${esc(item.objective||"")}</textarea></label><label class="field">Hypothese / aanname<textarea name="hypothesis" placeholder="We verwachten dat… omdat…">${esc(item.hypothesis||"")}</textarea></label><label class="field">Deelnemers / bronnen<textarea name="participants" placeholder="Wie of wat, selectiecriteria en hoeveelheid">${esc(item.participants||"")}</textarea></label><label class="field field--wide">Uitvoering en ruwe notities<textarea name="content" placeholder="Datum, context, werkwijze, observaties en citaten">${esc(item.content||"")}</textarea></label><label class="field">Bewijs / bijlagen<textarea name="evidence" placeholder="Bronlinks, bestandsnamen, quotes, meetwaarden">${esc(item.evidence||"")}</textarea></label><label class="field">Beperkingen<textarea name="limitations" placeholder="Bias, steekproef, onzekerheid, wat niet onderzocht is">${esc(item.limitations||"")}</textarea></label><label class="field field--wide">Conclusie<textarea name="conclusion" placeholder="Antwoord op je hoofdvraag, alleen wat het bewijs draagt">${esc(item.conclusion||"")}</textarea></label><label class="field field--wide">Ontwerpbesluit / volgende stap<textarea name="nextStep" placeholder="Daarom gaan we concreet… Dit toetsen we daarna met…">${esc(item.nextStep||"")}</textarea></label></div><div id="researchQuestions">${researchQuestions(method,oldAnswers)}</div><p id="researchError" class="form-message"></p><div class="form-actions"><button type="button" class="button button--soft" data-close-modal>Annuleren</button><button type="button" data-action="save-research" class="button button--primary">${icon("check")} Dossier opslaan</button></div></form>`);
}
function researchQuestions(method, answers={}) { const meta=methodMeta[method.id];return `<div class="card" style="padding:18px"><span class="eyebrow">Praktisch protocol · ${method.name}</span><div class="method-meta"><small>${meta.duration}</small><small>${meta.people}</small><small>Output: ${meta.output}</small></div><ol style="line-height:1.8;color:var(--muted)">${meta.steps.map(s=>`<li>${esc(s)}</li>`).join("")}</ol>${method.prompts.map((q,i)=>`<label class="field" style="margin-top:12px">${esc(q)}<textarea name="answer_${i}" data-question="${esc(q)}" style="min-height:72px">${esc(answers[q]||"")}</textarea></label>`).join("")}</div>`; }
function methodDetail(id) { const m=methods.find(x=>x.id===id),meta=methodMeta[id]; showModal(`<span class="eyebrow">${meta.phase} · ${meta.duration}</span><h2>${m.icon} ${m.name}</h2><p style="color:var(--muted);line-height:1.7">${m.text}</p><div class="card"><div class="method-meta"><small>${meta.people}</small><small>Output: ${meta.output}</small></div><strong style="display:block;margin-top:15px">Uitvoerbaar stappenplan</strong><ol style="line-height:1.8;color:var(--muted)">${meta.steps.map(s=>`<li>${esc(s)}</li>`).join("")}</ol><strong>Bewijsvragen</strong><ol style="line-height:1.8;color:var(--muted)">${m.prompts.map(p=>`<li>${esc(p)}</li>`).join("")}</ol></div><div class="form-actions"><button class="button button--primary" data-action="start-method" data-method="${m.id}">Dossier starten ${icon("arrow")}</button></div>`); }
function profileModal() { showModal(`<span class="eyebrow">Account</span><h2>Gegevens bewerken</h2><form id="profileForm" class="stack-form"><label class="field">Naam<input name="name" required value="${esc(currentUser.name)}"></label><label class="field">E-mailadres<input name="email" type="email" required value="${esc(currentUser.email)}"></label><label class="field">Nieuw wachtwoord <small class="hint">Laat leeg om niet te wijzigen</small><input name="password" type="password" minlength="6" placeholder="Minimaal 6 tekens"></label><div class="form-actions"><button type="button" class="button button--soft" data-close-modal>Annuleren</button><button class="button button--primary">Wijzigingen opslaan</button></div></form>`); }

function parseDate(line) { const iso=line.match(/\b(20\d{2})[-/](\d{1,2})[-/](\d{1,2})\b/); if(iso)return `${iso[1]}-${iso[2].padStart(2,"0")}-${iso[3].padStart(2,"0")}`; const nl=line.match(/\b(\d{1,2})[-/](\d{1,2})(?:[-/](20\d{2}))?\b/); if(nl)return `${nl[3]||new Date().getFullYear()}-${nl[2].padStart(2,"0")}-${nl[1].padStart(2,"0")}`; if(/morgen/i.test(line))return isoDate(new Date(Date.now()+86400000)); return ""; }
function cleanCaptureTitle(line){return line.replace(/\b(deadline|opleveren|inleveren|afspraak|todo|taak)\b\s*:?/i,"").replace(/\b(20\d{2}[-/]\d{1,2}[-/]\d{1,2}|\d{1,2}[-/]\d{1,2}(?:[-/]20\d{2})?)\b/,"").trim().slice(0,90)||"Nieuwe taak";}

document.addEventListener("click", e => {
  const routeButton=e.target.closest("[data-route]"); if(routeButton){navigate(routeButton.dataset.route);return;}
  if(e.target.closest("[data-close-modal]")||e.target===$("#modal")){closeModal();return;}
  const tab=e.target.closest("[data-notes-tab]"); if(tab){notesTab=tab.dataset.notesTab;render();return;}
  const ptab=e.target.closest("[data-planner-tab]"); if(ptab){plannerTab=ptab.dataset.plannerTab;render();return;}
  const filter=e.target.closest("[data-profile-filter]");if(filter){profileFilter=filter.dataset.profileFilter;render();return;}
  const button=e.target.closest("[data-action]"); if(!button)return; const id=button.dataset.id; const action=button.dataset.action;
  if(action==="toggle-theme")toggleTheme();
  if(action==="save-task")saveTaskForm($("#taskForm"));
  if(action==="save-note")saveNoteForm($("#noteForm"));
  if(action==="save-research")saveResearchForm($("#researchForm"));
  if(action==="new-task")taskModal();
  if(action==="edit-task")taskModal(data.tasks.find(t=>t.id===id));
  if(action==="delete-task"&&confirm("Deze taak verwijderen?")){data.tasks=data.tasks.filter(t=>t.id!==id);saveData();render();}
  if(action==="advance-task"){const t=data.tasks.find(x=>x.id===id);t.status=t.status==="todo"?"doing":t.status==="doing"?"done":"todo";saveData();render();}
  if(action==="day-task"){const first=data.tasks.find(t=>t.date===button.dataset.date);first?taskModal(first):taskModal({},button.dataset.date);}
  if(action==="month-prev"||action==="month-next"){calendarCursor=new Date(calendarCursor.getFullYear(),calendarCursor.getMonth()+(action==="month-next"?1:-1),1);render();}
  if(action==="analyze-capture")analyzeCapture(); if(action==="commit-capture")commitCapture();
  if(action==="new-note")noteModal(); if(action==="edit-note")noteModal(data.notes.find(n=>n.id===id));
  if(action==="delete-note"&&confirm("Deze note verwijderen?")){data.notes=data.notes.filter(n=>n.id!==id);saveData();render();}
  if(action==="new-research")researchModal(); if(action==="edit-research")researchModal(data.research.find(n=>n.id===id));
  if(action==="delete-research"&&confirm("Dit onderzoek verwijderen?")){data.research=data.research.filter(n=>n.id!==id);saveData();render();}
  if(action==="method-detail")methodDetail(button.dataset.method); if(action==="start-method"){closeModal();researchModal({},button.dataset.method);}
  if(action==="edit-profile")profileModal(); if(action==="upload-photo")$("#photoInput")?.click(); if(action==="upload-banner")$("#bannerInput")?.click();
  if(action==="logout"){localStorage.removeItem(SESSION_KEY);session=null;currentUser=null;location.hash="";showAuth();}
  if(action==="profile-open"){if(button.dataset.kind==="Taak")taskModal(data.tasks.find(x=>x.id===id));else if(button.dataset.kind==="Note")noteModal(data.notes.find(x=>x.id===id));else researchModal(data.research.find(x=>x.id===id));}
});

document.addEventListener("submit", e => {
  e.preventDefault(); const form=e.target;
  if(form.id==="authForm")return submitAuth();
  if(form.id==="taskForm")return saveTaskForm(form);
  if(form.id==="noteForm")return saveNoteForm(form);
  if(form.id==="researchForm")return saveResearchForm(form);
  if(form.id==="profileForm"){const fd=new FormData(form),name=fd.get("name").trim(),email=fd.get("email").trim().toLowerCase(),password=fd.get("password");if(users.some(u=>u.email===email&&u.id!==currentUser.id)){toast("Dit e-mailadres is al in gebruik.");return;}currentUser.name=name;currentUser.email=email;if(password)currentUser.password=password;write(USERS_KEY,users);closeModal();updateIdentity();render();toast("Profiel bijgewerkt.");}
});

function formObject(form) { return Object.fromEntries(new FormData(form).entries()); }
function showFormError(id, message) { const el=$(id); if(el) el.textContent=message; toast(message); }
function saveTaskForm(form) {
  if(!form || !form.reportValidity()) return;
  const obj=formObject(form), now=new Date().toISOString(), deadline=new Date(`${obj.date}T${obj.time}`);
  if(Number.isNaN(deadline.getTime())) return showFormError("#taskError","Kies een geldige datum en tijd.");
  if(obj.date < isoDate()) return showFormError("#taskError","Een deadline kan niet in het verleden liggen.");
  const before=JSON.stringify(data.tasks), old=data.tasks.find(x=>x.id===obj.id);
  if(old) Object.assign(old,obj,{updatedAt:now}); else data.tasks.push({...obj,id:uid(),createdAt:now,updatedAt:now});
  if(!saveData()){data.tasks=JSON.parse(before);return;}
  closeModal(); render(); toast(`Taak opgeslagen: ${prettyDate(obj.date)} om ${obj.time}.`);
}
function saveNoteForm(form) {
  if(!form || !form.reportValidity()) return;
  const obj=formObject(form),now=new Date().toISOString(),before=JSON.stringify(data.notes),old=data.notes.find(x=>x.id===obj.id);
  if(old) Object.assign(old,obj,{updatedAt:now}); else data.notes.push({...obj,id:uid(),createdAt:now,updatedAt:now});
  if(!saveData()){data.notes=JSON.parse(before);return;}
  closeModal(); render(); toast("Note opgeslagen.");
}
function saveResearchForm(form) {
  if(!form || !form.reportValidity()) { showFormError("#researchError","Vul minimaal de hoofdvraag en het onderzoeksdoel in."); return; }
  const obj=formObject(form),now=new Date().toISOString(),before=JSON.stringify(data.research),answers=$$("[data-question]",form).map(el=>({question:el.dataset.question,answer:el.value.trim()}));
  Object.keys(obj).filter(k=>k.startsWith("answer_")).forEach(k=>delete obj[k]);
  const old=data.research.find(x=>x.id===obj.id); if(old) Object.assign(old,obj,{answers,updatedAt:now}); else data.research.push({...obj,id:uid(),answers,createdAt:now,updatedAt:now});
  if(!saveData()){data.research=JSON.parse(before);return;}
  closeModal(); notesTab="research"; render(); toast("Onderzoeksdossier opgeslagen.");
}

document.addEventListener("change", e => {
  if(e.target.id==="researchMethod"){const m=methods.find(x=>x.id===e.target.value);$("#researchQuestions").innerHTML=researchQuestions(m);}
  if(e.target.id==="photoInput"&&e.target.files[0])saveProfileImage(e.target.files[0],"photo",520,520);
  if(e.target.id==="bannerInput"&&e.target.files[0])saveProfileImage(e.target.files[0],"banner",1600,520);
  if(e.target.matches("[data-draft-type]")){captureDraft[Number(e.target.dataset.draftType)].type=e.target.value;$("#analysisResult").innerHTML=analysisHtml();}
  if(e.target.id==="contentSort"){
    const source=[...(notesTab==="notes"?data.notes:data.research)];
    if(e.target.value==="old") source.sort((a,b)=>(a.updatedAt||a.createdAt).localeCompare(b.updatedAt||b.createdAt));
    if(e.target.value==="title") source.sort((a,b)=>a.title.localeCompare(b.title,"nl"));
    if(e.target.value==="new") source.sort((a,b)=>(b.updatedAt||b.createdAt).localeCompare(a.updatedAt||a.createdAt));
    $("#savedContent").innerHTML=contentCards(source, true);
  }
});
document.addEventListener("input", e=>{if(e.target.id==="contentSearch"){const q=e.target.value.toLowerCase();const source=notesTab==="notes"?data.notes:data.research;$("#savedContent").innerHTML=contentCards(source.filter(x=>`${x.title} ${x.content} ${methodName(x.method)}`.toLowerCase().includes(q)));}if(e.target.matches("[data-draft-title]"))captureDraft[Number(e.target.dataset.draftTitle)].title=e.target.value;});

function saveProfileImage(file,key,maxWidth,maxHeight){if(file.size>6_000_000){toast("Kies een afbeelding kleiner dan 6 MB.");return;}const reader=new FileReader();reader.onload=()=>{const img=new Image();img.onload=()=>{const ratio=Math.min(maxWidth/img.width,maxHeight/img.height,1),canvas=document.createElement("canvas");canvas.width=Math.round(img.width*ratio);canvas.height=Math.round(img.height*ratio);canvas.getContext("2d").drawImage(img,0,0,canvas.width,canvas.height);currentUser[key]=canvas.toDataURL("image/jpeg",.82);try{write(USERS_KEY,users);render();toast(key==="banner"?"Profielbanner lokaal opgeslagen.":"Profielfoto lokaal opgeslagen.");}catch{toast("De browseropslag is vol. Kies een kleinere afbeelding.");}};img.src=reader.result;};reader.readAsDataURL(file);}

$("#authSwitch").addEventListener("click",()=>{authMode=authMode==="login"?"register":"login";const reg=authMode==="register";$("#authTitle").textContent=reg?"Maak je lokale studio":"Log in bij je studio";$("#authIntro").textContent=reg?"Maak één persoonlijk account voor deze browser.":"Alles staat lokaal en privé opgeslagen op dit apparaat.";$("#authSubmitText").textContent=reg?"Account maken":"Inloggen";$("#authSwitchText").textContent=reg?"Heb je al een account?":"Nog geen account?";$("#authSwitch").textContent=reg?"Log hier in":"Registreer lokaal";$(".auth-register-field").classList.toggle("is-hidden",!reg);$("#authError").textContent="";});
$(".password-toggle").addEventListener("click",()=>{const i=$("#authPassword");i.type=i.type==="password"?"text":"password";});
function submitAuth(){const name=$("#authName").value.trim(),email=$("#authEmail").value.trim().toLowerCase(),password=$("#authPassword").value,error=$("#authError");error.textContent="";if(!email||password.length<6){error.textContent="Vul een geldig e-mailadres en minimaal 6 tekens in.";return;}if(authMode==="register"){if(!name){error.textContent="Vul ook je naam in.";return;}if(users.some(u=>u.email===email)){error.textContent="Er bestaat al een lokaal account met dit e-mailadres.";return;}currentUser={id:uid(),name,email,password,photo:""};users.push(currentUser);write(USERS_KEY,users);}else{currentUser=users.find(u=>u.email===email&&u.password===password);if(!currentUser){error.textContent="E-mailadres of wachtwoord klopt niet.";return;}}session={userId:currentUser.id};write(SESSION_KEY,session);showApp();toast(`Welkom, ${currentUser.name.split(" ")[0]}.`);}

window.addEventListener("hashchange",()=>{if(currentUser)navigate(location.hash.replace("#","")||"home");});
boot();
