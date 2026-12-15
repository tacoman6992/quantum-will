# QUANTUM WILL private AI gateway

This Worker keeps the Gemini provider key on Cloudflare. The GitHub Pages app sends prompts to this Worker; it never receives the Gemini key.

## Required secrets

- `GEMINI_API_KEY`: a Gemini API key from Google AI Studio.
- `APP_ACCESS_CODE`: a long, random private password shared only with the two app users.

Do not commit either secret to GitHub, put them in `wrangler.toml`, or paste them into ChatGPT.

## Deploy from the Cloudflare dashboard (iPhone-friendly)

1. Sign in to Cloudflare and open **Workers & Pages**.
2. Create a Worker named **quantum-will-ai**.
3. Open its editor and replace the starter code with the complete contents of `worker/src/index.js`; save and deploy.
4. Open the Worker **Settings → Variables and Secrets**.
5. Add two values as **Secret** (not plain text variables):
   - Name `GEMINI_API_KEY`, value your Gemini API key.
   - Name `APP_ACCESS_CODE`, value a long random password you create and share only with your wife.
6. Deploy the updated Worker. Its URL will look like `https://quantum-will-ai.<your-subdomain>.workers.dev`.
7. Open that URL plus `/health`. It should return JSON with `ok: true` and `configured: true`.
8. In QUANTUM WILL → AI Guide, enter the Worker URL and the same app access code, then tap **Save connection**.

The Worker only accepts browser requests from `https://tacoman6992.github.io`. If the app moves to another domain, update `ALLOWED_ORIGIN` in the Worker before deploying.

## Deploy with Wrangler (computer/terminal)

From the repository root:

```sh
npx wrangler login
npx wrangler secret put GEMINI_API_KEY --config worker/wrangler.toml
npx wrangler secret put APP_ACCESS_CODE --config worker/wrangler.toml
npx wrangler deploy --config worker/wrangler.toml
```

Wrangler prompts for each secret value. Never use `--var` for secrets.

## Security and cost notes

- Provider credentials remain server-side as Cloudflare Worker secrets.
- The app access code is stored in this browser's local storage after you choose Save connection. Anyone with access to that unlocked browser can use it; Disconnect removes it from this device.
- CORS restricts browser origins but is not authentication. The access code is the authentication check. Do not publish it.
- Requests are capped at 6,000 message characters, 12 history turns, and 1,000 output tokens. This is not a substitute for a Cloudflare rate-limit rule; add one in Cloudflare if the Worker is ever exposed beyond the two intended users.
- Cloudflare Workers Free currently includes 100,000 requests/day, but Gemini model usage has separate quotas and may incur charges depending on your Google account/project. Check Gemini pricing and quotas before use.
- Do not send private journal, health, financial, or other sensitive data. Prompts are forwarded to Google.
- This starter gateway has no database and does not persist conversations.
