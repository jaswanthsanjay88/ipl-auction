import express from 'express';
import { createServer } from 'node:http';
import { Server } from 'socket.io';
import cors from 'cors';
import { PLAYERS_OBJ, TEAMS, nextBid, roomCode } from '../shared/data.js';

const PORT = process.env.PORT || 5000;
const PURSE = 120;
const MAX_TEAMS = 10;
const BID_TIME = 20;

const app = express();
app.use(cors());
app.use(express.json());

const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: { origin: '*', methods: ['GET', 'POST'] },
});

// ── In-memory session store (rooms die when empty / server restarts) ─────────
const rooms = new Map(); // code -> Room

function newPlayer(name, role, country, basePrice, tier) {
  return { name, role, country, basePrice, tier };
}

function newRoom(code, format, host) {
  const players = PLAYERS_OBJ.map(p => newPlayer(p.name, p.role, p.country, p.basePrice, p.tier));
  return {
    code,
    format,
    createdAt: Date.now(),
    host: host.id,
    teams: {}, // teamId -> { id, name, socketId, purse, committed, squad: [], ready }
    teamOrder: [...TEAMS].slice(0, MAX_TEAMS),
    currentPlayerIdx: 0,
    currentPrice: players[0].basePrice,
    timer: BID_TIME,
    timerRef: null,
    bids: [], // { teamId, name, price, time }
    highestBidder: null, // { teamId, name, price }
    squad: [], // { player, price, buyerTeamId, buyerName }
    activity: [], // { t, text, by }
    ended: false,
    players,
  };
}

function getRoom(code) { return rooms.get(code); }
function setRoom(room) { rooms.set(room.code, room); }

function broadcast(room, event, payload) {
  io.to(room.code).emit(event, payload);
}

function roomState(room, me) {
  return {
    code: room.code,
    format: room.format,
    teams: room.teamOrder.map(t => ({
      ...t,
      taken: !!room.teams[t.id],
      me: t.id === (me ? me.teamId : null),
      name: room.teams[t.id] ? room.teams[t.id].name : null,
      purse: room.teams[t.id] ? room.teams[t.id].purse : null,
      squad: room.teams[t.id] ? room.teams[t.id].squad : [],
    })),
    currentPlayerIdx: room.currentPlayerIdx,
    currentPlayer: room.players[room.currentPlayerIdx],
    currentPrice: room.currentPrice,
    timer: room.timer,
    bids: room.bids,
    highestBidder: room.highestBidder
      ? { ...room.highestBidder, name: room.teams[room.highestBidder.teamId]?.name || room.highestBidder.name }
      : null,
    squad: room.squad,
    activity: room.activity,
    ended: room.ended,
    myTeamId: me ? me.teamId : null,
    myName: me ? me.name : null,
    myPurse: me ? room.teams[me.teamId]?.purse : null,
    host: room.host,
  };
}

function startTimer(room) {
  if (room.timerRef) clearInterval(room.timerRef);
  room.timer = BID_TIME;
  room.timerRef = setInterval(() => {
    if (room.ended || room.timer <= 0) {
      if (room.timerRef) { clearInterval(room.timerRef); room.timerRef = null; }
      if (!room.ended) finalizeBid(room);
      return;
    }
    room.timer -= 1;
    io.to(room.code).emit('timer', { timer: room.timer });
  }, 1000);
}

function stopTimer(room) {
  if (room.timerRef) { clearInterval(room.timerRef); room.timerRef = null; }
  room.timer = BID_TIME;
}

function nextPlayer(room) {
  let idx = room.currentPlayerIdx + 1;
  if (idx >= room.players.length) {
    endAuction(room);
    return;
  }
  room.currentPlayerIdx = idx;
  const p = room.players[idx];
  room.currentPrice = p.basePrice;
  room.timer = BID_TIME;
  room.bids = [];
  room.highestBidder = null;
  room.activity.push({ t: 'sys', text: `Next: ${p.name} (${p.role}) — base ₹${p.basePrice.toFixed(2)} Cr` });
  broadcast(room, 'state', roomState(room));
  startTimer(room);
}

function finalizeBid(room) {
  const p = room.players[room.currentPlayerIdx];
  const hb = room.highestBidder;
  if (!hb) {
    room.activity.push({ t: 'sys', text: `No bids for ${p.name} — went unsold` });
  } else {
    const team = room.teams[hb.teamId];
    // Winner's committed amount is already deducted from purse; just clear committed
    team.committed = 0;
    team.squad.push({ player: p, price: hb.price });
    room.squad.push({ player: p, price: hb.price, buyerTeamId: hb.teamId, buyerName: hb.name });
    room.activity.push({ t: 'sold', text: `SOLD: ${p.name} → ${hb.name} for ₹${hb.price.toFixed(2)} Cr` });
  }
  room.bids = [];
  room.highestBidder = null;
  broadcast(room, 'state', roomState(room));
  setTimeout(() => nextPlayer(room), 1500);
}

function endAuction(room) {
  room.ended = true;
  stopTimer(room);
  broadcast(room, 'state', roomState(room));
  broadcast(room, 'ended', {});
}

