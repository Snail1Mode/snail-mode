# 🐌 SNAIL MODE

**The slowest racer. The biggest mission.**

SNAIL MODE is a free community challenge. Each participating browser can contribute one virtual centimeter per UTC day.

## Website

https://snail1mode.github.io/snail-mode/

The public GitHub Pages frontend uses the existing shared backend at https://snail-mode-million.rustyokapi32.chatgpt.site. Both frontends show the same community count.

## Official Solana token

- Name: SNAIL MODE
- Symbol: SNAILMODE
- Fixed supply: 1,000,000,000
- Mint: AYuH5URb17ep7wfSx92tUmujZ3N11pE85WQnYvwjpump
- [On-chain token details](https://solscan.io/token/AYuH5URb17ep7wfSx92tUmujZ3N11pE85WQnYvwjpump)

The challenge is independent of trading and requires no token, purchase or wallet.

## Challenges

- Challenge 1: one million virtual centimeters.
- Challenge 2: Mountain Race, one million additional virtual centimeters. It unlocks automatically when the first challenge is complete. The original achievement remains recorded.

The site is bilingual (English/Arabic), has a shared recorded counter and unlockable milestones. Participation does not require a wallet or purchase. The counts are recorded virtual contributions, not verified individual people, physical distance or token trades. The challenge is independent of trading and does not promise financial returns.

## Development

Node.js 24 or later is required. No third-party runtime packages are needed for the local preview.

```sh
npm test
npm run dev
```

The preview starts on port 5173 and uses an isolated in-memory SQLite database. It does not modify the public counter. The source is a Worker ES module with a D1 database binding named DB. The SQL migrations are applied in numerical order. Production hosting requires a compatible Worker runtime and a bound database; GitHub Pages alone cannot run this backend. The existing Worker deployment stores the shared counter; index.html is the current GitHub Pages frontend.

## Source layout

- index.html — current GitHub Pages frontend (self-contained)
- worker/page.html — bilingual site, interaction and milestone displays
- worker/server-template.js — backend API, consent-free daily browser contribution and caps
- worker/hero.jpg — project artwork
- worker/index.js — bundled Worker output
- drizzle/ — ordered database schema migrations
- scripts/ — deterministic build, local preview and automated tests

This source package does not include any production database contents, access tokens, environment secrets, private repository IDs or wallet credentials.

## Change log

- 1.0.0 — initial million-centimeter challenge, bilingual layout, saved counter, milestones.
- 1.1.0 — automatic Mountain Race unlock after 1,000,000 cm; first challenge retained, daily limit preserved across the transition.

- 1.2.0 — GitHub Pages frontend, community links, and verified token launch information.
