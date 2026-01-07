import { NextResponse } from 'next/server';
import { db } from '@/db';
import { users } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function GET(req: Request) {
  try {
    // In a real application, you would get the user ID from a session token
    // For demonstration purposes, we'll assume a logged-in user with ID 1
    // You might integrate with NextAuth.js or a similar solution here
    const currentUserId = 1; // Placeholder for current logged-in user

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
