import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

/*
 * Update the current user's profile data.  This endpoint expects a JSON
 * body with the userId and the fields to update (e.g. name, email).
 * Password changes should be handled separately because they require
 * additional verification.
 */
export async function POST(request: NextRequest) {
  const { userId, name, email } = await request.json();
  if (!userId) {
    return NextResponse.json({ error: 'Missing userId' }, { status: 400 });
  }
  try {
    const user = await prisma.user.update({
      where: { id: userId },
      data: { name, email },
    });
    return NextResponse.json({ user });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
