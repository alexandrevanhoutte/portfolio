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

### Web Analytics

Enable **Web Analytics** in the Vercel project's **Analytics** tab, then deploy
the project to production. Analytics is enabled only for Vercel production
deployments, not preview deployments or local development.

To verify the integration, visit the production deployment and navigate between
pages. Check the browser's Network tab for requests to `/_vercel/insights/` and
the Vercel Analytics dashboard for page views. Data may take some time to
appear, and browser extensions can block analytics requests.

### Contact API operations

In Vercel **Firewall → Configure**, create a rule matching both request path
`/api/contact` and method `POST`. Select **Rate Limit**, a fixed window of
600 seconds, five requests per IP, and the **429** action. Save, review, and
publish the rule. Verify it with six controlled requests and inspect the 429
headers for `Retry-After`; its presence has not been verified. Vercel counts
per region and fixed windows allow bursts across window boundaries. Until the
rule is published, the API has no rate limit.

For delivery failures, filter Vercel **Logs** by `/api/contact` and production
deployment. Structured events contain a request ID, safe SMTP metadata and
delivery duration, but not contact details or credentials. The application's
`X-Request-ID` response header correlates its own responses with logs; WAF
blocks may not reach the function. SMTP connection and greeting timeouts are
five seconds each, and socket inactivity timeout is ten seconds; these do not
impose a total delivery deadline.
