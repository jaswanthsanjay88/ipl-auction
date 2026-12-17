import { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import { parsePrice } from './data.js';

const STORAGE_PREFIX = 'ipl_auction_room_';

const SessionContext = createContext(null);

export function SessionProvider({ children }) {
  const [session, setSession] = useState(null); // { code, name, teamId, format, role, joined }
  const [room, setRoom] = useState(null); // full room state
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState(null);

  const channelRef = useRef(null);
  const storageKeyRef = useRef(null);
  const broadcastRef = useRef(null);

  const saveRoom = useCallback((code, next) => {
    try {
      localStorage.setItem(STORAGE_PREFIX + code, JSON.stringify(next));
    } catch (e) {
      console.warn('localStorage save failed', e);
    }
    setRoom(next);
  }, []);

  const loadRoom = useCallback((code) => {
    try {
      const raw = localStorage.getItem(STORAGE_PREFIX + code);
      if (raw) return JSON.parse(raw);
    } catch (e) {
      console.warn('localStorage load failed', e);
    }
    return null;
  }, []);

  const initChannel = useCallback((code) => {
    if (broadcastRef.current) {
      try { broadcastRef.current.close(); } catch {}
      broadcastRef.current = null;
    }
    const bc = new BroadcastChannel(`ipl_auction_${code}`);
    broadcastRef.current = bc;
    bc.onmessage = (ev) => {
      const { type, payload } = ev.data || {};
      if (type === 'room_state') {
        setRoom(payload);
      } else if (type === 'session_joined') {
        // notify that another peer joined; room state will follow via room_state
      }
    };
    return bc;
  }, []);

  // Join or create a room purely in-session (no backend)
  const joinRoom = useCallback(({ code, name, teamId, format, role = 'player' }) => {
    const existing = loadRoom(code);
    let next;

    if (existing) {
      // Re-joining an existing room: keep host state, add/merge this peer
      next = { ...existing };
      next.players = next.players || {};
      next.players[name] = { name, teamId, joinedAt: Date.now() };
      // If this peer is the host taking over, mark as host
      if (role === 'host') next.host = name;
    } else {
      next = {
        code,
        format,
        host: role === 'host' ? name : null,
        createdAt: Date.now(),
        players: { [name]: { name, teamId, joinedAt: Date.now() } },
        teams: [],
        currentPlayer: null,
        currentPrice: 0,
        timer: 10,
        paused: false,
        ended: false,
        highestBidder: null,
        bids: [],
        squad: [],
        activity: [
          { t: 'sys', text: `${name} created room ${code}` },
        ],
      };
    }

    saveRoom(code, next);
    setSession({ code, name, teamId, format, role, joined: true });
    setConnected(true);
    setRoom(next);

    initChannel(code);
    broadcastRef.current.postMessage({ type: 'session_joined', payload: { name, code } });
    broadcastRef.current.postMessage({ type: 'room_state', payload: next });

    return { ok: true, code, state: next };
  }, [loadRoom, saveRoom, initChannel]);

  const leaveRoom = useCallback(() => {
    if (broadcastRef.current) {
      try { broadcastRef.current.close(); } catch {}
      broadcastRef.current = null;
    }
    setSession(null);
    setRoom(null);
    setConnected(false);
  }, []);

  // Host actions
  const updateRoom = useCallback((updates) => {
    if (!session) return;
    const next = { ...room, ...updates };
    saveRoom(session.code, next);
    setRoom(next);
    if (broadcastRef.current) {
      broadcastRef.current.postMessage({ type: 'room_state', payload: next });
    }
  }, [session, room, saveRoom]);

  const startAuction = useCallback(() => {
    if (!session || session.role !== 'host') { setError('Only the host can start'); return; }
    updateRoom({ paused: false, ended: false, activity: [...(room?.activity || []), { t: 'sys', text: 'Auction started' }] });
  }, [session, room, updateRoom]);

  const pauseAuction = useCallback(() => {
    if (!session || session.role !== 'host') { setError('Only the host can pause'); return; }
    updateRoom({ paused: true, activity: [...(room?.activity || []), { t: 'sys', text: 'Auction paused by host' }] });
  }, [session, room, updateRoom]);

  const continueAuction = useCallback(() => {
    if (!session || session.role !== 'host') { setError('Only the host can continue'); return; }
    updateRoom({ paused: false, activity: [...(room?.activity || []), { t: 'sys', text: 'Auction resumed by host' }] });
  }, [session, room, updateRoom]);

  const endAuction = useCallback(() => {
    if (!session || session.role !== 'host') { setError('Only the host can end'); return; }
    updateRoom({ ended: true, activity: [...(room?.activity || []), { t: 'sys', text: 'Auction ended' }] });
  }, [session, room, updateRoom]);

  const placeBid = useCallback(({ price, bidderName, bidderTeam }) => {
    if (!session) return { ok: false, error: 'Not in a room' };
    const next = { ...room };
    next.bids = next.bids || [];
    next.bids.push({ price, bidderName, bidderTeam, at: Date.now() });
    next.currentPrice = price;
    next.highestBidder = { name: bidderName, price, team: bidderTeam };
    next.activity = next.activity || [];
    next.activity.push({ t: 'bid', text: `${bidderName} bid ₹${price} Cr` });
    saveRoom(session.code, next);
    setRoom(next);
    if (broadcastRef.current) {
      broadcastRef.current.postMessage({ type: 'room_state', payload: next });
    }
    return { ok: true };
  }, [session, room, saveRoom]);

  const passPlayer = useCallback(() => {
    if (!session) return { ok: false, error: 'Not in a room' };
    const next = { ...room };
    const order = next.playerOrder || [];
    const idx = (next.playerIndex ?? -1) + 1;
    if (idx >= order.length) {
      next.currentPlayer = null;
      next.ended = true;
      next.activity = next.activity || [];
      next.activity.push({ t: 'sys', text: 'All players auctioned — auction ended' });
    } else {
      next.currentPlayer = order[idx];
      next.currentPrice = parsePrice(order[idx]?.price);
      next.playerIndex = idx;
      next.bids = [];
      next.highestBidder = null;
      next.activity = next.activity || [];
      next.activity.push({ t: 'sys', text: `Next player: ${order[idx].name}` });
    }
    saveRoom(session.code, next);
    setRoom(next);
    if (broadcastRef.current) {
      broadcastRef.current.postMessage({ type: 'room_state', payload: next });
    }
    return { ok: true };
  }, [session, room, saveRoom]);

  const buyPlayer = useCallback((player) => {
    if (!session) return { ok: false, error: 'Not in a room' };
    const next = { ...room };
    next.squad = next.squad || [];
    next.squad.push({ player, price: next.currentPrice, buyerTeamId: next.highestBidder?.team, at: Date.now() });
    next.bids = [];
    next.currentPrice = 0;
    next.highestBidder = null;
    next.currentPlayer = null;
    next.activity = next.activity || [];
    next.activity.push({ t: 'sys', text: `${player.name} sold for ₹${next.currentPrice || 0} Cr` });
    saveRoom(session.code, next);
    setRoom(next);
    if (broadcastRef.current) {
      broadcastRef.current.postMessage({ type: 'room_state', payload: next });
    }
    return { ok: true };
  }, [session, room, saveRoom]);

  const setCurrentPlayer = useCallback((player) => {
    if (!session || session.role !== 'host') return;
    const next = { ...room };
    next.currentPlayer = player;
    next.currentPrice = parsePrice(player?.price);
    next.bids = [];
    next.highestBidder = null;
    saveRoom(session.code, next);
    setRoom(next);
    if (broadcastRef.current) {
      broadcastRef.current.postMessage({ type: 'room_state', payload: next });
    }
  }, [session, room, saveRoom]);

  const ctx = {
    session,
    room,
    connected,
    error,
    joinRoom,
    leaveRoom,
    startAuction,
    pauseAuction,
    continueAuction,
    endAuction,
    placeBid,
    passPlayer,
    buyPlayer,
    setCurrentPlayer,
    updateRoom,
  };

  return <SessionContext.Provider value={ctx}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error('useSession must be used within SessionProvider');
  return ctx;
}
