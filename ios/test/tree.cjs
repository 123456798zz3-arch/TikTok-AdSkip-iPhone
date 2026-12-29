// Дерево страницы коротко: node tree.cjs страница.html [откуда] [глубина]
const {chromium} = require('playwright'), path = require('node:path'), {pathToFileURL} = require('node:url');
(async () => {
  const b = await chromium.launch({executablePath: process.env.CHROME, headless: true}), p = await b.newPage({viewport: {width: 390, height: 844}});
  await p.goto(pathToFileURL(path.resolve(process.argv[2])).href);
  console.log(await p.evaluate(([from, most]) => {
    const out = [], skip = new Set(['SCRIPT', 'STYLE', 'svg', 'path', 'NOSCRIPT']);
    const walk = (e, d) => {
      if (skip.has(e.tagName) && e.tagName !== 'svg') return;
      const a = [e.tagName.toLowerCase()];
      if (e.id) a.push('#' + e.id);
      for (const n of e.attributes) if (/^(data-e2e|data-box|role|aria-label|href|data-index|data-scroll-index|src|aria-hidden|tabindex|style)$/.test(n.name)) a.push(`${n.name}="${n.value.slice(0, 70)}"`);
      const own = [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.data.trim()).join(' ').trim();
      if (own) a.push('«' + own.slice(0, 40) + '»');
      out.push(' '.repeat(d) + a.join(' '));
      if (e.tagName === 'svg') return;
      if (d >= most) { if (e.children.length) out.push(' '.repeat(d + 1) + `… ${e.querySelectorAll('*').length}`); return; }
      for (const c of e.children) walk(c, d + 1);
    };
    for (const e of document.querySelectorAll(from)) { walk(e, 0); if (from !== 'body') break; }
    return out.join('\n');
  }, [process.argv[3] || 'body', Number(process.argv[4] || 12)]));
  await b.close();
})();
