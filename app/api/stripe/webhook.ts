import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';
import { prisma } from '@/lib/prisma';

/*
 * Stripe webhook handler.  Verifies the signature of incoming events using
 * the signing secret to prevent forgery and replay attacks【81990143467133†L586-L607】.  Relevant events are
 * processed to create or update subscriptions in the database.  Only
 * events from Stripe are trusted; any failure to verify results in a
 * 400 response.
 */

export const config = {
  api: {
    bodyParser: false,
  },
};

export async function POST(req: NextRequest) {
  const buf = await req.arrayBuffer();
  const body = Buffer.from(buf);
  const sig = req.headers.get('stripe-signature');
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || '';
  let event: any;
  try {
    if (!sig || !webhookSecret) throw new Error('Missing signature');
    event = stripe.webhooks.constructEvent(body, sig, webhookSecret);
  } catch (err: any) {
    return new NextResponse(`Webhook error: ${err.message}`, { status: 400 });
  }
  // Handle the event
  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as any;
        if (session.mode === 'subscription') {
          // Create subscription record when checkout completes
          const subscriptionId = session.subscription;
          const customerId = session.customer;
          // Retrieve subscription details from Stripe
          const sub = await stripe.subscriptions.retrieve(subscriptionId);
          // Find the user by email
          const email = session.customer_details?.email;
          if (email) {
            const user = await prisma.user.findUnique({ where: { email } });
            if (user) {
              await prisma.subscription.upsert({
                where: { userId: user.id },
                update: {
                  stripeCustomerId: customerId,
                  stripeSubscriptionId: subscriptionId,
                  plan: sub.items.data[0]?.price.id,
                  status: sub.status,
                  currentPeriodEnd: new Date(sub.current_period_end * 1000),
                },
                create: {
                  userId: user.id,
                  stripeCustomerId: customerId,
                  stripeSubscriptionId: subscriptionId,
                  plan: sub.items.data[0]?.price.id,
                  status: sub.status,
                  currentPeriodEnd: new Date(sub.current_period_end * 1000),
                },
              });
            }
          }
        }
        break;
      }
      case 'invoice.paid': {
        const invoice = event.data.object as any;
        const subscriptionId = invoice.subscription as string;
        const sub = await stripe.subscriptions.retrieve(subscriptionId);
        await prisma.subscription.updateMany({
          where: { stripeSubscriptionId: subscriptionId },
          data: {
            status: sub.status,
            currentPeriodEnd: new Date(sub.current_period_end * 1000),
          },
        });
        break;
      }
      case 'customer.subscription.deleted': {
        const subscription = event.data.object as any;
        const subscriptionId = subscription.id as string;
        await prisma.subscription.updateMany({
          where: { stripeSubscriptionId: subscriptionId },
          data: { status: 'canceled' },
        });
        break;
      }
      default:
        // Unexpected event type
        break;
    }
    return new NextResponse(null, { status: 200 });
  } catch (err: any) {
    return new NextResponse(`Webhook handler failed: ${err.message}`, { status: 500 });
  }
}
