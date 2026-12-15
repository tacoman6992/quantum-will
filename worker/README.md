# QUANTUM WILL private AI gateway

This Worker keeps the Gemini provider key on Cloudflare. The GitHub Pages app sends prompts to this Worker; it never receives the Gemini key.

## Required secrets

- `GEMINI_API_KEY`: a Gemini API key from Google AI Studio.
- `APP_ACCESS_CODE`: a long, random private password shared only with the two app users.

Do not commit either secret to GitHub, put them in `wrangler.toml`, or paste them into ChatGPT.

## One-time setup for automated deployment (recommended)

I added a GitHub Actions workflow at `.github/workflows/deploy-worker.yml`. After the four repository secrets below are configured, future changes to `worker/**` automatically deploy the Worker.

1. In Cloudflare, create an API token with **Workers Scripts: Edit** permission for your account. Copy it once.
2. Find your Cloudflare Account ID in the Cloudflare dashboard.
3. In GitHub, open this repository → **Settings → Secrets and variables → Actions → New repository secret**.
4. Add these four repository secrets (values are entered directly into GitHub; never paste them into ChatGPT or commit them):
   - `CLOUDFLARE_API_TOKEN`: the Cloudflare API token.
   - `CLOUDFLARE_ACCOUNT_ID`: your Cloudflare account ID.
   - `GEMINI_API_KEY`: your Gemini API key.
   - `APP_ACCESS_CODE`: a long random password you create and share only with your wife.
5. Open the repository **Actions** tab, select **Deploy QUANTUM WILL private AI gateway**, and tap **Run workflow**.
6. When the run succeeds, open `https://quantum-will-ai.<your-subdomain>.workers.dev/health`. It should report `ok: true` and `configured: true`.
7. In QUANTUM WILL → AI Guide, enter the Worker URL and the same app access code, then tap **Save connection**.

This is the only account-authorization step I cannot perform from this chat. Once those four secrets exist, deployment and later Worker updates can run automatically.

## Manual deployment alternative

If you prefer not to use GitHub Actions, follow the Cloudflare dashboard steps below or deploy with Wrangler from a terminal. The GitHub Actions method above is easier to repeat.

## Security and cost notes

- Provider credentials remain server-side as Cloudflare Worker secrets.
- The app access code is stored in this browser's local storage after you choose Save connection. Anyone with access to that unlocked browser can use it; Disconnect removes it from this device.
- CORS restricts browser origins but is not authentication. The access code is the authentication check. Do not publish it.
- Requests are capped at 6,000 message characters, 12 history turns, and 1,000 output tokens. This is not a substitute for a Cloudflare rate-limit rule; add one in Cloudflare if the Worker is ever exposed beyond the two intended users.
- Cloudflare Workers Free currently includes 100,000 requests/day, but Gemini model usage has separate quotas and may incur charges depending on your Google account/project. Check Gemini pricing and quotas before use.
- Do not send private journal, health, financial, or other sensitive data. Prompts are forwarded to Google.
- This starter gateway has no database and does not persist conversations.
