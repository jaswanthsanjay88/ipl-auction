const IPL_PLAYERS = [
  {
    id: 1,
    name: "Virat Kohli",
    team: "Royal Challengers Bengaluru",
    role: "Batter",
    battingStyle: "Right-hand batsman",
    bowlingStyle: "Right-arm medium",
    price: "₹15 Cr",
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9c/Virat_Kohli_%28cropped%29.jpg/220px-Virat_Kohli_%28cropped%29.jpg",
    career: {
      matches: 252,
      runs: 8004,
      highestScore: "113*",
      average: 38.66,
      strikeRate: 131.97,
      fifties: 55,
      hundreds: 8,
      wickets: 0,
      bestBowling: "—",
      records: [
        "Most runs in IPL history (8004+)",
        "Only player with 8 IPL centuries",
        "Most Player of the Match awards",
        "Orange Cap winner multiple times"
      ]
    }
  },
  {
    id: 2,
    name: "MS Dhoni",
    team: "Chennai Super Kings",
    role: "Wicketkeeper-Batter",
    battingStyle: "Right-hand batsman",
    bowlingStyle: "Right-arm medium",
    price: "₹4 Cr",
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/69/M._S._Dhoni_%28cropped%29.jpg/220px-M._S._Dhoni_%28cropped%29.jpg",
    career: {
      matches: 264,
      runs: 5243,
      highestScore: "84*",
      average: 39.12,
      strikeRate: 137.53,
      fifties: 24,
      hundreds: 0,
      wickets: 0,
      bestBowling: "—",
      records: [
        "Most IPL wins as captain (5 titles)",
        "Most dismissals by IPL wicketkeeper",
        "Best finisher in IPL history",
        "Most matches played for CSK"
      ]
    }
  },
  {
    id: 3,
    name: "Rohit Sharma",
    team: "Mumbai Indians",
    role: "Batter",
    battingStyle: "Right-hand batsman",
    bowlingStyle: "Right-arm offbreak",
    price: "₹16.3 Cr",
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/47/Rohit_Sharma_%28cropped%29.jpg/220px-Rohit_Sharma_%28cropped%29.jpg",
    career: {
      matches: 257,
      runs: 6628,
      highestScore: "109*",
      average: 29.72,
      strikeRate: 131.14,
      fifties: 43,
      hundreds: 1,
      wickets: 15,
      bestBowling: "3/25",
      records: [
        "5 IPL titles as captain (most)",
        "Most runs for Mumbai Indians",
        "Most IPL fifties by an Indian",
        "Highest individual score: 109*"
      ]
    }
  },
  {
    id: 4,
    name: "Jasprit Bumrah",
    team: "Mumbai Indians",
    role: "Bowler",
    battingStyle: "Right-hand batsman",
    bowlingStyle: "Right-arm fast",
    price: "₹12 Cr",
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5f/Jasprit_Bumrah_%28cropped%29.jpg/220px-Jasprit_Bumrah_%28cropped%29.jpg",
    career: {
      matches: 133,
      runs: 74,
      highestScore: "11*",
      average: 4.11,
      strikeRate: 100.00,
      fifties: 0,
      hundreds: 0,
      wickets: 165,
      bestBowling: "5/10",
      records: [
        "Most wickets by Indian pacer in IPL",
        "Best IPL bowling figures: 5/10",
        "Purple Cap winner",
        "Death over specialist"
      ]
    }
  },
  {
    id: 5,
    name: "Ravindra Jadeja",
    team: "Chennai Super Kings",
    role: "All-rounder",
    battingStyle: "Left-hand batsman",
    bowlingStyle: "Slow left-arm orthodox",
    price: "₹16 Cr",
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/71/Ravindra_Jadeja_%28cropped%29.jpg/220px-Ravindra_Jadeja_%28cropped%29.jpg",
    career: {
      matches: 240,
      runs: 2960,
      highestScore: "61*",
      average: 26.24,
      strikeRate: 130.36,
      fifties: 12,
      hundreds: 0,
      wickets: 160,
      bestBowling: "5/16",
      records: [
        "Best IPL fielder (most catches)",
        "Only all-rounder with 2000+ runs & 150+ wickets",
        "Purple Cap winner 2023",
        "CSK key all-rounder"
      ]
    }
  },
  {
    id: 6,
    name: "Suryakumar Yadav",
    team: "Mumbai Indians",
    role: "Batter",
    battingStyle: "Right-hand batsman",
    bowlingStyle: "Right-arm legbreak",
    price: "₹16.35 Cr",
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/68/Suryakumar_Yadav_%28cropped%29.jpg/220px-Suryakumar_Yadav_%28cropped%29.jpg",
    career: {
      matches: 154,
      runs: 3451,
      highestScore: "111*",
      average: 32.27,
      strikeRate: 145.89,
      fifties: 25,
      hundreds: 4,
      wickets: 3,
      bestBowling: "1/15",
      records: [
        "Highest strike rate in IPL (min. 1000 runs)",
        "Most IPL centuries by MI batter",
        "ICC T20I Player of the Year",
        "360-degree player"
      ]
    }
  },
  {
    id: 7,
    name: "Hardik Pandya",
    team: "Mumbai Indians",
    role: "All-rounder",
    battingStyle: "Right-hand batsman",
    bowlingStyle: "Right-arm fast-medium",
    price: "₹16.35 Cr",
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1c/Hardik_Pandya_%28cropped%29.jpg/220px-Hardik_Pandya_%28cropped%29.jpg",
    career: {
      matches: 143,
      runs: 2420,
      highestScore: "91*",
      average: 29.27,
      strikeRate: 150.42,
      fifties: 11,
      hundreds: 0,
      wickets: 58,
      bestBowling: "4/26",
      records: [
        "GT captain - IPL 2022 champion debut season",
        "Most expensive all-rounder in IPL history",
        "Finisher with 150+ strike rate",
        "Gujarat Titans title winner"
      ]
    }
  },
  {
    id: 8,
    name: "Rishabh Pant",
    team: "Delhi Capitals",
    role: "Wicketkeeper-Batter",
    battingStyle: "Left-hand batsman",
    bowlingStyle: "Right-arm offbreak",
    price: "₹27 Cr",
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4a/Rishabh_Pant_%28cropped%29.jpg/220px-Rishabh_Pant_%28cropped%29.jpg",
    career: {
      matches: 111,
      runs: 3284,
      highestScore: "128*",
      average: 35.39,
      strikeRate: 148.67,
      fifties: 18,
      hundreds: 1,
      wickets: 0,
      bestBowling: "—",
      records: [
        "Most expensive IPL player ever (₹27 Cr)",
        "Highest IPL score by wicketkeeper: 128*",
        "DC captain - led to IPL 2025 final",
        "Most destructive left-handed batter"
      ]
    }
  },
  {
    id: 9,
    name: "Shubman Gill",
    team: "Gujarat Titans",
    role: "Batter",
    battingStyle: "Right-hand batsman",
    bowlingStyle: "Right-arm offbreak",
    price: "₹8 Cr",
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8c/Shubman_Gill_%28cropped%29.jpg/220px-Shubman_Gill_%28cropped%29.jpg",
    career: {
      matches: 98,
      runs: 3012,
      highestScore: "101",
      average: 37.65,
      strikeRate: 139.78,
      fifties: 20,
      hundreds: 4,
      wickets: 0,
      bestBowling: "—",
      records: [
        "Orange Cap winner IPL 2023",
        "Youngest IPL centurion",
        "GT captain",
        "Most consistent opener"
      ]
    }
  },
  {
    id: 10,
    name: "KL Rahul",
    team: "Delhi Capitals",
    role: "Wicketkeeper-Batter",
    battingStyle: "Right-hand batsman",
    bowlingStyle: "Right-arm offbreak",
    price: "₹14 Cr",
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/71/KL_Rahul_%28cropped%29.jpg/220px-KL_Rahul_%28cropped%29.jpg",
    career: {
      matches: 134,
      runs: 4683,
      highestScore: "132*",
      average: 45.61,
      strikeRate: 135.83,
      fifties: 41,
      hundreds: 4,
      wickets: 0,
      bestBowling: "—",
      records: [
        "Highest IPL average (min. 2000 runs)",
        "Most IPL centuries as opener",
        "PBKS & LSG captain",
        "Most consistent IPL batter"
      ]
    }
  },
  {
    id: 11,
    name: "Rashid Khan",
    team: "Gujarat Titans",
    role: "Bowler",
    battingStyle: "Right-hand batsman",
    bowlingStyle: "Right-arm legbreak googly",
    price: "₹15 Cr",
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0c/Rashid_Khan_%28cropped%29.jpg/220px-Rashid_Khan_%28cropped%29.jpg",
    career: {
      matches: 121,
      runs: 138,
      highestScore: "34*",
      average: 8.62,
      strikeRate: 121.05,
      fifties: 0,
      hundreds: 0,
      wickets: 157,
      bestBowling: "4/24",
      records: [
        "Most wickets by overseas spinner in IPL",
        "Best economy rate in IPL history",
        "GT title winner 2022",
        "Afghanistan spin wizard"
      ]
    }
  },
  {
    id: 12,
    name: "Trent Boult",
    team: "Rajasthan Royals",
    role: "Bowler",
    battingStyle: "Right-hand batsman",
    bowlingStyle: "Left-arm fast",
    price: "₹8 Cr",
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/Trent_Boult_%28cropped%29.jpg/220px-Trent_Boult_%28cropped%29.jpg",
    career: {
      matches: 103,
      runs: 71,
      highestScore: "15*",
      average: 5.07,
      strikeRate: 100.00,
      fifties: 0,
      hundreds: 0,
      wickets: 121,
      bestBowling: "4/18",
      records: [
        "Best IPL powerplay bowler",
        "Most wickets in IPL finals",
        "RR title runner-up 2022",
        "New Zealand pace spearhead"
      ]
    }
  },
  {
    id: 13,
    name: "Yuzvendra Chahal",
    team: "Rajasthan Royals",
    role: "Bowler",
    battingStyle: "Right-hand batsman",
    bowlingStyle: "Right-arm legbreak",
    price: "₹18 Cr",
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/65/Yuzvendra_Chahal_%28cropped%29.jpg/220px-Yuzvendra_Chahal_%28cropped%29.jpg",
    career: {
      matches: 160,
      runs: 43,
      highestScore: "11*",
      average: 5.37,
      strikeRate: 100.00,
      fifties: 0,
      hundreds: 0,
      wickets: 205,
      bestBowling: "5/40",
      records: [
        "Most wickets in IPL history (205+)",
        "Purple Cap winner multiple times",
        "Most 4-wicket hauls in IPL",
        "RR spin spearhead"
      ]
    }
  },
  {
    id: 14,
    name: "David Warner",
    team: "Delhi Capitals",
    role: "Batter",
    battingStyle: "Left-hand batsman",
    bowlingStyle: "Right-arm legbreak",
    price: "₹6.25 Cr",
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5f/David_Warner_%28cropped%29.jpg/220px-David_Warner_%28cropped%29.jpg",
    career: {
      matches: 184,
      runs: 6565,
      highestScore: "126*",
      average: 40.52,
      strikeRate: 140.59,
      fifties: 61,
      hundreds: 4,
      wickets: 4,
      bestBowling: "1/18",
      records: [
        "3 Orange Caps (most in IPL)",
        "SRH title winner 2016",
        "Most IPL runs by overseas player",
        "Most IPL fifties (61+)"
      ]
    }
  },
  {
    id: 15,
    name: "Ben Stokes",
    team: "Chennai Super Kings",
    role: "All-rounder",
    battingStyle: "Left-hand batsman",
    bowlingStyle: "Right-arm fast-medium",
    price: "₹16.25 Cr",
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3a/Ben_Stokes_%28cropped%29.jpg/220px-Ben_Stokes_%28cropped%29.jpg",
    career: {
      matches: 43,
      runs: 950,
      highestScore: "107*",
      average: 25.67,
      strikeRate: 141.24,
      fifties: 4,
      hundreds: 1,
      wickets: 29,
      bestBowling: "3/15",
      records: [
        "Most expensive overseas player ever",
        "CSK title winner 2023",
        "England Test captain",
        "Match-winning all-rounder"
      ]
    }
  },
  {
    id: 16,
    name: "Kuldeep Yadav",
    team: "Delhi Capitals",
    role: "Bowler",
    battingStyle: "Left-hand batsman",
    bowlingStyle: "Slow left-arm wrist-spin",
    price: "₹13.25 Cr",
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Kuldeep_Yadav_%28cropped%29.jpg/220px-Kuldeep_Yadav_%28cropped%29.jpg",
    career: {
      matches: 107,
      runs: 105,
      highestScore: "15*",
      average: 6.56,
      strikeRate: 100.00,
      fifties: 0,
      hundreds: 0,
      wickets: 110,
      bestBowling: "5/42",
      records: [
        "Only IPL hat-trick by left-arm wrist-spinner",
        "DC spin spearhead",
        "Most IPL wickets by chinaman bowler",
        "5/42 best figures"
      ]
    }
  },
  {
    id: 17,
    name: "Mohammed Shami",
    team: "Gujarat Titans",
    role: "Bowler",
    battingStyle: "Right-hand batsman",
    bowlingStyle: "Right-arm fast",
    price: "₹10 Cr",
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8e/Mohammed_Shami_%28cropped%29.jpg/220px-Mohammed_Shami_%28cropped%29.jpg",
    career: {
      matches: 117,
      runs: 96,
      highestScore: "14*",
      average: 6.00,
      strikeRate: 100.00,
      fifties: 0,
      hundreds: 0,
      wickets: 127,
      bestBowling: "4/11",
      records: [
        "Purple Cap winner IPL 2023",
        "Most IPL wickets in a season (28)",
        "GT title runner-up 2023",
        "India's premier fast bowler"
      ]
    }
  },
  {
    id: 18,
    name: "Sanju Samson",
    team: "Rajasthan Royals",
    role: "Wicketkeeper-Batter",
    battingStyle: "Right-hand batsman",
    bowlingStyle: "Right-arm offbreak",
    price: "₹14 Cr",
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1e/Sanju_Samson_%28cropped%29.jpg/220px-Sanju_Samson_%28cropped%29.jpg",
    career: {
      matches: 161,
      runs: 4580,
      highestScore: "119",
      average: 31.15,
      strikeRate: 139.09,
      fifties: 28,
      hundreds: 2,
      wickets: 0,
      bestBowling: "—",
      records: [
        "RR captain",
        "Most IPL runs for Rajasthan Royals",
        "Highest RR score: 119",
        "Most consistent keeper-batter"
      ]
    }
  },
  {
    id: 19,
    name: "Faf du Plessis",
    team: "Royal Challengers Bengaluru",
    role: "Batter",
    battingStyle: "Right-hand batsman",
    bowlingStyle: "Right-arm legbreak",
    price: "₹7 Cr",
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3b/Faf_du_Plessis_%28cropped%29.jpg/220px-Faf_du_Plessis_%28cropped%29.jpg",
    career: {
      matches: 138,
      runs: 4798,
      highestScore: "118*",
      average: 39.81,
      strikeRate: 136.18,
      fifties: 37,
      hundreds: 1,
      wickets: 0,
      bestBowling: "—",
      records: [
        "RCB captain",
        "Most IPL runs for RCB",
        "CSK title winner 2018",
        "Consistent opener"
      ]
    }
  },
  {
    id: 20,
    name: "Pat Cummins",
    team: "Sunrisers Hyderabad",
    role: "Bowler",
    battingStyle: "Right-hand batsman",
    bowlingStyle: "Right-arm fast",
    price: "₹20.5 Cr",
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/2b/Pat_Cummins_%28cropped%29.jpg/220px-Pat_Cummins_%28cropped%29.jpg",
    career: {
      matches: 52,
      runs: 161,
      highestScore: "66*",
      average: 8.05,
      strikeRate: 150.46,
      fifties: 1,
      hundreds: 0,
      wickets: 65,
      bestBowling: "4/34",
      records: [
        "Most expensive IPL player ever (₹20.5 Cr)",
        "SRH captain - IPL 2024 champion",
        "Australia Test captain",
        "World Cup winning captain"
      ]
    }
  }
];

// Shuffle players randomly (Fisher-Yates)
function shufflePlayers(players) {
  const shuffled = [...players];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export { IPL_PLAYERS, shufflePlayers };
