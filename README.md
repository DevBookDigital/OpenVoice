# OpenVoice

**Speak freely. Connect openly.**

OpenVoice is a social networking platform built for authentic connection, open dialogue, and community without compromise. No censorship. No shadow bans. Just real conversations.

🌐 **Live at:** [openvoice.club](https://openvoice.club)

## Features (Phase 1)

- 📝 **Posts** — Share text and images (up to 4 per post)
- ❤️ **Engagement** — Like, comment, bookmark, and share
- 👥 **Follow System** — Follow people, build your network
- 🔍 **Explore** — Discover new people and trending posts
- 👤 **Profiles** — Customizable with avatar, bio, location, website
- 🔐 **Auth** — Email/password signup with OTP verification
- 📱 **Mobile Responsive** — Full mobile experience with bottom nav
- 🌙 **Dark Theme** — Custom dark-first design with purple/indigo accent

## Tech Stack

- **Frontend:** React + TypeScript + Tailwind CSS v4 + shadcn/ui
- **Backend:** [Convex](https://convex.dev) (real-time serverless database)
- **Hosting:** GitHub Pages
- **Domain:** GoDaddy DNS → GitHub Pages

## Development

```bash
# Install dependencies
bun install

# Start dev server (syncs Convex functions + starts Vite)
bun run dev

# Build for production
bun run sync:build
```

## Environment Variables

Set these as GitHub repository secrets for deployment:

| Variable | Description |
|----------|-------------|
| `CONVEX_DEPLOY_KEY` | Convex production deploy key |
| `VITE_CONVEX_URL` | Convex production URL |

## Roadmap (Phase 2)

- 💬 Direct messaging
- 📖 Stories
- 👥 Communities/Groups
- 🔥 Trending & discovery
- 📅 Events
- 🔔 Notifications

## License

All rights reserved. © 2026 OpenVoice
