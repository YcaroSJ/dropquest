import { brl, cents, split, balances, settle, pixKey, pixCode, plain, dist, rumo, ponto, metros, periodo } from './logica.js';
import { link, simples } from './ler.js';

// chave publicável: pode ficar no app, quem protege os dados são as regras do banco
const API = 'https://iokttbkjhtcegcpwmzif.supabase.co', CHAVE = 'sb_publishable_A0hxSWTYxswX1bZ68n99Eg_AhJOna_X', sb = supabase.createClient(API, CHAVE);
const SITE = 'https://ycarosj.github.io/dropquest/';
const $ = i => document.getElementById(i), esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';');
const COL = ['#a78bfa', '#e4e4e7', '#c4b5fd', '#a1a1aa', '#ddd6fe', '#9575f5', '#c9c9d1'];
const ICON = { map: 'M12 21s7-6 7-12a7 7 0 0 0-14 0c0 6 7 12 7 12zM12 11.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z', car: 'M3 16v-4l2-5h14l2 5v4zM3 12h18M7 16v3M17 16v3', bag: 'M5 9h14l1 12H4zM8 9V7a4 4 0 0 1 8 0v2', drop: 'M7 3h10v3H7zM8 6c0 2-3 3-3 6v6a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3v-6c0-3-3-4-3-6M5 14h14', bill: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6', check: 'M5 12l5 5 9-10', back: 'M15 5l-7 7 7 7', seta: 'M12 3l7 17-7-4-7 4z', pin: 'M12 21s7-6 7-12a7 7 0 0 0-14 0c0 6 7 12 7 12zM12 9v.01' };
const SIMB = { mapa: 'Local', praia: 'Praia', barraca: 'Acampamento', fogo: 'Churrasco', cerveja: 'Bar', copo: 'Balada', musica: 'Show', festa: 'Festa', comida: 'Comida', teatro: 'Teatro', bola: 'Esporte', jogo: 'Jogos', carro: 'Estrada', aviao: 'Viagem' };
Object.assign(ICON, { mapa: ICON.map, carro: ICON.car, praia: 'M12 3v2M5 6l1.5 1.5M19 6l-1.500 1.500M8 12a4 4 0 0 1 8 0M3 16c2 0 2-1.500 4.500-1.500S10 16 12 16s2-1.500 4.500-1.500S19 16 21 16M3 20c2 0 2-1.500 4.500-1.500S10 20 12 20s2-1.500 4.500-1.500S19 20 21 20', barraca: 'M12 4L3 20h18zM12 12l-4 8h8z', fogo: 'M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-2 1-3.500 2.500-5 .5 1.500 1 2 2 2 1-2 .5-5 1.500-8z',
  cerveja: 'M6 8h10v12H6zM16 11h3v6h-3M6 8a2.500 2.500 0 0 1 3-4 3 3 0 0 1 5 0 2.500 2.500 0 0 1 2 4M9.500 12v4M12.500 12v4', copo: 'M5 4h14l-7 9zM12 13v7M8 20h8', musica: 'M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z', festa: 'M12 3a6 6 0 0 0-6 6c0 4 3 7 6 7s6-3 6-7a6 6 0 0 0-6-6zM12 16l-1.500 2h3zM12 18v3', comida: 'M7 3v7M4 3v4a3 3 0 0 0 6 0V3M7 10v11M17 12h-3c0-4 1-7 3-9v18', teatro: 'M5 4h14v8a7 7 0 0 1-14 0zM9 9v.01M15 9v.01M9 13c1.500 2 4.500 2 6 0',
  bola: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8l4 3-1.500 4.500h-5L8 11zM12 3v5M16 11l4.500-1.500M14.500 15.500l3 4M9.500 15.500l-3 4M8 11L3.500 9.500', jogo: 'M7 7h10a5 5 0 0 1 4.500 8c-1.500 2.500-3.500 1.500-4.500-.5H7c-1 2-3 3-4.500.5A5 5 0 0 1 7 7zM8 9.500v3M6.500 11h3M15.500 11v.01M18 11v.01', aviao: 'M21 4L3 11l6 3 3 6zM9 14l12-10',
  sino: 'M6 10a6 6 0 0 1 12 0c0 5 2 6 2 7H4c0-1 2-2 2-7zM10 20a2 2 0 0 0 4 0', gente: 'M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM3 20c0-4 3-6 6-6s6 2 6 6M18 8v6M15 11h6', relogio: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2' });
// símbolo sugerido pelo nome do evento; a pessoa pode trocar ao criar o rolê
const PISTAS = [['teatro', /teatro|espetaculo|comedy|stand.?up|circo|musical/], ['praia', /praia|aquatico|piscina|lago|represa|cachoeira/], ['fogo', /churras/], ['barraca', /acampa|camping|trilha|chacara|sitio/], ['jogo', /game|geek|anime|alien/], ['bola', /futebol|corrida|jogo|campeonato|monster trucks/], ['comida', /gastron|jantar|almoco|food|degusta/], ['festa', /reveillon|festa|baile|carnaval|aniversario/], ['copo', /funk|trap|dj |trance|balada|club/], ['cerveja', /bar\b|pub|boteco|cerveja|chopp/], ['aviao', /viagem|tour|passeio/]];
const sugere = (...t) => { for (const x of t) { const p = PISTAS.find(([, r]) => r.test(simples(x))); if (p) return p[0]; } return 'musica'; };
const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[n]}"/></svg>`;
const TABS = [['resumo', 'Rolê', 'map'], ['galera', 'Galera', 'car'], ['listas', 'Listas', 'bag'], ['vaquinha', 'Vaquinha', 'drop'], ['contas', 'Contas', 'bill']];
const native = !!window.Capacitor?.isNativePlatform?.(), ios = /iPhone|iPad/.test(navigator.userAgent) || navigator.maxTouchPoints > 1 && /Mac/.test(navigator.userAgent);
const installed = native || matchMedia('(display-mode: standalone)').matches || navigator.standalone;

let me = null, list = [], q = null, view = 'entrar', signup = true, redraw = () => {}, channel = null;

// ---------- dados ----------
function toast(t) { $('toast').textContent = t; $('toast').className = 'on'; clearTimeout(toast.t); toast.t = setTimeout(() => $('toast').className = '', 4500); }
const ERR = [['invalid login', 'E-mail ou senha errados'], ['already registered', 'Este e-mail já tem conta. Toque em "Já tenho conta"'], ['password should', 'A senha precisa ter pelo menos 6 letras ou números'], ['failed to fetch', 'Sem internet. Nada foi salvo'], ['networkerror', 'Sem internet. Nada foi salvo'], ['load failed', 'Sem internet. Nada foi salvo'], ['rate limit', 'Muitas tentativas. Espere alguns minutos'], ['duplicate key', 'Isso já foi registrado por alguém'], ['invalid input syntax for type uuid', 'Convite inválido']];
const explain = e => { const m = e.message || String(e); return ERR.find(([k]) => m.toLowerCase().includes(k))?.[1] || m[0].toUpperCase() + m.slice(1); };
const ok = async p => { const { data, error } = await p; if (error) throw error; return data; };

async function loadList() {
  const [l, sos] = await Promise.all([ok(sb.from('quests').select('*, members(user_id, r, x)').order('date')), ok(sb.from('locations').select('*').eq('lost', true))]);
  list = l.map(r => ({ ...r, lost: sos.filter(s => s.quest_id === r.id && s.user_id !== me && vale(s)).length }));
}
const vale = l => new Date(l.until) > new Date();
async function loadLocs(id = q.id) { return (await ok(sb.from('locations').select('*').eq('quest_id', id))).filter(vale); }
async function loadQuest(id) {
  const by = (t, s = '*') => ok(sb.from(t).select(s).eq('quest_id', id));
  const [quest, people, cars, riders, items, pay, exp, log, locs] = await Promise.all([ok(sb.from('quests').select('*').eq('id', id).single()),
    ok(sb.from('members').select('*, profiles(name)').eq('quest_id', id).order('joined_at')), by('cars'), by('riders'),
    ok(sb.from('items').select('*').eq('quest_id', id).order('created_at')), by('payments'), ok(sb.from('expenses').select('*').eq('quest_id', id).order('created_at')),
    ok(sb.from('log').select('*').eq('quest_id', id).order('id', { ascending: false }).limit(30)), loadLocs(id)]);
  const photos = exp.filter(e => e.photo).map(e => e.photo), urls = {};
  if (photos.length) for (const u of await ok(sb.storage.from('recibos').createSignedUrls(photos, 3600))) if (u.signedUrl) urls[u.path] = u.signedUrl;
  q = { ...quest, time: quest.time.slice(0, 5), people, cars, riders, items, pay, exp, log, urls, locs };
  if (myLoc() && !share) follow(id); // reabriu o app com o compartilhamento ainda ligado
}
async function refresh() { try { if (q) await loadQuest(q.id); else if (me) await loadList(); render(); } catch (e) { toast(explain(e)); } }
function listen() {
  if (channel) return;
  let t, tl; const warned = new Set(), soon = () => { clearTimeout(t); t = setTimeout(refresh, 300); };
  channel = sb.channel('tudo').on('postgres_changes', { event: '*', schema: 'public' }, ev => {
    if (ev.table !== 'locations') return soon();
    const n = ev.new; if (n?.lost && n.user_id !== me && !warned.has(n.user_id + n.quest_id)) { warned.add(n.user_id + n.quest_id); navigator.vibrate?.([300, 150, 300]); toast(q?.id === n.quest_id ? `${raw(n.user_id)} se perdeu. Abra Achar a galera` : 'Alguém se perdeu num rolê seu'); }
    if (n?.user_id && !n.lost) warned.delete(n.user_id + n.quest_id);
    if (!q) return soon(); clearTimeout(tl); tl = setTimeout(async () => { try { const id = q?.id, l = id && await loadLocs(id); if (l && q?.id === id) { q.locs = l; if (view !== 'vaquinha') render(); } } catch {} }, 400);
  }).subscribe();
}
// ---------- localização: só com o app aberto e só depois de a pessoa ligar ----------
let share = null, pos = null, heading = null;
const myLoc = () => q?.locs.find(l => l.user_id === me), geo = o => new Promise((r, x) => navigator.geolocation ? navigator.geolocation.getCurrentPosition(r, x, { enableHighAccuracy: true, timeout: 12000, maximumAge: 5000, ...o }) : x({ code: 2 }));
const coords = p => ({ lat: p.coords.latitude, lng: p.coords.longitude, acc: Math.round(p.coords.accuracy) });
const geoErr = e => e.code === 1 ? 'Permita o acesso à localização nos ajustes do celular' : 'Não consegui achar sua posição. Vá para um lugar mais aberto e tente de novo';
async function put(id, d) { // liga do zero ou atualiza a que já existe
  if (q?.id === id && myLoc()) { const r = await ok(sb.from('locations').update(d).eq('quest_id', id).eq('user_id', me).select()); if (r.length) return; }
  await ok(sb.from('locations').delete().eq('quest_id', id).eq('user_id', me)); await ok(sb.from('locations').insert({ quest_id: id, ...d }));
}
function follow(id) {
  unfollow(); let last = 0;
  const watch = navigator.geolocation?.watchPosition(p => { pos = coords(p); if (view === 'radar' && Date.now() - last > 2000) { last = Date.now(); render(); } }, () => {}, { enableHighAccuracy: true, maximumAge: 2000 });
  const timer = setInterval(async () => {
    if (document.hidden) return;
    try { pos = coords(await geo()); const r = await ok(sb.from('locations').update(pos).eq('quest_id', id).eq('user_id', me).select()); if (!r.length) unfollow(); } catch {}
    if (view === 'radar') render();
  }, 20000);
  share = { watch, timer };
}
function unfollow() { if (share) { navigator.geolocation?.clearWatch(share.watch); clearInterval(share.timer); share = null; pos = null; } }
function compass() { // no iPhone precisa ser pedida dentro do toque
  const on = e => { const h = e.webkitCompassHeading ?? (e.absolute && e.alpha !== null ? 360 - e.alpha : null); if (h !== null) { heading = h; $('view').style.setProperty('--h', h); } };
  if (compass.on) return; compass.on = true;
  if (window.DeviceOrientationEvent?.requestPermission) DeviceOrientationEvent.requestPermission().then(r => r === 'granted' && addEventListener('deviceorientation', on)).catch(() => {});
  else addEventListener('deviceorientationabsolute', on);
}
const near = () => { const eu = pos || (myLoc()?.lat != null ? myLoc() : null); return q.locs.filter(l => l.user_id !== me && vale(l)).map(l => ({ ...l, d: eu && l.lat != null ? dist(eu, l) : null, b: eu && l.lat != null ? rumo(eu, l) : null })).sort((a, b) => b.lost - a.lost || (a.d ?? 1e9) - (b.d ?? 1e9)); };
const mapa = l => `https://www.google.com/maps/search/?api=1&query=${l.lat},${l.lng}`, ago = t => { const m = Math.floor((Date.now() - new Date(t)) / 6e4); return m < 1 ? 'agora' : `há ${m < 60 ? m + ' min' : Math.floor(m / 60) + ' h'}`; };
const sos = () => q.locs.filter(l => l.lost && l.user_id !== me && vale(l)).map(l => `<button class="alert wide" data-act="go" data-v="radar">${nm(l.user_id)} se perdeu${l.meet ? ': ' + esc(l.meet) : ''}. Toque para achar</button>`).join('');

// ---------- avisos no celular (Web Push) ----------
const podeAvisar = !native && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
let avisando = false, instalar = null, alvo = null;
const sub = async () => (await navigator.serviceWorker.ready).pushManager.getSubscription();
const gravaSub = s => { const j = s.toJSON(); return ok(sb.rpc('ligar_avisos', { e: j.endpoint, p: j.keys.p256dh, a: j.keys.auth, m: mudos() })); };
async function ligaAvisos() {
  if (await Notification.requestPermission() !== 'granted') throw new Error('Os avisos estão bloqueados. Libere as notificações nos ajustes do celular');
  const { publica } = await (await fetch(API + '/functions/v1/avisar', { headers: { apikey: CHAVE } })).json(), k = atob(publica.replace(/-/g, '+').replace(/_/g, '/'));
  const s = await sub() || await (await navigator.serviceWorker.ready).pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: Uint8Array.from(k, c => c.charCodeAt()) });
  await gravaSub(s); avisando = true;
}
async function desligaAvisos() { const s = podeAvisar && await sub(); if (s) { await ok(sb.rpc('desligar_avisos', { e: s.endpoint })); await s.unsubscribe(); } avisando = false; }
if (podeAvisar) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
  navigator.serviceWorker.addEventListener('message', e => abre(e.data));
}
addEventListener('beforeinstallprompt', e => { e.preventDefault(); instalar = e; });
function abre(d) { if (/^[0-9a-f-]{36}$/.test(d?.role) && [...TABS.map(t => t[0]), 'radar'].includes(d.tela)) { if (me && view !== 'carregando') { document.querySelectorAll('dialog[open]').forEach(x => x.close()); q = null; go(d.tela, d.role); } else alvo = d; } }

