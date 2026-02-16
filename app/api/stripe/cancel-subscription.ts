import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';
import { prisma } from '@/lib/prisma';

/*
 * Cancel an active Stripe subscription.  The client should provide the
 * user ID of the subscription owner.  The endpoint looks up the
 * associated Stripe subscription and cancels it.  After cancelling the
 * subscription in Stripe the record in the database is updated.
 */
export async function POST(request: NextRequest) {
  const { userId } = await request.json();
  if (!userId) {
    return NextResponse.json({ error: 'Missing userId' }, { status: 400 });
  }
  try {
    const subscription = await prisma.subscription.findUnique({ where: { userId } });
    if (!subscription || !subscription.stripeSubscriptionId) {
      return NextResponse.json({ error: 'Subscription not found' }, { status: 404 });
    }
    // Cancel the subscription immediately in Stripe
    await stripe.subscriptions.update(subscription.stripeSubscriptionId, {
      cancel_at_period_end: false,
    });
    // Update local record
    await prisma.subscription.update({
      where: { userId },
      data: { status: 'canceled' },
    });
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
