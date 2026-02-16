import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';

/*
 * Create a one‑time payment checkout session.  The client supplies a
 * product key (e.g. 'basic', 'pro', 'enterprise'); the server maps
 * these keys to internal Stripe price IDs.  This prevents clients
 * from manipulating prices on the client side【913613654807246†L137-L165】.
 */
const PRICE_IDS: Record<string, string | undefined> = {
  basic: process.env.STRIPE_PRICE_BASIC_ID,
  pro: process.env.STRIPE_PRICE_PRO_ID,
  enterprise: process.env.STRIPE_PRICE_ENTERPRISE_ID,
};

export async function POST(request: NextRequest) {
  const { product } = await request.json();
  const priceId = PRICE_IDS[product as keyof typeof PRICE_IDS];
  if (!priceId) {
    return NextResponse.json({ error: 'Invalid product' }, { status: 400 });
  }
  try {
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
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
