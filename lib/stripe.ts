import Stripe from 'stripe';

/*
 * Initialise a Stripe client using the secret API key from the
 * environment.  The API version is locked to prevent breaking changes.
 * Never expose the secret key to the browser; keep all Stripe logic on
 * the server【481241677708837†L205-L210】.
 */
export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2023-10-16',
});
