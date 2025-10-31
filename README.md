## PyDantic Quest

> Created by **chandan_ai_labs**

An immersive, gamified learning experience that helps your LinkedIn and X audience master modern Pydantic models. Built with Next.js App Router, Tailwind CSS v4, Framer Motion animations, and an optional DeepSeek-powered mentor API.

### Features

- Animated quest board with XP, level progression, and streak tracking
- Battle-tested lesson data covering BaseModel, validation, serialization, and configuration
- Production-ready `/api/coach` endpoint that calls DeepSeek (via OpenRouter) for mentor feedback
- One-click share triggers for LinkedIn and X to promote your learning drop
- Aurora-inspired gradient visuals tailored for livestream overlays and microsites

### Prerequisites

- Node.js 18.18+ or 20+
- npm (bundled with Node.js) or your preferred package manager
- An OpenRouter account and API key (only required for the mentor endpoint)

### Local Development

1. Install dependencies:

	```bash
	npm install
	```

2. Copy the environment template and add your OpenRouter credentials:

	```bash
	cp .env.example .env.local
	```

		Fill in `OPENROUTER_API_KEY`. Update `NEXT_PUBLIC_APP_BASE_URL` if you have a deployed URL.

3. Start the dev server:

	```bash
	npm run dev
	```

	The quest loads at [http://localhost:3000](http://localhost:3000).

### Quality Gates

- `npm run lint` — Ensure the code meets the enforced ESLint rules.
- `npm run build` — Compile production artifacts and validate the API routes.
- `npm run start` — Launch the production build locally (after running `build`).

### Deployment Checklist

- Provide `OPENROUTER_API_KEY` (and optionally `NEXT_PUBLIC_APP_BASE_URL`) in the hosting provider's environment variables.
- Configure your preferred Node.js runtime (fits Vercel, Netlify, Render, or Dockerized hosting).
- Enable HTTPS on the final domain so shared links align with your configured base URL.

### Content Remix Ideas

- Export each quest stage into carousel slides for LinkedIn.
- Embed the quest in livestreams and let the mentor endpoint handle live Q&A.
- Swap the stage data in `src/lib/quest-stages.ts` to spin up themed quests for other Python or data topics.

### License

MIT — ship it, remix it, educate with it.
