// Двойник сайта TikTok на этом ПК. Браузер ходит через маленький прокси, который любой адрес приводит сюда же, поэтому в
// настоящий TikTok не уходит ни одного запроса, а адреса, куки и правила безопасности у страницы как у настоящей.
import {createServer as http} from 'node:http';
import {createServer as https} from 'node:https';
import {connect} from 'node:net';
import {execFileSync} from 'node:child_process';
import {createReadStream, existsSync, mkdirSync, openSync, readFileSync, readSync, statSync} from 'node:fs';
import {join, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));

/** Так сайт запрещает чужой код: взято из ответа настоящего сайта 28.12.2026, адреса сокращены. */
export const CSP = "script-src 'self' 'nonce-stand' https://*.tiktokcdn.com https://*.ttwstatic.com 'wasm-unsafe-eval'; worker-src 'self' https://*.tiktokcdn.com; object-src 'none'; base-uri 'self'";

function keys(folder) {
  const key = join(folder, 'key.pem'), cert = join(folder, 'cert.pem');
  if (!existsSync(cert)) {
    mkdirSync(folder, {recursive: true});
    execFileSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '30', '-keyout', key, '-out', cert, '-subj', '/CN=www.tiktok.com', '-addext', 'subjectAltName=DNS:www.tiktok.com,DNS:*.tiktok.com'], {stdio: 'ignore'});
  }
  return {key: readFileSync(key), cert: readFileSync(cert)};
}

/** Самая маленькая картинка JPEG. */
const PHOTO = Buffer.from('/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAAA//EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AR//Z', 'base64');

const number = n => String(7000000000000000000n + BigInt(n + 1));

/**
 * clips: [{path, vtt?, kind?: 'video'|'photo'|'ad'|'live', length, width, height}], layout: 'a' или 'b', temp: папка для ключей.
 * down: страница для компьютера не открывается. alone: потоки завести негде, поиск должен пойти на странице. frames: папка с кадрами из frames.py. slow: байт в секунду для файлов роликов. broken(url): вернуть код ошибки вместо файла.
 */
