# SaaS Platform Skeleton

This repository contains a minimal implementation of a production‑ready SaaS platform built with **Next.js 13+ (App Router)**, **Prisma**, **PostgreSQL**, and **Stripe**.  The goal of this template is to provide a secure, scalable starting point for a subscription‑based service with recurring revenue, dashboards and role‑based access control.

## Features

- **User authentication** – sample signup and login endpoints that hash passwords with `bcryptjs` and store users in a Postgres database via Prisma.
- **Subscription checkout** – server‑side endpoints for creating Stripe Checkout Sessions for both one‑time payments and recurring subscriptions.  Product and price identifiers are defined on the server to prevent client‑side tampering【913613654807246†L137-L165】.
- **Webhook handling** – a secure webhook endpoint that verifies Stripe signatures to protect against replay attacks【81990143467133†L586-L607】.  The handler creates and updates subscription records in the database.
- **Customer portal** – endpoint to create sessions to the Stripe billing portal so users can manage their payment methods and plans.
- **Cancellation** – endpoint to cancel a user’s subscription immediately and update the local record.
- **Admin metrics** – a placeholder endpoint that returns high‑level KPIs such as active subscriptions, cancellations and MRR.  Extend this with real revenue data from Stripe.
- **Environment configuration** – example `.env.example` file showing all required variables, including database connection strings, Stripe keys and price IDs.  Secrets remain on the server and are never exposed to the client【481241677708837†L205-L210】.
- **Prisma schema** – models for `User`, `Subscription` and a `Role` enum.  Adjust these to suit your domain.
- **Connection pooling** – the Prisma client is instantiated as a singleton to avoid exhausting Postgres connections in a serverless environment【232779469987184†L45-L60】.

## Getting Started

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment:**
   - Copy `.env.example` to `.env.local` and fill in your real secrets.
   - Create a Postgres database and set `DATABASE_URL` accordingly.
   - Set your Stripe secret key, publishable key, webhook secret and price IDs.  Prices must be created in your Stripe dashboard first.

3. **Generate Prisma client & migrate:**
   ```bash
   npx prisma generate
   npx prisma migrate dev --name init
   ```

4. **Run the development server:**
   ```bash
   npm run dev
   ```
   The app will be available at [http://localhost:3000](http://localhost:3000).

5. **Deploying:**
   - Deploy the Next.js app to [Vercel](https://vercel.com).  Configure environment variables in the Vercel dashboard and connect your database provider.  Choose the `eu‑central` region to keep data within the EU for GDPR compliance【806741704666317†L1647-L1665】.
   - Set up the Stripe webhook endpoint URL to point to `/api/stripe/webhook` on your deployment and add the signing secret to `STRIPE_WEBHOOK_SECRET`.

## Security Considerations

- **Secrets on the server:** Never expose `STRIPE_SECRET_KEY`, `DATABASE_URL` or any other secrets to the client.  These should only be accessible in server‑side code【481241677708837†L205-L210】.
- **Server‑side price validation:** Clients send only a plan key (`basic`, `pro`, `enterprise`).  The corresponding Stripe price ID is resolved on the server to prevent price tampering【913613654807246†L137-L165】.
- **Webhook verification:** Stripe webhooks are verified with the signing secret and a tolerance window to mitigate replay attacks【81990143467133†L586-L607】.
- **Connection pooling:** The Prisma client is kept as a singleton across requests to avoid creating too many Postgres connections【232779469987184†L45-L60】.

## Notes

- Authentication and session management are intentionally minimal.  For a full‑fledged implementation consider integrating [NextAuth.js](https://next-auth.js.org/) with a Prisma adapter.
- The admin metrics endpoint computes MRR using a fixed average plan value.  Replace this with actual revenue figures from Stripe.
- The UI is deliberately simple.  Add pages and components in the `components/` directory and use Tailwind CSS or your preferred styling solution.

This template provides a strong foundation for building a SaaS application with subscriptions, recurring billing, dashboards and GDPR compliance.  Feel free to extend it according to your business needs.