// ---------- agenda de eventos ----------
let agenda = null, filtro = 'tudo';
const hoje = () => new Date().toLocaleDateString('sv');
async function loadAgenda() { const r = await fetch((native ? SITE : '') + 'eventos.json', { cache: 'no-cache' }); if (!r.ok) throw new Error('A agenda não abriu. Tente de novo em alguns minutos'); agenda = await r.json(); }
const dia = d => new Date(d + 'T12:00').toLocaleDateString('pt-BR', { weekday: 'short', day: 'numeric', month: 'short', ...(d.slice(0, 4) !== hoje().slice(0, 4) && { year: 'numeric' }) });

let busy = false;
async function save(fn) { // grava, recarrega e mostra; erro vira aviso
  if (busy) return false; busy = true;
  try { await fn(); await (q ? loadQuest(q.id) : loadList()); render(); return true; } catch (e) { toast(explain(e)); return false; } finally { busy = false; }
}

// ---------- cálculos do rolê ----------
const P = i => q.people.find(p => p.user_id === i), raw = i => P(i)?.profiles.name || 'Alguém', nm = i => i === me ? 'Você' : esc(raw(i));
const mine = () => P(me), isBoss = () => q.boss === me, w = i => 1 + (P(i)?.x || 0);
const going = () => q.people.filter(p => p.r === 'sim').map(p => p.user_id), heads = () => going().reduce((a, i) => a + w(i), 0);
const weights = ids => Object.fromEntries(ids.map(i => [i, w(i)])), shares = () => split(q.goal, weights(going()));
const seats = () => q.cars.reduce((a, c) => a + c.seats, 0), on = c => [c.driver, ...q.riders.filter(r => r.car_id === c.id).map(r => r.user_id)];
const raised = () => q.pay.reduce((a, p) => a + (p.s === 'ok' ? p.v : 0), 0), spent = () => q.exp.reduce((a, e) => a + e.v, 0);
const bought = it => q.exp.find(e => e.item_id === it.id), payOf = i => q.pay.find(p => p.user_id === i);
const when = r => new Date(r.date + 'T' + r.time), day = r => when(r).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
const left = r => { const a = when(r), n = new Date(); a.setHours(0, 0, 0, 0); n.setHours(0, 0, 0, 0); const d = Math.round((a - n) / 864e5); return d > 1 ? `Faltam ${d} dias` : d === 1 ? 'É amanhã' : d === 0 ? 'É hoje' : 'Já rolou'; };
const pl = (n, one, many) => `${n} ${n === 1 ? one : many}`;

