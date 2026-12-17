export { IPL_PLAYERS as PLAYERS, shufflePlayers } from "../shared/data.js";

export const TEAMS = [
  { id: 'CSK', name: 'Chennai Super Kings', short: 'CSK', color: '#FFFF00', bg: '#FFFF00', text: '#000000', initial: 'C' },
  { id: 'MI', name: 'Mumbai Indians', short: 'MI', color: '#004BA0', bg: '#004BA0', text: '#FFFFFF', initial: 'M' },
  { id: 'RCB', name: 'Royal Challengers Bengaluru', short: 'RCB', color: '#C70039', bg: '#C70039', text: '#FFFFFF', initial: 'R' },
  { id: 'RR', name: 'Rajasthan Royals', short: 'RR', color: '#FB9E0D', bg: '#FB9E0D', text: '#000000', initial: 'R' },
  { id: 'DC', name: 'Delhi Capitals', short: 'DC', color: '#000080', bg: '#000080', text: '#FFFFFF', initial: 'D' },
  { id: 'SRH', name: 'Sunrisers Hyderabad', short: 'SRH', color: '#FF8231', bg: '#FF8231', text: '#000000', initial: 'S' },
  { id: 'PBKS', name: 'Punjab Kings', short: 'PBKS', color: '#ED1B24', bg: '#ED1B24', text: '#FFFFFF', initial: 'P' },
  { id: 'KKR', name: 'Kolkata Knight Riders', short: 'KKR', color: '#531647', bg: '#531647', text: '#FFFFFF', initial: 'K' },
  { id: 'LSG', name: 'Lucknow Super Giants', short: 'LSG', color: '#2FB793', bg: '#2FB793', text: '#000000', initial: 'L' },
  { id: 'GT', name: 'Gujarat Titans', short: 'GT', color: '#1A1A1A', bg: '#1A1A1A', text: '#FFFFFF', initial: 'G' },
];

export const teamById = (id) => TEAMS.find(t => t.id === id);

export const ROLE_LABEL = { BAT: 'Batter', WK: 'Wicketkeeper', AR: 'All-rounder', BOWL: 'Bowler' };

export const BOT_NAMES = ['Bot 1', 'Bot 2', 'Bot 3', 'Bot 4', 'Bot 5'];
export const BOT_PERSONAS = ['Aggressive', 'Conservative', 'Balanced'];

export const fmt = (n) => Number(n || 0).toFixed(2);

export const nextBid = (current) => Number((current || 0) + 0.5).toFixed(2);

export const roomCode = () => Math.random().toString(36).substring(2, 8).toUpperCase();

// Parse price string like "₹15 Cr" or "₹16.35 Cr" → number
export const parsePrice = (p) => {
  if (typeof p === 'number') return p;
  if (!p) return 0;
  const m = String(p).match(/[\d.]+/);
  return m ? Number(m[0]) : 0;
};

export const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
