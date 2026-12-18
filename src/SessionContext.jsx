import { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import { parsePrice, TEAMS } from './data.js';
import { firebaseConfig } from './firebase/config.js';
import { initializeApp } from 'firebase/app';
import { getDatabase, ref, set, get, onValue, push, remove, serverTimestamp } from 'firebase/database';

const SessionContext = createContext(null);

// Initialize Firebase (lazily, only when needed)
let appRef = null;
let dbRef = null;
let initPromise = null;

const ensureFirebase = () => {
  if (appRef) return Promise.resolve();
  if (!initPromise) {
    initPromise = (async () => {
      appRef = initializeApp(firebaseConfig);
      dbRef = getDatabase(appRef);
    })();
  }
  return initPromise;
};

const roomPath = (code) => `rooms/${code}`;

export function SessionProvider({ children }) {
  const [session, setSession] = useState(null); // { code, name, teamId, format, role, joined }
  const [room, setRoom] = useState(null); // full room state from Firebase
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState(null);

  const listenerRef = useRef(null);
  const codeRef = useRef(null);

  const saveRoom = useCallback(async (code, next) => {
    await ensureFirebase();
    const path = ref(dbRef, roomPath(code));
    await set(path, next);
    setRoom(next);
  }, []);

  const loadRoom = useCallback(async (code) => {
    await ensureFirebase();
    const snapshot = await get(ref(dbRef, roomPath(code)));
    return snapshot.exists() ? snapshot.val() : null;
  }, []);

  // Listen to Firebase Realtime Database for room updates (cross-device sync)
  const initListener = useCallback((code) => {
    if (listenerRef.current) {
      try { listenerRef.current(); } catch {}
      listenerRef.current = null;
    }
    codeRef.current = code;
    const path = ref(dbRef, roomPath(code));
    listenerRef.current = onValue(path, (snapshot) => {
      if (snapshot.exists()) {
        setRoom(snapshot.val());
      }
    });
  }, []);

  // Join or create a room in Firebase Realtime Database
  const joinRoom = useCallback(async ({ code, name, teamId, format, role = 'player' }) => {
    await ensureFirebase();
    const existing = await loadRoom(code);
    let next;

    if (existing) {
      next = { ...existing };
      next.players = next.players || {};
      next.players[name] = { name, teamId, joinedAt: Date.now() };
      if (role === 'host') next.host = name;
      // Ensure the joining player's team is in the teams array so bidding works
      const teamExists = next.teams?.some(t => t.id === teamId);
      if (!teamExists) {
        const teamInfo = TEAMS?.find(t => t.id === teamId);
        next.teams = next.teams || [];
        next.teams.push({
          id: teamId,
          name: teamInfo?.name || teamId,
          short: teamInfo?.short || teamId,
          color: teamInfo?.color || '#6366f1',
          bg: teamInfo?.bg || '#4f46e5',
          text: teamInfo?.text || '#ffffff',
          taken: true,
          purse: 120,
          players: [],
        });
      }
    } else {
      const teamInfo = TEAMS?.find(t => t.id === teamId);
      next = {
        code,
        format,
        host: role === 'host' ? name : null,
        createdAt: Date.now(),
        players: { [name]: { name, teamId, joinedAt: Date.now() } },
        teams: [{
          id: teamId,
          name: teamInfo?.name || teamId,
          short: teamInfo?.short || teamId,
          color: teamInfo?.color || '#6366f1',
          bg: teamInfo?.bg || '#4f46e5',
          text: teamInfo?.text || '#ffffff',
          taken: true,
          purse: 120,
          players: [],
        }],
        currentPlayer: null,
        currentPrice: 0,
        timer: 10,
        paused: false,
        ended: false,
        highestBidder: null,
        bids: [],
        squad: [],
        activity: [
          { t: 'sys', text: `${name} created room ${code}`, at: Date.now() },
        ],
      };
    }

    await saveRoom(code, next);
    setSession({ code, name, teamId, format, role, joined: true });
    setConnected(true);
    setRoom(next);

    initListener(code);

    return { ok: true, code, state: next };
  }, [loadRoom, saveRoom, initListener]);

  const leaveRoom = useCallback(async () => {
    if (listenerRef.current) {
      try { listenerRef.current(); } catch {}
      listenerRef.current = null;
    }
    setSession(null);
    setRoom(null);
    setConnected(false);
    codeRef.current = null;
  }, []);

  // Host actions
  const updateRoom = useCallback(async (updates) => {
    if (!session || !codeRef.current) return;
    const next = { ...room, ...updates };
    await saveRoom(codeRef.current, next);
    setRoom(next); // Optimistic local update so chat/activity appears instantly
  }, [session, room, saveRoom]);

  const startAuction = useCallback(async () => {
    if (!session || session.role !== 'host') { setError('Only the host can start'); return; }
    await updateRoom({ paused: false, ended: false, activity: [...(room?.activity || []), { t: 'sys', text: 'Auction started', at: Date.now() }] });
  }, [session, room, updateRoom]);

  const pauseAuction = useCallback(async () => {
    if (!session || session.role !== 'host') { setError('Only the host can pause'); return; }
    await updateRoom({ paused: true, activity: [...(room?.activity || []), { t: 'sys', text: 'Auction paused by host', at: Date.now() }] });
  }, [session, room, updateRoom]);

  const continueAuction = useCallback(async () => {
    if (!session || session.role !== 'host') { setError('Only the host can continue'); return; }
    await updateRoom({ paused: false, activity: [...(room?.activity || []), { t: 'sys', text: 'Auction resumed by host', at: Date.now() }] });
  }, [session, room, updateRoom]);

  const endAuction = useCallback(async () => {
    if (!session || session.role !== 'host') { setError('Only the host can end'); return; }
    await updateRoom({ ended: true, activity: [...(room?.activity || []), { t: 'sys', text: 'Auction ended', at: Date.now() }] });
  }, [session, room, updateRoom]);

  const placeBid = useCallback(async ({ price, bidderName, bidderTeam }) => {
    if (!session) return { ok: false, error: 'Not in a room' };
    const next = { ...room };
    next.bids = next.bids || [];
    next.bids.push({ price, bidderName, bidderTeam, at: Date.now() });
    next.currentPrice = price;
    next.highestBidder = { name: bidderName, price, team: bidderTeam };
    // Deduct purse from the bidding team
    next.teams = next.teams?.map(t =>
      t.id === bidderTeam ? { ...t, purse: Math.max(0, t.purse - price) } : t
    );
    next.activity = next.activity || [];
    next.activity.push({ t: 'bid', text: `${bidderName} bid ₹${price} Cr`, at: Date.now() });
    await saveRoom(session.code, next);
    setRoom(next);
    return { ok: true };
  }, [session, room, saveRoom]);

  const passPlayer = useCallback(async () => {
    if (!session) return { ok: false, error: 'Not in a room' };
    const next = { ...room };
    const order = next.playerOrder || [];
    const idx = (next.playerIndex ?? -1) + 1;
    if (idx >= order.length) {
      next.currentPlayer = null;
      next.ended = true;
      next.activity = next.activity || [];
      next.activity.push({ t: 'sys', text: 'All players auctioned — auction ended', at: Date.now() });
    } else {
      next.currentPlayer = order[idx];
      next.currentPrice = parsePrice(order[idx]?.price);
      next.playerIndex = idx;
      next.bids = [];
      next.highestBidder = null;
      next.activity = next.activity || [];
      next.activity.push({ t: 'sys', text: `Next player: ${order[idx].name}`, at: Date.now() });
    }
    await saveRoom(session.code, next);
    setRoom(next);
    return { ok: true };
  }, [session, room, saveRoom]);

  const buyPlayer = useCallback(async (player) => {
    if (!session) return { ok: false, error: 'Not in a room' };
    const next = { ...room };
    next.squad = next.squad || [];
    next.squad.push({ player, price: next.currentPrice, buyerTeamId: next.highestBidder?.team, at: Date.now() });
    next.bids = [];
    next.currentPrice = 0;
    next.highestBidder = null;
    next.currentPlayer = null;
    next.activity = next.activity || [];
    next.activity.push({ t: 'sys', text: `${player.name} sold for ₹${next.currentPrice || 0} Cr`, at: Date.now() });
    await saveRoom(session.code, next);
    setRoom(next);
    return { ok: true };
  }, [session, room, saveRoom]);

  const setCurrentPlayer = useCallback(async (player) => {
    if (!session || session.role !== 'host') return;
    const next = { ...room };
    next.currentPlayer = player;
    next.currentPrice = parsePrice(player?.price);
    next.bids = [];
    next.highestBidder = null;
    await saveRoom(session.code, next);
    setRoom(next);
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