// ── Socket.io ────────────────────────────────────────────────────────────────
io.on('connection', (socket) => {
  let me = null; // { roomCode, teamId, name }

  socket.on('create_room', ({ name, teamId, format }, cb) => {
    if (me) return cb({ ok: false, error: 'Already in a room' });
    const code = roomCode();
    while (rooms.has(code)) code = roomCode();
    const room = newRoom(code, format, { id: teamId, name });
    room.teams[teamId] = { id: teamId, name, socketId: socket.id, purse: PURSE, committed: 0, squad: [], ready: true };
    me = { roomCode: code, teamId, name };
    socket.join(code);
    setRoom(room);
    socket.emit('joined', { code, teamId, name, state: roomState(room, me) });
    broadcast(room, 'state', roomState(room));
    startTimer(room);
    cb({ ok: true, code, state: roomState(room, me) });
  });

  socket.on('join_room', ({ name, teamId, code }, cb) => {
    if (me) return cb({ ok: false, error: 'Already in a room' });
    const room = getRoom(code);
    if (!room) return cb({ ok: false, error: 'Room not found' });
    if (room.ended) return cb({ ok: false, error: 'Room already ended' });
    if (room.teams[teamId]) return cb({ ok: false, error: 'Team already taken' });
    if (Object.keys(room.teams).length >= MAX_TEAMS) return cb({ ok: false, error: 'Room full' });

    room.teams[teamId] = { id: teamId, name, socketId: socket.id, purse: PURSE, committed: 0, squad: [], ready: true };
    me = { roomCode: code, teamId, name };
    socket.join(code);
    room.activity.push({ t: 'sys', text: `${name} joined as ${teamId}` });
    setRoom(room);
    socket.emit('joined', { code, teamId, name, state: roomState(room, me) });
    broadcast(room, 'state', roomState(room));
    cb({ ok: true, code, state: roomState(room, me) });
  });

  socket.on('bid', ({ price }, cb) => {
    if (!me) return cb({ ok: false, error: 'Not in a room' });
    const room = getRoom(me.roomCode);
    if (!room || room.ended) return cb({ ok: false, error: 'No active room' });
    const team = room.teams[me.teamId];
    if (!team) return cb({ ok: false, error: 'Team not found' });
    const p = room.players[room.currentPlayerIdx];
    if (price <= room.currentPrice) return cb({ ok: false, error: 'Bid too low' });

    // Available purse = actual purse minus already-committed amount
    const available = Number((team.purse - team.committed).toFixed(2));
    if (price > available) return cb({ ok: false, error: 'Insufficient purse' });

    // Refund previous highest bidder's committed amount (real auction behavior)
    const prevHb = room.highestBidder;
    if (prevHb && prevHb.teamId !== me.teamId) {
      const prevTeam = room.teams[prevHb.teamId];
      if (prevTeam) {
        prevTeam.committed = Number((prevTeam.committed - prevHb.price).toFixed(2));
        prevTeam.purse = Number((prevTeam.purse + prevHb.price).toFixed(2));
      }
    }

    // Commit new bid
    team.committed = Number((team.committed + price).toFixed(2));
    team.purse = Number((team.purse - price).toFixed(2));
    room.currentPrice = price;
    room.timer = BID_TIME;
    room.bids.push({ teamId: me.teamId, name: me.name, price, time: Date.now() });
    room.highestBidder = { teamId: me.teamId, name: me.name, price };
    room.activity.push({ t: 'bid', text: `${me.name} bid ₹${price.toFixed(2)} Cr for ${p.name}` });
    setRoom(room);
    broadcast(room, 'state', roomState(room));
    startTimer(room);
    cb({ ok: true });
  });

  socket.on('pass', (cb) => {
    if (!me) return cb({ ok: false, error: 'Not in a room' });
    const room = getRoom(me.roomCode);
    if (!room || room.ended) return cb({ ok: false, error: 'No active room' });
    const p = room.players[room.currentPlayerIdx];
    room.activity.push({ t: 'sys', text: `${me.name} passed on ${p.name}` });
    setRoom(room);
    broadcast(room, 'state', roomState(room));
    cb({ ok: true });
  });

  socket.on('start_auction', (cb) => {
    if (!me) return cb({ ok: false, error: 'Not in a room' });
    const room = getRoom(me.roomCode);
    if (!room) return cb({ ok: false, error: 'No active room' });
    if (room.host !== me.teamId) return cb({ ok: false, error: 'Only host can start' });
    if (Object.keys(room.teams).length < 2) return cb({ ok: false, error: 'Need at least 2 teams' });
    room.activity.push({ t: 'sys', text: 'Auction started!' });
    setRoom(room);
    broadcast(room, 'state', roomState(room));
    startTimer(room);
    cb({ ok: true });
  });

  socket.on('pause', () => {
    if (!me) return;
    const room = getRoom(me.roomCode);
    if (!room) return;
    if (room.host !== me.teamId) return;
    room.paused = !room.paused;
    if (room.paused) stopTimer(room);
    else startTimer(room);
    setRoom(room);
    broadcast(room, 'state', roomState(room));
  });

  socket.on('end_auction', (cb) => {
    if (!me) return cb({ ok: false, error: 'Not in a room' });
    const room = getRoom(me.roomCode);
    if (!room) return cb({ ok: false, error: 'No active room' });
    if (room.host !== me.teamId) return cb({ ok: false, error: 'Only host can end' });
    endAuction(room);
    cb({ ok: true });
  });

  socket.on('disconnect', () => {
    if (!me) return;
    const room = getRoom(me.roomCode);
    if (room) {
      const team = room.teams[me.teamId];
      if (team) {
        room.activity.push({ t: 'sys', text: `${me.name} left the room` });
        delete room.teams[me.teamId];
        setRoom(room);
        broadcast(room, 'state', roomState(room));
      }
      if (Object.keys(room.teams).length === 0) {
        stopTimer(room);
        rooms.delete(room.code);
      }
    }
    me = null;
  });
});

httpServer.listen(PORT, () => {
  console.log(`IPL Auction server listening on :${PORT}`);
});