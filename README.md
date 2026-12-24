# The Basement Studio

Marketing site for The Basement Studio, prepared to replace the locked GoHighLevel site on free Vercel Hobby hosting at `thebasementstudio401.com`.

This branch is for Founder review. Do not switch DNS or deploy production until that review is complete.

## Pages

| Route | Purpose |
|---|---|
| `/` | Homepage |
| `/businesses` | Business services and digital solutions |
| `/creators` | Creator content |
| `/individuals` | Portrait and personal sessions |
| `/events` | EMOD event media |
| `/about` | Studio and founder |
| `/careers` | Future project roles |
| `/inquire` | Intake hub |
| `/api/inquiry` | Serverless inquiry endpoint |

`/business` redirects to `/businesses`. `/studio` redirects to `/individuals`.

## Local preview

```bash
npm run build
npm run dev
```

Open `http://127.0.0.1:4173`. Local submissions are accepted and written to `.inquiry-log.jsonl`.

```bash
npm test
```

## Inquiry routing on Vercel

Set at least one destination in the Vercel project environment. No secrets are stored in this repo.

- `INQUIRY_WEBHOOK_URL` — JSON POST of each inquiry
- `INQUIRY_WEBHOOK_SECRET` — optional Bearer token for the webhook
- `RESEND_API_KEY`, `INQUIRY_NOTIFY_EMAIL`, `INQUIRY_FROM_EMAIL` — optional email delivery

If none of those are set on Vercel, `/api/inquiry` returns an error and the form asks the visitor to email or call instead of silently dropping the lead.
