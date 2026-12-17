# IPL Auction — Real-Time Multiplayer Auction

A live, session-based IPL player auction where **10 real users** each own a team and bid against each other in real time over WebSocket.

No database. Rooms live purely in **server memory** — create a room, share the 6-character code, and start bidding. Rooms are cleaned up when empty or when the server restarts.

## Features

- 🏏 **10 IPL teams** — CSK, MI, RCB, KKR, RR, SRH, DC, PBKS, LSG, GT with 150+ real IPL players
- 🔌 **Real-time WebSocket bidding** — Socket.io keeps purse, timer, price, and squad synced across all 10 clients
- 💰 **Real auction purse logic** — bid commits your purse immediately; when you're outbid, your previous committed amount is refunded back to your purse
- 🔐 **Session-based rooms** — 6-character room codes; create, share, join. No accounts, no database
- ⏱️ **20-second bid timer** — per-player countdown with auto-skip
- 👑 **Host controls** — room host starts, pauses, and ends the auction
- 📱 **Responsive React frontend** — Vite + React, works on desktop and mobile

## Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | React 19 + Vite |
| Real-time | Socket.io / socket.io-client |
| Backend | Express.js (Node.js) |
| State | In-memory `Map<code, Room>` (no database) |
| Styling | Plain CSS |

## Architecture

```
┌─────────────┐      WebSocket (Socket.io)      ┌──────────────────┐
│  Frontend   │ ◄──────────────────────────────► │  Backend         │
│  Vite + React│  :5173                          │  Express + Socket│
└─────────────┘  (create/join, bid, purse sync)  │  :5000 (in-memory)│
                                                  └──────────────────┘
```

### Backend (`server/index.js`)
- Express + Socket.io server holding room state in memory (`Map<code, Room>`).
- **Real auction purse logic:** when you bid, your committed purse is deducted immediately. When you're outbid, your previous committed amount is **refunded** back to your purse — exactly like a real auction.
- Server-authoritative bidding: validates price, purse, and prevents double-bidding.
- Rooms created via `create_room`, joined via `join_room` with a 6-char code.
- Host starts/ends/pauses the auction; 20-second bid timer per player.
- `disconnect` cleans up the team and deletes empty rooms.

### Frontend (`src/`)
- `App.jsx` — socket-based create/join flow with room code input and connection status.
- `Lobby.jsx` — real team grid; players join empty teams via socket, host starts the auction, shareable invite link.
- `AuctionRoom.jsx` — all state (purse, timer, current price, bids, squad, activity) synced from the server via WebSocket.
- `SocketContext.jsx` — shared socket.io-client instance.

## Getting Started

### Prerequisites
- Node.js 18+

### 1. Start the backend
```bash
cd ipl-auction/server
npm install
npm start          # listens on :5000
```

### 2. Start the frontend
```bash
cd ipl-auction
npm install
npm run dev        # Vite dev server on :5173
```

### 3. Play
1. Open `http://localhost:5173`.
2. **Create** a room (pick your team + name) → get a 6-character room code.
3. **Share** the code with 9 friends (10 teams total).
4. Each friend **joins** the same room code and picks a remaining team.
5. Host clicks **Start Auction**.
6. Bid live — purse commits on every bid and refunds when outbid.

## Project Structure

```
ipl-auction/
├── README.md
├── index.html
├── vite.config.js
├── package.json
├── public/
│   ├── favicon.svg
│   └── icons.svg
├── src/
│   ├── main.jsx
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   ├── data.js
│   ├── icons.jsx
│   ├── SocketContext.jsx
│   ├── Lobby.jsx
│   └── AuctionRoom.jsx
├── shared/
│   └── data.js          # TEAMS + PLAYERS (shared by client & server)
├── server/
│   ├── index.js         # Express + Socket.io auction engine
│   └── package.json
└── dist/                # Vite build output
```

## Contributing

Pull requests are welcome! For major changes, please open an issue first to discuss what you'd like to change.

1. Fork the repo
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

MIT