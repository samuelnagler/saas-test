import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

/*
 * Admin metrics endpoint.  Returns high‑level statistics for the
 * dashboard: monthly recurring revenue (MRR), total revenue, active
 * subscriptions and cancellations.  In a real implementation the
 * revenue figures should be retrieved from Stripe or your accounting
 * system.  For demonstration purposes we derive MRR based on the
 * number of active subscriptions multiplied by a configured plan
 * amount.
 */
export async function GET(_req: NextRequest) {
  try {
    // Count active and canceled subscriptions
    const activeCount = await prisma.subscription.count({ where: { status: { in: ['active', 'trialing'] } } });
    const canceledCount = await prisma.subscription.count({ where: { status: 'canceled' } });
    // Compute a naive MRR by multiplying active subscriptions by a flat rate
    const averagePlanValue = 29.99; // EUR; adjust as needed
    const mrr = activeCount * averagePlanValue;
    // Total revenue is not stored locally; set 0 as placeholder
    const totalRevenue = 0;
    return NextResponse.json({ mrr, totalRevenue, activeSubscriptions: activeCount, cancellations: canceledCount });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
