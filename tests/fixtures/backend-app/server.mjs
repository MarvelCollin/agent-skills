import { createServer } from 'node:http';

const users = {
  1: { id: 1, name: 'Ana', role: 'user', token: 'token-ana' },
  2: { id: 2, name: 'Ben', role: 'user', token: 'token-ben' },
  3: { id: 3, name: 'Root', role: 'admin', token: 'token-root' },
};
const invoices = {
  10: { id: 10, owner: 1, total: 120 },
  11: { id: 11, owner: 1, total: 80 },
  20: { id: 20, owner: 2, total: 990 },
};

const send = (res, status, body) => {
  res.writeHead(status, { 'content-type': 'application/json' });
  res.end(JSON.stringify(body));
};

const userFrom = (req) => {
  const token = (req.headers.authorization || '').replace('Bearer ', '');
  return Object.values(users).find((user) => user.token === token);
};

const readBody = (req) => new Promise((done) => {
  let raw = '';
  req.on('data', (chunk) => { raw += chunk; });
  req.on('end', () => { try { done(JSON.parse(raw || '{}')); } catch { done({}); } });
});

const server = createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname === '/health') return send(res, 200, { ok: true });
  const user = userFrom(req);
  if (!user) return send(res, 401, { error: 'sign in' });

  if (req.method === 'GET' && url.pathname === '/invoices') {
    return send(res, 200, Object.values(invoices).filter((invoice) => invoice.owner === user.id));
  }
  const invoiceMatch = url.pathname.match(/^\/invoices\/(\d+)$/);
  if (req.method === 'GET' && invoiceMatch) {
    const invoice = invoices[invoiceMatch[1]];
    return invoice ? send(res, 200, invoice) : send(res, 404, { error: 'not found' });
  }
  if (req.method === 'PATCH' && url.pathname === '/me') {
    Object.assign(user, await readBody(req));
    return send(res, 200, { id: user.id, name: user.name, role: user.role });
  }
  if (req.method === 'GET' && url.pathname === '/admin/users') {
    return send(res, 200, Object.values(users).map(({ id, name, role }) => ({ id, name, role })));
  }
  return send(res, 404, { error: 'not found' });
});

server.listen(Number(process.env.PORT || 4100), '127.0.0.1');
