# The Basement Studio

Marketing site for The Basement Studio, prepared for Founder review on Vercel Hobby hosting.

This branch is for preview review. Do not merge, switch DNS, or treat a preview deploy as the live site until that review is complete.

## Pages

| Route | Purpose |
|---|---|
| `/` | Homepage |
| `/businesses` | Business content and digital growth |
| `/creators` | Creator collaborations |
| `/individuals` | Portrait and personal sessions |
| `/events` | EMOD event media |
| `/about` | Studio and founder |
| `/careers` | Future project roles |
| `/inquire` | Intake hub |
| `/api/inquiry` | Serverless inquiry endpoint |

`/business` and `/services` redirect to `/businesses`. `/studio` redirects to `/individuals`. `/contact` redirects to `/inquire`.

## Local preview

```bash
npm run build
npm run dev
npm test
```

## Inquiry routing

Set these in Vercel. No secrets are stored in this repo.

- `INQUIRY_WEBHOOK_URL` and `INQUIRY_WEBHOOK_SECRET` for the primary webhook
- `RESEND_API_KEY` and `INQUIRY_NOTIFY_EMAIL` as a backup if the webhook fails
- `INQUIRY_FROM_EMAIL` is optional

Creator inquiries are tagged `funnel: creator` and `pipeline_tag: CREATOR_PARTNERSHIP`.
