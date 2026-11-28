# Philip Jose — Minimalist Angular Portfolio

Minimalist Angular 19 portfolio with standalone components, signals, native control flow (`@if`/`@for`), Tailwind CSS, a left precision scroll ruler, and automated GitHub Pages deployment.

## Deploy to GitHub Pages (3 Steps)

### 1. Push to your GitHub repository
Extract this folder, open a terminal inside it, and push to your `portfolio` repository:

```bash
git init
git add .
git commit -m "Initial minimalist Angular portfolio"
git branch -M main
git remote add origin https://github.com/philipjosework-source/portfolio.git
git push -u origin main
```

*(If your repository name is different from `portfolio`, update `--base-href /portfolio/` in `package.json` under `build:gh-pages` to match `/<your-repo-name>/`, or `/` if deploying to `<username>.github.io`.)*

### 2. Enable GitHub Pages via GitHub Actions
1. Open your repository on GitHub → **Settings** → **Pages**.
2. Under **Build and deployment → Source**, select **GitHub Actions**.
3. The included `.github/workflows/deploy.yml` runs automatically on every push to `main` and publishes to `https://philipjosework-source.github.io/portfolio/`.

### 3. Connect Lead Capture (Optional, 2 Minutes)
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
