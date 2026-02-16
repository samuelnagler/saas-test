import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';

/*
 * Create a subscription checkout session.  The client sends the desired
 * plan key and the user’s email.  The server maps the plan to a
 * corresponding Stripe price ID and ensures that an existing customer
 * record is reused or a new one is created.  All price IDs reside on
 * the server to prevent tampering【913613654807246†L137-L165】.
 */

const PRICE_IDS: Record<string, string | undefined> = {
  basic: process.env.STRIPE_PRICE_BASIC_ID,
  pro: process.env.STRIPE_PRICE_PRO_ID,
  enterprise: process.env.STRIPE_PRICE_ENTERPRISE_ID,
};

export async function POST(request: NextRequest) {
  const { plan, customerEmail } = await request.json();
  const priceId = PRICE_IDS[plan as keyof typeof PRICE_IDS];
  if (!priceId || !customerEmail) {
    return NextResponse.json({ error: 'Missing plan or email' }, { status: 400 });
  }
  try {
    const customers = await stripe.customers.list({ email: customerEmail, limit: 1 });
    let customer = customers.data[0];
    if (!customer) {
      customer = await stripe.customers.create({ email: customerEmail });
    }
    const session = await stripe.checkout.sessions.create({
      customer: customer.id,
      mode: 'subscription',
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      success_url: `${process.env.NEXT_PUBLIC_APP_URL}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/cancel`,
    });
    return NextResponse.json({ checkout_url: session.url });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
