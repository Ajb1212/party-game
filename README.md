# Party Gamebox (Next.js prototype)

## Run locally
```bash
npm install
npm run dev
```

Open http://localhost:3000

## Notes
- Mobile-only shell (max width ~ md). Desktop centers the app.
- Routes:
  - `/` Home list
  - `/games/[id]` Details (Imposter uses light orange theme)
  - `/games/[id]/players` Add/reorder players
  - `/games/[id]/setup` Category + settings page
- State is stored in a lightweight React context (in-memory). Easy to swap for backend later.
