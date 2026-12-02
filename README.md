This is a [Next.js](https://nextjs.org/) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Contact form

The contact API requires `NODEMAIL_EMAIL_USERNAME` and
`NODEMAIL_EMAIL_PASSWORD` for Gmail SMTP, and `NODEMAIL_PERSONAL_EMAIL` as the
recipient. Configure these as server-side environment variables; do not commit
credentials. The API accepts same-origin multipart submissions up to 64 KiB.

### Vercel firewall

The application does not enforce a rate limit itself. In the Vercel project's
**Firewall** > **Configure**, create a custom rule with both conditions:
**Request Path** equals `/api/contact` and **Request Method** equals `POST`.
Choose **Rate Limit**, **Fixed Window**, 600 seconds, 5 requests, and IP as the
counting key; select **Too Many Requests (429)** as the action. Save, review,
and publish the rule. Check existing rules and plan limits first.

Verify the published rule using a controlled client: submit six requests in
the same window and inspect the sixth response's status and headers (for
example with `curl -i`). Confirm whether `Retry-After` is present; Vercel's
documentation does not guarantee it. Inspect Firewall events separately:
blocked requests may not reach the application. Vercel counts per region, and
a fixed window can permit bursts across window boundaries; this is not a
globally strict rolling 5-per-10-minute limit.

### Delivery diagnostics

The contact handler writes structured events to Vercel **Logs** under the
`/api/contact` route. Filter by production deployment and look for
`contact.smtp_configuration_invalid` or `contact.delivery_failed`, using the
generated request ID to correlate an attempt and its result. Failures may
include allowlisted SMTP error codes and commands, a numeric SMTP response code,
and delivery duration, but never the raw SMTP response or contact details.
Verify the three variables above are set for the production environment and
redeploy after changing them. A successful SMTP submission indicates acceptance
by the SMTP server, not necessarily final inbox delivery.

Run `npm test` for the contact tests, `npm run lint`, `npx tsc --noEmit`,
`npm run build`, and `npm audit` to validate changes.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/basic-features/font-optimization) to automatically optimize and load Inter, a custom Google Font.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js/) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/deployment) for more details.
