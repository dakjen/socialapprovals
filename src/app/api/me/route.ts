import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth'; // Import getServerSession
import { authOptions } from '../auth/[...nextauth]/route'; // Import authOptions

export async function GET() {
  try {
    const session = await getServerSession(authOptions); // Correct usage for App Router

    if (!session || !session.user) { // Check if session or session.user is null
      return NextResponse.json({ message: 'Not authenticated (session or user null)' }, { status: 401 });
    }

    // Return the user part of the session to inspect its contents
    return NextResponse.json(session.user, { status: 200 });

  } catch (error) {
    console.error('API /me: Error during session check (temporary debug):', error);
    return NextResponse.json({ message: 'Failed to fetch current user (temporary debug)' }, { status: 500 });
  }
}
