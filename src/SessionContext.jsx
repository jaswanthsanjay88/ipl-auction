import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  useCallback,
} from 'react';
import {
  roomCodeSchema,
  playerNameSchema,
  teamIdSchema,
  roomSettingsSchema,
  placeBidSchema,
  auctionActionSchema,
  nominatePlayerSchema,
  buyPlayerSchema,
  auctionFormatSchema,
} from './validation/schemas.js';
// RoomSettings and PlaceBidInput types are inferred via z.infer at call sites
import {
  TEAMS,
  PLAYERS,
  teamById,
  parsePrice,
  nextBid,
  shufflePlayers,
  ROLE_LABEL,
} from './data.js';
import {
  ensureFirebase,
  signInAnon,
  signInWithGoogle,
  signOut,
  onAuthStateChanged,
  rtdbRef,
  rtdbOnValue,
  rtdbSet,
  rtdbGet,
  rtdbPush,
  rtdbRemove,
  rtdbServerTimestamp,
  fsDoc,
  fsSetDoc,
  fsGetDoc,
  fsUpdateDoc,
  fsRunTransaction,
  fsServerTimestamp,
} from './firebase/services.js';

const SessionContext = createContext(null);

const roomPath = (code) => `rooms/${code}`;
const presencePath = (uid) => `presence/${uid}`;

// Default auction settings
const DEFAULT_SETTINGS = {
  format: 'mini',
  privacy: 'public',
  purse: 120,
  squadSize: 11,
  minBidIncrement: 0.5,
  timerSeconds: 10,
};

