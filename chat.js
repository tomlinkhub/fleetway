(function(){
var HOOK = 'https://hook.us2.make.com/2ey7cswaokil71kqss510ct4kd359yze';
var PHONE = '727-519-5955';
var MAX_USER_MSGS = 25, MAX_LEN = 400, KEEP = 14;
var st = { open: false, busy: false, msgs: [], leadSent: false, inv: '', n: 0 };
try { var saved = JSON.parse(sessionStorage.getItem('fwchat') || 'null'); if (saved && saved.msgs) { st.msgs = saved.msgs; st.leadSent = !!saved.leadSent; st.n = saved.n || 0; } } catch (e) {}
function save(){ try { sessionStorage.setItem('fwchat', JSON.stringify({ msgs: st.msgs.slice(-40), leadSent: st.leadSent, n: st.n })); } catch (e) {} }

var css = '#fwc-btn{position:fixed;right:16px;bottom:18px;z-index:9998;display:flex;align-items:center;gap:8px;background:#f2a900;color:#14181f;border:0;border-radius:999px;padding:13px 18px;font:800 16px/1 "Barlow Condensed",Inter,Arial,sans-serif;letter-spacing:.04em;text-transform:uppercase;cursor:pointer;box-shadow:0 4px 16px rgba(0,0,0,.35)}' +
'#fwc-btn svg{width:20px;height:20px;flex:none}' +
'@media (max-width:820px){body:has(.bar) #fwc-btn{bottom:84px}}' +
'#fwc{position:fixed;right:16px;bottom:18px;z-index:9999;width:370px;max-width:calc(100vw - 24px);height:560px;max-height:calc(100vh - 36px);background:#fff;border-radius:12px;box-shadow:0 10px 40px rgba(0,0,0,.45);display:none;flex-direction:column;overflow:hidden;font:15px/1.4 Inter,Arial,sans-serif;color:#14181f}' +
'#fwc.on{display:flex}' +
'#fwc header{background:#14181f;color:#fff;padding:12px 14px;display:flex;align-items:center;justify-content:space-between;border-bottom:4px solid #f2a900;position:static}' +
'#fwc header b{font:800 20px/1.1 "Barlow Condensed",Inter,Arial,sans-serif;letter-spacing:.04em;text-transform:uppercase}' +
'#fwc header small{display:block;color:#b8c0cc;font-size:12px;margin-top:2px}' +
'#fwc header button{background:none;border:0;color:#fff;font-size:28px;line-height:1;cursor:pointer;padding:0 4px}' +
'#fwc-log{flex:1;overflow-y:auto;padding:14px;background:#f3f1ec;display:flex;flex-direction:column;gap:10px}' +
'#fwc-log .m{max-width:85%;padding:9px 12px;border-radius:12px;word-wrap:break-word;white-space:pre-wrap}' +
'#fwc-log .b{background:#fff;border:1px solid #e2ded5;align-self:flex-start;border-bottom-left-radius:3px}' +
'#fwc-log .u{background:#14181f;color:#fff;align-self:flex-end;border-bottom-right-radius:3px}' +
'#fwc-log a{color:#a86f00;font-weight:700}#fwc-log .u a{color:#f2a900}' +
'#fwc-log .chips{display:flex;flex-wrap:wrap;gap:6px;align-self:flex-start}' +
'#fwc-log .chips button{background:#fff;border:1px solid #14181f;border-radius:999px;padding:7px 12px;font:600 14px Inter,Arial,sans-serif;cursor:pointer;color:#14181f}' +
'#fwc-log .dots span{display:inline-block;width:7px;height:7px;margin:0 2px;background:#8d96a4;border-radius:50%;animation:fwcd 1s infinite}#fwc-log .dots span:nth-child(2){animation-delay:.15s}#fwc-log .dots span:nth-child(3){animation-delay:.3s}' +
'@keyframes fwcd{0%,80%,100%{opacity:.3}40%{opacity:1}}' +
'#fwc form{display:flex;gap:8px;padding:10px;border-top:1px solid #e2ded5;background:#fff}' +
'#fwc input{flex:1;min-width:0;border:1px solid #c9c4b8;border-radius:8px;padding:11px 12px;font:16px Inter,Arial,sans-serif}' +
'#fwc form button{background:#f2a900;color:#14181f;border:0;border-radius:8px;padding:0 16px;font:800 16px "Barlow Condensed",Inter,Arial,sans-serif;text-transform:uppercase;cursor:pointer}' +
'#fwc form button:disabled{opacity:.5}' +
'#fwc .fine{font-size:11px;color:#6b7482;padding:0 12px 8px;background:#fff}' +
'@media (max-width:520px){#fwc{right:0;bottom:0;width:100vw;max-width:100vw;height:86vh;max-height:100vh;border-radius:12px 12px 0 0}}';

function el(t, c, h){ var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; }
function esc(s){ return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
function fmt(s){
  s = esc(s);
  s = s.replace(/(https?:\/\/[^\s<]+[^\s<.,;:!?)])/g, '<a href="$1" target="_blank" rel="noopener">$1</a>');
  s = s.replace(/(^|[\s(])((?:www\.)?fleetwaytampabay\.com(?:\/[^\s<]*)?[^\s<.,;:!?)])/g, function(m, a, b){ return a + '<a href="https://' + b.replace(/^www\./, '') + '" target="_blank" rel="noopener">' + b + '</a>'; });
  s = s.replace(/\b(727-519-5955)\b/g, '<a href="tel:7275195955">$1</a>');
  return s;
}
function tc(s){ return String(s || '').toLowerCase().replace(/\b[a-z]/g, function(c){ return c.toUpperCase(); }); }

var btn, box, log, inp, sendBtn, chipsEl;
function build(){
  var s = el('style'); s.textContent = css; document.head.appendChild(s);
  btn = el('button', '', '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 3h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H9l-5 4v-4H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/></svg>Chat with us');
  btn.id = 'fwc-btn'; btn.type = 'button'; btn.setAttribute('aria-label', 'Chat with Fleet Way');
  box = el('div'); box.id = 'fwc'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Fleet Way chat');
  box.innerHTML = '<header><div><b>Fleet Way chat</b><small>Website assistant. Real people at ' + PHONE + '</small></div><button type="button" aria-label="Close chat">&times;</button></header><div id="fwc-log" aria-live="polite"></div><form autocomplete="off"><input type="text" maxlength="' + MAX_LEN + '" placeholder="Ask about a truck..." aria-label="Your message"><button type="submit">Send</button></form><div class="fine">Automated assistant. Do not share SSN or card numbers here.</div>';
  document.body.appendChild(btn); document.body.appendChild(box);
  log = box.querySelector('#fwc-log'); inp = box.querySelector('input'); sendBtn = box.querySelector('form button');
  btn.onclick = function(){ toggle(true); };
  box.querySelector('header button').onclick = function(){ toggle(false); };
  box.querySelector('form').onsubmit = function(e){ e.preventDefault(); var v = inp.value.trim(); if (v) { inp.value = ''; send(v); } };
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && st.open) toggle(false); });
  if (!st.msgs.length) st.msgs.push({ r: 'b', t: 'Hey, I\'m the Fleet Way website assistant. Ask me about what\'s on the lot, financing or trades, or we can set a time for you to come see a truck. You can always call or text ' + PHONE + '.' });
  st.msgs.forEach(function(m){ addMsg(m.r, m.t, true); });
  if (st.msgs.length === 1) {
    chipsEl = el('div', 'chips');
    ['What do you have in cargo vans?', 'Can I get financing?', 'I want to come see a truck', 'What are your hours?'].forEach(function(q){
      var b = el('button', '', esc(q)); b.type = 'button'; b.onclick = function(){ send(q); }; chipsEl.appendChild(b);
    });
    log.appendChild(chipsEl);
  }
}
function toggle(on){
  st.open = on; box.classList.toggle('on', on); btn.style.display = on ? 'none' : 'flex';
  if (on) { loadInv(); setTimeout(function(){ log.scrollTop = log.scrollHeight; try { inp.focus(); } catch (e) {} }, 50); }
}
function addMsg(r, t, quiet){
  var d = el('div', 'm ' + r, fmt(t)); log.appendChild(d); log.scrollTop = log.scrollHeight; return d;
}
function loadInv(){
  if (st.inv) return;
  fetch('/inventory.json', { cache: 'no-cache' }).then(function(r){ return r.json(); }).then(function(a){
    st.inv = a.map(function(v){
      var p = ['#' + v.stock + ' ' + v.year + ' ' + tc(v.make) + ' ' + tc(v.model) + (v.trim ? ' ' + v.trim : ''), tc(v.type)];
      if (v.config) p.push(tc(v.config));
      if (v.miles) p.push(Number(v.miles).toLocaleString('en-US') + ' mi');
      if (v.price) p.push('$' + Number(v.price).toLocaleString('en-US'));
      var eng = [v.engine, v.cyl ? v.cyl + 'cyl' : '', tc(v.fuel)].filter(Boolean).join(' '); if (eng) p.push(eng);
      if (v.trans) p.push(v.trans); if (v.drive) p.push(v.drive); if (v.color) p.push(tc(v.color));
      if (v.gvw) p.push('GVW ' + v.gvw); if (v.cond) p.push(v.cond + ' condition');
      if (v.badges) p.push('CARFAX ' + v.badges);
      if (v.clean) p.push('clean title');
      if (v.soon) p.push('COMING SOON (not ready to see yet)');
      return p.join(' | ');
    }).join('\n');
  }).catch(function(){});
}
function transcript(){
  return st.msgs.slice(-KEEP).map(function(m){ return (m.r === 'u' ? 'Customer: ' : 'Assistant: ') + m.t.replace(/\n+/g, ' '); }).join('\n');
}
function send(text){
  if (st.busy) return;
  if (chipsEl) { chipsEl.remove(); chipsEl = null; }
  if (st.n >= MAX_USER_MSGS) { addMsg('b', 'We have been at this a while. Call or text ' + PHONE + ' and we will take it from here.'); return; }
  text = text.slice(0, MAX_LEN);
  st.n++; st.msgs.push({ r: 'u', t: text }); addMsg('u', text); save();
  st.busy = true; sendBtn.disabled = true;
  var dots = el('div', 'm b dots', '<span></span><span></span><span></span>'); log.appendChild(dots); log.scrollTop = log.scrollHeight;
  var page = location.pathname + (window.__fwStock ? ' (shopper is looking at stock #' + window.__fwStock + ')' : '');
  var body = new URLSearchParams({ chat: transcript(), inv: st.inv || '(inventory not loaded, tell them to see the Inventory page)', page: page, lead_sent: st.leadSent ? '1' : '0' });
  var ctl = new AbortController(), to = setTimeout(function(){ ctl.abort(); }, 30000);
  fetch(HOOK, { method: 'POST', body: body, signal: ctl.signal }).then(function(r){ return r.text(); }).then(function(t){
    clearTimeout(to); dots.remove();
    t = (t || '').trim();
    if (!t || t === 'Accepted') throw new Error('empty');
    var lead = /\n?#L$/.test(t); if (lead) { t = t.replace(/\n?#L$/, '').trim(); st.leadSent = true; try { if (window.gtag) gtag('event', 'generate_lead', { method: 'chat' }); if (window.fbq) fbq('track', 'Lead'); } catch (e) {} }
    st.msgs.push({ r: 'b', t: t }); addMsg('b', t); save();
  }).catch(function(e){
    clearTimeout(to); dots.remove();
    var c = e && e.message === 'empty' ? 'e' : (e && e.name === 'AbortError' ? 't' : 'n');
    addMsg('b', 'Hit a snag on my end (' + c + '). Call or text ' + PHONE + ' and we will help you out.');
  }).then(function(){ st.busy = false; sendBtn.disabled = false; try { inp.focus(); } catch (e) {} });
}
function init(){ build(); if (st.msgs.length > 1 && sessionStorage.getItem('fwchat-open') === '1') toggle(true); }
window.addEventListener('pagehide', function(){ try { sessionStorage.setItem('fwchat-open', st.open ? '1' : '0'); } catch (e) {} });
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
