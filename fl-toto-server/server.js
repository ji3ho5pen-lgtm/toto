// FL TOTO 멀티플레이 서버 — 친구들끼리 하는 가상 머니 게임용
// 환경변수: PORT, JOIN_CODE(가입코드), ADMIN_CODE(방장 코드)
const express = require('express');
const http = require('http');
const fs = require('fs');
const path = require('path');
const { WebSocketServer } = require('ws');

const PORT = process.env.PORT || 3000;
const JOIN_CODE = String(process.env.JOIN_CODE || 'FL7777').trim().toUpperCase();
const ADMIN_CODE = String(process.env.ADMIN_CODE || '').trim();
if (!ADMIN_CODE) console.warn('[경고] ADMIN_CODE가 설정되지 않아 방장 기능이 꺼져 있습니다.');

const app = express();
app.use(express.static(path.join(__dirname, 'public'), { maxAge: '5m' }));
app.get('/healthz', (_q, r) => r.send('ok'));

const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 16 * 1024 });

// ----- 랭킹 (파일 저장) -----
const RANK_FILE = path.join(__dirname, 'rank.json');
let rank = {};
try { rank = JSON.parse(fs.readFileSync(RANK_FILE, 'utf8')); } catch (_) { rank = {}; }
let saveTimer = null;
const saveRank = () => {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => fs.writeFile(RANK_FILE, JSON.stringify(rank), () => {}), 2000);
};
const rankRows = () => Object.entries(rank)
  .map(([id, v]) => ({ id, ...v }))
  .sort((a, b) => (b.assets || 0) - (a.assets || 0))
  .slice(0, 50);

// ----- 접속자 -----
const TOPICS = new Set(['chat', 'feed', 'xfer', 'poke', 'rgstart', 'rgattack']);
const ADMIN_TOPICS = new Set(['rgstart']);
const clients = new Map();
const send = (ws, o) => { if (ws.readyState === 1) ws.send(JSON.stringify(o)); };
const authed = () => [...clients.entries()].filter(([, c]) => c.auth);

let peersTimer = null;
const broadcastPeers = () => {
  clearTimeout(peersTimer);
  peersTimer = setTimeout(() => {
    const list = authed().filter(([, c]) => c.presence);
    for (const [ws] of authed()) {
      send(ws, { t: 'peers', peers: list.map(([w, c]) => ({ self: w === ws, presence: c.presence })) });
    }
  }, 150);
};
let rankTimer = null;
const broadcastRank = () => {
  clearTimeout(rankTimer);
  rankTimer = setTimeout(() => { const rows = rankRows(); for (const [ws] of authed()) send(ws, { t: 'rank', rows }); }, 500);
};

wss.on('connection', (ws) => {
  const c = { auth: false, admin: false, id: null, presence: null, bucket: 30, ts: Date.now() };
  clients.set(ws, c);
  ws.isAlive = true;
  ws.on('pong', () => { ws.isAlive = true; });

  ws.on('message', (raw) => {
    // 도배 방지: 초당 약 20개
    const now = Date.now();
    c.bucket = Math.min(30, c.bucket + (now - c.ts) / 50);
    c.ts = now;
    if (c.bucket < 1) return;
    c.bucket -= 1;

    let m;
    try { m = JSON.parse(raw); } catch (_) { return; }
    if (!m || typeof m !== 'object') return;

    if (m.t === 'hello') {
      if (String(m.code || '').trim().toUpperCase() !== JOIN_CODE) return send(ws, { t: 'auth', ok: false });
      c.auth = true;
      c.id = String(m.uid || '').slice(0, 40) || null;
      c.admin = !!ADMIN_CODE && String(m.admin || '').trim() === ADMIN_CODE;
      send(ws, { t: 'auth', ok: true, admin: c.admin });
      send(ws, { t: 'rank', rows: rankRows() });
      broadcastPeers();
      return;
    }
    if (!c.auth) return;

    if (m.t === 'presence') {
      c.presence = m.p && typeof m.p === 'object' ? m.p : null;
      broadcastPeers();
      return;
    }
    if (m.t === 'emit') {
      if (!TOPICS.has(m.topic)) return;
      if (ADMIN_TOPICS.has(m.topic) && !c.admin) return;
      for (const [w] of authed()) if (w !== ws) send(w, { t: 'msg', topic: m.topic, m: m.m });
      return;
    }
    if (m.t === 'rank' && c.id) {
      const v = m.v || {};
      rank[c.id] = {
        nick: String(v.nick || '').slice(0, 12),
        assets: Math.floor(Number(v.assets) || 0),
        turn: Math.floor(Number(v.turn) || 0),
        lv: Math.floor(Number(v.lv) || 1),
        ending: typeof v.ending === 'string' ? v.ending.slice(0, 12) : null,
        t: Date.now(),
      };
      saveRank();
      broadcastRank();
    }
  });

  ws.on('close', () => { clients.delete(ws); broadcastPeers(); });
});

// 끊긴 연결 정리
setInterval(() => {
  for (const ws of wss.clients) {
    if (ws.isAlive === false) { ws.terminate(); continue; }
    ws.isAlive = false;
    ws.ping();
  }
}, 30000);

server.listen(PORT, () => console.log(`FL TOTO 서버 실행 중: http://localhost:${PORT}  (가입코드 ${JOIN_CODE})`));
