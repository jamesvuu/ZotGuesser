# ZotGuesser

**How well do you really know UC Irvine?**

ZotGuess is a GeoGuessr-inspired web game that challenges players to identify real locations across the UC Irvine campus. Explore campus imagery, place a pin on an interactive map, and earn points based on how close your guess is to the actual location.

The lobby and a one-round Classic warm-up are playable. The warm-up offers two views of one landmark, a campus map, and a distance-based score. Five-round games and competitive modes are on the roadmap.

## Run locally

With Node.js 22.13+ or 24, run `npm ci`, then `npm run dev`. Open `http://localhost:3000`. Run `npm test` for the map and scoring checks. To run the production version, use `npm run build` followed by `npm start`. The warm-up includes its photos, fonts and map and needs no API keys.

The supplied water-tower photo was extended to widescreen for the lobby. Photography licenses and map attribution are in the [asset credits](public/credits.txt).

## ✨ Why I'm Building This

As a UCI student, I wanted to create a fun way for Anteaters to explore campus, discover unfamiliar spots, and compete with friends. Whether you're a freshman learning your way around or a senior who knows every shortcut through Aldrich Park, ZotGuess puts your campus knowledge to the test.

## 🎮 Features

### Campus Exploration

- Real campus photography, with interactive 360° panoramas planned.
- Locations ranging from recognizable landmarks to hidden walkways.
- Interactive campus map with zoom, pan and guess markers.

### Classic Mode

- Five randomly selected locations per game.
- Distance-based scoring, up to 5,000 points per round.
- Round-by-round results and a final score out of 25,000.

### Competitive Play (Planned)

- Daily challenges with the same locations for everyone.
- Leaderboards and personal bests.
- Multiplayer challenges and private rooms.

## 🛠️ Planned Architecture

| Layer | Technology |
| --- | --- |
| Frontend | Next.js, React, TypeScript |
| Styling | Tailwind CSS |
| Campus map | Leaflet with a licensed map tile provider |
| Panorama viewer | Pannellum |
| Backend | Next.js route handlers |
| Database | Supabase / PostgreSQL |
| Image storage | Supabase Storage |
| Hosting | Vercel |
| Testing | Vitest, Playwright |

## 🗺️ Roadmap

- [ ] Collect and verify campus locations
- [x] Build landing page and warm-up interface
- [x] Implement warm-up pin placement and distance scoring
- [ ] Add five-round sessions and results
- [ ] Deploy playable MVP
- [ ] Add panoramas, accounts and daily challenges
- [ ] Introduce leaderboards and multiplayer

## 🤝 Contributing

Have a campus location suggestion or an idea for a new feature? Open an issue. Code contributions can be submitted through feature branches and pull requests.

## ⚠️ Disclaimer

ZotGuess is an independent student project inspired by GeoGuessr. It is not affiliated with or endorsed by UC Irvine or GeoGuessr. Campus images and map data will be used with appropriate permissions and attribution.

## 👨‍💻 Creator

**James Vu** — Software Engineering student at UC Irvine.

Built for Anteaters. Zot Zot Zot!
