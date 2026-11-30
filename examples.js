const examples = {
  starter: {
    html: `<div class="card">\n  <h1>Hello, playground! 👋</h1>\n  <p>Edit the HTML, CSS and JS tabs, then press <b>Run</b>.</p>\n  <button id="btn">Click me</button>\n</div>`,
    css: `body {\n  font-family: system-ui, sans-serif;\n  display: grid; place-items: center;\n  min-height: 100vh; margin: 0;\n  background: linear-gradient(135deg, #667eea, #764ba2);\n}\n.card {\n  background: #fff; padding: 32px 40px; border-radius: 16px;\n  text-align: center; box-shadow: 0 20px 50px rgba(0,0,0,.25);\n}\nbutton {\n  margin-top: 12px; padding: 10px 22px; border: none; border-radius: 8px;\n  background: #667eea; color: #fff; font-size: 15px; cursor: pointer;\n}\nbutton:hover { background: #5568d3; }`,
    js: `let clicks = 0;\ndocument.getElementById('btn').addEventListener('click', () => {\n  clicks++;\n  console.log('Button clicked', clicks, 'time(s)');\n});\nconsole.info('Starter loaded — try clicking the button!');`
  },
  counter: {
    html: `<div class="app">\n  <h1>Counter</h1>\n  <div id="value">0</div>\n  <div class="row">\n    <button id="dec">−</button>\n    <button id="inc">+</button>\n  </div>\n</div>`,
    css: `body { font-family: system-ui; display: grid; place-items: center; min-height: 100vh; margin: 0; background: #101425; color: #fff; }\n.app { text-align: center; }\n#value { font-size: 72px; font-weight: 700; margin: 10px 0; color: #4cd4a9; }\n.row { display: flex; gap: 14px; justify-content: center; }\nbutton { width: 64px; height: 64px; font-size: 28px; border: none; border-radius: 14px; background: #2a2f4a; color: #fff; cursor: pointer; }\nbutton:hover { background: #3a4066; }`,
    js: `let n = 0;\nconst out = document.getElementById('value');\nconst render = () => { out.textContent = n; console.log('count =', n); };\ndocument.getElementById('inc').onclick = () => { n++; render(); };\ndocument.getElementById('dec').onclick = () => { n--; render(); };`
  },
  clock: {
    html: `<div class="clock">\n  <div id="time">--:--:--</div>\n  <div id="date"></div>\n</div>`,
    css: `body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #0b0e1a; color: #6c8cff; font-family: Consolas, monospace; }\n.clock { text-align: center; }\n#time { font-size: 64px; letter-spacing: 4px; text-shadow: 0 0 24px rgba(108,140,255,.6); }\n#date { color: #8b91ad; margin-top: 8px; font-size: 16px; }`,
    js: `function tick() {\n  const d = new Date();\n  document.getElementById('time').textContent = d.toLocaleTimeString();\n  document.getElementById('date').textContent = d.toDateString();\n}\ntick();\nsetInterval(tick, 1000);\nconsole.info('Clock running…');`
  },
  cards: {
    html: `<div class="grid">\n  <div class="card"><div class="emoji">🚀</div><h3>Fast</h3><p>Instant live preview.</p></div>\n  <div class="card"><div class="emoji">🎨</div><h3>Flexible</h3><p>Style anything with CSS.</p></div>\n  <div class="card"><div class="emoji">⚡</div><h3>Interactive</h3><p>Add behavior with JS.</p></div>\n</div>`,
    css: `body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #f2f4fb; font-family: system-ui; }\n.grid { display: flex; gap: 20px; padding: 24px; flex-wrap: wrap; justify-content: center; }\n.card { background: #fff; border-radius: 16px; padding: 28px; width: 180px; text-align: center; box-shadow: 0 8px 24px rgba(30,40,90,.12); transition: transform .2s; }\n.card:hover { transform: translateY(-6px); }\n.emoji { font-size: 40px; }\nh3 { margin: 10px 0 6px; }\np { color: #667; font-size: 14px; margin: 0; }`,
    js: `document.querySelectorAll('.card').forEach(c => {\n  c.addEventListener('click', () => console.log('You clicked:', c.querySelector('h3').textContent));\n});`
  }
};