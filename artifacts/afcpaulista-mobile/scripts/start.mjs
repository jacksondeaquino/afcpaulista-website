import http from 'http';
import net from 'net';
import { spawn } from 'child_process';

const PORT = parseInt(process.env.PORT || '26157', 10);
const METRO_PORT = PORT + 1;

const server = http.createServer((req, res) => {
  const options = {
    hostname: '127.0.0.1',
    port: METRO_PORT,
    path: req.url,
    method: req.method,
    headers: { ...req.headers, host: `localhost:${METRO_PORT}` },
  };

  const proxyReq = http.request(options, (proxyRes) => {
    res.writeHead(proxyRes.statusCode ?? 200, proxyRes.headers);
    proxyRes.pipe(res, { end: true });
  });

  proxyReq.on('error', () => {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end('Expo starting...');
  });

  req.pipe(proxyReq, { end: true });
});

server.on('upgrade', (req, socket, head) => {
  const upstream = net.createConnection(METRO_PORT, '127.0.0.1');
  upstream.on('connect', () => {
    const reqLine = `${req.method} ${req.url} HTTP/${req.httpVersion}\r\n`;
    const hdrs = Object.entries(req.headers).map(([k, v]) => `${k}: ${v}`).join('\r\n');
    upstream.write(`${reqLine}${hdrs}\r\n\r\n`);
    if (head && head.length > 0) upstream.write(head);
    socket.pipe(upstream);
    upstream.pipe(socket);
  });
  upstream.on('error', () => socket.destroy());
  socket.on('error', () => upstream.destroy());
});

server.listen(PORT, () => {
  process.stdout.write(`[start] HTTP proxy ready: ${PORT} -> ${METRO_PORT}\n`);
});

const expoEnv = { ...process.env, PORT: String(METRO_PORT) };
const expo = spawn('pnpm', ['exec', 'expo', 'start', '--port', String(METRO_PORT)], {
  env: expoEnv,
  stdio: 'inherit',
});
expo.on('exit', (code) => process.exit(code ?? 0));
