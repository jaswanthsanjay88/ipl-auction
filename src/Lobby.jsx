import React, { useState, useEffect, useCallback } from 'react';
import { TEAMS, teamById } from './data.js';
import { I, WhatsAppIcon } from './icons.jsx';
import { TeamLogo } from './logos.jsx';
import { useSession } from './SessionContext.jsx';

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

export default function Lobby({ name, team, code, format, onBack, onStart, showToast }) {
  const { session, room, startAuction, placeBid, passPlayer, buyPlayer, setCurrentPlayer, updateRoom } = useSession();
  const [tab, setTab] = useState('players');
  const [chat, setChat] = useState('');
  const [copied, setCopied] = useState(false);
  const [myTeamId, setMyTeamId] = useState(team.id);
  const [myPurse, setMyPurse] = useState(120);
  const [msgs, setMsgs] = useState([
    {kind:'sys', text:`${name} joined`},
    {kind:'sys', text:`${name} selected ${team.short}`},
    {kind:'sys', text:'Room created — waiting for players'},
  ]);

  const teamsState = (room?.teams?.length ? room.teams : TEAMS.map(t=>({...t, taken:false, name:null, purse:120, squad:[]})));
  const myTeam = teamsState.find(t => t.id === myTeamId);
  const myPurseComputed = myTeam ? myTeam.purse : 120;

  const url = `${window.location.origin}/r/${code}`;
  const copy = async ()=>{ try{ await navigator.clipboard.writeText(url);}catch{} setCopied(true); showToast('Link copied'); setTimeout(()=>setCopied(false),1800); };

  const sendChat = ()=>{
    if(!chat.trim() || !session) return;
    const msg = { t: 'chat', by: session.name || name, text: chat.trim(), at: Date.now() };
    // Optimistic local update so message appears instantly
    setMsgs(prev => [...prev, {kind: msg.t, from: msg.by, text: msg.text, at: msg.at}]);
    const next = { ...room };
    next.activity = next.activity || [];
    next.activity.push(msg);
    updateRoom({ activity: next.activity });
    setChat('');
  };

  // Sync room state from Firebase
  useEffect(() => {
    if (!room) return;
    setMyPurse(myPurseComputed);
    const activity = room.activity || [];
    const latest = activity[activity.length-1];
    if (latest) {
      setMsgs(prev => {
        const already = prev.find(m => m.text===latest.text && m.at===latest.at);
        if (already) return prev;
        return [...prev, {kind: latest.t, from: latest.by || 'System', text: latest.text, at: latest.at}];
      });
    }
  }, [room, name, myPurseComputed]);

  const joinTeam = useCallback((tId) => {
    const t = teamById(tId);
    if (!t) return;
    setMyTeamId(tId);
    // Mark team as taken in room state
    updateRoom({
      teams: (room?.teams || TEAMS.map(tm => ({ ...tm, taken: false, name: null, purse: 120, squad: [] }))).map(tm =>
        tm.id === tId ? { ...tm, taken: true, name, purse: 120, squad: [] } : tm
      ),
      activity: [...(room?.activity || []), { t: 'sys', by: name, text: `${name} joined ${t.short}` }],
    });
    showToast(`You are now playing as ${t.name}`);
  }, [name, room, updateRoom, showToast]);

  const startAuctionHandler = ()=>{
    onStart();
  };

  const takenIds = new Set(teamsState.filter(t=>t.taken).map(t=>t.id));

  return (
    <div className="anim-up flex flex-col gap-4 w-full">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <button onClick={onBack} className="w-9 h-9 rounded-full bg-[#121215] border border-[#27272A] flex items-center justify-center hover:border-zinc-500 shrink-0"><I.ChevronLeft size={18}/></button>
          <div className="min-w-0">
            <div className="font-bold truncate">Room <span className="text-[#FACC15] font-mono">#{code}</span></div>
            <div className="text-[11px] text-zinc-500 truncate">{format==='mini'?'Mini Auction 2027':'Mega Auction'} · {teamsState.filter(t=>t.taken).length}/10 players</div>
          </div>
        </div>
        <button disabled={myTeamId!==team.id} onClick={startAuctionHandler} className={`bg-[#FACC15] hover:bg-[#FDE047] text-black font-bold text-sm rounded-full px-4 py-2.5 flex items-center gap-1.5 shrink-0 shadow-[0_6px_20px_rgba(250,204,21,.2)] transition ${myTeamId!==team.id?'opacity-60 pointer-events-none':''}`}><I.Play size={14}/> Start</button>
      </div>

      <div className="bg-[#121215] border border-[#27272A] rounded-2xl p-4">
        <div className="text-xs font-semibold text-zinc-400 uppercase tracking-wide">Invite friends</div>
        <div className="flex gap-2 mt-2.5">
          <input readOnly value={url} className="flex-1 min-w-0 bg-[#09090B] border border-[#27272A] rounded-xl px-3 py-2.5 text-sm text-zinc-300 truncate" />
          <button onClick={copy} className="bg-[#17171B] border border-[#27272A] hover:border-zinc-500 rounded-xl px-3 flex items-center gap-1.5 text-sm font-medium shrink-0">{copied?<I.Check size={16}/>:<I.Copy size={16}/>} {copied?'Copied':'Copy'}</button>
          <a href={`https://wa.me/?text=${encodeURIComponent('Join my IPL auction room '+code+': '+url)}`} target="_blank" rel="noreferrer" className="w-11 rounded-xl bg-[#22C55E]/15 border border-[#22C55E]/30 text-[#22C55E] flex items-center justify-center shrink-0 hover:bg-[#22C55E]/25"><WhatsAppIcon size={19}/></a>
          <button onClick={()=>showToast('Share link ready — send it to your friends')} className="bg-[#FACC15] hover:bg-[#FDE047] text-black font-bold text-sm rounded-xl px-4 shrink-0">Share</button>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between"><h3 className="font-bold text-[15px]">Teams</h3><span className="text-xs text-zinc-500">Real players only — invite friends to fill slots</span></div>
        <div className="grid grid-cols-5 gap-2.5 mt-3">
          {teamsState.map(t=>{
            const isMe = t.id===myTeamId;
            const taken = t.taken;
            return (
              <div key={t.id} className={`rounded-2xl border p-2.5 flex flex-col items-center gap-1.5 text-center ${isMe?'border-[#FACC15] bg-[#FACC15]/5':taken?'border-[#27272A] bg-[#17171B]/40':'border-[#27272A] bg-[#121215]'}`}>
                <TeamAvatar team={t} size={44} selected={isMe} taken={taken} />
                <div className="text-[11px] font-semibold leading-tight">{t.short}</div>
                <div className={`text-[10px] leading-tight ${taken?'text-emerald-400':'text-zinc-500'}`}>{isMe? name : taken ? (t.name||'Taken') : 'Open'}</div>
                {!taken && !isMe && (
                  <button onClick={()=>joinTeam(t.id)} className="mt-1.5 text-[10px] font-bold text-zinc-300 hover:text-white bg-[#17171B] border border-[#27272A] px-2 py-1 rounded">Join</button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="bg-[#121215] border border-[#27272A] rounded-2xl overflow-hidden flex flex-col" style={{minHeight:280}}>
        <div className="flex border-b border-[#27272A]">
          {[['players',`Players (${teamsState.filter(t=>t.taken).length}/10)`],['chat','Chat'],['settings','Settings']].map(([k,label])=>(
            <button key={k} onClick={()=>setTab(k)} className={`flex-1 py-3 text-sm font-semibold transition ${tab===k?'text-[#FACC15] border-b-2 border-[#FACC15] bg-white/[0.02]':'text-zinc-400 hover:text-white'}`}>{label}</button>
          ))}
        </div>
        <div className="flex-1 p-4 flex flex-col gap-2 overflow-y-auto max-h-[320px]">
          {tab==='players' && msgs.map((m,i)=>(
            <div key={i} className="text-sm anim-up">
              {m.kind==='sys' ? <span className="text-zinc-500">• {m.text}</span> : m.kind==='me' ? <span><span className="font-semibold text-[#FACC15]">{m.from}:</span> <span className="text-zinc-200">{m.text}</span></span> : <span><span className="font-semibold text-zinc-200">{m.from}:</span> <span className="text-zinc-300">{m.text}</span></span>}
            </div>
          ))}
          {tab==='chat' && msgs.map((m,i)=>(
            <div key={i} className={`flex ${m.kind==='me'?'justify-end':'justify-start'}`}>
              <div className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-sm ${m.kind==='me'?'bg-[#FACC15] text-black font-medium': m.kind==='sys'?'bg-transparent text-zinc-500 text-xs w-full text-center':'bg-[#1C1C21] border border-[#27272A]'}`}>{m.kind==='sys'?m.text:<><span className="font-semibold block text-xs opacity-70">{m.from}</span>{m.text}</>}</div>
            </div>
          ))}
          {tab==='settings' && (
            <div className="flex flex-col gap-3 text-sm">
              <div className="flex justify-between bg-[#17171B] border border-[#27272A] rounded-xl px-4 py-3"><span className="text-zinc-400">Your purse</span><span className="font-semibold">₹{myPurseComputed.toFixed(2)} Cr</span></div>
              <div className="flex justify-between bg-[#17171B] border border-[#27272A] rounded-xl px-4 py-3"><span className="text-zinc-400">Bid timer</span><span className="font-semibold">10 seconds</span></div>
              <div className="flex justify-between bg-[#17171B] border border-[#27272A] rounded-xl px-4 py-3"><span className="text-zinc-400">Empty slots</span><span className="font-semibold text-emerald-400">{10 - teamsState.filter(t=>t.taken).length} open</span></div>
              <div className="flex justify-between bg-[#17171B] border border-[#27272A] rounded-xl px-4 py-3"><span className="text-zinc-400">Room privacy</span><span className="font-semibold">Public</span></div>
            </div>
          )}
        </div>
        <div className="border-t border-[#27272A] p-3 flex gap-2">
          <input value={chat} onChange={e=>setChat(e.target.value)} onKeyDown={e=>e.key==='Enter'&&sendChat()} placeholder="Say something…" className="flex-1 bg-[#09090B] border border-[#27272A] rounded-full px-4 py-2.5 text-sm placeholder:text-zinc-600 focus:border-[#FACC15]" />
          <button onClick={sendChat} className="w-10 h-10 rounded-full bg-[#FACC15] text-black flex items-center justify-center shrink-0 hover:bg-[#FDE047]"><I.Send size={17}/></button>
        </div>
      </div>
      <button disabled={myTeamId!==team.id} onClick={startAuctionHandler} className={`w-full bg-[#FACC15] hover:bg-[#FDE047] text-black font-bold rounded-xl py-3.5 flex items-center justify-center gap-2 transition ${myTeamId!==team.id?'opacity-60 pointer-events-none':''}`}><I.Play size={16}/> Start auction</button>
      <p className="text-center text-xs text-zinc-500 -mt-1">{myTeamId===team.id ? 'You are the host. Invite friends to fill empty slots — real players only.' : 'Waiting for host to start the auction…'}</p>
    </div>
  );
}