export function SessionProvider({ children }) {
  const [session, setSession] = useState(null); // { uid, name, teamId, format, role, code, joined }
  const [room, setRoom] = useState(null); // full room state from Firebase RTDB
  const [connected, setConnected] = useState(true); // always works — local mode if Firebase unavailable
  const [error, setError] = useState(null);
  const [user, setUser] = useState(null); // Firebase Auth user

  const listenerRef = useRef(null);
  const codeRef = useRef(null);
  const uidRef = useRef(null);
  const timerRef = useRef(null);
  const passingRef = useRef(false);

  // --- Firebase Auth ---
  useEffect(() => {
    let mounted = true;
    let authUnsub = null;

    const init = async () => {
      try {
        const firebase = await ensureFirebase();
        if (!mounted) return;
        if (!firebase || !firebase.auth) {
          // Firebase not configured — run in local mode
          setConnected(true);
          setError('Firebase not configured — running in local mode');
          return;
        }
        const { auth } = firebase;
        authUnsub = onAuthStateChanged(auth, (u) => {
          if (!mounted) return;
          setUser(u);
          if (u) {
            uidRef.current = u.uid;
            setConnected(true);
            // Write presence
            const presRef = rtdbRef(presencePath(u.uid));
            rtdbSet(presRef, { online: true, lastSeen: rtdbServerTimestamp() });
            // On disconnect, mark offline
            presRef.onDisconnect().set({ online: false, lastSeen: rtdbServerTimestamp() });
          } else {
            // No Firebase user — app still works in local mode
            uidRef.current = null;
            setConnected(true);
          }
        });
      } catch (err) {
        // Firebase unavailable — degrade gracefully to local mode
        if (!mounted) return;
        setConnected(true);
        setError('Firebase unavailable — running in local mode');
      }
    };

    init();
    return () => {
      mounted = false;
      if (authUnsub) authUnsub();
    };
  }, []);

  const signInAnonymously = useCallback(async () => {
    try {
      const cred = await signInAnon();
      if (!cred) {
        // Firebase not configured — create a local anonymous user
        const localUser = { uid: 'local-' + Math.random().toString(36).slice(2), anonymous: true };
        uidRef.current = localUser.uid;
        setUser(localUser);
        return { ok: true, user: localUser };
      }
      setUser(cred.user);
      uidRef.current = cred.user.uid;
      return { ok: true, user: cred.user };
    } catch (err) {
      setError(err.message);
      return { ok: false, error: err.message };
    }
  }, []);

  const signInWithGoogleProvider = useCallback(async () => {
    try {
      const cred = await signInWithGoogle();
      if (!cred) {
        setError('Google sign-in unavailable — Firebase not configured');
        return { ok: false, error: 'Firebase not configured' };
      }
      setUser(cred.user);
      uidRef.current = cred.user.uid;
      return { ok: true, user: cred.user };
    } catch (err) {
      setError(err.message);
      return { ok: false, error: err.message };
    }
  }, []);

  const handleSignOut = useCallback(async () => {
    try {
      await signOut();
      setUser(null);
      setSession(null);
      setRoom(null);
      setConnected(false);
      if (listenerRef.current) { listenerRef.current(); listenerRef.current = null; }
      if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
      codeRef.current = null;
      uidRef.current = null;
    } catch (err) {
      setError(err.message);
    }
  }, []);

  // --- Room helpers ---
  const saveRoom = useCallback(async (code, next) => {
    const firebase = await ensureFirebase();
    if (!firebase || !firebase.db) {
      // Local mode — keep state in memory only
      setRoom(next);
      return;
    }
    const { db } = firebase;
    await rtdbSet(rtdbRef(roomPath(code)), next);
    setRoom(next);
    // Persist to Firestore
    try {
      await fsSetDoc(fsDoc('auctionRooms', code), next);
    } catch {}
  }, []);

  const loadRoom = useCallback(async (code) => {
    const firebase = await ensureFirebase();
    if (!firebase || !firebase.db) {
      // Local mode — no persisted rooms
      return null;
    }
    const { db } = firebase;
    const snap = await rtdbGet(rtdbRef(roomPath(code)));
    return snap.exists() ? snap.val() : null;
  }, []);

  // Listen to RTDB for room updates (cross-device sync)
  const initListener = useCallback(async (code) => {
    if (listenerRef.current) {
      try { listenerRef.current(); } catch {}
      listenerRef.current = null;
    }
    codeRef.current = code;
    const firebase = await ensureFirebase(); // await so we get the resolved value, not a Promise
    if (!firebase || !firebase.db) {
      // Local mode — no RTDB listener, keep state in memory
      return;
    }
    const path = rtdbRef(roomPath(code));
    listenerRef.current = rtdbOnValue(path, (snapshot) => {
      if (snapshot.exists()) {
        setRoom(snapshot.val());
      } else {
        setRoom(null);
      }
    });
  }, []);

  // --- Join or create a room ---
  const joinRoom = useCallback(async ({ code, name, teamId, format, role = 'player' }) => {
    try {
      // Validate inputs
      const codeParse = roomCodeSchema.safeParse(code);
      if (!codeParse.success) return { ok: false, error: 'Invalid room code' };
      const nameParse = playerNameSchema.safeParse(name);
      if (!nameParse.success) return { ok: false, error: 'Invalid name' };
      const teamParse = teamIdSchema.safeParse(teamId);
      if (!teamParse.success) return { ok: false, error: 'Invalid team' };
      const formatParse = auctionFormatSchema.safeParse(format);
      if (!formatParse.success) return { ok: false, error: 'Invalid format' };

      // Ensure user is signed in so uidRef.current is set before writing to Firebase
      if (!uidRef.current) {
        const signedIn = await signInAnonymously();
        if (!signedIn.ok) {
          return { ok: false, error: signedIn.error || 'Failed to sign in' };
        }
      }

      await ensureFirebase();
      const existing = await loadRoom(code);
      let next;

      if (existing) {
        // Room exists — join as player
        if (existing.ended && !existing.paused) {
          return { ok: false, error: 'Auction has ended' };
        }
        next = { ...existing };
        next.players = next.players || {};
        // Prevent duplicate join with same name
        if (next.players[name]) {
          return { ok: false, error: 'Name already taken in this room' };
        }
        next.players[name] = { name, teamId, joinedAt: Date.now(), uid: uidRef.current };
        if (role === 'host' && !existing.host) next.host = name;

        // Ensure the joining player's team is in the teams array
        const teamExists = next.teams?.some((t) => t.id === teamId);
        if (!teamExists) {
          const teamInfo = TEAMS.find((t) => t.id === teamId);
          next.teams = next.teams || [];
          next.teams.push({
            id: teamId,
            name: teamInfo?.name || teamId,
            short: teamInfo?.short || teamId,
            color: teamInfo?.color || '#6366f1',
            bg: teamInfo?.bg || '#4f46e5',
            text: teamInfo?.text || '#ffffff',
            taken: true,
            purse: DEFAULT_SETTINGS.purse,
            players: [],
          });
        }
      } else {
        // Create new room — host
        const teamInfo = TEAMS.find((t) => t.id === teamId);
        next = {
          code,
          format: formatParse.data,
          host: name,
          createdAt: Date.now(),
          players: { [name]: { name, teamId, joinedAt: Date.now(), uid: uidRef.current } },
          teams: [{
            id: teamId,
            name: teamInfo?.name || teamId,
            short: teamInfo?.short || teamId,
            color: teamInfo?.color || '#6366f1',
            bg: teamInfo?.bg || '#4f46e5',
            text: teamInfo?.text || '#ffffff',
            taken: true,
            purse: DEFAULT_SETTINGS.purse,
            players: [],
          }],
          settings: DEFAULT_SETTINGS,
          currentPlayer: null,
          currentPrice: 0,
          timer: DEFAULT_SETTINGS.timerSeconds,
          paused: false,
          ended: false,
          highestBidder: null,
          bids: [],
          squad: [],
          playerOrder: [],
          playerIndex: -1,
          activity: [
            { t: 'sys', text: `${name} created room ${code}`, at: Date.now() },
          ],
        };
      }

      await saveRoom(code, next);
      setSession({
        uid: uidRef.current,
        code,
        name,
        teamId,
        format: formatParse.data,
        role,
        joined: true,
      });
      setConnected(true);

      initListener(code);

      return { ok: true, code, state: next };
    } catch (err) {
      console.error('[joinRoom] error:', err);
      return { ok: false, error: err.message || 'Failed to create/join room' };
    }
  }, [loadRoom, saveRoom, initListener, uidRef, signInAnonymously]);

  // --- Leave room ---
  const leaveRoom = useCallback(async () => {
    if (listenerRef.current) {
      try { listenerRef.current(); } catch {}
      listenerRef.current = null;
    }
    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
    if (uidRef.current) {
      try {
        await rtdbRemove(rtdbRef(presencePath(uidRef.current)));
      } catch {}
    }
    setSession(null);
    setRoom(null);
    setConnected(false);
    codeRef.current = null;
    uidRef.current = null;
    passingRef.current = false;
  }, []);

  // --- Host: update room settings ---
  const updateRoom = useCallback(async (updates) => {
    if (!session || !codeRef.current) return;
    const next = { ...room, ...updates };
    await saveRoom(codeRef.current, next);
    setRoom(next);
  }, [session, room, saveRoom]);

  // --- Host: start auction ---
  const startAuction = useCallback(async () => {
    if (!session || session.role !== 'host') {
      setError('Only the host can start');
      return;
    }
    if (!room) return;
    const settings = room.settings || DEFAULT_SETTINGS;
    const shuffled = shufflePlayers(PLAYERS);
    const first = shuffled[0];
    const next = {
      ...room,
      paused: false,
      ended: false,
      playerOrder: shuffled,
      playerIndex: 0,
      currentPlayer: first,
      currentPrice: parsePrice(first.price),
      bids: [],
      highestBidder: null,
      timer: settings.timerSeconds,
      squad: [],
      activity: [
        ...(room.activity || []),
        { t: 'sys', text: 'Auction started — players in random order', at: Date.now() },
      ],
    };
    await saveRoom(session.code, next);
    setRoom(next);
  }, [session, room, saveRoom]);

  // --- Host: pause/resume ---
  const pauseAuction = useCallback(async () => {
    if (!session || session.role !== 'host') {
      setError('Only the host can pause');
      return;
    }
    await updateRoom({ paused: true, activity: [...(room?.activity || []), { t: 'sys', text: 'Auction paused by host', at: Date.now() }] });
  }, [session, room, updateRoom]);

  const continueAuction = useCallback(async () => {
    if (!session || session.role !== 'host') {
      setError('Only the host can continue');
      return;
    }
    await updateRoom({ paused: false, activity: [...(room?.activity || []), { t: 'sys', text: 'Auction resumed by host', at: Date.now() }] });
  }, [session, room, updateRoom]);

  const endAuction = useCallback(async () => {
    if (!session || session.role !== 'host') {
      setError('Only the host can end');
      return;
    }
    await updateRoom({ ended: true, activity: [...(room?.activity || []), { t: 'sys', text: 'Auction ended', at: Date.now() }] });
  }, [session, room, updateRoom]);

  // --- Place bid (authoritative: validates purse, squad, increment) ---
  const placeBid = useCallback(async ({ price, bidderName, bidderTeam }) => {
    if (!session) return { ok: false, error: 'Not in a room' };
    if (!room) return { ok: false, error: 'Room not loaded' };

    // Validate bid input
    const bidParse = placeBidSchema.safeParse({
      roomCode: session.code,
      bidderName,
      bidderTeam,
      price,
    });
    if (!bidParse.success) {
      return { ok: false, error: 'Invalid bid' };
    }

    const next = { ...room };
    const settings = next.settings || DEFAULT_SETTINGS;
    const myTeam = next.teams?.find((t) => t.id === bidderTeam);
    if (!myTeam) return { ok: false, error: 'Team not found' };

    // Check purse
    if (price > myTeam.purse) {
      return { ok: false, error: 'Insufficient purse' };
    }

    // Check minimum increment
    const minIncrement = settings.minBidIncrement || 0.5;
    if (next.currentPrice > 0 && price - next.currentPrice < minIncrement) {
      return { ok: false, error: `Minimum bid increment is ₹${minIncrement} Cr` };
    }

    // Check squad limit
    const squadCount = next.squad?.filter((s) => s.buyerTeamId === bidderTeam).length || 0;
    if (squadCount >= settings.squadSize) {
      return { ok: false, error: 'Squad is full' };
    }

    // Reserve budget for remaining mandatory squad slots
    const remainingSlots = settings.squadSize - squadCount - 1;
    const minReserve = remainingSlots * settings.minBidIncrement;
    if (myTeam.purse - price < minReserve) {
      return { ok: false, error: 'Reserve budget for remaining squad slots' };
    }

    // Apply bid
    next.bids = next.bids || [];
    next.bids.push({ price, bidderName, bidderTeam, at: Date.now() });
    next.currentPrice = price;
    next.highestBidder = { name: bidderName, price, team: bidderTeam };
    next.timer = settings.timerSeconds; // Reset timer on valid bid
    next.paused = false;

    // Deduct purse from bidding team
    next.teams = next.teams?.map((t) =>
      t.id === bidderTeam ? { ...t, purse: Math.max(0, t.purse - price) } : t
    );

    next.activity = next.activity || [];
    next.activity.push({ t: 'bid', text: `${bidderName} bid ₹${price} Cr`, at: Date.now() });

    await saveRoom(session.code, next);
    setRoom(next);
    return { ok: true };
  }, [session, room, saveRoom]);

  // --- Pass to next player ---
  const passPlayer = useCallback(async () => {
    if (!session) return { ok: false, error: 'Not in a room' };
    if (!room) return { ok: false, error: 'Room not loaded' };
    if (passingRef.current) return { ok: false, error: 'Already passing' };
    passingRef.current = true;

    try {
      const next = { ...room };
      const order = next.playerOrder || [];
      const idx = (next.playerIndex ?? -1) + 1;

      if (idx >= order.length) {
        next.currentPlayer = null;
        next.ended = true;
        next.activity = next.activity || [];
        next.activity.push({ t: 'sys', text: 'All players auctioned — auction ended', at: Date.now() });
      } else {
        const settings = next.settings || DEFAULT_SETTINGS;
        next.currentPlayer = order[idx];
        next.currentPrice = parsePrice(order[idx]?.price);
        next.playerIndex = idx;
        next.bids = [];
        next.highestBidder = null;
        next.timer = settings.timerSeconds;
        next.activity = next.activity || [];
        next.activity.push({ t: 'sys', text: `Next player: ${order[idx].name}`, at: Date.now() });
      }

      await saveRoom(session.code, next);
      setRoom(next);
      return { ok: true };
    } finally {
      passingRef.current = false;
    }
  }, [session, room, saveRoom]);

  // --- Buy player (host or highest bidder's team) ---
  const buyPlayer = useCallback(async (player) => {
    if (!session) return { ok: false, error: 'Not in a room' };
    if (!room) return { ok: false, error: 'Room not loaded' };

    const next = { ...room };
    const settings = next.settings || DEFAULT_SETTINGS;
    const highest = next.highestBidder;
    if (!highest) return { ok: false, error: 'No active bid' };

    const buyerTeam = highest.team;
    const buyerName = highest.name;
    const price = next.currentPrice;

    // Validate squad limit
    const squadCount = next.squad?.filter((s) => s.buyerTeamId === buyerTeam).length || 0;
    if (squadCount >= settings.squadSize) {
      return { ok: false, error: 'Squad is full' };
    }

    // Deduct purse from buyer's team
    next.teams = next.teams?.map((t) =>
      t.id === buyerTeam ? { ...t, purse: Math.max(0, t.purse - price) } : t
    );

    // Add to squad
    next.squad = next.squad || [];
    next.squad.push({
      player,
      price,
      buyerTeamId: buyerTeam,
      buyerName,
      at: Date.now(),
    });

    // Reset auction state for this player
    next.bids = [];
    next.currentPrice = 0;
    next.highestBidder = null;
    next.currentPlayer = null;

    // Move to next player
    const order = next.playerOrder || [];
    const idx = (next.playerIndex ?? -1) + 1;
    if (idx >= order.length) {
      next.ended = true;
      next.activity = next.activity || [];
      next.activity.push({ t: 'sys', text: 'All players auctioned — auction ended', at: Date.now() });
    } else {
      next.currentPlayer = order[idx];
      next.currentPrice = parsePrice(order[idx]?.price);
      next.playerIndex = idx;
      next.timer = settings.timerSeconds;
      next.activity = next.activity || [];
      next.activity.push({ t: 'sys', text: `Next player: ${order[idx].name}`, at: Date.now() });
    }

    next.activity.push({ t: 'sys', text: `${player.name} sold to ${buyerTeam} for ₹${price} Cr`, at: Date.now() });

    await saveRoom(session.code, next);
    setRoom(next);
    return { ok: true };
  }, [session, room, saveRoom]);

  // --- Host: set current player ---
  const setCurrentPlayer = useCallback(async (player) => {
    if (!session || session.role !== 'host') return;
    if (!room) return;
    const next = { ...room };
    next.currentPlayer = player;
    next.currentPrice = parsePrice(player?.price);
    next.bids = [];
    next.highestBidder = null;
    await saveRoom(session.code, next);
    setRoom(next);
  }, [session, room, saveRoom]);

  // --- Send chat message ---
  const sendChat = useCallback(async (text, by) => {
    if (!session || !codeRef.current) return;
    if (!text.trim()) return;
    const next = { ...room };
    const msg = { t: 'chat', by, text: text.trim(), at: Date.now() };
    next.activity = next.activity || [];
    next.activity.push(msg);
    await saveRoom(codeRef.current, next);
    setRoom(next);
  }, [session, room, saveRoom]);

  // --- Timer: server-authoritative countdown ---
  // The client displays timeLeft from room.timer, but the server (host) controls it.
  // When a bid is placed, timer resets. When timer hits 0, host passes.

  const ctx = {
    session,
    room,
    user,
    connected,
    error,
    signInAnonymously,
    signInWithGoogle: signInWithGoogleProvider,
    signOut: handleSignOut,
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
    sendChat,
    DEFAULT_SETTINGS,
  };

  return <SessionContext.Provider value={ctx}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error('useSession must be used within SessionProvider');
  return ctx;
}
