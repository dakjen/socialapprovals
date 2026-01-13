import { NextResponse } from 'next/server';
import { db } from '@/db';
import { users } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { getServerSession } from 'next-auth'; // Import getServerSession
import { authOptions } from '../auth/[...nextauth]/route'; // Import authOptions

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions); // Get the session

    if (!session || !session.user || !session.user.id) {
      return NextResponse.json({ message: 'Not authenticated' }, { status: 401 });
    }

    const currentUserId = parseInt(session.user.id); // Get the actual user ID from the session

    const user = await db.select()
      .from(users)
      .where(eq(users.id, currentUserId))
      .limit(1);

    if (user.length === 0) {
      return NextResponse.json({ message: 'User not found' }, { status: 404 });
    }

    // Return user details including role
    return NextResponse.json(user[0], { status: 200 });

  } catch (error) {
    console.error('Error fetching current user:', error);
    return NextResponse.json({ message: 'Failed to fetch current user' }, { status: 500 });
  }
}
