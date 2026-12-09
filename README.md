# Philip Jose — Minimalist Angular Portfolio

Minimalist Angular 19 portfolio with standalone components, signals, native control flow (`@if`/`@for`), Tailwind CSS, a left precision scroll ruler, and automated GitHub Pages deployment.

## Deploy the portfolio and AI assistant

The Angular site runs on GitHub Pages; Gemini calls run through a Cloudflare Worker. Before pushing, add these **repository secrets** under GitHub → **Settings → Secrets and variables → Actions**:

- `CLOUDFLARE_API_TOKEN` — Cloudflare API token with Account Workers Scripts Edit permission.
- `CLOUDFLARE_ACCOUNT_ID` — your Cloudflare account ID.
- `GEMINI_API_KEY` — a fresh Gemini Developer API key. Revoke any key previously pasted into source/config files.

The workflow deploys the Worker, stores the Gemini key as an encrypted Worker secret, injects the Worker URL into the Angular production build, and publishes both services. Keep all keys in GitHub/Cloudflare secrets, never in source files. Ensure your Cloudflare account has a `workers.dev` subdomain enabled.

1. Enable GitHub Pages: open **Settings → Pages**, then set **Build and deployment → Source** to **GitHub Actions**.
2. Push changes to `main`. The included `.github/workflows/deploy.yml` deploys the Worker and publishes the portfolio at `https://philip-jose.is-a.dev/`.

The custom domain serves the site from `/`, so `build:gh-pages` uses `--base-href /`. If deploying to a GitHub Pages project URL without a custom domain, use `--base-href /<repository-name>/` instead.

### Connect Lead Capture (Optional)
Open `src/app/data/resume.data.ts` and configure either free static form service so inquiries go straight to `philipjosework@gmail.com`:

- **Formspree:** Paste your endpoint (`https://formspree.io/f/your-id`) into `PROFILE.formEndpoint`.
- **Web3Forms:** Set `PROFILE.formEndpoint` to `https://api.web3forms.com/submit` and paste your free access key into `PROFILE.web3FormsAccessKey`.

If left blank, the form automatically opens a pre-filled `mailto:` draft.

## Local Development

```bash
npm install
npm start
```

Open `http://localhost:4200`.

## Updating Content

Edit `src/app/data/resume.data.ts` to update projects, experience, skills, credentials, or contact details.

## AI Portfolio Assistant (Free-Tier Setup)

The portfolio includes an “Ask AI” chat panel. Its backend is a Cloudflare Worker that sends only the public portfolio data and chat messages to the Gemini Developer API. The Gemini API free tier is separate from a Gemini Pro subscription; check the current [model availability and quotas](https://ai.google.dev/gemini-api/docs/pricing) before deploying.

### Test locally

1. Create `cloudflare-worker/.dev.vars.dev` with your Gemini API key:

   ```text
   GEMINI_API_KEY="your-key-from-google-ai-studio"
   ```

   The `.dev.vars.dev` filename matches the `--env dev` command. It is git-ignored; keep the key out of source files and commits.
2. In one terminal, run the Angular app with `npm start`.
3. In a second terminal:

   ```powershell
   cd cloudflare-worker
   npx wrangler dev --env dev
   ```

   Wrangler runs the Worker locally, usually at `http://127.0.0.1:8787`.
4. Open `http://localhost:4200` and try a suggested question. Development mode automatically uses `http://127.0.0.1:8787/chat`; if Wrangler prints another address, update that local URL in `src/app/app.component.ts`.
5. Production builds do not use the local URL. Set `PROFILE.aiAssistantEndpoint` to your deployed Worker URL before deploying the portfolio. Local requests still call Gemini and use its API quota; they are not offline.

### AI assistant deployment details

The Actions workflow gets the Worker URL from Wrangler and writes it to `public/assistant-config.js` during the production build. You do not need to hard-code the production URL in `src/app/data/resume.data.ts`. The current custom portfolio origin, `https://philip-jose.is-a.dev`, is included in `ALLOWED_ORIGINS` in `cloudflare-worker/wrangler.toml`; add any other custom domain origins there too.

The Worker uses the free-tier `gemini-3.5-flash-lite` model by default. Local development uses `cloudflare-worker/.dev.vars.dev` and `npx wrangler dev --env dev`; that file is git-ignored.

The Worker blocks requests from the EEA, UK, and Switzerland because Google's current [Gemini API terms](https://ai.google.dev/gemini-api/docs/terms) require paid services for API clients available in those regions. The free tier may use prompts and responses to improve Google services and may involve human review; don't send confidential employer information or visitor-sensitive data. Free quotas and terms can change. Before sharing the assistant widely, configure Cloudflare-side rate limiting for the `/chat` route; CORS origin checks alone are not abuse protection.
