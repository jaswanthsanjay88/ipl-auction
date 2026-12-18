import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PLAYERS, TEAMS, teamById, fmt, nextBid, roomCode, shufflePlayers, ROLE_LABEL, parsePrice } from './data.js';
import { I, WhatsAppIcon } from './icons.jsx';
import { TeamLogo } from './logos.jsx';
import { useSession } from './SessionContext.jsx';

export default function AuctionRoom({ name, team, format, code, onExit, showToast, toast, startAuction, pauseAuction, continueAuction, endAuction, isHost }) {
  const { session, room, placeBid, passPlayer, buyPlayer, setCurrentPlayer, updateRoom } = useSession();
  const passingRef = useRef(false);
  const lastPassAt = useRef(0);
  const [tab, setTab] = useState('activity');
  const [chat, setChat] = useState('');
  const [copied, setCopied] = useState(false);
  const [ended, setEnded] = useState(false);
  const [playerInfo, setPlayerInfo] = useState(null); // { player, loading, error }
  const [activity, setActivity] = useState(room?.activity || []);

  // Session-synced state
  const state = room;
  const [myTeamId, setMyTeamId] = useState(team.id);
  const [myName, setMyName] = useState(name);

  const formatLabel = format === 'mini' ? 'Mini Auction 2027' : 'Mega Auction';

  const playerRef = useRef(null);

  // Sync local activity state when room updates from Firebase
  useEffect(() => {
    if (session) {
      setMyTeamId(session.teamId);
      setMyName(session.name);
    }
    if (state?.ended) setEnded(true);
    if (state?.activity) setActivity(state.activity);
  }, [session, state]);

  // Auto-shuffle players and set first player when auction starts
  useEffect(() => {
    if (!state || state.paused || state.currentPlayer || state.ended) return;
    const shuffled = shufflePlayers(PLAYERS);
    const first = shuffled[0];
    updateRoom({
      currentPlayer: first,
      currentPrice: parsePrice(first.price),
      bids: [],
      highestBidder: null,
      playerOrder: shuffled,
      playerIndex: 0,
      activity: [...(state.activity || []), { t: 'sys', text: 'Auction started — players in random order' }],
    });
  }, [state, PLAYERS, shufflePlayers, updateRoom]);

  // Randomize player order when auction starts
  useEffect(() => {
    if (state?.currentPlayer && state?.teams && state.teams.length > 0) return;
  }, [state]);

  const p = state ? state.currentPlayer : null;
  playerRef.current = p;

  const timer = state ? state.timer : 10;
  const paused = state ? state.paused : false;

  const handlePass = useCallback(() => {
    const now = Date.now();
    if (ended || paused || passingRef.current || now - lastPassAt.current < 1500) return;
    passingRef.current = true;
    lastPassAt.current = now;
    const res = passPlayer();
    if (!res.ok) showToast(res.error || 'Pass failed');
    passingRef.current = false;
  }, [ended, paused, passPlayer, showToast]);

  // Countdown timer
  const [timeLeft, setTimeLeft] = useState(timer);

  useEffect(() => {
    if (!state || paused || ended || !p) {
      setTimeLeft(timer);
      return;
    }
    let interval;
    if (timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(t => {
          if (t <= 1) {
            handlePass();
            return timer;
          }
          return t - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [state, timer, paused, ended, p, timeLeft, handlePass]);

  const flag = { IND: '🇮🇳', AUS: '🇦🇺', ENG: '🏴󠁧󠁢󠁥󠁮󠁧󠁿', WI: '🇯🇲', SA: '🇿🇦', NZ: '🇳🇿', SL: '🇱🇰', BAN: '🇧🇩', AFG: '🇦🇫', IRE: '🇮🇪' }[p?.country] || '🏳️';

  const url = `${window.location.origin}/r/${code}`;
  const copy = async () => {
    try { await navigator.clipboard.writeText(url); setCopied(true); showToast('Link copied'); setTimeout(() => setCopied(false), 1500); } catch {}
  };

  const roleColor = { BAT: '#3B82F6', WK: '#8B5CF6', AR: '#F59E0B', BOWL: '#EF4444' }[p?.role] || '#F59E0B';

  const myTeam = state ? state.teams?.find(t => t.id === myTeamId) : null;
  const myPurse = myTeam ? myTeam.purse : 120;
  const currentPrice = state ? Number(state.currentPrice ?? parsePrice(p?.price) ?? 0) : 0;
  const highestBidder = state ? state.highestBidder : null;
  const bids = state ? state.bids : [];
  const squad = state ? state.squad : [];

  const handleBid = useCallback(() => {
    if (ended || paused || !state) return;
    if (!myTeam) { showToast('Join a team first'); return; }
    const price = nextBid(currentPrice);
    if (price > myPurse) { showToast('Insufficient purse'); return; }
    const res = placeBid({ price, bidderName: myName, bidderTeam: myTeamId });
    if (!res.ok) { showToast(res.error || 'Bid failed'); return; }
  }, [currentPrice, myPurse, ended, paused, state, myTeam, myName, myTeamId, placeBid, showToast]);

  const handlePause = useCallback(() => {
    pauseAuction();
  }, [pauseAuction]);

  const handleContinue = useCallback(() => {
    continueAuction();
  }, [continueAuction]);

  const handleEnd = useCallback(() => {
    endAuction();
  }, [endAuction, showToast]);

  const sendChat = () => {
    if (!chat.trim() || !session) return;
    const msg = { t: 'chat', by: myName || name, text: chat.trim(), at: Date.now() };
    // Optimistic local update so message appears instantly
    setActivity(prev => [...prev, msg]);
    const next = { ...room };
    next.activity = next.activity || [];
    next.activity.push(msg);
    updateRoom({ activity: next.activity });
    setChat('');
  };

  // Open player info modal
  const openPlayerInfo = (player) => {
    setPlayerInfo({ player, loading: true, error: null });
    // Fetch photo from Wikipedia API
    fetch(`https://en.wikipedia.org/w/api.php?action=query&prop=pageimages&format=json&pithumbsize=300&titles=${encodeURIComponent(player.name)}&origin=*`)
      .then(r => r.json())
      .then(data => {
        const pages = data.query?.pages || {};
        const page = Object.values(pages)[0];
        const thumbnail = page?.thumbnail?.source || player.image;
        setPlayerInfo(prev => ({ ...prev, loading: false, image: thumbnail }));
      })
      .catch(() => {
        setPlayerInfo(prev => ({ ...prev, loading: false, image: player.image, error: 'Photo unavailable' }));
      });
  };

  const closePlayerInfo = () => setPlayerInfo(null);

  // Start auction: shuffle players and set first
  const handleStartAuction = useCallback(() => {
    if (!session || session.role !== 'host') { showToast('Only the host can start'); return; }
    const shuffled = shufflePlayers(PLAYERS);
    const first = shuffled[0];
    updateRoom({
      paused: false,
      ended: false,
      currentPlayer: first,
      currentPrice: parsePrice(first.price),
      bids: [],
      highestBidder: null,
      playerOrder: shuffled,
      playerIndex: 0,
      activity: [...(room?.activity || []), { t: 'sys', text: 'Auction started — players in random order' }],
    });
    startAuction();
  }, [session, room, updateRoom, startAuction, showToast, PLAYERS]);

  const handleNextPlayer = useCallback(() => {
    if (!session || session.role !== 'host') return;
    const order = state?.playerOrder || [];
    const idx = (state?.playerIndex ?? -1) + 1;
    if (idx >= order.length) {
      endAuction();
      return;
    }
    const nextPlayer = order[idx];
    updateRoom({
      currentPlayer: nextPlayer,
      currentPrice: parsePrice(nextPlayer.price),
      bids: [],
      highestBidder: null,
      playerIndex: idx,
      activity: [...(state?.activity || []), { t: 'sys', text: `Next player: ${nextPlayer.name}` }],
    });
  }, [session, state, updateRoom, endAuction]);

  return (
    <div className="min-h-full bg-[#09090B] text-zinc-50 flex flex-col">
      {/* Top Bar */}
      <div className="bg-[#09090B] border-b border-[#27272A] sticky top-0 z-40 px-4 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-2 min-w-0">
          <button onClick={onExit} className="w-8 h-8 rounded-full bg-[#121215] border border-[#27272A] flex items-center justify-center hover:border-zinc-500 shrink-0"><I.ChevronLeft size={16}/></button>
          <div className="min-w-0">
            <div className="font-bold truncate">Room <span className="text-[#FACC15] font-mono">#{code}</span></div>
            <div className="text-[11px] text-zinc-500 truncate">{formatLabel} · {state?.teams?.filter(t=>t.taken).length || 0}/10 players</div>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <a href={`https://wa.me/?text=${encodeURIComponent('Join my IPL auction ' + code + ': ' + url)}`} target="_blank" rel="noreferrer" className="w-9 h-9 rounded-full bg-[#22C55E]/10 border border-[#22C55E]/30 text-[#22C55E] flex items-center justify-center hover:bg-[#22C55E]/20"><WhatsAppIcon size={17}/></a>
          {isHost ? (
            <>
              {paused ? (
                <button onClick={handleContinue} className="w-9 h-9 rounded-full bg-[#121215] border border-[#27272A] flex items-center justify-center text-emerald-400 hover:text-emerald-300"><I.Play size={16}/></button>
              ) : (
                <button onClick={handlePause} className="w-9 h-9 rounded-full bg-[#121215] border border-[#27272A] flex items-center justify-center text-zinc-300 hover:text-white"><I.Pause size={16}/></button>
              )}
            </>
          ) : (
            <span className="w-9 h-9 rounded-full bg-[#121215] border border-[#27272A] flex items-center justify-center text-zinc-500"><I.Pause size={16} opacity={40}/></span>
          )}
          <button onClick={handleEnd} className="w-9 h-9 rounded-full bg-[#121215] border border-[#27272A] flex items-center justify-center text-zinc-400 hover:text-red-400"><I.X size={16}/></button>
        </div>
      </div>

      {paused && isHost && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="bg-[#121215] border border-[#FACC15]/30 text-center px-4 py-2 text-sm font-semibold text-[#FACC15]"
        >
          Auction paused by host — click play to resume
        </motion.div>
      )}

      <div className="flex-1 overflow-y-auto px-4 py-4">
        {/* Active Player Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="bg-[#121215] border border-[#27272A] rounded-3xl p-5 mb-5 shadow-xl relative overflow-hidden"
        >
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#FACC15] via-[#F59E0B] to-transparent opacity-60"/>
          <div className="flex flex-col md:flex-row md:items-center gap-4">
            <div className="flex items-center gap-3">
              {p && (
                <>
                  <span className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full border border-[1px] ${roleColor}/30 text-${roleColor.includes('3B82')?'blue':roleColor.includes('EF44')?'red':roleColor.includes('F59E')?'amber':'purple'}-400`}>{ROLE_LABEL[p.role] || p.role}</span>
                  <span className="text-xs font-semibold bg-[#17171B] border border-[#27272A] rounded-full px-2.5 py-0.5 text-zinc-300">{flag} {p.country}</span>
                  <button onClick={()=>openPlayerInfo(p)} className="w-8 h-8 rounded-full bg-[#17171B] border border-[#27272A] flex items-center justify-center text-zinc-400 hover:text-white hover:border-zinc-500 shrink-0"><I.Info size={14}/></button>
                </>
              )}
            </div>
            <div className="flex-1 text-right md:text-left">
              {p && (
                <>
                  <div className="text-[26px] font-extrabold tracking-tight text-white">{p.name}</div>
                  <div className="text-zinc-400 text-xs mt-0.5">{p.team || 'Unsold'} · {p.role}</div>
                </>
              )}
            </div>
            <div className="text-right">
              <div className="text-[28px] font-bold text-[#FACC15]">{Number(currentPrice).toFixed(2)} Cr</div>
              <div className="text-[13px] font-mono text-emerald-400 font-bold">{timeLeft} SEC</div>
            </div>
          </div>
          <div className="mt-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-sm">
              <span className="text-zinc-500">Purse:</span> <span className="font-bold text-zinc-200">₹{Number(myPurse).toFixed(2)} Cr</span>
            </div>
            <div className="flex gap-2">
              <button onClick={handleBid} disabled={myPurse < currentPrice || ended || paused || !state || !p}
                className={`flex-1 md:w-auto py-4 rounded-2xl font-bold text-[18px] transition shadow-[0_0_20px_rgba(34,197,94,.35)] ${myPurse < currentPrice || ended || paused || !state || !p ? 'bg-[#27272A] text-zinc-500 cursor-not-allowed' : 'bg-[#22C55E] text-black hover:bg-[#34D39B] active:scale-[0.98]'}`}>
                BID {Number(currentPrice).toFixed(2)} Cr
              </button>
              {highestBidder && highestBidder.team === myTeamId && (
                <button onClick={() => buyPlayer(p)} disabled={ended || paused || !state || !p}
                  className="py-4 px-6 rounded-2xl font-bold text-[16px] bg-[#FACC15] text-black hover:bg-[#FDE047] active:scale-[0.98] transition shrink-0">
                  BUY
                </button>
              )}
            </div>
          </div>
          {highestBidder && (
            <div className="mt-4 flex items-center gap-2 text-xs font-semibold bg-[#17171B] border border-[#27272A]/50 rounded-full px-3 py-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 live-dot"/>
              <TeamLogo team={teamById(highestBidder.team || 'CSK')} size={12} />
              <span className="text-emerald-400">{highestBidder.name}</span>
              <span className="text-zinc-500">@</span> <span className="text-emerald-400">{Number(highestBidder.price).toFixed(2)} Cr</span>
            </div>
          )}
        </motion.div>

        {/* Tabs */}
        <div className="flex border-b border-[#27272A] mb-4">
          {[
            ['activity', 'Activity'],
            ['squad', 'Squad'],
            ['community', 'Community'],
            ['settings', 'Settings'],
          ].map(([k, label]) => (
            <button key={k} onClick={() => setTab(k)} className={`flex-1 py-3.5 text-sm font-semibold transition ${tab === k ? 'text-[#FACC15] border-b-2 border-[#FACC15] bg-white/[0.02]' : 'text-zinc-400 hover:text-white'}`}>{label}</button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="bg-[#121215] border border-[#27272A] rounded-2xl overflow-hidden flex flex-col min-h-[300px]">
          <div className="flex-1 p-4 overflow-y-auto">
            {tab === 'activity' && (
              <AnimatePresence>
                {activity.map((m, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className={`flex items-start gap-2 text-sm ${m.t === 'sys' ? 'text-zinc-500' : m.t === 'bid' ? 'text-zinc-300' : 'text-emerald-400 font-medium'}`}
                  >
                    <span className="w-1 h-1 rounded-full mt-2 shrink-0 bg-zinc-600"/>
                    <span>{m.text}</span>
                  </motion.div>
                ))}
                {activity.length === 0 && <p className="text-zinc-500 text-sm text-center mt-8">No activity yet</p>}
              </AnimatePresence>
            )}
            {tab === 'squad' && (
              <div className="flex flex-col gap-3">
                {squad.map((s, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-center gap-3 p-3 bg-[#09090B]/30 border border-[#27272A]/50 rounded-xl"
                  >
                    <div className="w-8 h-8 rounded-full flex items-center justify-center bg-[#17171B] border border-[#27272A]"><TeamLogo team={teamById(s.buyerTeamId || 'CSK')} size={14} /></div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-zinc-200 truncate">{s.player.name}</div>
                      <div className="text-xs text-zinc-500">{s.player.role} · {s.player.country}</div>
                    </div>
                    <div className={`font-bold text-right ${s.buyerTeamId === myTeamId ? 'text-emerald-400' : 'text-zinc-300'}`}>₹{Number(s.price).toFixed(2)} Cr</div>
                    {s.buyerTeamId === myTeamId && <span className="text-[10px] font-bold bg-emerald-400/10 text-emerald-400 px-2 py-0.5 rounded-full">YOU</span>}
                  </motion.div>
                ))}
                {squad.length === 0 && <p className="text-zinc-500 text-sm text-center mt-8">No players bought yet</p>}
              </div>
            )}
            {tab === 'community' && (
              <div className="flex flex-col gap-2">
                {(activity || []).filter(m => m.t === 'chat').map((m, i) => {
                  const isMe = m.by === (myName || name);
                  const bubbleClass = isMe ? 'bg-[#FACC15] text-black font-medium' : m.t === 'sys' ? 'bg-transparent text-zinc-500 text-xs w-full text-center' : 'bg-[#1C1C21] border border-[#27272A]';
                  return (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: isMe ? 20 : -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                    >
                      <div className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-sm ${bubbleClass}`}>
                        {m.t === 'sys' ? m.text : (<>
                          <span className="font-semibold block text-xs opacity-70">{m.by}</span>
                          {m.text}
                        </>)}
                      </div>
                    </motion.div>
                  );
                })}
                <div className="mt-4 border-t border-[#27272A] pt-3 flex gap-2">
                  <input value={chat} onChange={e => setChat(e.target.value)} onKeyDown={e => e.key === 'Enter' && sendChat()} placeholder="Send a message…" className="flex-1 bg-[#121215] border border-[#27272A] rounded-full px-4 py-2.5 text-sm placeholder:text-zinc-600 focus:border-[#FACC15]"/>
                  <button onClick={sendChat} className="w-10 h-10 rounded-full bg-[#FACC15] text-black flex items-center justify-center shrink-0 hover:bg-[#FDE047]"><I.Send size={17}/></button>
                </div>
              </div>
            )}
            {tab === 'settings' && (
              <div className="flex flex-col gap-3 text-sm">
                <div className="flex justify-between bg-[#17171B] border border-[#27272A] rounded-xl px-4 py-3"><span className="text-zinc-400">Bid timer</span><span className="font-semibold">10 seconds</span></div>
                <div className="flex justify-between bg-[#17171B] border border-[#27272A] rounded-xl px-4 py-3"><span className="text-zinc-400">Your purse</span><span className="font-semibold">₹{Number(myPurse).toFixed(2)} Cr</span></div>
                <div className="flex justify-between bg-[#17171B] border border-[#27272A] rounded-xl px-4 py-3"><span className="text-zinc-400">Empty slots</span><span className="font-semibold text-emerald-400">Real players only</span></div>
                <button onClick={onExit} className="w-full bg-[#121215] border border-[#27272A] rounded-xl py-3 text-sm font-semibold text-zinc-300 hover:text-white">Leave room</button>
              </div>
            )}
          </div>
          {/* Bottom chat bar */}
          <div className="border-t border-[#27272A] p-3 flex gap-2 bg-[#09090B]">
            <input value={chat} onChange={e => setChat(e.target.value)} onKeyDown={e => e.key === 'Enter' && sendChat()} placeholder="Send a message…" className="flex-1 bg-[#121215] border border-[#27272A] rounded-full px-4 py-2.5 text-sm placeholder:text-zinc-600 focus:border-[#FACC15]"/>
            <button onClick={sendChat} className="w-10 h-10 rounded-full bg-[#FACC15] text-black flex items-center justify-center shrink-0 hover:bg-[#FDE047]"><I.Send size={17}/></button>
          </div>
        </div>
      </div>

      {ended && (
        <div className="fixed inset-0 z-50 bg-[#09090B]/90 backdrop-blur-sm flex items-center justify-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="bg-[#121215] border border-[#27272A] rounded-3xl p-8 text-center max-w-md mx-4 shadow-2xl"
          >
            <div className="text-4xl mb-4">🏁</div>
            <h2 className="text-2xl font-bold text-white mb-2">Auction Ended</h2>
            <p className="text-zinc-400 text-sm mb-6">Your squad: {(squad||[]).length} players · Spent: ₹{Number((squad||[]).reduce((a, s) => a + s.price, 0)).toFixed(2)} Cr</p>
            <button onClick={() => { setEnded(false); onExit(); }} className="w-full bg-[#FACC15] text-black font-bold rounded-xl py-3.5">Back to lobby</button>
          </motion.div>
        </div>
      )}

      {/* Player Info Modal */}
      {playerInfo && (
        <div className="fixed inset-0 z-50 bg-[#09090B]/95 backdrop-blur-sm flex items-center justify-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="bg-[#121215] border border-[#27272A] rounded-3xl p-6 max-w-md w-full mx-4 shadow-2xl flex flex-col gap-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-white">{playerInfo.player.name}</h2>
              <button onClick={closePlayerInfo} className="w-8 h-8 rounded-full bg-[#17171B] border border-[#27272A] flex items-center justify-center text-zinc-400 hover:text-white"><I.X size={16}/></button>
            </div>

            <div className="flex items-center gap-4">
              <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-[#27272A] bg-[#09090B] flex-shrink-0">
                {playerInfo.loading ? (
                  <div className="w-full h-full flex items-center justify-center text-zinc-500 text-xs">Loading photo…</div>
                ) : (
                  <img src={playerInfo.image || playerInfo.player.image} alt={playerInfo.player.name} className="w-full h-full object-cover" onError={(e)=>{e.target.src=playerInfo.player.image;}} />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 text-xs">
                  <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border border-[1px] ${roleColor}/30 text-${roleColor.includes('3B82')?'blue':roleColor.includes('EF44')?'red':roleColor.includes('F59E')?'amber':'purple'}-400`}>{ROLE_LABEL[playerInfo.player.role] || playerInfo.player.role}</span>
                  <span className="text-xs font-semibold bg-[#17171B] border border-[#27272A] rounded-full px-2 py-0.5 text-zinc-300">{flag} {playerInfo.player.country}</span>
                </div>
                <div className="text-zinc-400 text-sm mt-1">{playerInfo.player.team || 'Unsold'} · {playerInfo.player.role}</div>
              </div>
            </div>

            <div className="bg-[#17171B] border border-[#27272A] rounded-xl p-4">
              <div className="text-xs font-semibold text-zinc-400 uppercase tracking-wide mb-3">Career Stats</div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div><span className="text-zinc-500 block text-[10px] uppercase">Matches</span><span className="text-zinc-200 font-semibold">{playerInfo.player.career.matches}</span></div>
                <div><span className="text-zinc-500 block text-[10px] uppercase">Runs</span><span className="text-zinc-200 font-semibold">{playerInfo.player.career.runs}</span></div>
                <div><span className="text-zinc-500 block text-[10px] uppercase">Highest Score</span><span className="text-zinc-200 font-semibold">{playerInfo.player.career.highestScore}</span></div>
                <div><span className="text-zinc-500 block text-[10px] uppercase">Average</span><span className="text-zinc-200 font-semibold">{playerInfo.player.career.average}</span></div>
                <div><span className="text-zinc-500 block text-[10px] uppercase">Strike Rate</span><span className="text-zinc-200 font-semibold">{playerInfo.player.career.strikeRate}</span></div>
                <div><span className="text-zinc-500 block text-[10px] uppercase">Fifties</span><span className="text-zinc-200 font-semibold">{playerInfo.player.career.fifties}</span></div>
                <div><span className="text-zinc-500 block text-[10px] uppercase">Hundreds</span><span className="text-zinc-200 font-semibold">{playerInfo.player.career.hundreds}</span></div>
                <div><span className="text-zinc-500 block text-[10px] uppercase">Wickets</span><span className="text-zinc-200 font-semibold">{playerInfo.player.career.wickets}</span></div>
              </div>
              <div className="mt-4">
                <div className="text-xs font-semibold text-zinc-400 uppercase tracking-wide mb-2">Batting / Bowling Style</div>
                <div className="text-sm text-zinc-200"><span className="font-semibold">Batting:</span> {playerInfo.player.battingStyle}</div>
                <div className="text-sm text-zinc-200"><span className="font-semibold">Bowling:</span> {playerInfo.player.bowlingStyle}</div>
              </div>
              <div className="mt-4">
                <div className="text-xs font-semibold text-zinc-400 uppercase tracking-wide mb-2">IPL Price</div>
                <div className="text-sm text-[#FACC15] font-bold">{playerInfo.player.price}</div>
              </div>
              <div className="mt-4">
                <div className="text-xs font-semibold text-zinc-400 uppercase tracking-wide mb-2">Records</div>
                <ul className="text-sm text-zinc-200 space-y-1 list-disc list-inside">
                  {playerInfo.player.career.records.map((r, i) => <li key={i}>{r}</li>)}
                </ul>
              </div>
            </div>

            <button onClick={closePlayerInfo} className="w-full bg-[#FACC15] text-black font-bold rounded-xl py-3">Close</button>
          </motion.div>
        </div>
      )}
    </div>
  );
}