// ---------- telas ----------
const av = i => `<span class="av" style="background:${COL[Math.max(0, q.people.findIndex(p => p.user_id === i)) % COL.length]}" title="${esc(raw(i))}">${esc([...raw(i)][0].toUpperCase())}</span>`;
const btn = (a, t, c = 'lite', v = '') => `<button class="${c}" data-act="${a}" data-v="${v}">${t}</button>`;
const head = sub => `<button class="back" data-act="go" data-v="inicio">${ic('back')}Rolês</button><h1>${esc(q.name)}</h1><p>${sub}</p>`;
const install = () => installed ? '' : `<h2>Baixe o app</h2>${(ios ? ['iphone', 'android'] : ['android', 'iphone']).map((k, i) => btn(k, k === 'iphone' ? 'Instalar no iPhone' : 'Instalar no Android', i ? 'cta lite' : 'cta')).join('')}`;
const TIPOS = [['radar', 'Alguém se perdeu', 'mapa'], ['vaquinha', 'Pix enviado e confirmado', 'drop'], ['contas', 'Gasto novo', 'bill'], ['galera', 'Gente nova no rolê', 'gente'], ['resumo', 'Mudança de data e lembrete da véspera', 'relogio']];
const mudos = () => { try { return JSON.parse(localStorage.mudos || '[]'); } catch { return []; } };
const avisos = () => native ? `<p>Esta versão não recebe avisos com o app fechado. Para receber, instale pelo Chrome.</p><a class="cta" target="_blank" rel="noopener" href="${SITE}">Abrir no Chrome</a>`
  : !podeAvisar ? `<p>${ios && !installed ? 'No iPhone, instale o app primeiro. Depois abra pelo ícone para ativar.' : 'Este navegador não recebe avisos. No Android, use o Chrome.'}</p>${ios && !installed ? btn('iphone', 'Instalar no iPhone', 'cta') : ''}`
  : `<p>${avisando ? 'Escolha o que chega neste celular.' : 'Receba mesmo com o app fechado. Escolha o que quer saber:'}</p>${TIPOS.map(([k, t, s]) => `<label class="row"><span class="simb" style="--c:var(--soft)">${ic(s)}</span><div><b>${t}</b></div><input type="checkbox" data-tipo="${k}" ${mudos().includes(k) ? '' : 'checked'}></label>`).join('')}${avisando ? btn('avisosOff', 'Desligar todos', 'cta lite') : btn('avisosOn', 'Ativar avisos', 'cta')}`;
const CORES = [['#7c3aed', '#fff', 'Roxo'], ['#c4b5fd', '#131317', 'Lilás'], ['#f1eff7', '#131317', 'Branco'], ['#6b6a78', '#fff', 'Cinza'], ['#4c1d95', '#fff', 'Roxo escuro']];
const simb = (s, c = 0) => { const [bg, t] = CORES[c] || CORES[0]; return `<span class="simb" style="--c:${bg};--t:${t}">${ic(SIMB[s] ? s : 'mapa')}</span>`; };
const LOG = { 'expenses insert': l => `${nm(l.actor)} registrou ${esc(l.label)}, ${brl(l.v)}`, 'expenses delete': l => `${nm(l.actor)} removeu ${esc(l.label)}, ${brl(l.v)}`, 'payments insert': l => l.actor === q.boss ? `${nm(l.actor)} separou a própria parte, ${brl(l.v)}` : `${nm(l.actor)} avisou que pagou ${brl(l.v)}`, 'payments update': l => `${nm(l.actor)} confirmou ${brl(l.v)} de ${nm(l.target)}`, 'payments delete': l => `${nm(l.actor)} desfez o pagamento de ${nm(l.target)}, ${brl(l.v)}` };

