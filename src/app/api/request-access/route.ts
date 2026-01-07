import { NextResponse } from 'next/server';
import { db } from '@/db'; // Import db
import { accessRequests } from '@/db/schema'; // Import accessRequests table

export async function POST(req: Request) {
  try {
    const { userId, requestedRole = 'admin' } = await req.json(); // Assume 'admin' as default requested role

    if (!userId) {
      return NextResponse.json({ message: 'User ID is required' }, { status: 400 });
    }

    // Insert the access request into the database
    const newRequest = await db.insert(accessRequests).values({
      userId: parseInt(userId), // Ensure userId is an integer
      requestedRole: requestedRole,
      status: 'pending', // Default status
      createdAt: new Date(),
      updatedAt: new Date(),
    }).returning(); // Return the inserted request

    console.log(`User ${userId} requested higher access. Request ID: ${newRequest[0].id}`);

    return NextResponse.json(
      { message: 'Access request submitted successfully!', request: newRequest[0] },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error handling access request:', error);
    return NextResponse.json({ message: 'Failed to submit access request' }, { status: 500 });
  }
}
