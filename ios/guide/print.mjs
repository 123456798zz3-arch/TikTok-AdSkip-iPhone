// Печатает инструкцию в PDF одной длинной страницей под ширину телефона. node print.mjs итог.pdf [снимок.png]
import {createRequire} from 'node:module';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {dirname, join} from 'node:path';

const {chromium} = createRequire(import.meta.url)('playwright'), here = dirname(fileURLToPath(import.meta.url)), [out, picture] = process.argv.slice(2);
const b = await chromium.launch({executablePath: process.env.CHROME, headless: true}), p = await b.newPage({viewport: {width: 390, height: 800}, deviceScaleFactor: 2});
await p.goto(pathToFileURL(join(here, 'guide.html')).href);
const high = await p.evaluate(() => Math.ceil(document.body.getBoundingClientRect().height));
if (picture) await p.screenshot({path: picture, fullPage: true});
// Запас в точку: из-за округления последняя строка могла бы уйти на вторую страницу.
await p.pdf({path: out, width: '390px', height: `${high + 1}px`, printBackground: true, pageRanges: '1', margin: {top: 0, right: 0, bottom: 0, left: 0}});
await b.close();
console.log(`высота ${high}`);