const V = {
  carregando: () => ['<h1 style="font-size:50px">DropQuest</h1>', '<p style="padding:30px 0">Abrindo seus rolês...</p>'],
  entrar: () => [`<h1 style="font-size:50px">DropQuest</h1><p>A missão é tirar o rolê do grupo do zap.</p>`,
    `<h2>${localStorage.convite ? 'Te chamaram para um rolê' : signup ? 'Crie sua conta' : 'Entre na sua conta'}</h2><form id="fAuth">
    ${signup ? '<label>Como a galera te chama<input id="aName" required maxlength="30" autocomplete="nickname"></label>' : ''}
    <label>E-mail<input id="aMail" type="email" required autocomplete="email"></label>
    <label>Senha<input id="aPass" type="password" required minlength="6" autocomplete="${signup ? 'new' : 'current'}-password"></label>
    <p class="err" role="alert"></p><button class="cta">${signup ? 'Criar conta' : 'Entrar'}</button></form>${btn('mode', signup ? 'Já tenho conta' : 'Criar uma conta', 'cta lite')}${install()}`],
  inicio: () => [`<h1>Bora pra onde?</h1><p>${list.length ? pl(list.length, 'rolê marcado', 'rolês marcados') : 'Nenhum rolê ainda'}</p>`,
    list.map(r => { const n = r.members.reduce((a, m) => a + (m.r === 'sim' ? 1 + m.x : 0), 0); return `<button class="quest" data-act="open" data-v="${r.id}">${simb(r.simbolo, r.cor)}<span><span class="big">${esc(r.name)}</span>${day(r)}<small class="note">${left(r)}, ${pl(n, 'pessoa confirmada', 'pessoas confirmadas')}</small>${r.lost ? '<b class="err">Tem gente perdida. Toque para achar</b>' : ''}</span></button>`; }).join('') +
    btn('newQuest', 'Criar rolê', 'cta') + btn('go', 'Ver eventos em Goiânia', 'cta lite', 'eventos') + btn('openJoin', 'Tenho um convite', 'cta lite') + install() + `<p style="margin-top:26px">${btn('logout', 'Sair da conta')}</p>`],
  eventos: () => {
    const [de, ate] = periodo(filtro, hoje()), l = agenda.events.filter(e => e.d <= ate && (e.e || e.d) >= de);
    return [`<button class="back" data-act="go" data-v="inicio">${ic('back')}Rolês</button><h1>Eventos</h1><p>${pl(l.length, 'evento', 'eventos')} em Goiânia e região</p>`, `<div class="seg" role="group" aria-label="Período">${[['tudo', 'Tudo'], ['hoje', 'Hoje'], ['fds', 'Fim de semana'], ['mes', '30 dias']].map(([k, t]) => `<button data-act="filtro" data-v="${k}" aria-pressed="${filtro === k}">${t}</button>`).join('')}</div>
    ${btn('openLink', 'Já tenho o link de um evento', 'cta lite')}
    ${l.map(e => { const ok = link(e.u); return `<div class="ev"><div class="topo">${simb(sugere(e.n, e.p))}<div><span class="big">${esc(e.n)}</span><b>${dia(e.d)}${e.e ? ` até ${dia(e.e)}` : ''}${e.t ? `, ${esc(e.t)}` : ''}</b><small class="note">${esc(e.p)}</small></div></div><div class="pair">${btn('fromEvent', 'Criar rolê', 'lite', esc(e.u))}${ok ? `<a class="lite" target="_blank" rel="noopener" href="${esc(ok.url)}">Ver ingresso</a>` : ''}</div></div>`; }).join('') || '<p style="margin-top:24px">Nenhum evento nesse período. Tente outro filtro.</p>'}
    <p class="note" style="margin-top:18px">Atualizado em ${new Date(agenda.updated).toLocaleDateString('pt-BR')}. Fontes: ${Object.keys(agenda.sources).map(esc).join(', ')}. Confira data e preço no site antes de ir.</p>`];
  },
  radar: () => {
    const l = near(), my = myLoc(), zap = () => 'https://wa.me/?text=' + encodeURIComponent(`Me perdi no rolê "${q.name}".${my.meet ? ' ' + my.meet + '.' : ''}${my.lat != null ? ' Estou aqui: ' + mapa(my) : ''}`);
    return [`<button class="back" data-act="go" data-v="galera">${ic('back')}Galera</button><h1>Achar a galera</h1><p>${l.length ? pl(l.length, 'pessoa compartilhando', 'pessoas compartilhando') : 'Ninguém compartilhando agora'}</p>`,
    `${my?.lost ? `<p class="alert">A galera foi avisada que você se perdeu.</p><a class="cta" target="_blank" rel="noopener" href="${esc(zap())}">Mandar também no WhatsApp</a>${btn('found', 'Já me achei', 'cta lite')}` : btn('openLost', 'Tô perdido', 'cta sos')}
    <h2>Quem dá para achar</h2>${l.map(x => `<div class="row">${x.b === null ? av(x.user_id) : `<span class="seta" style="--b:${Math.round(x.b)}">${ic('seta').replace('class="i"', 'class="i" style="width:40px;height:40px;fill:currentColor"')}</span>`}<div><b>${nm(x.user_id)}</b><small>${x.lost ? 'Se perdeu. ' : ''}${x.meet ? esc(x.meet) + '. ' : ''}${x.lat == null ? 'Sem posição no mapa' : `${x.d === null ? '' : x.d < 20 ? 'Do seu lado, ' : `${metros(x.d)} ${ponto(x.b)}, `}${ago(x.at)}${x.acc > 50 ? `, erro de até ${metros(x.acc)}` : ''}`}</small></div>${x.lat == null ? '' : `<a class="lite" target="_blank" rel="noopener" href="${mapa(x)}">Mapa</a>`}</div>`).join('') || '<p>Peça para a galera abrir esta tela e compartilhar.</p>'}
    ${l.length && !my ? '<p class="note" style="margin-top:8px">Compartilhe a sua para ver a distância e a direção.</p>' : l.some(x => x.b !== null) ? `<p class="note" style="margin-top:8px">${heading === null ? 'Nas setas, o norte fica para cima.' : 'Deixe o celular deitado e siga a seta.'}</p>` : ''}
    <h2>Sua localização</h2>${my ? `<div class="row"><div><b>Compartilhando até ${new Date(my.until).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</b><small>Só atualiza com o app aberto na tela</small></div>${btn('unshare', 'Parar')}</div>` : `<p>Só quem está neste rolê vê. Desliga sozinha em 6 horas e a posição é apagada.</p>${btn('share', 'Compartilhar minha localização', 'cta')}`}`];
  },
  resumo: () => {
    const p = mine(), miss = heads() - seats(), buy = q.items.filter(i => i.kind === 'buy' && !bought(i)).length, br = q.items.filter(i => i.kind === 'bring' && !i.ok).length, sh = shares()[me], wait = q.pay.filter(x => x.s === 'wait').length, todo = [];
    if (miss > 0) todo.push(['galera', pl(miss, 'lugar faltando nos carros', 'lugares faltando nos carros')]);
    if (q.goal && sh && !payOf(me)) todo.push(['vaquinha', `Você ainda não pagou ${brl(sh)}`]);
    if (wait && isBoss()) todo.push(['vaquinha', pl(wait, 'Pix para você confirmar', 'Pix para você confirmar')]);
    if (buy) todo.push(['listas', pl(buy, 'item para comprar', 'itens para comprar')]);
    if (br) todo.push(['listas', pl(br, 'objeto para separar', 'objetos para separar')]);
    return [head(left(q)), `${sos()}<div class="seg" role="group" aria-label="Sua presença">${[['sim', 'Vou'], ['talvez', 'Talvez'], ['nao', 'Não vou']].map(([k, t]) => `<button data-act="rsvp" data-v="${k}" aria-pressed="${p.r === k}">${t}</button>`).join('')}</div>
    ${p.r === 'sim' ? `<div class="row"><div><b>Leva mais alguém?</b><small>Entra na conta de lugares e da vaquinha</small></div><span class="step"><button data-act="x" data-v="-1" aria-label="Menos um">−</button><b>${p.x}</b><button data-act="x" data-v="1" aria-label="Mais um">+</button></span></div>` : ''}
    ${btn('invite', 'Chamar a galera', 'cta')}${btn('go', 'Achar a galera', 'cta lite', 'radar')}
    <h2>Quando e onde</h2><p><b>${day(q)}, ${q.time}</b><br>${esc(q.place)}<br><a class="link" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q.place)}">Abrir no mapa</a></p>
    <h2>O que falta</h2>${todo.map(([t, x]) => `<button class="row wide" data-act="go" data-v="${t}"><div><b>${x}</b></div>${ic(TABS.find(a => a[0] === t)[2])}</button>`).join('') || '<p>Nada pendente por enquanto.</p>'}
    ${isBoss() ? btn('editQuest', 'Editar rolê', 'cta lite') : ''}`];
  },
  galera: () => {
    const h = heads(), miss = h - seats(), out = going().filter(i => !q.cars.some(c => on(c).includes(i))), p = mine(), driving = q.cars.some(c => c.driver === me);
    return [head(`${pl(h, 'pessoa', 'pessoas')}, ${pl(q.cars.length, 'carro', 'carros')}`), `<p class="alert ${miss > 0 ? '' : 'ok'}">${miss > 0 ? `${miss === 1 ? 'Falta 1 lugar' : `Faltam ${miss} lugares`} para levar todo mundo` : `Cabe todo mundo: ${seats()} lugares para ${h}`}</p>
    ${sos()}${btn('go', 'Achar a galera', 'cta', 'radar')}
    <h2>Carros</h2>${q.cars.map(c => { const ids = on(c), used = ids.reduce((a, i) => a + w(i), 0), inside = ids.includes(me);
      return `<div class="carro"><b>${c.driver === me ? 'Seu carro' : 'Carro de ' + nm(c.driver)}</b><div class="seats">${ids.map(i => `<span>${nm(i)}</span>` + '<span>+1</span>'.repeat(w(i) - 1)).join('')}${'<span class="free">livre</span>'.repeat(Math.max(0, c.seats - used))}</div>${used > c.seats ? '<p class="err">Passou da lotação</p>' : ''}${inside ? btn('leaveCar', c.driver === me ? 'Tirar meu carro' : 'Sair deste carro') : p.r === 'sim' && !driving && c.seats - used >= w(me) ? btn('joinCar', 'Vou neste carro', 'lite', c.id) : ''}</div>`; }).join('') || '<p>Ninguém colocou carro ainda.</p>'}
    ${out.length ? `<p style="margin-top:14px"><b>Sem carona:</b> ${out.map(i => nm(i) + (w(i) > 1 ? ` +${w(i) - 1}` : '')).join(', ')}</p>` : ''}
    ${p.r === 'sim' && !driving ? btn('newCar', 'Colocar meu carro', 'cta') : ''}
    <h2>Quem vai</h2>${q.people.map(m => `<div class="row">${av(m.user_id)}<div><b>${nm(m.user_id)}</b><small>${m.user_id === q.boss ? 'Organiza e cuida do dinheiro' : m.x ? `leva mais ${m.x}` : ''}</small></div><span class="num">${{ sim: 'Vai', talvez: 'Talvez', nao: 'Não vai' }[m.r] || 'Sem resposta'}</span></div>`).join('')}${btn('invite', 'Chamar a galera', 'cta')}`];
  },
  listas: () => {
    const row = (i, done, act, extra = '') => `<div class="row ${done ? 'done' : ''}"><button class="box" data-act="${act}" data-v="${i.id}" aria-pressed="${done}" aria-label="${esc(i.n)}">${done ? ic('check') : ''}</button><div><b>${esc(i.n)}</b><small>${esc(i.q)}</small>${!done && (i.created_by === me || isBoss()) ? `<button class="del" data-act="delItem" data-v="${i.id}">Remover</button>` : ''}</div>${extra}${av(i.who)}</div>`;
    const of = k => q.items.filter(i => i.kind === k);
    return [head('Compras e coisas para levar'), `<h2>Comprar</h2>${of('buy').map(i => { const e = bought(i); return row(i, !!e, 'buy', e ? `<span class="num">${brl(e.v)}</span>` : ''); }).join('') || '<p>Nada na lista ainda.</p>'}
    <p class="note" style="margin-top:8px">Ao marcar como comprado, o valor já entra na prestação de contas.</p>${btn('newItem', 'Adicionar compra', 'cta', 'buy')}
    <h2>Levar de casa</h2>${of('bring').map(i => row(i, i.ok, 'bring')).join('') || '<p>Nada na lista ainda.</p>'}${btn('newItem', 'Adicionar objeto', 'cta', 'bring')}`];
  },
  vaquinha: () => {
    if (!q.goal) return [head('Vaquinha sem meta'), `<h2>Quanto vai custar?</h2><p>Com uma meta, o app calcula a parte de cada um.</p>${isBoss() ? btn('editQuest', 'Definir meta', 'cta') : ''}`];
    const sh = shares(), r = raised(), pc = Math.min(100, Math.floor(r / q.goal * 100)), my = payOf(me), v = my ? my.v : sh[me], boss = isBoss(), ids = [...new Set([...going(), ...q.pay.map(p => p.user_id)])];
    const pix = () => { if (!q.pix_key) return `<p style="margin:6px 0">${nm(q.boss)} ainda não cadastrou a chave Pix.</p>`; const code = pixCode({ key: q.pix_key, name: q.pix_name, city: q.pix_city, v }), qr = qrcode(0, 'M'); qr.addData(code); qr.make();
      return `<p style="margin-top:6px">Pix direto para ${nm(q.boss)}, já com o valor.</p><div class="qr">${qr.createSvgTag({ cellSize: 4, margin: 16, scalable: true, alt: 'QR Code do Pix' })}</div>${btn('copy', 'Copiar código Pix', 'lite', esc(code))}`; };
    return [head(pc >= 100 ? 'Pote cheio. Vaquinha fechada!' : 'O pote enche a cada Pix confirmado'), `<p class="big" style="font-size:34px;margin-top:18px">${brl(r)}</p><div class="bar" role="img" aria-label="${pc}% da meta"><i style="width:${pc}%"></i></div><p>${pc}% de ${brl(q.goal)}</p>
    ${boss ? `<div class="row"><div><b>Sua chave Pix</b><small>${q.pix_key ? esc(q.pix_key) : 'Sem ela, ninguém consegue te pagar pelo app'}</small></div>${btn('openPix', q.pix_key ? 'Trocar' : 'Cadastrar')}</div>` : ''}
    ${v ? `<div class="pix"><p>Sua parte${w(me) > 1 && !my ? ` (${w(me)} pessoas)` : ''}</p><p class="big">${brl(v)}</p>${my ? `<p style="margin-top:6px">${my.s === 'ok' ? 'Pago e confirmado.' : `Aguardando ${nm(q.boss)} confirmar.`}</p>${my.s === 'wait' ? btn('unpay', 'Ainda não paguei', 'lite', me) : ''}` : boss ? btn('paid', 'Separei a minha parte', 'cta') : pix() + btn('paid', 'Já paguei', 'cta')}</div>` : ''}
    <h2>Quem já pagou</h2>${ids.map(i => { const p = payOf(i); return `<div class="row">${av(i)}<div><b>${nm(i)}</b><small>${brl(p ? p.v : sh[i])}</small>${boss && p ? `<button class="del" data-act="unpay" data-v="${i}">${p.s === 'ok' ? 'Desfazer' : 'Não caiu'}</button>` : ''}</div>${p?.s === 'wait' && boss ? btn('confirm', 'Confirmar', 'lite', i) : `<span class="num">${p ? p.s === 'ok' ? 'Pago' : 'Aguardando' : 'Falta'}</span>`}</div>`; }).join('') || '<p>Ninguém confirmou presença ainda.</p>'}`];
  },
  contas: () => {
    const r = raised(), s = spent(), m = settle(balances(q));
    return [head('Prestação de contas'), `<div class="sum"><div><small class="note">Entrou</small><span class="big">${brl(r)}</span></div><div><small class="note">Gasto</small><span class="big">${brl(s)}</span></div><div><small class="note">${r >= s ? 'Sobra' : 'Falta'}</small><span class="big">${brl(Math.abs(r - s))}</span></div></div>
    <h2>Acerto final</h2>${m.map(([a, c, v]) => `<div class="move">${av(a)}<div><b>${nm(a)}</b> paga ${c === me ? 'você' : nm(c)}</div>${av(c)}<span class="num">${brl(v)}</span></div>`).join('') || '<p>Ninguém deve nada a ninguém.</p>'}<p class="note">Já desconta o que cada um pôs na vaquinha.</p>
    <h2>Gastos</h2>${q.exp.map(e => `<div class="row">${q.urls[e.photo] ? `<button data-act="photo" data-v="${e.id}" aria-label="Ver comprovante"><img class="thumb" alt="" src="${esc(q.urls[e.photo])}"></button>` : av(e.who)}<div><b>${esc(e.n)}</b><small>${nm(e.who)} pagou, dividido entre ${Object.keys(e.parts).map(nm).join(', ')}</small>${[e.who, e.created_by, q.boss].includes(me) ? `<button class="del" data-act="delExp" data-v="${e.id}">Remover</button>` : ''}</div><span class="num">${brl(e.v)}</span></div>`).join('') || '<p>Nenhum gasto registrado.</p>'}${btn('newExp', 'Registrar gasto', 'cta')}
    <h2>Histórico</h2>${q.log.map(l => `<p class="note" style="padding:5px 0">${LOG[l.kind]?.(l) || ''}</p>`).join('') || '<p class="note">Cada mudança no dinheiro aparece aqui.</p>'}`];
  }
};

function render(top) {
  const tab = view === 'radar' ? 'galera' : view, quest = TABS.some(t => t[0] === tab), [h, m] = V[view](), f = document.activeElement, key = f?.dataset?.act && [f.dataset.act, f.dataset.v];
  const sino = me && view !== 'carregando'; $('head').className = sino ? 'temsino' : '';
  $('head').innerHTML = h + (sino ? `<button class="sino ${avisando ? '' : 'off'}" data-act="avisos" aria-label="Avisos no celular${avisando ? '' : ', desligados'}">${ic('sino')}</button>` : ''); $('view').innerHTML = m;
  $('hero').className = ['entrar', 'carregando'].includes(view) ? 'tall' : ['inicio', 'resumo', 'vaquinha'].includes(view) ? '' : 'short';
  $('tabs').hidden = !quest;
  $('tabs').innerHTML = TABS.map(([k, t, i]) => `<button data-act="go" data-v="${k}" ${k === tab ? 'aria-current="page"' : ''}>${ic(i)}${t}</button>`).join('');
  if (top) $('scroll').scrollTop = 0;
  if (key) [...document.querySelectorAll('[data-act]')].find(e => e.dataset.act === key[0] && e.dataset.v === key[1])?.focus({ preventScroll: true });
  $('fAuth')?.addEventListener('submit', auth);
  redraw();
}

// ---------- navegação (o botão voltar do Android usa o histórico) ----------
async function show(v, id) {
  try {
    if (v === 'inicio') { q = null; await loadList(); } else if (v === 'eventos') { await loadAgenda(); q = null; } else if (q?.id !== id) await loadQuest(id);
    view = v; render(true);
  } catch (e) { toast(explain(e)); if (view === 'carregando') { view = 'inicio'; q = null; render(true); } }
}
const go = async (v, id = q?.id) => { await show(v, id); if (view === v) history.pushState({ v, id }, ''); };
addEventListener('popstate', e => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); if (me) show(e.state?.v || 'inicio', e.state?.id); });
document.addEventListener('visibilitychange', () => { if (!document.hidden && me && view !== 'carregando') refresh(); });

