import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { TEAMS, PLAYERS, ROLE_LABEL, BOT_NAMES, BOT_PERSONAS, nextBid, fmt, shuffle, roomCode, teamById } from './data.js';
import { I, WhatsAppIcon } from './icons.jsx';
import { TeamLogo } from './logos.jsx';
import AuctionRoom from './AuctionRoom.jsx';
import Lobby from './Lobby.jsx';
import { SessionProvider, useSession } from './SessionContext.jsx';

const PURSE = 120;

function TeamAvatar({ team, size=56, selected=false, taken=false }) {
  return (
    <div className="relative shrink-0" style={{width:size,height:size}}>
      <div className="w-full h-full rounded-full flex items-center justify-center border-2 transition-all"
        style={{ background: team.bg, color: team.text, borderColor: selected ? '#FACC15' : team.color, boxShadow: selected ? '0 0 0 3px rgba(250,204,21,.25)' : 'none', opacity: taken?0.55:1 }}>
        <TeamLogo team={team} size={size-8} />
      </div>
      {selected && <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#FACC15] text-black flex items-center justify-center"><I.Check size={12} sw={3}/></div>}
    </div>
  );
}

function UserBadge({ name, team }) {
  if (!team) return null;
  return (
    <div className="flex items-center gap-2 bg-[#17171B] border border-[#27272A] rounded-full pl-1 pr-3 py-1">
      <div className="w-6 h-6 rounded-full flex items-center justify-center" style={{background:team.bg,color:team.text,border:`1.5px solid ${team.color}`}}>
        <TeamLogo team={team} size={14} />
      </div>
      <span className="text-xs font-semibold text-zinc-200 truncate max-w-[120px]">{name||'You'}</span>
      <span className="text-zinc-600 text-xs">·</span>
      <span className="text-xs text-zinc-400">{team.short}</span>
    </div>
  );
}

export default function App() {
  const { session, room, connected, error, joinRoom, leaveRoom, startAuction, pauseAuction, continueAuction, endAuction } = useSession();

  const [step, setStep] = useState(1); // 1 home, 2 format, 3 privacy, 4 lobby, 5 live
  const [name, setName] = useState('');
  const [teamId, setTeamId] = useState('CSK');
  const [format, setFormat] = useState('mini');
  const [showMore, setShowMore] = useState(false);
  const [privacy, setPrivacy] = useState('public');
  const [playMode, setPlayMode] = useState('join');
  const [roomCodeState, setRoomCodeState] = useState(()=>roomCode());
  const [joinedCode, setJoinedCodeLocal] = useState(null);
  const [joinedTeamId, setJoinedTeamIdLocal] = useState(null);
  const [joinedName, setJoinedNameLocal] = useState(null);
  const [finding, setFinding] = useState(false);
  const [toast, setToast] = useState('');
  const [urlJoinCode, setUrlJoinCode] = useState(null);
  const [joinPendingName, setJoinPendingName] = useState('');
  const [joinPendingTeam, setJoinPendingTeam] = useState('CSK');
  const team = teamById(teamId);

  const showToast = (m)=>{ setToast(m); setTimeout(()=>setToast(''),2600); };

  const joinRoomByCode = async (code, role='player') => {
    setFinding(true);
    try {
      const joinName = joinPendingName || name || 'You';
      const joinTeam = joinPendingTeam || teamId;
      const res = await joinRoom({
        code,
        name: joinName,
        teamId: joinTeam,
        format,
        role,
      });
      setJoinPendingName('');
      setJoinPendingTeam('CSK');
      setFinding(false);
      if (!res.ok) { showToast(res.error || 'Failed'); return; }
      setJoinedCodeLocal(res.code);
      setJoinedTeamIdLocal(joinTeam);
      setStep(4); // go to lobby
    } catch (err) {
      setFinding(false);
      showToast(err.message || 'Failed to join room');
    }
  };

  const handleFind = ()=>{
    joinRoomByCode(roomCodeState, playMode === 'create' ? 'host' : 'player');
  };

  // Detect URL room code on mount — go to home for name entry, then join lobby
  useEffect(() => {
    const path = window.location.pathname;
    const match = path.match(/^\/r\/([A-Z0-9]+)$/);
    if (match && match[1]) {
      setUrlJoinCode(match[1]);
      setStep(1); // Go to home to enter name, then join room
    }
  }, []);

  // Auto-join room from URL path (/r/CODE) via custom event
  useEffect(() => {
    const handleUrlJoin = (ev) => {
      const { code } = ev.detail || {};
      if (code) { setUrlJoinCode(code); setStep(1); }
    };
    window.addEventListener('auction-join-url', handleUrlJoin);
    return () => window.removeEventListener('auction-join-url', handleUrlJoin);
  }, []);

  useEffect(() => {
    if (session) {
      setJoinedCodeLocal(session.code);
      setJoinedTeamIdLocal(session.teamId);
      setJoinedNameLocal(session.name);
    }
  }, [session]);

  if (step===5) {
    return (
      <AuctionRoom
        name={joinedName||name||'You'}
        team={teamById(joinedTeamId)||team}
        format={format}
        code={joinedCode||roomCodeState}
        onExit={()=>{ leaveRoom(); setStep(1); setJoinedCodeLocal(null); setJoinedTeamIdLocal(null); setJoinedNameLocal(null); }}
        showToast={showToast}
        toast={toast}
        startAuction={startAuction}
        pauseAuction={pauseAuction}
        continueAuction={continueAuction}
        endAuction={endAuction}
        isHost={session?.role === 'host'}
      />
    );
  }

  return (
    <div className="min-h-full bg-[#09090B] text-zinc-50 flex flex-col">
      {toast && <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-[#17171B] border border-[#27272A] text-sm px-4 py-2.5 rounded-full shadow-2xl anim-up flex items-center gap-2"><span className="text-[#FACC15]"><I.Check size={15}/></span>{toast}</div>}
      {!connected && <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-[#B91C1C] text-white text-sm px-4 py-2.5 rounded-full shadow-2xl anim-up flex items-center gap-2"><span className="text-[#FCA5A5]"><I.AlertCircle size={15}/></span>Session not active</div>}
      <div className="flex-1 w-full max-w-xl mx-auto px-4 py-6 sm:py-10 flex flex-col">
        {step===1 && (
          <div className="anim-up flex flex-col gap-5 my-auto w-full">
            <div className="flex justify-center">
              <span className="inline-flex items-center gap-2 text-xs font-medium bg-[#121215] border border-[#27272A] rounded-full px-3.5 py-1.5 text-zinc-300">
                <span className="w-2 h-2 rounded-full bg-emerald-400 live-dot"/> Ready for the 2027 auction
              </span>
            </div>
            <div className="text-center">
              <h1 className="text-[34px] leading-[1.08] sm:text-[42px] font-extrabold tracking-tight">Play the IPL auction<br/>with friends</h1>
              <p className="text-zinc-400 text-[15px] mt-3">Bid for real players with your friends. Free to play. No sign-up.</p>
            </div>
            <div className="bg-[#121215] border border-[#27272A] rounded-2xl p-5 sm:p-6 flex flex-col gap-5 shadow-xl">
              <div>
                <label className="text-sm font-semibold text-zinc-200">Your name</label>
                <input value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. Suntzu" maxLength={24}
                  className="mt-2 w-full bg-[#09090B] border border-[#27272A] rounded-xl px-4 py-3 text-[15px] placeholder:text-zinc-600 focus:border-[#FACC15] focus:ring-2 focus:ring-[#FACC15]/20 transition" />
              </div>
              <div>
                <label className="text-sm font-semibold text-zinc-200">Pick your team</label>
                <div className="grid grid-cols-5 gap-3 mt-3">
                  {TEAMS.map(t=>(
                    <button key={t.id} onClick={()=>setTeamId(t.id)} className="flex flex-col items-center gap-1.5 group" title={t.name}>
                      <TeamAvatar team={t} size={54} selected={teamId===t.id} />
                      <span className={`text-[10px] leading-tight text-center ${teamId===t.id?'text-zinc-100 font-semibold':'text-zinc-500 group-hover:text-zinc-300'}`}>{t.short}</span>
                    </button>
                  ))}
                </div>
                <p className="text-center text-xs text-zinc-500 mt-3">Playing as <span className="text-zinc-200 font-medium">{team.name}</span></p>
              </div>
              <div>
                <button onClick={() => {
  if (urlJoinCode) {
    // Store pending name/team before joining via URL
    setJoinPendingName(name || 'You');
    setJoinPendingTeam(teamId);
    joinRoomByCode(urlJoinCode);
  } else {
    setStep(2);
  }
}} className="w-full bg-[#FACC15] hover:bg-[#FDE047] active:scale-[0.99] text-black font-bold text-[15px] rounded-xl py-3.5 transition shadow-[0_8px_24px_rgba(250,204,21,.18)]">
  {urlJoinCode ? 'Join room' : 'Next'}
</button>
                <p className="text-center text-xs text-zinc-500 mt-2.5">{urlJoinCode ? 'Enter your name, then join the room' : 'Next: pick the auction'}</p>
                {urlJoinCode && (
                  <div className="bg-[#121215] border border-[#27272A] rounded-xl p-3 mt-3 flex items-center gap-2">
                    <span className="text-zinc-400 text-sm">Joining room #{urlJoinCode} — enter your name above, then click Join room</span>
                  </div>
                )}
              </div>
              <button onClick={()=>showToast('Create a room and share the link with friends')} className="w-full bg-[#121215] hover:bg-[#17171B] border border-[#27272A] rounded-xl py-3.5 px-4 flex items-center justify-between transition">
                <span className="font-semibold text-sm">Create a room</span>
                <span className="text-emerald-400 text-xs font-medium flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-emerald-400 live-dot"/>Session-based · No backend</span>
              </button>
              <div className="grid grid-cols-3 gap-2 text-center">
                {[['₹120 Cr','Purse per team'],['150+','Real players'],['10 teams','Real players only']].map(([a,b])=>(
                  <div key={b} className="bg-[#121215] border border-[#27272A] rounded-xl py-3 px-2"><div className="font-bold text-sm">{a}</div><div className="text-[11px] text-zinc-500 mt-0.5">{b}</div></div>
                ))}
              </div>
            </div>
          </div>
        )}

        {step===2 && (
          <div className="anim-up flex flex-col gap-4 my-auto w-full">
            <div className="flex items-center justify-between">
              <button onClick={()=>setStep(1)} className="flex items-center gap-1 text-sm text-zinc-400 hover:text-white bg-[#121215] border border-[#27272A] rounded-full pl-2 pr-3.5 py-1.5"><I.ChevronLeft size={16}/> Back</button>
              <UserBadge name={name} team={team} />
            </div>
            <div className="text-center mt-2">
              <h2 className="text-[28px] font-extrabold tracking-tight">Pick the auction</h2>
              <p className="text-zinc-400 text-sm mt-1.5">Which auction do you want to play?</p>
            </div>
            <div className="flex flex-col gap-3">
              <button onClick={()=>setFormat('mini')} className={`text-left bg-[#121215] border rounded-2xl p-5 transition ${format==='mini'?'border-[#FACC15] ring-2 ring-[#FACC15]/15':'border-[#27272A] hover:border-zinc-600'}`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="font-bold text-[16px]">Mini Auction 2027</div>
                  <span className="shrink-0 text-[10px] font-bold bg-[#FACC15] text-black px-2 py-1 rounded-full uppercase tracking-wide">Official list</span>
                </div>
                <p className="text-sm text-zinc-400 mt-1.5 leading-relaxed">Teams keep their real retained players. ₹120 Cr purse · Real auction on 16 Dec</p>
                {format==='mini' && <div className="mt-3 flex items-center gap-1.5 text-[#FACC15] text-xs font-semibold"><I.Check size={14}/> Selected</div>}
              </button>
              <button onClick={()=>setFormat('mega')} className={`text-left bg-[#121215] border rounded-2xl p-5 transition ${format==='mega'?'border-[#FACC15] ring-2 ring-[#FACC15]/15':'border-[#27272A] hover:border-zinc-600'}`}>
                <div className="font-bold text-[16px]">Mega Auction</div>
                <p className="text-sm text-zinc-400 mt-1.5 leading-relaxed">Every team starts with no players. ₹120 Cr purse · 450+ players</p>
                {format==='mega' && <div className="mt-3 flex items-center gap-1.5 text-[#FACC15] text-xs font-semibold"><I.Check size={14}/> Selected</div>}
              </button>
              {showMore && <>
                <button onClick={()=>setFormat('t20')} className={`text-left bg-[#121215] border rounded-2xl p-5 transition ${format==='t20'?'border-[#FACC15] ring-2 ring-[#FACC15]/15':'border-[#27272A] hover:border-zinc-600'}`}>
                  <div className="font-bold text-[16px]">T20 Blast Auction</div>
                  <p className="text-sm text-zinc-400 mt-1.5 leading-relaxed">₹90 Cr purse · Faster rounds · 200 players</p>
                </button>
                <button onClick={()=>setFormat('legends')} className={`text-left bg-[#121215] border rounded-2xl p-5 transition ${format==='legends'?'border-[#FACC15] ring-2 ring-[#FACC15]/15':'border-[#27272A] hover:border-zinc-600'}`}>
                  <div className="font-bold text-[16px]">Legends Auction</div>
                  <p className="text-sm text-zinc-400 mt-1.5 leading-relaxed">Retired stars return · ₹120 Cr purse · Fan favourite</p>
                </button>
              </>}
              <button onClick={()=>setShowMore(!showMore)} className="flex items-center justify-center gap-1.5 text-sm text-zinc-400 hover:text-white py-1">
                {showMore ? 'Show fewer options' : 'Show more options'} {showMore ? <I.ChevronUp size={16}/> : <I.ChevronDown size={16}/>}
              </button>
            </div>
            <button onClick={()=>setStep(3)} className="w-full bg-[#FACC15] hover:bg-[#FDE047] text-black font-bold rounded-xl py-3.5 transition mt-1">Continue</button>
            <p className="text-center text-xs text-zinc-500">Next: who can join your room</p>
          </div>
        )}

        {step===3 && (
          <div className="anim-up flex flex-col gap-4 my-auto w-full">
            <div className="flex items-center justify-between gap-2">
              <button onClick={()=>setStep(2)} className="flex items-center gap-1 text-sm text-zinc-400 hover:text-white bg-[#121215] border border-[#27272A] rounded-full pl-2 pr-3.5 py-1.5 shrink-0"><I.ChevronLeft size={16}/> Back</button>
              <UserBadge name={name} team={team} />
            </div>
            <div className="text-center">
              <span className="text-xs text-zinc-500 bg-[#121215] border border-[#27272A] rounded-full px-3 py-1.5 inline-block">Auction: <span className="text-zinc-200 font-semibold">{format==='mini'?'Mini Auction 2027':format==='mega'?'Mega Auction':format==='t20'?'T20 Blast Auction':'Legends Auction'}</span></span>
            </div>
            <div>
              <h3 className="font-bold text-[16px]">Who can join your room?</h3>
              <div className="grid grid-cols-2 gap-3 mt-3">
                <button onClick={()=>setPrivacy('public')} className={`text-left bg-[#121215] border rounded-2xl p-4 transition ${privacy==='public'?'border-[#FACC15] ring-2 ring-[#FACC15]/15':'border-[#27272A] hover:border-zinc-600'}`}>
                  <div className="flex items-center justify-between"><span className="text-[#FACC15]"><I.Globe size={20}/></span>{privacy==='public' && <span className="w-5 h-5 rounded-full bg-[#FACC15] text-black flex items-center justify-center"><I.Check size={12} sw={3}/></span>}</div>
                  <div className="font-bold mt-3">Public</div><p className="text-xs text-zinc-400 mt-1">Anyone can join</p>
                </button>
                <button onClick={()=>setPrivacy('private')} className={`text-left bg-[#121215] border rounded-2xl p-4 transition ${privacy==='private'?'border-[#FACC15] ring-2 ring-[#FACC15]/15':'border-[#27272A] hover:border-zinc-600'}`}>
                  <div className="flex items-center justify-between"><span className="text-[#FACC15]"><I.Lock size={20}/></span>{privacy==='private' && <span className="w-5 h-5 rounded-full bg-[#FACC15] text-black flex items-center justify-center"><I.Check size={12} sw={3}/></span>}</div>
                  <div className="font-bold mt-3">Private</div><p className="text-xs text-zinc-400 mt-1">Only friends with your link</p>
                </button>
              </div>
            </div>
            <div>
              <h3 className="font-bold text-[16px]">How do you want to play?</h3>
              <div className="flex flex-col gap-3 mt-3">
                <button onClick={()=>setPlayMode('join')} className={`text-left bg-[#121215] border rounded-2xl p-4 flex gap-3.5 transition ${playMode==='join'?'border-[#FACC15] ring-2 ring-[#FACC15]/15':'border-[#27272A] hover:border-zinc-600'}`}>
                  <span className={`w-5 h-5 rounded-full border-2 mt-0.5 shrink-0 flex items-center justify-center ${playMode==='join'?'border-[#FACC15]':'border-zinc-600'}`}>{playMode==='join' && <span className="w-2.5 h-2.5 rounded-full bg-[#FACC15]"/>}</span>
                  <span><span className="font-bold block text-[15px]">Join a room that is waiting</span><span className="text-sm text-zinc-400 block mt-0.5">Share your room link with friends to fill slots.</span></span>
                </button>
                <button onClick={()=>setPlayMode('create')} className={`text-left bg-[#121215] border rounded-2xl p-4 flex gap-3.5 transition ${playMode==='create'?'border-[#FACC15] ring-2 ring-[#FACC15]/15':'border-[#27272A] hover:border-zinc-600'}`}>
                  <span className={`w-5 h-5 rounded-full border-2 mt-0.5 shrink-0 flex items-center justify-center ${playMode==='create'?'border-[#FACC15]':'border-zinc-600'}`}>{playMode==='create' && <span className="w-2.5 h-2.5 rounded-full bg-[#FACC15]"/>}</span>
                  <span><span className="font-bold block text-[15px]">Start my own room</span><span className="text-sm text-zinc-400 block mt-0.5">You are the host. Others can join.</span></span>
                </button>
              </div>
            </div>
            {playMode === 'create' && (
              <div className="mt-3">
                <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wide mb-2 block">Room code</label>
                <input
                  value={roomCodeState}
                  onChange={e=>setRoomCodeState(e.target.value.toUpperCase())}
                  maxLength={6}
                  className="w-full bg-[#09090B] border border-[#27272A] rounded-xl px-4 py-3 text-[15px] font-mono text-zinc-200 uppercase focus:border-[#FACC15] focus:ring-2 focus:ring-[#FACC15]/20 transition"
                />
              </div>
            )}
            <button onClick={handleFind} disabled={finding} className="w-full bg-[#FACC15] hover:bg-[#FDE047] disabled:opacity-70 text-black font-bold rounded-xl py-3.5 transition mt-1 flex items-center justify-center gap-2">
              {finding ? <><span className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin"/> Finding a room…</> : (playMode==='create' ? 'Create room' : 'Find a room')}
            </button>
            {!connected && <p className="text-center text-xs text-zinc-500 mt-2">Starting session…</p>}
          </div>
        )}

        {step===4 && (
          <Lobby
            name={joinedName||name||'You'}
            team={teamById(joinedTeamId)||team}
            code={joinedCode||roomCodeState}
            format={format}
            onBack={()=>setStep(3)}
            onStart={()=>{ startAuction(); setStep(5); }}
            showToast={showToast}
          />
        )}
      </div>
      <footer className="text-center text-[11px] text-zinc-600 pb-4 px-4">IPL Mock Auction · Free to play · Not affiliated with the IPL or BCCI</footer>
    </div>
  );
}
