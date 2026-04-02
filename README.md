# Enterprise Strategic Partner Intelligence

Real-time partner ecosystem intelligence — tracking how NVIDIA, Google, and Anthropic shape AI transformation in critical industries.

## Deploy to Vercel

### 1. Clone/copy this project to a machine with internet access

```bash
git clone git@github.com:shissamalam/partner-intel-dashboard.git
cd partner-intel-dashboard
```

### 2. Install dependencies

```bash
npm install
```

### 3. Install Vercel CLI (if needed)

```bash
npm i -g vercel
```

### 4. Login to Vercel

```bash
vercel login
```

### 5. Set environment variables

```bash
vercel env add NEWS_API_KEY      # paste your NewsAPI.org key
vercel env add ANTHROPIC_API_KEY  # paste your Anthropic API key
```

### 6. Deploy

```bash
vercel --prod
```

### Local Development

```bash
cp .env.example .env.local
# Fill in your API keys in .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Architecture

- **Next.js 14** App Router with server-side API routes
- **NewsAPI.org** for live partner news (15-min cache, mock fallback)
- **Anthropic Claude** for causal link analysis (streamed SSE)
- **Tailwind CSS** dark theme with partner accent colors
- All API keys server-side only — never exposed to the client
