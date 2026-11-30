const $ = id => document.getElementById(id);
const editors = { html: $('htmlCode'), css: $('cssCode'), js: $('jsCode') };
const highlights = { html: $('htmlHl'), css: $('cssHl'), js: $('jsHl') };
const STORAGE_KEY = 'code-playground-v1';

// ---------- Syntax highlighting ----------
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
function highlightHTML(src) {
  return esc(src)
    .replace(/(&lt;!--[\s\S]*?--&gt;)/g, '<span class="tok-com">$1</span>')
    .replace(/(&lt;\/?)([a-zA-Z][\w-]*)/g, '$1<span class="tok-tag">$2</span>')
    .replace(/([\w-]+)(=)("[^"]*"|'[^']*')/g, '<span class="tok-attr">$1</span>$2<span class="tok-str">$3</span>');
}
function highlightCSS(src) {
  return esc(src)
    .replace(/(\/\*[\s\S]*?\*\/)/g, '<span class="tok-com">$1</span>')
    .replace(/([{};:,])/g, '<span class="tok-punc">$1</span>')
    .replace(/(^|\n)([^{}\n]+)(?=\{)/g, (m, a, b) => a + '<span class="tok-sel">' + b + '</span>')
    .replace(/([\w-]+)(?=\s*:)/g, '<span class="tok-prop">$1</span>')
    .replace(/(#[0-9a-fA-F]{3,8}\b|\b\d+(\.\d+)?(px|em|rem|%|vh|vw|s|ms|deg)?\b)/g, '<span class="tok-num">$1</span>');
}
function highlightJS(src) {
  const parts = [];
  const re = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`)|\b(const|let|var|function|return|if|else|for|while|new|class|import|export|try|catch|throw|typeof|of|in|do|switch|case|break|continue|async|await|true|false|null|undefined|this)\b|\b(\d+(?:\.\d+)?)\b|\b([A-Za-z_$][\w$]*)(?=\s*\()/g;
  let last = 0, m;
  while ((m = re.exec(src))) {
    parts.push(esc(src.slice(last, m.index)));
    if (m[1]) parts.push('<span class="tok-com">' + esc(m[1]) + '</span>');
    else if (m[2]) parts.push('<span class="tok-str">' + esc(m[2]) + '</span>');
    else if (m[3]) parts.push('<span class="tok-kw">' + esc(m[3]) + '</span>');
    else if (m[4]) parts.push('<span class="tok-num">' + esc(m[4]) + '</span>');
    else if (m[5]) parts.push('<span class="tok-fn">' + esc(m[5]) + '</span>');
    last = re.lastIndex;
  }
  parts.push(esc(src.slice(last)));
  return parts.join('');
}
const highlighters = { html: highlightHTML, css: highlightCSS, js: highlightJS };
function refreshHighlight(lang) {
  const t = editors[lang];
  highlights[lang].innerHTML = highlighters[lang](t.value) + '\n';
}

// ---------- Preview & console ----------
function buildDoc() {
  const bridge = '<script>(function(){\n' +
    "  const send=(level,args)=>parent.postMessage({type:'console',level,args:args.map(a=>{try{return typeof a==='object'?JSON.stringify(a):String(a)}catch(e){return String(a)}})},'*');\n" +
    "  ['log','info','warn','error'].forEach(k=>{const orig=console[k];console[k]=function(){send(k,[].slice.call(arguments));orig.apply(console,arguments)}});\n" +
    "  window.addEventListener('error',e=>send('error',[e.message+' (line '+e.lineno+')']));\n" +
    '})();<\/script>';
  return '<!DOCTYPE html><html><head><meta charset="utf-8"><style>' + editors.css.value +
    '</style>' + bridge + '</head><body>' + editors.html.value +
    '<script>try{' + editors.js.value + '\n}catch(e){console.error(e.message)}<\/script></body></html>';
}
function run() {
  $('consoleOut').innerHTML = '';
  $('preview').srcdoc = buildDoc();
  $('status').textContent = 'Updated ' + new Date().toLocaleTimeString();
}
window.addEventListener('message', e => {
  if (!e.data || e.data.type !== 'console') return;
  const line = document.createElement('div');
  line.className = 'log-line ' + e.data.level;
  line.textContent = (e.data.level === 'log' ? '› ' : '[' + e.data.level + '] ') + e.data.args.join(' ');
  $('consoleOut').appendChild(line);
  $('consoleOut').scrollTop = $('consoleOut').scrollHeight;
});
let timer;
function scheduleRun() { if ($('autoRun').checked) { clearTimeout(timer); timer = setTimeout(run, 600); } }

// ---------- localStorage saving ----------
let saveTimer;
function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      html: editors.html.value, css: editors.css.value, js: editors.js.value
    }));
    const ind = $('saveIndicator');
    ind.classList.add('show');
    setTimeout(() => ind.classList.remove('show'), 1200);
  } catch (e) { /* storage unavailable */ }
}
function saveSoon() { clearTimeout(saveTimer); saveTimer = setTimeout(save, 800); }
function restore() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (data && typeof data.html === 'string') {
      editors.html.value = data.html; editors.css.value = data.css || ''; editors.js.value = data.js || '';
      Object.keys(editors).forEach(refreshHighlight);
      return true;
    }
  } catch (e) { /* ignore corrupt data */ }
  return false;
}

// ---------- Editor events ----------
Object.entries(editors).forEach(([lang, t]) => {
  const syncScroll = () => { highlights[lang].scrollTop = t.scrollTop; highlights[lang].scrollLeft = t.scrollLeft; };
  t.addEventListener('input', () => { refreshHighlight(lang); syncScroll(); scheduleRun(); saveSoon(); });
  t.addEventListener('scroll', syncScroll);
  t.addEventListener('keydown', e => {
    if (e.key === 'Tab') { e.preventDefault(); t.setRangeText('  ', t.selectionStart, t.selectionEnd, 'end'); refreshHighlight(lang); scheduleRun(); saveSoon(); }
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); run(); }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); save(); }
  });
});
document.querySelectorAll('.tab').forEach(tab => tab.addEventListener('click', () => {
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('textarea.code').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('pre.highlight').forEach(p => p.classList.remove('active'));
  tab.classList.add('active');
  const lang = tab.dataset.tab;
  editors[lang].classList.add('active');
  highlights[lang].classList.add('active');
  editors[lang].focus();
}));

// ---------- Toolbar ----------
function loadExample(name) {
  const ex = examples[name] || examples.starter;
  editors.html.value = ex.html; editors.css.value = ex.css; editors.js.value = ex.js;
  Object.keys(editors).forEach(refreshHighlight);
  run(); save();
}
$('exampleSelect').addEventListener('change', e => { if (e.target.value) { loadExample(e.target.value); e.target.value = ''; } });
$('runBtn').addEventListener('click', run);
$('resetBtn').addEventListener('click', () => { if (confirm('Reset to the starter example? Your current code will be replaced.')) loadExample('starter'); });
$('clearConsole').addEventListener('click', () => { $('consoleOut').innerHTML = ''; });
$('downloadBtn').addEventListener('click', () => {
  const blob = new Blob([buildDoc()], { type: 'text/html' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'my-project.html';
  a.click();
  URL.revokeObjectURL(a.href);
});

// ---------- Resizable divider ----------
const divider = $('divider'), mainArea = $('mainArea');
divider.addEventListener('pointerdown', e => {
  e.preventDefault();
  divider.classList.add('dragging');
  document.body.classList.add('resizing');
  const move = ev => {
    const rect = mainArea.getBoundingClientRect();
    if (window.innerWidth <= 800) {
      const pct = Math.min(85, Math.max(15, ((ev.clientY - rect.top) / rect.height) * 100));
      mainArea.style.gridTemplateRows = pct + '% 6px 1fr';
    } else {
      const pct = Math.min(85, Math.max(15, ((ev.clientX - rect.left) / rect.width) * 100));
      mainArea.style.setProperty('--split', pct + '%');
    }
  };
  const up = () => {
    divider.classList.remove('dragging');
    document.body.classList.remove('resizing');
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', up);
  };
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);
});

// ---------- Init ----------
if (!restore()) loadExample('starter'); else run();