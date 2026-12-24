# The Basement Studio

Marketing site for The Basement Studio, prepared to replace the locked GoHighLevel site on free Vercel Hobby hosting at `thebasementstudio401.com`.

This branch is for Founder review. Do not switch DNS or deploy production until that review is complete.

## Pages

| Route | Purpose |
|---|---|
| `/` | Homepage router |
| `/business` | Direct paid business services |
| `/events` | EMOD event media |
| `/studio` | Lifestyle and studio sessions |
| `/business-90` | Selective quarterly cohort application |
| `/work` | Portfolio |
| `/inquire` | Intent picker and short forms |
| `/api/inquiry` | Serverless inquiry endpoint |

Creator Partnerships are not part of the client-facing forms.

## Local preview

```bash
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

## Review notes

- Placeholder testimonial and logo boxes were removed. No replacement quotes, logos, stats, or prices were invented.
- Instagram links use `https://www.instagram.com/thebasementstudio401/`.
- High Motor Bar & Grille is linked as a live site. Restaurant reviews are not reused as TBS testimonials.
- Existing CloudFront media URLs are unchanged. Loading uses `preload="metadata"`, lazy-loaded images, and a poster fallback for reduced motion.
