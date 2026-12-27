/* Cíle a přání – jednoduchý seznam věcí, které potřebují čas a plán. Vlastní karta pro Home Assistant. v5.0.0 */
(() => {
const TAG = 'cile-prani-card';
if (customElements.get(TAG)) return;

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const LEAD_EMOJI = /^(\p{Extended_Pictographic}(?:️|‍\p{Extended_Pictographic}|️⃣)*)\s*/u;
const VS = '️';

const RULES = [
  [/\biss\b|vesmir|druzic|raket|kosmo/, '\u{1F6F0}' + VS],
  [/snezk|praded|lysa hora|jested|tatr|rysy|\bhory\b|\bhora\b|\bhoru\b|\bhorach\b|vrchol|kopec|\balp|krkonos|jesenik|beskyd|sumav|fatr|radhost|\bboud|snezn|\bjamy\b/, '\u{1F3D4}' + VS],
  [/\blyz|sjezdovk|bezk/, '\u{26F7}' + VS],
  [/\bmore\b|\bmori\b|plaz|ostrov|chorvat|jadran/, '\u{1F3D6}' + VS],
  [/vodopad|jezer|rybnik|prehrad|soutesk|\breka\b|\breku\b|\breky\b/, '\u{1F3DE}' + VS],
  [/hrad|zamek|zamk|zricenin/, '🏰'],
  [/palav|vinic|\bvino\b|vinn|sklep/, '🍇'],
  [/jeskyn|propast|macoch|punkev/, '🦇'],
  [/hvezd|komet|polarni|auror|meteor|mlecn/, '🌌'],
  [/foto|vyfot/, '📸'],
  [/kytk|rizk|rostlin|zahrad|semin|pestov|kvetin/, '🌱'],
  [/\bauto\b|auta|pneu|\bstk\b|servis/, '🚗'],
  [/\bpas\b|obcank|ridicak|doklad|\burad|\bdane\b|danov|pojist/, '📄'],
  [/lekar|zubar|prohlidk|ockov|doktor/, '🩺'],
  [/narozenin|vyroci|darek|svatb|vanoc/, '🎁'],
  [/ubytov|hotel|penzion|chat[auy]\b|chalup|kemp/, '\u{1F6CF}' + VS],
  [/\bbyt\b|bydlen|rekonstr|malovat|kuchyn|koupeln|nabytek/, '🏡'],
  [/maraton|zavod|medail|\bbehat\b|\bbeh\b/, '🏅'],
  [/\bkol[oae]\b|cykl/, '🚴'],
  [/koncert|festival|divadl|\bkino\b|vstupenk/, '🎟' + VS],
  [/nauc|jazyk|kurz|knih|precist/, '📚'],
  [/nasporit|\bsporit|penez|penize|rezerv|investi|uspor/, '💰'],
  [/praha|prahu|viden|pariz|\brim\b|londyn|berlin|budapest|krakov|bratislav/, '\u{1F3D9}' + VS],
  [/letadl|odlet|cestov|dovolen|zahranic|letenk/, '\u{2708}' + VS],
  [/\bpes\b|\bpsa\b|pejsk|kock|veterin/, '🐾'],
  [/\bles\b|\blesy\b|vylet|\btur[auy]\b/, '🌲'],
];

const pickEmoji = summary => {
  const m = String(summary || '').match(LEAD_EMOJI);
  if (m) return { emoji: m[1], title: String(summary).slice(m[0].length) || summary };
  const n = norm(summary);
  for (const [re, e] of RULES) if (re.test(n)) return { emoji: e, title: summary };
  return { emoji: '⭐', title: summary };
};

const pl = (n, a, b, c) => n === 1 ? a : (n >= 2 && n <= 4 ? b : c);
const fmt = d => d ? d.toLocaleDateString('cs-CZ', { day: 'numeric', month: 'numeric', year: 'numeric' }) : '';

// „Na kolik dní“ se ukládá jako první řádek poznámky: "Na kolik dní: 2"
const DAYS_RE = /^\s*Na kolik dní:\s*(\d+)\s*$/i;
const DAY_CHIPS = [[1, '1 den'], [2, '2 dny'], [3, '3 dny'], [4, '4 dny'], [7, 'Týden']];
const dayLabel = n => n === 7 ? 'na týden' : `na ${n} ${pl(n, 'den', 'dny', 'dní')}`;
const parseDesc = d => {
  const lines = String(d || '').split('\n');
  const m = lines[0] && lines[0].match(DAYS_RE);
  if (!m) return { days: null, plan: String(d || '') };
  return { days: Number(m[1]), plan: lines.slice(1).join('\n').replace(/^\s*\n/, '') };
};
const buildDesc = (days, plan) => {
  const p = String(plan || '').replace(/\s+$/, '');
  return days ? `Na kolik dní: ${days}` + (p ? '\n\n' + p : '') : p;
};

const STYLE = `
:host { display: block; }
ha-card { display: block; overflow: hidden; border-radius: 28px; border: 1px solid rgba(255,255,255,0.08);
  background: linear-gradient(180deg, #0e0f19 0%, #07080c 100%); color: #fff;
  font-family: var(--ha-font-family-body, Roboto, system-ui, sans-serif); }
button { font: inherit; cursor: pointer; border: 0; }
input, textarea { font: inherit; }
.sky { padding: 20px 18px 18px;
  background:
    radial-gradient(1.2px 1.2px at 12% 22%, rgba(255,255,255,.9), transparent 60%),
    radial-gradient(1px 1px at 28% 70%, rgba(255,255,255,.7), transparent 60%),
    radial-gradient(1.4px 1.4px at 46% 18%, rgba(255,255,255,.85), transparent 60%),
    radial-gradient(1px 1px at 63% 55%, rgba(255,255,255,.6), transparent 60%),
    radial-gradient(1.3px 1.3px at 78% 28%, rgba(255,255,255,.9), transparent 60%),
    radial-gradient(1px 1px at 90% 66%, rgba(255,255,255,.7), transparent 60%),
    radial-gradient(circle at 85% -10%, rgba(255,143,184,.25), transparent 50%),
    linear-gradient(135deg, #251656 0%, #15214d 55%, #0b1424 100%); }
.h-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.title { font-size: 24px; font-weight: 800;
  background: linear-gradient(90deg, #ffe08f, #ff9fcf 55%, #a9c8ff); -webkit-background-clip: text; background-clip: text; color: transparent; }
.count { font-size: 12px; padding: 4px 10px; border-radius: 999px; background: rgba(255,255,255,.09); color: #e6e3f3; border: 1px solid rgba(255,255,255,.1); white-space: nowrap; }
.sub { margin: 6px 0 14px; color: #c7c2de; font-size: 14px; line-height: 1.4; }
.inrow { display: flex; gap: 8px; }
.inp { flex: 1; min-width: 0; padding: 12px 14px; border-radius: 16px; font-size: 16px; color: #fff;
  background: rgba(255,255,255,.08); border: 1px solid rgba(255,255,255,.16); outline: none; }
.inp::placeholder { color: #a49fbd; }
.inp:focus { border-color: rgba(255,208,140,.7); background: rgba(255,255,255,.12); }
.save { padding: 0 18px; border-radius: 16px; font-weight: 800; font-size: 15px; color: #2a1630;
  background: linear-gradient(135deg, #ffd27a, #ff8fb8); box-shadow: 0 4px 16px rgba(255,143,184,.3); }
.save:active { transform: scale(.97); }
.toast { font-size: 13px; color: #ffe08f; opacity: 0; max-height: 0; overflow: hidden; transition: opacity .3s; }
.toast.show { opacity: 1; max-height: 60px; margin-top: 8px; }
.toast.err { color: #ff9b9b; }

.list { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 10px; align-items: start; padding: 16px 14px 4px; }
.empty { grid-column: 1 / -1; color: #8f8aa6; font-size: 14px; padding: 22px 14px; border: 1px dashed rgba(255,255,255,.14); border-radius: 18px; text-align: center; line-height: 1.5; }

.tile { border-radius: 18px; background: linear-gradient(145deg, #1c1b25, #101016);
  border: 1px solid rgba(185,163,255,.2); transition: border-color .2s; }
.tile.open { border-color: rgba(185,163,255,.55); }
.head { display: grid; grid-template-columns: 44px 1fr 22px; gap: 12px; align-items: center; padding: 13px 12px 13px 13px; cursor: pointer; }
.ico { width: 44px; height: 44px; border-radius: 14px; display: grid; place-items: center; font-size: 22px; background: rgba(185,163,255,.14); }
.t { font-size: 15.5px; font-weight: 700; line-height: 1.3; color: #fff; }
.prev { margin-top: 3px; font-size: 13px; color: #a7a1b8; line-height: 1.4; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.prev.none { color: #77728d; font-style: italic; }
.days { display: inline-block; margin-top: 6px; font-size: 12px; font-weight: 700; padding: 2px 9px; border-radius: 999px; background: rgba(127,178,255,.14); color: #a9c8ff; }
.chev { color: #9a94b3; font-size: 18px; text-align: center; }

.panel { padding: 0 14px 14px; }
.lbl { font-size: 11px; font-weight: 700; letter-spacing: .6px; text-transform: uppercase; color: #8f8aa6; margin: 12px 0 7px; display: flex; justify-content: space-between; }
.lbl em { font-style: normal; text-transform: none; letter-spacing: 0; color: #7fd6a4; font-weight: 600; opacity: 0; transition: opacity .3s; }
.lbl em.show { opacity: 1; }
.lbl small { font-size: 11px; text-transform: none; letter-spacing: 0; font-weight: 500; color: #6f6a86; }
.f { width: 100%; box-sizing: border-box; padding: 11px 12px; border-radius: 12px; font-size: 15px; color: #fff;
  background: rgba(255,255,255,.06); border: 1px solid rgba(255,255,255,.12); outline: none; }
.f:focus { border-color: rgba(185,163,255,.7); }
.f-name { font-size: 16px; font-weight: 700; }
textarea.f { resize: none; min-height: 140px; line-height: 1.5; overflow: hidden; }
.chips { display: flex; gap: 6px; flex-wrap: wrap; }
.pill { padding: 8px 13px; border-radius: 999px; font-size: 13px; font-weight: 600; color: #d7d3ea; background: rgba(255,255,255,.06); border: 1px solid rgba(255,255,255,.12); }
.pill.on { background: #a9c8ff; color: #14121c; border-color: #a9c8ff; }
.acts { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 16px; }
.acts button { padding: 9px 14px; border-radius: 999px; font-size: 14px; font-weight: 700; }
.a-done { background: #2f8f5b; color: #fff; }
.a-del { background: rgba(255,255,255,.07); color: #d9d3e6; }
.a-del.sure { background: #c0392b; color: #fff; }

.finished { margin: 14px 16px 4px; border-top: 1px solid rgba(255,255,255,.07); }
.finished summary { list-style: none; cursor: pointer; padding: 14px 2px; font-size: 14px; font-weight: 700; color: #a7e3bf; }
.finished summary::-webkit-details-marker { display: none; }
.finished summary::after { content: ' ▾'; color: #6f6a86; }
.finished[open] summary::after { content: ' ▴'; }
.done-list { display: grid; gap: 6px; padding-bottom: 8px; }
.dr { display: flex; align-items: center; gap: 10px; padding: 8px 12px; border-radius: 12px; background: rgba(255,255,255,.04); }
.dr-e { font-size: 18px; }
.dr-t { flex: 1; min-width: 0; font-size: 14px; color: #cfcadd; }
.dr-t small { display: block; color: #7f7a95; font-size: 12px; }
.dr button { padding: 5px 10px; border-radius: 999px; font-size: 12px; background: rgba(255,255,255,.07); color: #bdb7cf; }
.dr button.sure { background: #c0392b; color: #fff; }
.foot { padding: 10px 18px 18px; font-size: 12px; color: #77728d; line-height: 1.5; }
`;

class CilePraniCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._items = null;
    this._open = null;
    this._sub = null;
    this._built = false;
  }

  static getStubConfig() { return { entity: 'todo.cile_a_prani' }; }

  setConfig(config) {
    this._config = { entity: 'todo.cile_a_prani', title: 'Cíle a přání', ...(config || {}) };
    this._built = false;
    this._build();
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._sub && this.isConnected) this._subscribe();
  }

  connectedCallback() { if (this._hass && !this._sub) this._subscribe(); }
  disconnectedCallback() {
    if (this._sub) this._sub.then(u => typeof u === 'function' && u()).catch(() => {});
    this._sub = null;
  }

  getCardSize() { return 6; }
  getGridOptions() { return { columns: 'full', min_columns: 6 }; }

  _subscribe() {
    const conn = this._hass && this._hass.connection;
    if (!conn) return;
    this._sub = conn.subscribeMessage(msg => { this._items = (msg && msg.items) || []; this._error = null; this._render(); },
      { type: 'todo/item/subscribe', entity_id: this._config.entity });
    this._sub.catch(err => { this._items = []; this._error = `Seznam ${this._config.entity} se nepodařilo načíst.`; this._render(); console.warn(TAG, err); });
  }

  _build() {
    if (this._built) return;
    this._built = true;
    this.shadowRoot.innerHTML = `
      <style>${STYLE}</style>
      <ha-card>
        <header class="sky">
          <div class="h-top"><div class="title">✨ ${esc(this._config.title)}</div><div class="count" id="count"></div></div>
          <div class="sub">Co tě napadne a potřebuje to čas a plán. Zapiš to hned, ať to nezapadne.</div>
          <form id="add" autocomplete="off">
            <div class="inrow"><input class="inp" id="inp" placeholder="Co tě napadlo?" enterkeyhint="done" maxlength="140"><button class="save" type="submit">Uložit</button></div>
          </form>
          <div class="toast" id="toast"></div>
        </header>
        <div class="list" id="list"></div>
        <details class="finished" id="done"><summary id="done-s">✅ Hotovo</summary><div class="done-list" id="done-list"></div></details>
        <div class="foot">✎ Ťukni na položku a můžeš upravit název i plán.</div>
      </ha-card>`;
    const $ = id => this.shadowRoot.getElementById(id);
    this._$ = $;
    $('add').addEventListener('submit', e => { e.preventDefault(); this._add(); });
    const sr = this.shadowRoot;
    sr.addEventListener('click', e => this._onClick(e));
    sr.addEventListener('change', e => this._onChange(e));
    sr.addEventListener('input', e => { if (e.target.classList.contains('f-plan')) this._grow(e.target); });
    sr.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.classList.contains('f-name')) { e.preventDefault(); e.target.blur(); } });
    sr.addEventListener('focusout', () => { if (this._dirty) setTimeout(() => { if (this._dirty && !this._busyFocus()) { this._dirty = false; this._render(); } }, 0); });
    this._render();
  }

  _grow(ta) { ta.style.height = 'auto'; ta.style.height = Math.max(140, ta.scrollHeight + 2) + 'px'; }

  _busyFocus() {
    const a = this.shadowRoot.activeElement;
    if (!a || !a.closest || !a.closest('.panel')) return false;
    return a.tagName === 'TEXTAREA' || a.tagName === 'INPUT';
  }

  _toast(text, err) {
    const t = this._$('toast');
    t.textContent = text; t.classList.toggle('err', !!err); t.classList.add('show');
    clearTimeout(this._tt); this._tt = setTimeout(() => t.classList.remove('show'), 2600);
  }

  async _call(service, data) {
    if (!this._hass) return false;
    try { await this._hass.callService('todo', service, data, { entity_id: this._config.entity }); return true; }
    catch (err) { console.warn(TAG, err); this._toast('Nepovedlo se to uložit. Zkus to znovu.', true); return false; }
  }

  _item(uid) { return (this._items || []).find(i => i.uid === uid); }

  async _add() {
    const inp = this._$('inp');
    const text = inp.value.trim();
    if (!text) { inp.focus(); return; }
    if (await this._call('add_item', { item: text })) {
      inp.value = '';
      this._toast('Uloženo ✨');
    }
  }

  _saved(tile, which) {
    this._flash = { which, until: Date.now() + 1800 };
    const em = this.shadowRoot.querySelector('.tile.open .em-' + which);
    if (em) em.classList.add('show');
    clearTimeout(this._sv);
    this._sv = setTimeout(() => { const x = this.shadowRoot.querySelector('.tile.open .em-' + which); if (x) x.classList.remove('show'); }, 1800);
  }

  async _onChange(e) {
    const tile = e.target.closest('.tile'); if (!tile) return;
    const uid = tile.dataset.uid, it = this._item(uid); if (!it) return;
    const c = e.target.classList;
    if (c.contains('f-plan')) {
      const { days, plan } = parseDesc(it.description);
      const nd = buildDesc(days, e.target.value);
      if (nd !== buildDesc(days, plan)) { if (await this._call('update_item', { item: uid, description: nd })) this._saved(tile, 'plan'); }
    } else if (c.contains('f-name')) {
      const v = e.target.value.trim();
      if (v && v !== it.summary) { if (await this._call('update_item', { item: uid, rename: v })) this._saved(tile, 'name'); }
      else if (!v) e.target.value = it.summary;
    }
  }

  async _onClick(e) {
    const t = e.target;
    const tile = t.closest('.tile, .dr');
    const uid = tile && tile.dataset.uid;
    if (!uid) return;
    const chip = t.closest('[data-days]');
    if (chip) {
      const it = this._item(uid); if (!it) return;
      const { days, plan } = parseDesc(it.description);
      const ta = tile.querySelector('.f-plan');
      const n = Number(chip.dataset.days);
      await this._call('update_item', { item: uid, description: buildDesc(days === n ? null : n, ta ? ta.value : plan) });
      return;
    }
    const a = t.closest('[data-a]');
    if (a) {
      const act = a.dataset.a;
      if (act === 'done') { if (await this._call('update_item', { item: uid, status: 'completed' })) { this._open = null; this._toast('Hotovo! 🎉'); } }
      else if (act === 'undo') await this._call('update_item', { item: uid, status: 'needs_action' });
      else if (act === 'del') {
        if (!a.classList.contains('sure')) {
          a.classList.add('sure'); a.textContent = 'Opravdu smazat?';
          clearTimeout(this._st); this._st = setTimeout(() => { a.classList.remove('sure'); a.textContent = 'Smazat'; }, 3500);
        } else if (await this._call('remove_item', { item: uid })) this._open = null;
      }
      return;
    }
    if (t.closest('.head')) {
      this._open = this._open === uid ? null : uid;
      this._dirty = false;
      this._render(true);
    }
  }

  _tile(it) {
    const { emoji, title } = pickEmoji(it.summary);
    const { days, plan } = parseDesc(it.description);
    const p = plan.trim();
    const isOpen = this._open === it.uid;
    const daysHtml = days ? `<span class="days">🗓 ${esc(dayLabel(days))}</span>` : '';
    const prev = isOpen ? '' : (p ? `<div class="prev">${esc(p.replace(/\s*\n\s*/g, ' · '))}</div>` : '<div class="prev none">zatím bez plánu</div>');
    let panel = '';
    if (isOpen) {
      const fl = this._flash && this._flash.until > Date.now() ? this._flash.which : '';
      const chips = DAY_CHIPS.map(([n, l]) => `<button type="button" class="pill${days === n ? ' on' : ''}" data-days="${n}">${l}</button>`).join('');
      panel = `<div class="panel">
        <div class="lbl">Název<em class="em-name${fl === 'name' ? ' show' : ''}">uloženo ✓</em></div>
        <input class="f f-name" value="${esc(it.summary)}" maxlength="140" enterkeyhint="done">
        <div class="lbl">Plán<em class="em-plan${fl === 'plan' ? ' show' : ''}">uloženo ✓</em></div>
        <textarea class="f f-plan" placeholder="Rozepiš si to po svém – kdy, kde, jak, co zjistit, co zařídit…">${esc(plan)}</textarea>
        <div class="lbl">Na kolik dní<small>${days ? 'dalším ťuknutím zrušíš' : 'nepovinné'}</small></div>
        <div class="chips">${chips}</div>
        <div class="acts"><button type="button" class="a-done" data-a="done">✓ Hotovo</button><button type="button" class="a-del" data-a="del">Smazat</button></div>
      </div>`;
    }
    return `<div class="tile${isOpen ? ' open' : ''}" data-uid="${esc(it.uid)}">
      <div class="head"><div class="ico">${esc(emoji)}</div><div><div class="t">${esc(title)}</div>${prev}${daysHtml}</div><div class="chev">${isOpen ? '✕' : '✎'}</div></div>${panel}</div>`;
  }

  _render(force) {
    if (!this._built || !this._$) return;
    if (!force && this._busyFocus()) { this._dirty = true; return; }
    const $ = this._$;
    if (this._items === null) { $('list').innerHTML = '<div class="empty">Načítám…</div>'; $('done').style.display = 'none'; $('count').textContent = ''; return; }
    const items = this._items;
    const open = items.filter(i => i.status !== 'completed');
    const done = items.filter(i => i.status === 'completed').sort((a, b) => String(b.completed || '').localeCompare(String(a.completed || '')));

    $('count').textContent = `${open.length} ${pl(open.length, 'věc', 'věci', 'věcí')}`;
    $('list').innerHTML = open.length ? open.map(it => this._tile(it)).join('') :
      `<div class="empty">${this._error ? esc(this._error) : 'Zatím tu nic není.<br>Až tě něco napadne, napiš to nahoru.'}</div>`;

    $('done').style.display = done.length ? '' : 'none';
    $('done-s').textContent = `✅ Hotovo (${done.length})`;
    $('done-list').innerHTML = done.map(it => {
      const { emoji, title } = pickEmoji(it.summary);
      const when = it.completed ? fmt(new Date(it.completed)) : '';
      return `<div class="dr" data-uid="${esc(it.uid)}"><span class="dr-e">${esc(emoji)}</span>
        <span class="dr-t">${esc(title)}${when ? `<small>hotovo ${esc(when)}</small>` : ''}</span>
        <button type="button" data-a="undo">Vrátit</button><button type="button" data-a="del">Smazat</button></div>`;
    }).join('');

    const ta = this.shadowRoot.querySelector('.tile.open .f-plan');
    if (ta) this._grow(ta);
  }
}

customElements.define(TAG, CilePraniCard);
window.customCards = window.customCards || [];
window.customCards.push({ type: TAG, name: 'Cíle a přání', description: 'Jednoduchý seznam věcí, které potřebují čas a plán (z todo seznamu).' });
})();
