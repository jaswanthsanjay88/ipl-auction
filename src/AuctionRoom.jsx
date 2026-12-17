import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { PLAYERS_OBJ as PLAYERS, TEAMS, teamById, fmt, nextBid, roomCode } from './data.js';
import { I, WhatsAppIcon } from './icons.jsx';
import { useSession } from './SessionContext.jsx';

export default function AuctionRoom({ name, team, format, code, onExit, showToast, toast, startAuction, pauseAuction, continueAuction, endAuction, isHost }) {
  const { session, room, placeBid, passPlayer, buyPlayer, setCurrentPlayer, updateRoom } = useSession();
  const [tab, setTab] = useState('activity');
  const [chat, setChat] = useState('');
  const [copied, setCopied] = useState(false);
  const [ended, setEnded] = useState(false);

  // Session-synced state
  const state = room;
  const [myTeamId, setMyTeamId] = useState(team.id);
  const [myName, setMyName] = useState(name);

  const formatLabel = format === 'mini' ? 'Mini Auction 2027' : 'Mega Auction';

  const playerRef = useRef(null);

  useEffect(() => {
    if (session) {
      setMyTeamId(session.teamId);
      setMyName(session.name);
    }
    if (state?.ended) setEnded(true);
  }, [session, state]);

  const p = state ? state.currentPlayer : PLAYERS[0];
  playerRef.current = p;

  const flag = { IND: '🇮🇳', AUS: '🇦🇺', ENG: '🏴󠁧󠁢󠁥󠁮󠁧󠁿', WI: '🇯🇲', SA: '🇿🇦', NZ: '🇳🇿', SL: '🇱🇰', BAN: '🇧🇩', AFG: '🇦🇫', IRE: '🇮🇪' }[p.country] || '🏳️';

  const url = `https://iplauction.play/r/${code}`;
  const copy = async () => {
    try { await navigator.clipboard.writeText(url); setCopied(true); showToast('Link copied'); setTimeout(() => setCopied(false), 1500); } catch {}
  };

  const roleColor = { BAT: '#3B82F6', WK: '#8B5CF6', AR: '#F59E0B', BOWL: '#EF4444' }[p.role] || '#F59E0B';

  const myTeam = state ? state.teams.find(t => t.id === myTeamId) : null;
  const myPurse = myTeam ? myTeam.purse : 120;
  const timer = state ? state.timer : 20;
  const currentPrice = state ? state.currentPrice : p.basePrice;
  const highestBidder = state ? state.highestBidder : null;
  const bids = state ? state.bids : [];
  const squad = state ? state.squad : [];
  const activity = state ? state.activity : [];
  const paused = state ? state.paused : false;

  const handleBid = useCallback(() => {
    if (ended || paused || !state) return;
    if (!myTeam) { showToast('Join a team first'); return; }
    const price = nextBid(currentPrice);
    if (price > myPurse) { showToast('Insufficient purse'); return; }
    const res = placeBid({ price, bidderName: myName, bidderTeam: myTeamId });
    if (!res.ok) { showToast(res.error || 'Bid failed'); return; }
  }, [currentPrice, myPurse, ended, paused, state, myTeam, myName, myTeamId, placeBid, showToast]);

  const handlePass = useCallback(() => {
    if (ended || paused) return;
    const res = passPlayer();
    if (!res.ok) showToast(res.error || 'Pass failed');
  }, [ended, paused, passPlayer, showToast]);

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
    if (!chat.trim()) return;
    setChat('');
  };

  return (
    <div className="min-h-full bg-[#09090B] text-zinc-50 flex flex-col">
      {/* Top Bar */}
      <div className="bg-[#09090B] border-b border-[#27272A] sticky top-0 z-40 px-4 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-2 min-w-0">
          <button onClick={onExit} className="w-8 h-8 rounded-full bg-[#121215] border border-[#27272A] flex items-center justify-center hover:border-zinc-500 shrink-0"><I.ChevronLeft size={16}/></button>
          <div className="min-w-0">
            <div className="font-bold truncate">Room <span className="text-[#FACC15] font-mono">#{code}</span></div>
            <div className="text-[11px] text-zinc-500 truncate">{formatLabel} · {state ? state.teams.filter(t=>t.taken).length : 1}/10 players</div>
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
        <div className="bg-[#121215] border border-[#FACC15]/30 text-center px-4 py-2 text-sm font-semibold text-[#FACC15]">
          Auction paused by host — click play to resume
        </div>
      )}

      <div className="flex-1 overflow-y-auto px-4 py-4">
        {/* Active Player Card */}
        <div className="bg-[#121215] border border-[#27272A] rounded-3xl p-5 mb-5 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#FACC15] via-[#F59E0B] to-transparent opacity-60"/>
          <div className="flex flex-col md:flex-row md:items-center gap-4">
            <div className="flex items-center gap-3">
              <span className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full border border-[1px] ${roleColor}/30 text-${roleColor.includes('3B82')?'blue':roleColor.includes('EF44')?'red':roleColor.includes('F59E')?'amber':'purple'}-400`}>{p.role}</span>
              <span className="text-xs font-semibold bg-[#17171B] border border-[#27272A] rounded-full px-2.5 py-0.5 text-zinc-300">{flag} {p.country}</span>
            </div>
            <div className="flex-1 text-right md:text-left">
              <div className="text-[26px] font-extrabold tracking-tight text-white">{p.name}</div>
              <div className="text-zinc-400 text-xs mt-0.5">{p.team || 'Unsold'} · {p.iplTeam || 'IPL 2027'}</div>
            </div>
            <div className="text-right">
              <div className="text-[28px] font-bold text-[#FACC15]">{Number(currentPrice).toFixed(2)} Cr</div>
              <div className="text-[13px] font-mono text-emerald-400 font-bold">{timer} SEC</div>
            </div>
          </div>
          <div className="mt-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-sm">
              <span className="text-zinc-500">Purse:</span> <span className="font-bold text-zinc-200">₹{Number(myPurse).toFixed(2)} Cr</span>
            </div>
            <button onClick={handleBid} disabled={myPurse < currentPrice || ended || paused || !state}
              className={`flex-1 md:w-auto py-4 rounded-2xl font-bold text-[18px] transition shadow-[0_0_20px_rgba(34,197,94,.35)] ${myPurse < currentPrice || ended || paused || !state ? 'bg-[#27272A] text-zinc-500 cursor-not-allowed' : 'bg-[#22C55E] text-black hover:bg-[#34D39B] active:scale-[0.98]'}`}>
              BID {Number(currentPrice).toFixed(2)} Cr
            </button>
          </div>
          {highestBidder && (
            <div className="mt-4 flex items-center gap-2 text-xs font-semibold bg-[#17171B] border border-[#27272A]/50 rounded-full px-3 py-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 live-dot"/> Current leader: <span className="text-emerald-400">{highestBidder.name}</span> @ {Number(highestBidder.price).toFixed(2)} Cr
            </div>
          )}
        </div>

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
              <div className="flex flex-col gap-2">
                {activity.map((m, i) => (
                  <div key={i} className={`flex items-start gap-2 text-sm ${m.t === 'sys' ? 'text-zinc-500' : m.t === 'bid' ? 'text-zinc-300' : 'text-emerald-400 font-medium'}`}>
                    <span className="w-1 h-1 rounded-full mt-2 shrink-0 bg-zinc-600"/>
                    <span>{m.text}</span>
                  </div>
                ))}
                {activity.length === 0 && <p className="text-zinc-500 text-sm text-center mt-8">No activity yet</p>}
              </div>
            )}
            {tab === 'squad' && (
              <div className="flex flex-col gap-3">
                {squad.map((s, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 bg-[#09090B]/30 border border-[#27272A]/50 rounded-xl">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold bg-[#17171B] border border-[#27272A]">{s.player.name.charAt(0)}</div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-zinc-200 truncate">{s.player.name}</div>
                      <div className="text-xs text-zinc-500">{s.player.role} · {s.player.country}</div>
                    </div>
                    <div className={`font-bold text-right ${s.buyerTeamId === myTeamId ? 'text-emerald-400' : 'text-zinc-300'}`}>₹{Number(s.price).toFixed(2)} Cr</div>
                    {s.buyerTeamId === myTeamId && <span className="text-[10px] font-bold bg-emerald-400/10 text-emerald-400 px-2 py-0.5 rounded-full">YOU</span>}
                  </div>
                ))}
                {squad.length === 0 && <p className="text-zinc-500 text-sm text-center mt-8">No players bought yet</p>}
              </div>
            )}
            {tab === 'community' && (
              <div className="text-center py-10 text-zinc-500 text-sm">Community chat coming soon — invite friends to bid together!</div>
            )}
            {tab === 'settings' && (
              <div className="flex flex-col gap-3 text-sm">
                <div className="flex justify-between bg-[#17171B] border border-[#27272A] rounded-xl px-4 py-3"><span className="text-zinc-400">Bid timer</span><span className="font-semibold">20 seconds</span></div>
                <div className="flex justify-between bg-[#17171B] border border-[#27272A] rounded-xl px-4 py-3"><span className="text-zinc-400">Your purse</span><span className="font-semibold">₹{Number(myPurse).toFixed(2)} Cr</span></div>
                <div className="flex justify-between bg-[#17171B] border border-[#27272A] rounded-xl px-4 py-3"><span className="text-zinc-400">Empty slots</span><span className="font-semibold text-emerald-400">Real players only</span></div>
                <button onClick={onExit} className="w-full bg-[#121215] border border-[#27272A] rounded-xl py-3 text-sm font-semibold text-zinc-300 hover:text-white">Leave room</button>
              </div>
            )}
          </div>
          {/* Bottom chat bar */}
          <div className="border-t border-[#27272A] p-3 flex gap-2 bg-[#09090B]">
            <input value={chat} onChange={e => setChat(e.target.value)} onKeyDown={e => e.key === 'Enter' && sendChat()} placeholder="Send a message…" className="flex-1 bg-[#121215] border border-[#27272A] rounded-full px-4 py-2.5 text-sm placeholder:text-zinc-600 focus:border-[#FACC15]"/>
            <button className="w-10 h-10 rounded-full bg-[#17171B] border border-[#27272A] flex items-center justify-center text-zinc-400 hover:text-white shrink-0"><I.Image size={17}/></button>
            <button onClick={sendChat} className="w-10 h-10 rounded-full bg-[#FACC15] text-black flex items-center justify-center shrink-0 hover:bg-[#FDE047]"><I.Send size={17}/></button>
          </div>
        </div>
      </div>

      {ended && (
        <div className="fixed inset-0 z-50 bg-[#09090B]/90 backdrop-blur-sm flex items-center justify-center">
          <div className="bg-[#121215] border border-[#27272A] rounded-3xl p-8 text-center max-w-md mx-4 shadow-2xl">
            <div className="text-4xl mb-4">🏁</div>
            <h2 className="text-2xl font-bold text-white mb-2">Auction Ended</h2>
            <p className="text-zinc-400 text-sm mb-6">Your squad: {squad.length} players · Spent: ₹{Number(squad.reduce((a, s) => a + s.price, 0)).toFixed(2)} Cr</p>
            <button onClick={() => { setEnded(false); onExit(); }} className="w-full bg-[#FACC15] text-black font-bold rounded-xl py-3.5">Back to lobby</button>
          </div>
        </div>
      )}
    </div>
  );
}
