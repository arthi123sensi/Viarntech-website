# ViarnTech website

Static company website: plain HTML, CSS and JavaScript, so there's no build step.

| File | Purpose |
|---|---|
| `index.html` | Page content, SEO meta tags, schema.org data |
| `styles.css` | Design and responsive layout |
| `main.js` | Self-healing log demo, menu, "you are here" highlight, contact form |
| `chatbot.js` | ViarnTech Assistant: Q&A chatbot and lead capture |
| `config.js` | **Your settings:** company email and the leads endpoint |
| `logo.svg` | Logo and favicon |
| `serverless/leads-worker.js` | Cloudflare Worker that saves registrations to a CSV file in GitHub |

## How registrations reach GitHub

```
Visitor fills the contact form or chatbot
        │  (JSON over HTTPS)
        ▼
Cloudflare Worker  ── holds your GitHub token as a secret
        │  (GitHub API)
        ▼
PRIVATE repo  viarntech-leads / leads / leads-2026-12.csv   (one file per month)
```

The browser never sees your GitHub token. Leads hold personal data (names, emails), so
they go to a **separate private repository**, never to the public website repository.

## Setup, step by step

### 1. Publish the website on GitHub Pages at viarntech.com
1. On github.com, create a **public** repository called `viarntech-website` and push these files. The `CNAME` file already contains `viarntech.com`.
2. **Settings → Pages:** choose *Deploy from a branch*, then **main / (root)**, then Save. Under **Custom domain**, enter `viarntech.com` and save.
3. **Cloudflare → viarntech.com → DNS → Records.** Add the records below and set **Proxy status to “DNS only” (grey cloud)** for now:
   | Type | Name | Content |
   |---|---|---|
   | A | @ | 185.199.108.153 |
   | A | @ | 185.199.109.153 |
   | A | @ | 185.199.110.153 |
   | A | @ | 185.199.111.153 |
   | CNAME | www | <your-github-username>.github.io |
4. Wait until GitHub shows “DNS check successful”, then tick **Enforce HTTPS**. GitHub issues a free Let's Encrypt certificate automatically.
5. Optional: turn the Cloudflare proxy on (orange cloud) and set **SSL/TLS → Full (strict)**. Never use “Flexible”.
6. **GitHub → your profile → Settings → Pages → Add a domain:** verify `viarntech.com` there (a TXT record in Cloudflare). This stops anyone else from claiming your domain on GitHub.

### 2. Create the private leads repository
1. Create a new repository called `viarntech-leads` and set it to **Private**.
2. Tick **Add a README** so the `main` branch exists.

### 3. Create a GitHub token that can only touch the leads repository
1. Go to **GitHub → Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**.
2. Under **Repository access**, choose **Only select repositories → `viarntech-leads`**.
3. Under **Permissions → Repository permissions**, set **Contents** to **Read and write**. Leave everything else as is.
4. Set an expiry date (e.g. 90 days), generate the token and copy it. Never put it in the website files.

### 4. Deploy the Cloudflare Worker (free)
1. Sign up at dash.cloudflare.com, then go to **Workers & Pages → Create → Create Worker** and name it `viarntech-leads`.
2. Click **Edit code**, replace everything with the contents of `serverless/leads-worker.js`, then click **Deploy**.
3. In the Worker's **Settings → Variables and Secrets**, add:

   | Name | Type | Value |
   |---|---|---|
   | `GITHUB_TOKEN` | **Secret** | the token from step 3 |
   | `GITHUB_REPO` | Text | `<your-username>/viarntech-leads` |
   | `ALLOWED_ORIGINS` | Text | `https://viarntech.com,https://www.viarntech.com` |

4. Copy the Worker URL, e.g. `https://viarntech-leads.<your-subdomain>.workers.dev`.

### 5. Connect the website
In `config.js`:
```js
window.VIARN_CONFIG = {
  companyEmail: 'you@yourdomain.com',
  formEndpoint: 'https://viarntech-leads.<your-subdomain>.workers.dev'
};
```
Commit and push. Every contact-form or chatbot registration now adds a row to
`viarntech-leads/leads/leads-YYYY-MM.csv`. GitHub shows CSV files as a table, and you can
download them to open in Excel.

**CSV columns:** timestamp, source (Contact form / Website chatbot), name, email, company, interest, details, page, transcript

### Get an email for each new lead (optional)
In the `viarntech-leads` repository, click **Watch → Custom**. GitHub then emails you about activity, or you can check the commit list, which has one commit per lead.

## Protections already built in
- The GitHub token stays in Cloudflare and is never sent to browsers
- Only your website's address can post (`ALLOWED_ORIGINS`)
- A hidden "honeypot" field silently drops spam bots
- The worker validates email addresses and limits the length of every field
- Spreadsheet formula injection is blocked (cells starting with `=`, `+`, `-` or `@`)
- Two leads arriving at the same moment don't overwrite each other (automatic retry)
- One CSV file per month keeps each file small

## Before going live
- Fill in `config.js`.
- Add your real email, phone and address in the contact section.
- Read the chatbot answers in `chatbot.js` (pricing, timelines, reply times) and change anything that isn't accurate.
- Add a short privacy notice near the form saying you store enquiries to reply to them. India's DPDP Act and the GDPR expect this.
- SEO: once you have a domain, add a canonical link, `sitemap.xml` and `robots.txt`, then submit the site in Google Search Console.