async function join(text) {
  const code = text.match(/[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}/i)?.[0];
  if (!code) throw new Error('Convite inválido');
  return ok(sb.rpc('join_quest', { code }));
}
async function enter(user) {
  me = user.id; view = 'carregando'; render(true); listen();
  history.replaceState({ v: 'inicio' }, '');
  const c = localStorage.convite; let id;
  if (c) try { id = await join(c); delete localStorage.convite; } catch (e) { toast(explain(e)); if (/inválido/i.test(e.message)) delete localStorage.convite; }
  if (podeAvisar && Notification.permission === 'granted') sub().then(async s => { if (s) { await gravaSub(s); avisando = true; if (view === 'inicio') render(); } }).catch(() => {});
  await show('inicio'); if (id) await go('resumo', id); else if (alvo) { const d = alvo; alvo = null; abre(d); }
}
async function auth(e) {
  e.preventDefault();
  const f = e.target, email = $('aMail').value.trim(), password = $('aPass').value, b = f.querySelector('.cta'); b.disabled = true;
  try {
    const { user, session } = await ok(signup ? sb.auth.signUp({ email, password, options: { data: { name: $('aName').value.trim() } } }) : sb.auth.signInWithPassword({ email, password }));
    if (!session) throw new Error('Este e-mail já tem conta. Toque em "Já tenho conta"');
    await enter(user);
  } catch (x) { f.querySelector('.err').textContent = explain(x); b.disabled = false; }
}

