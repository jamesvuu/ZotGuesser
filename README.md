# ZotGuesser

**How well do you really know UC Irvine?**

ZotGuess is a GeoGuessr-inspired web game that challenges players to identify real locations across the UC Irvine campus. Explore campus imagery, place a pin on an interactive map, and earn points based on how close your guess is to the actual location.

Play a five-round Classic game as a guest, try the one-round warm-up, or make an account to compete in a private party.

## Run locally

With Node.js 22.13+ or 24, run `npm ci`, then `npm run dev`. Open `http://localhost:3000`. The first account or game creates a local SQLite database at `.data/zotguesser.sqlite`. Run `npm test` to check the catalog, scoring, account sessions, game progression and party membership. To test the production version, run `npm run build` followed by `npm start`.

The supplied water-tower photo was extended to widescreen for the lobby. Photography licenses and map attribution are in the [asset credits](public/credits.txt).

## Play a private party

1. Open **Parties** and sign in or create a username and password.
2. Select **Create party**. Share the six-digit code or copy the invite link.
3. Friends sign in on the same site, enter the code, and select **Join party**. Invite links fill in the code.
4. Each player selects **Play my five rounds**. The party shares one shuffled set of landmarks. Each player submits their own pins and can resume from **Parties**.
5. Open **Party standings** to compare completed scores. Standings refresh while the page is visible, and **Refresh** updates them immediately.

A party holds up to eight accounts. Players have one attempt per party and seven days to finish. To try both sides locally, open the same development server in two browser profiles and use a different account in each.

## Host with shared storage

Run the Next.js app on a Node.js host with HTTPS so players on different devices can reach the same site and use secure session cookies. A single long-running instance can keep its SQLite file on a persistent volume. For Vercel or multiple instances, point every instance at the same remote libSQL database using the server environment variables below. The app creates its tables when it connects.

| Variable | Value |
| --- | --- |
| `ZOT_DATABASE_URL` | Remote libSQL database URL, or a `file:` URL on a persistent volume |
| `ZOT_DATABASE_AUTH_TOKEN` | Read/write token for the remote database |

Host configuration is illustrated in [.env.example](.env.example).

## ✨ Why I'm Building This

As a UCI student, I wanted to create a fun way for Anteaters to explore campus, discover unfamiliar spots, and compete with friends. Whether you're a freshman learning your way around or a senior who knows every shortcut through Aldrich Park, ZotGuess puts your campus knowledge to the test.

## 🎮 Features

### Campus Exploration

- Real campus photography, with interactive 360° panoramas planned.
- 17 mapped locations with credited, locally hosted photos. Scenes 6–17 use camera coordinates from Wikimedia Commons. The original five use landmark coordinates.
- A draggable photo viewer with zoom and full-frame controls, plus a collapsible campus map with pointer and keyboard pin placement.

### Classic Mode

- Five distinct landmarks in shuffled order. The same guest browser can resume a Classic run for seven days.
- Distance-based scoring, up to 5,000 points per round.
- Round-by-round results and a final score out of 25,000.

### Competitive Play

- Private party codes and shared rounds, with individual progress and a members-only scoreboard.
- Daily challenges and campus-wide leaderboards are planned.

## Implementation

| Layer | Technology |
| --- | --- |
| Frontend | Next.js, React, TypeScript |
| Styling | CSS and self-hosted fonts |
| Campus map | Local rendering of OpenStreetMap data |
| Backend | Next.js Server Actions with server-side scoring |
| Database | SQLite locally or remote libSQL for shared hosting |
| Media | Optimized campus WebPs served by Next.js |
| Testing | Node test runner with isolated databases |

## 🗺️ Roadmap

- [ ] Collect and verify campus locations
- [x] Build landing page and warm-up interface
- [x] Implement warm-up pin placement and distance scoring
- [x] Add five-round sessions and results
- [ ] Deploy playable MVP
- [x] Add accounts and private party standings
- [ ] Capture or license a real 360° campus panorama and add a drag-to-look viewer
- [ ] Add daily challenges and campus-wide leaderboards

## 🤝 Contributing

Have a campus location suggestion or an idea for a new feature? Open an issue. Code contributions can be submitted through feature branches and pull requests.

## ⚠️ Disclaimer

ZotGuess is an independent student project inspired by GeoGuessr. It is not affiliated with or endorsed by UC Irvine or GeoGuessr. Campus images and map data will be used with appropriate permissions and attribution.

## 👨‍💻 Creator

**James Vu** — Software Engineering student at UC Irvine.

Built for Anteaters. Zot Zot Zot!
