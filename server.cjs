// Local static preview with HTTP byte ranges for the two prologue players.
const { createServer } = require('node:http');
const { stat, createReadStream } = require('node:fs');
const { basename, join, extname } = require('node:path');
const types = {
  '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8',
  '.css':'text/css; charset=utf-8', '.jpg':'image/jpeg', '.svg':'image/svg+xml',
  '.woff2':'font/woff2', '.mp3':'audio/mpeg', '.mp4':'video/mp4',
  '.ics':'text/calendar; charset=utf-8', '.txt':'text/plain; charset=utf-8',
  '.xml':'application/xml; charset=utf-8'
};
const port = Number(process.env.PORT) || 4185;
createServer((req, res) => {
  const part = req.url.split('?')[0];
  const relative = part === '/' ? 'index.html' : part.slice(1);
  if (!/^(?:img\/|media\/|fonts\/)?[a-zA-Z0-9._-]+$/.test(relative) || !types[extname(basename(relative))]) {
    res.writeHead(404).end();
    return;
  }
  const file = join(__dirname, relative);
  stat(file, (err, info) => {
    if (err || !info.isFile()) return res.writeHead(404).end();
    const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || '');
    const from = range ? Number(range[1]) : 0;
    const to = range?.[2] ? Math.min(Number(range[2]), info.size - 1) : info.size - 1;
    if (from > to) return res.writeHead(416, {'Content-Range': 'bytes */' + info.size}).end();
    res.setHeader('Content-Type', types[extname(file)]);
    res.setHeader('Content-Length', to - from + 1);
    res.setHeader('Accept-Ranges', 'bytes');
    if (range) res.setHeader('Content-Range', 'bytes ' + from + '-' + to + '/' + info.size);
    res.writeHead(range ? 206 : 200);
    if (req.method === 'HEAD') return res.end();
    const stream = createReadStream(file, { start: from, end: to });
    res.on('close', () => stream.destroy());
    stream.on('error', () => res.destroy()).pipe(res);
  });
}).listen(port, '127.0.0.1', () => console.log('http://127.0.0.1:' + port + '/'));