// ---------- ações ----------
const clearErr = f => $(f).querySelector('.err').textContent = '';
const people = () => q.people.map(p => `<option value="${p.user_id}" ${p.user_id === me ? 'selected' : ''}>${nm(p.user_id)}</option>`).join('');
let editing = false, kind = 'buy', fromBuy = null;
function openExp(name = '', item = null) {
  $('fExp').reset(); clearErr('fExp'); fromBuy = item; $('eName').value = name; $('eWho').innerHTML = people();
  const g = going(); $('eParts').innerHTML = (g.length ? g : [me]).map(i => `<label><input type="checkbox" value="${i}" checked>${nm(i)}</label>`).join(''); $('dExp').showModal();
}
$('qSimb').innerHTML = Object.entries(SIMB).map(([k, t]) => `<label title="${t}"><input type="radio" name="simb" value="${k}" aria-label="${t}">${ic(k)}</label>`).join('');
$('qCor').innerHTML = CORES.map(([c, , t], i) => `<label style="--c:${c}" title="${t}"><input type="radio" name="cor" value="${i}" aria-label="${t}"></label>`).join('');
const marca = (s, c) => { for (const [n, v] of [['simb', s], ['cor', c]]) { const o = [...document.getElementsByName(n)]; (o.find(x => x.value === String(v)) || o[0]).checked = true; } };
function openQuest(e) {
  editing = e; $('fQuest').reset(); clearErr('fQuest'); $('qTitle').textContent = e ? 'Editar rolê' : 'Criar rolê';
  if (e) { $('qName').value = q.name; $('qPlace').value = q.place; $('qDate').value = q.date; $('qTime').value = q.time; $('qGoal').value = q.goal ? (q.goal / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2 }) : ''; }
  marca(e ? q.simbolo : 'mapa', e ? q.cor : 0); $('dQuest').showModal();
}
// abre "Criar rolê" já preenchido com um evento
function fill(e) { openQuest(false); $('qName').value = e.n.slice(0, 50); $('qPlace').value = e.p.slice(0, 90); $('qDate').value = e.d < hoje() ? hoje() : e.d; $('qTime').value = e.t; marca(sugere(e.n, e.p), 0); }
let armed = null; // apagar pede dois toques
const twice = (el, fn) => { if (armed === el) { armed = null; return fn(); } armed = el; const t = el.textContent; el.textContent = 'Toque de novo para confirmar'; setTimeout(() => { if (armed === el) { armed = null; el.textContent = t; } }, 3500); };
const mineIn = (t, col = 'user_id') => sb.from(t).delete().eq('quest_id', q.id).eq(col, me);
const A = {
  go: v => go(v), open: id => go('resumo', id), close: (v, e) => e.closest('dialog').close(),
  mode: () => { signup = !signup; render(); },
  logout: async () => { unfollow(); await desligaAvisos().catch(() => {}); await ok(sb.from('locations').delete().eq('user_id', me)).catch(() => {}); await sb.auth.signOut(); location.reload(); },
  newQuest: () => openQuest(false), editQuest: () => openQuest(true),
  filtro: v => { filtro = v; render(); }, openLink: () => { $('fLink').reset(); clearErr('fLink'); $('dLink').showModal(); },
  fromEvent: u => fill(agenda.events.find(e => e.u === u)),
  share: () => { compass(); const id = q.id; toast('Procurando sua posição...'); geo().then(p => { pos = coords(p); return save(() => put(id, pos)); }).then(r => { if (r) { toast('Localização ligada para este rolê'); follow(id); } }, e => toast(geoErr(e))); },
  unshare: () => { unfollow(); save(() => ok(sb.from('locations').delete().eq('quest_id', q.id).eq('user_id', me))); },
  openLost: () => { compass(); $('fLost').reset(); clearErr('fLost'); $('dLost').showModal(); },
  found: () => save(() => ok(sb.from('locations').update({ lost: false, meet: '' }).eq('quest_id', q.id).eq('user_id', me))),
  avisos: () => { $('avBody').innerHTML = avisos(); if (!$('dAvisos').open) $('dAvisos').showModal(); },
  iphone: () => $('dIphone').showModal(), copySite: (v, e) => A.copy(SITE, e),
  android: async () => { if (!instalar) return $('dAndroid').showModal(); const p = instalar; instalar = null; p.prompt(); },
  avisosOn: async (v, e) => { e.disabled = true; try { await ligaAvisos(); $('dAvisos').close(); toast('Avisos ligados neste celular'); } catch (x) { $('dAvisos').close(); toast(explain(x)); } render(); },
  avisosOff: async () => { $('dAvisos').close(); try { await desligaAvisos(); toast('Avisos desligados neste celular'); } catch (x) { toast(explain(x)); } render(); },
  openJoin: () => { $('fJoin').reset(); clearErr('fJoin'); $('dJoin').showModal(); },
  invite: () => { const url = SITE + '?convite=' + q.invite; $('nLink').value = url; $('nZap').href = 'https://wa.me/?text=' + encodeURIComponent(`Bora pro rolê "${q.name}"? Entra aqui: ${url}`); $('dInvite').showModal(); },
  copyLink: (v, e) => A.copy($('nLink').value, e),
  rsvp: v => save(() => ok(sb.from('members').update({ r: v }).eq('quest_id', q.id).eq('user_id', me))),
  x: v => { const x = mine().x + +v; if (x >= 0 && x <= 6) save(() => ok(sb.from('members').update({ x }).eq('quest_id', q.id).eq('user_id', me))); },
  newCar: () => $('dCar').showModal(),
  joinCar: id => save(async () => { await ok(mineIn('riders')); await ok(sb.from('riders').insert({ quest_id: q.id, car_id: id })); }),
  leaveCar: () => save(async () => { await ok(mineIn('riders')); await ok(mineIn('cars', 'driver')); }),
  newItem: v => { kind = v; $('fItem').reset(); $('iTitle').textContent = v === 'buy' ? 'Adicionar compra' : 'Adicionar objeto'; $('iWho').innerHTML = people(); $('dItem').showModal(); },
  buy: id => { const i = q.items.find(i => i.id === id); bought(i) ? go('contas') : openExp(i.n, id); },
  bring: id => save(() => ok(sb.from('items').update({ ok: !q.items.find(i => i.id === id).ok }).eq('id', id))),
  delItem: (id, e) => twice(e, () => save(() => ok(sb.from('items').delete().eq('id', id)))),
  openPix: () => { $('fPix').reset(); clearErr('fPix'); $('pName').value = q.pix_name || ''; $('pCity').value = q.pix_city || ''; $('dPix').showModal(); },
  paid: () => save(() => ok(sb.from('payments').insert({ quest_id: q.id, v: shares()[me], s: isBoss() ? 'ok' : 'wait' }))),
  confirm: id => save(() => ok(sb.from('payments').update({ s: 'ok' }).eq('quest_id', q.id).eq('user_id', id))),
  unpay: (id, e) => twice(e, () => save(() => ok(sb.from('payments').delete().eq('quest_id', q.id).eq('user_id', id)))),
  copy: async (v, e) => { try { await navigator.clipboard.writeText(v); e.textContent = 'Copiado'; } catch { toast('Não deu para copiar neste aparelho'); } },
  newExp: () => openExp(), delExp: (id, e) => twice(e, () => save(() => ok(sb.from('expenses').delete().eq('id', id)))),
  photo: id => { $('bigPhoto').src = q.urls[q.exp.find(e => e.id === id).photo]; $('dPhoto').showModal(); }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b) A[b.dataset.act](b.dataset.v, b); });

