import React from 'react';

// Inline SVG logos for each IPL team (no external image dependency)
export const TeamLogo = ({ team, size=56 }) => {
  const logos = {
    CSK: (
      <svg width={size} height={size} viewBox="0 0 100 100" fill="none">
        <circle cx="50" cy="50" r="48" fill="#FFFF00" stroke="#000000" strokeWidth="2"/>
        <path d="M30 50 Q50 20 70 50 Q50 80 30 50" fill="none" stroke="#000000" strokeWidth="4" strokeLinecap="round"/>
        <text x="50" y="55" fontFamily="Arial, sans-serif" fontSize="24" fontWeight="bold" fill="#000000" textAnchor="middle">CSK</text>
      </svg>
    ),
    MI: (
      <svg width={size} height={size} viewBox="0 0 100 100" fill="none">
        <circle cx="50" cy="50" r="48" fill="#004BA0" stroke="#FFFFFF" strokeWidth="2"/>
        <path d="M35 50 L50 30 L65 50 L50 70 Z" fill="none" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"/>
        <text x="50" y="58" fontFamily="Arial, sans-serif" fontSize="20" fontWeight="bold" fill="#FFFFFF" textAnchor="middle">MI</text>
      </svg>
    ),
    RCB: (
      <svg width={size} height={size} viewBox="0 0 100 100" fill="none">
        <circle cx="50" cy="50" r="48" fill="#C70039" stroke="#FFFFFF" strokeWidth="2"/>
        <path d="M30 50 Q50 25 70 50 Q50 75 30 50" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round"/>
        <text x="50" y="58" fontFamily="Arial, sans-serif" fontSize="20" fontWeight="bold" fill="#FFFFFF" textAnchor="middle">RCB</text>
      </svg>
    ),
    RR: (
      <svg width={size} height={size} viewBox="0 0 100 100" fill="none">
        <circle cx="50" cy="50" r="48" fill="#FB9E0D" stroke="#000000" strokeWidth="2"/>
        <path d="M40 30 L50 50 L40 70 L60 70 L50 50 L60 30 Z" fill="none" stroke="#000000" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
        <text x="50" y="58" fontFamily="Arial, sans-serif" fontSize="20" fontWeight="bold" fill="#000000" textAnchor="middle">RR</text>
      </svg>
    ),
    DC: (
      <svg width={size} height={size} viewBox="0 0 100 100" fill="none">
        <circle cx="50" cy="50" r="48" fill="#000080" stroke="#FFFFFF" strokeWidth="2"/>
        <path d="M30 30 L70 30 L70 70 L30 70 Z" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round"/>
        <text x="50" y="58" fontFamily="Arial, sans-serif" fontSize="20" fontWeight="bold" fill="#FFFFFF" textAnchor="middle">DC</text>
      </svg>
    ),
    SRH: (
      <svg width={size} height={size} viewBox="0 0 100 100" fill="none">
        <circle cx="50" cy="50" r="48" fill="#FF8231" stroke="#000000" strokeWidth="2"/>
        <path d="M30 50 Q50 30 70 50 Q50 70 30 50" fill="none" stroke="#000000" strokeWidth="4" strokeLinecap="round"/>
        <text x="50" y="58" fontFamily="Arial, sans-serif" fontSize="18" fontWeight="bold" fill="#000000" textAnchor="middle">SRH</text>
      </svg>
    ),
    PBKS: (
      <svg width={size} height={size} viewBox="0 0 100 100" fill="none">
        <circle cx="50" cy="50" r="48" fill="#ED1B24" stroke="#FFFFFF" strokeWidth="2"/>
        <path d="M35 50 L50 35 L65 50 L50 65 Z" fill="none" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"/>
        <text x="50" y="60" fontFamily="Arial, sans-serif" fontSize="16" fontWeight="bold" fill="#FFFFFF" textAnchor="middle">PBKS</text>
      </svg>
    ),
    KKR: (
      <svg width={size} height={size} viewBox="0 0 100 100" fill="none">
        <circle cx="50" cy="50" r="48" fill="#531647" stroke="#FFFFFF" strokeWidth="2"/>
        <path d="M30 50 Q50 20 70 50 Q50 80 30 50" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round"/>
        <text x="50" y="58" fontFamily="Arial, sans-serif" fontSize="20" fontWeight="bold" fill="#FFFFFF" textAnchor="middle">KKR</text>
      </svg>
    ),
    LSG: (
      <svg width={size} height={size} viewBox="0 0 100 100" fill="none">
        <circle cx="50" cy="50" r="48" fill="#2FB793" stroke="#000000" strokeWidth="2"/>
        <path d="M40 40 L60 40 L60 60 L40 60 Z" fill="none" stroke="#000000" strokeWidth="4" strokeLinecap="round"/>
        <text x="50" y="58" fontFamily="Arial, sans-serif" fontSize="18" fontWeight="bold" fill="#000000" textAnchor="middle">LSG</text>
      </svg>
    ),
    GT: (
      <svg width={size} height={size} viewBox="0 0 100 100" fill="none">
        <circle cx="50" cy="50" r="48" fill="#1A1A1A" stroke="#FFFFFF" strokeWidth="2"/>
        <path d="M30 30 L70 30 L50 70 Z" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
        <text x="50" y="58" fontFamily="Arial, sans-serif" fontSize="20" fontWeight="bold" fill="#FFFFFF" textAnchor="middle">GT</text>
      </svg>
    ),
  };

  const Logo = logos[team.id];
  return (
    <div className="relative shrink-0" style={{width:size,height:size}}>
      <div className="w-full h-full rounded-full flex items-center justify-center border-2 transition-all"
        style={{ background: team.bg, color: team.text, borderColor: team.color, boxShadow: '0 0 0 3px rgba(250,204,21,.25)' }}>
        {Logo}
      </div>
    </div>
  );
};