export async function serve({clips, layout = 'a', temp, down = false, alone = false, frames = '', slow = 0, broken = () => 0}) {
  const rolls = new Map(), asked = [], stand = {down, clips, layout, slow, broken, asked, number};
  const item = i => {
    const c = clips[i], file = n => `https://v16-webapp-prime.tiktok.com/video/${i}/${n}?a=1988&expire=1800000000&tk=tt_chain_token`;
    const size = c.path ? statSync(c.path).size : 0;
    const made = {
      id: number(i), desc: `Ролик ${i}`, createTime: '1798000000', author: {id: '1', uniqueId: `avtor_${i}`, nickname: `Автор ${i}`}, stats: {diggCount: 10}, isAd: c.kind === 'ad',
      video: {id: number(i), height: c.height, width: c.width, duration: Math.round(c.length), ratio: '720p', playAddr: file('play.mp4'), downloadAddr: file('mark.mp4'), size: String(size), format: 'mp4',
        bitrateInfo: [
          {Bitrate: 1200000, QualityType: 2, GearName: 'adapt_lowest_1080_1', CodecType: 'h265_hvc1', PlayAddr: {Uri: 'u', DataSize: String(size * 2), Width: c.width, Height: c.height, UrlList: [file('hevc.mp4')]}},
          {Bitrate: 600000, QualityType: 10, GearName: 'normal_540_0', CodecType: 'h264', PlayAddr: {Uri: 'u', DataSize: String(size), Width: c.width, Height: c.height, UrlList: [file('light.mp4'), file('light.mp4') + '&second=1']}},
        ],
        subtitleInfos: c.vtt ? [
          {LanguageID: '2', LanguageCodeName: 'eng-US', Url: file('en.vtt'), Format: 'webvtt', Version: '1', Source: 'MT', Size: 100},
          {LanguageID: '1', LanguageCodeName: 'rus-RU', Url: file('ru.vtt'), Format: 'webvtt', Version: '1', Source: 'ASR', Size: 100},
        ] : []},
    };
    if (c.kind === 'photo') made.imagePost = {images: [0, 1].map(n => ({imageURL: {urlList: [`https://p16-common-sign.tiktokcdn-eu.com/photo/${i}/${n}.jpeg`]}, imageWidth: 540, imageHeight: 960}))};
    return made;
  };
  const page = (title, scope, body) => `<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>${title}</title>
<script id="__UNIVERSAL_DATA_FOR_REHYDRATION__" type="application/json">${JSON.stringify({__DEFAULT_SCOPE__: scope}).replace(/</g, '\\u002F')}</script></head><body>${body}</body></html>`;

  function answer(q, r) {
    const url = new URL(q.url, `https://${q.headers.host}`), file = /^\/video\/(\d+)\/([\w.]+)$/.exec(url.pathname), clip = /^\/@([^/]*)\/(video|photo)\/(\d+)$/.exec(url.pathname);
    asked.push({host: url.hostname, path: url.pathname, range: q.headers.range ?? '', cookie: q.headers.cookie ?? '', agent: q.headers['user-agent'] ?? '', origin: q.headers.origin ?? '', at: Date.now()});
    const send = (code, type, text, more = {}) => {
      r.writeHead(code, {'content-type': type, 'content-length': Buffer.byteLength(text), ...more});
      r.end(text);
    };
    if (url.hostname !== 'www.tiktok.com') {
      const cors = q.headers.origin === 'https://www.tiktok.com' ? {'access-control-allow-origin': q.headers.origin, 'access-control-allow-credentials': 'true'} : {};
      if (!/tt_chain_token=/.test(q.headers.cookie ?? '') && file) return send(403, 'text/plain', 'Access Denied', cors);
      const code = file && broken(url, clips[file[1]]);
      if (code) return send(code, 'text/plain', 'нет', cors);
      if (file && /vtt$/.test(file[2])) return send(200, 'text/plain; charset=utf-8', readFileSync(clips[file[1]].vtt, 'utf8'), cors);
      if (file) return film(q, r, clips[file[1]].path, cors);
      // Фотографии сервер отдаёт всем подряд, поэтому запрос с куками браузер бы отверг.
      if (url.pathname.startsWith('/photo/')) return send(200, 'image/jpeg', PHOTO, {'access-control-allow-origin': '*'});
      return send(404, 'text/plain', '', cors);
    }
    const own = {'content-security-policy': CSP, 'set-cookie': 'tt_chain_token=stand; Domain=.tiktok.com; Path=/; Secure; HttpOnly'};
    // Телефону сайт отдаёт другую страницу, без нашей ленты.
    if (/iPhone/.test(q.headers['user-agent']) && !/^\/(robots\.txt|stand|frame|ort|legal)/.test(url.pathname)) return send(200, 'text/html; charset=utf-8', page('Мобильная', {'webapp.app-context': {isMobile: true}}, '<div id="app">Открой в приложении</div>'), own);
    if (stand.down && url.pathname === '/foryou') return send(503, 'text/html; charset=utf-8', 'нет', own);
    if (/^\/(foryou|following)?$/.test(url.pathname)) return send(200, 'text/html; charset=utf-8', page('Лента', {'webapp.updated-items': [0, 1].filter(i => clips[i]).map(item)}, readFileSync(join(here, 'site', 'feed.html'), 'utf8').replace('LAYOUT', stand.layout)), own);
    // Как у настоящего сайта: у текстовой страницы запретов нет.
    if (url.pathname === '/robots.txt') return send(200, 'text/plain; charset=utf-8', 'User-agent: *\n', {'x-frame-options': 'SAMEORIGIN', ...alone ? {'content-security-policy': "worker-src 'none'"} : {}});
    if (url.pathname.startsWith('/ort/')) return send(200, url.pathname.endsWith('.wasm') ? 'application/wasm' : 'text/javascript', readFileSync(join(process.env.ORT_WEB, url.pathname.slice(5))));
    if (url.pathname.startsWith('/frame/')) {
      const [, , size, n] = url.pathname.split('/'), [w, h] = size.split('x').map(Number), data = Buffer.alloc(w * h * 3 / 2);
      if (!rolls.has(size)) rolls.set(size, openSync(join(frames, `${size}.yuv`), 'r'));
      readSync(rolls.get(size), data, 0, data.length, Number(n) * data.length);
      r.writeHead(200, {'content-type': 'application/octet-stream', 'content-length': data.length});
      return r.end(data);
    }
    if (url.pathname === '/stand.js') return send(200, 'text/javascript; charset=utf-8', readFileSync(join(here, 'site', 'feed.js'), 'utf8'));
    if (url.pathname === '/stand.json') return send(200, 'application/json', JSON.stringify(clips.map((c, i) => ({...item(i), kind: c.kind ?? 'video'}))));
    if (clip) {
      const i = clips.findIndex((_, i) => number(i) === clip[3]);
      return i < 0 ? send(404, 'text/html', 'нет', own) : send(200, 'text/html; charset=utf-8', page('Ролик', {'webapp.video-detail': {itemInfo: {itemStruct: item(i)}, statusCode: 0}}, '<div id="app"></div>'), own);
    }
    return send(404, 'text/plain', '', own);
  }

  function film(q, r, path, more) {
    const size = statSync(path).size, part = /bytes=(\d+)-(\d*)/.exec(q.headers.range ?? ''), from = part ? Number(part[1]) : 0, to = part && part[2] ? Math.min(size - 1, Number(part[2])) : size - 1;
    r.writeHead(part ? 206 : 200, {'content-type': 'video/mp4', 'accept-ranges': 'bytes', 'content-length': to - from + 1, ...part ? {'content-range': `bytes ${from}-${to}/${size}`} : {}, ...more});
    if (!stand.slow) return createReadStream(path, {start: from, end: to}).on('error', () => r.destroy()).pipe(r);
    const step = Math.max(1, Math.round(stand.slow / 20)), data = readFileSync(path).subarray(from, to + 1);
    let n = 0;
    const timer = setInterval(() => {
      r.write(data.subarray(n, n += step));
      if (n >= data.length) {
        clearInterval(timer);
        r.end();
      }
    }, 50);
    r.on('close', () => clearInterval(timer));
  }

  const site = https(keys(temp), answer), listen = s => new Promise(done => s.listen(0, '127.0.0.1', () => done(s.address().port))), port = await listen(site);
  const proxy = http((q, r) => {
    r.writeHead(502);
    r.end();
  });
  proxy.on('connect', (q, socket, head) => {
    const inside = connect(port, '127.0.0.1', () => {
      socket.write('HTTP/1.1 200 OK\r\n\r\n');
      inside.write(head);
      inside.pipe(socket).pipe(inside);
    });
    inside.on('error', () => socket.destroy());
    socket.on('error', () => inside.destroy());
  });
  stand.proxy = `http://127.0.0.1:${await listen(proxy)}`;
  stand.close = () => {
    for (const s of [site, proxy]) {
      s.closeAllConnections?.();
      s.close();
    }
  };
  return stand;
}