$('dAvisos').addEventListener('change', async e => { // liga ou desliga cada tipo de aviso
  const k = e.target.dataset.tipo; if (!k) return; const antes = localStorage.mudos || '[]';
  localStorage.mudos = JSON.stringify(e.target.checked ? mudos().filter(x => x !== k) : [...new Set([...mudos(), k])]);
  if (avisando) try { await gravaSub(await sub()); } catch (x) { localStorage.mudos = antes; e.target.checked = !e.target.checked; $('dAvisos').close(); toast(explain(x)); }
});
// formulário: devolve texto de erro ou grava
const onForm = (id, fn) => $(id).addEventListener('submit', async e => {
  e.preventDefault(); const f = $(id), b = f.querySelector('.cta'), err = f.querySelector('.err'); b.disabled = true;
  try { const m = await fn(); if (m) { if (err) err.textContent = m; } else f.closest('dialog').close(); } finally { b.disabled = false; }
});
const saved = async fn => await save(fn) ? '' : 'Não foi salvo. Tente de novo';
onForm('fQuest', async () => {
  const g = $('qGoal').value.trim(), goal = g ? cents(g) : 0; if (isNaN(goal)) return 'Escreva a meta assim: 1.400,00';
  const d = { name: $('qName').value.trim(), place: $('qPlace').value.trim(), date: $('qDate').value, time: $('qTime').value, goal, simbolo: document.querySelector('[name=simb]:checked').value, cor: +document.querySelector('[name=cor]:checked').value }; if (!d.name || !d.place) return 'Preencha o nome e o local';
  if (editing) return saved(() => ok(sb.from('quests').update(d).eq('id', q.id)));
  try { const r = await ok(sb.from('quests').insert(d).select('id').single()); await go('resumo', r.id); } catch (e) { return explain(e); }
});
onForm('fLink', async () => {
  const l = link($('kLink').value.match(/https:\/\/\S+/)?.[0]); if (!l) return 'Cole o link da página de um evento do Sympla, da Zig ou da Bilheteria Digital';
  let e = agenda.events.find(x => x.u === l.url);
  if (!e) { const { data, error } = await sb.functions.invoke('evento', { body: { url: l.url } }); if (error) return (await error.context?.json?.().catch(() => null))?.erro || 'Não consegui abrir o link. Tente de novo'; e = data; }
  setTimeout(() => fill(e));
});
onForm('fLost', async () => { // sem GPS o aviso vai do mesmo jeito
  const id = q.id, meet = $('lMeet').value.trim(); let p = {}; try { p = pos = coords(await geo()); } catch (e) { if (!meet) return geoErr(e) + '. Ou escreva onde você está'; }
  const m = await saved(() => put(id, { ...p, lost: true, meet })); if (!m) follow(id); return m;
});
onForm('fJoin', async () => { try { await go('resumo', await join($('jLink').value)); } catch (e) { return explain(e); } });
onForm('fPix', async () => {
  const pix_key = pixKey($('pType').value, $('pKey').value), pix_name = plain($('pName').value, 25), pix_city = plain($('pCity').value, 15);
  if (!pix_key) return 'Essa chave não parece certa. Confira o tipo e o número'; if (!pix_name || !pix_city) return 'Preencha seu nome e sua cidade';
  return saved(() => ok(sb.from('quests').update({ pix_key, pix_name, pix_city }).eq('id', q.id)));
});
onForm('fItem', () => saved(() => ok(sb.from('items').insert({ quest_id: q.id, kind, n: $('iName').value.trim(), q: $('iQty').value.trim(), who: $('iWho').value }))));
onForm('fCar', () => saved(() => ok(sb.from('cars').insert({ quest_id: q.id, seats: +$('cSeats').value }))));
onForm('fExp', async () => {
  const v = cents($('eVal').value), ids = [...$('eParts').querySelectorAll(':checked')].map(c => c.value), n = $('eName').value.trim(), file = $('ePhoto').files[0];
  if (!(v > 0)) return 'Escreva o valor assim: 180,00'; if (!ids.length) return 'Escolha pelo menos uma pessoa para dividir'; if (!n) return 'Escreva com o que foi o gasto';
  return saved(async () => {
    let photo = null;
    if (file) { photo = `${q.id}/${crypto.randomUUID()}.jpg`; await ok(sb.storage.from('recibos').upload(photo, await shrink(file), { contentType: 'image/jpeg' })); }
    await ok(sb.from('expenses').insert({ quest_id: q.id, n, who: $('eWho').value, v, parts: weights(ids), item_id: fromBuy, photo }));
  });
});
async function shrink(file) { // foto de celular vira JPEG de até 1600 px
  let b; try { b = await createImageBitmap(file); } catch { throw new Error('Não consegui abrir essa foto. Tente outra'); }
  const k = Math.min(1, 1600 / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = b.width * k; c.height = b.height * k;
  c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); return new Promise(r => c.toBlob(r, 'image/jpeg', .8));
}

window.setScene = f => { redraw = f; f(); }; window.getScene = () => ({ view, cars: q?.cars.length || 0, friends: view === 'radar' ? near().filter(l => l.b !== null) : [], heading: heading || 0, progress: q?.goal ? Math.min(1, raised() / q.goal) : 0 });
const busca = new URLSearchParams(location.search), convite = busca.get('convite');
if (busca.get('role')) { abre({ role: busca.get('role'), tela: busca.get('tela') }); history.replaceState(null, '', location.pathname); }
if (convite) { localStorage.convite = convite; history.replaceState(null, '', location.pathname); }
const { data: { session } } = await sb.auth.getSession();
if (session) await enter(session.user); else render(true);
