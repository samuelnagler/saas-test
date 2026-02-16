import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';
import { prisma } from '@/lib/prisma';

/*
 * Create a Stripe customer portal session.  The client passes the user ID
 * and this endpoint looks up the Stripe customer ID associated with the
 * subscription.  It then creates a session to the hosted billing portal
 * so the customer can update their payment method, change plans or
 * cancel their subscription.
 */
export async function POST(request: NextRequest) {
  const { userId } = await request.json();
  if (!userId) {
    return NextResponse.json({ error: 'Missing userId' }, { status: 400 });
  }
  try {
    const subscription = await prisma.subscription.findUnique({ where: { userId } });
    if (!subscription) {
      return NextResponse.json({ error: 'Subscription not found' }, { status: 404 });
    }
    const session = await stripe.billingPortal.sessions.create({
      customer: subscription.stripeCustomerId,
      return_url: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000/dashboard',
    });
    return NextResponse.json({ url: session.url });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
