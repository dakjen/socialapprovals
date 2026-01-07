import { NextResponse } from 'next/server';
import { db } from '@/db';
import { accessRequests, users } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { relations } from 'drizzle-orm';

export async function GET(req: Request) {
  try {
    // In a real application, you would protect this endpoint
    // to ensure only admins can access it.
    // For now, we'll assume the client-side check is sufficient.

    const pendingRequests = await db.select({
      id: accessRequests.id,
      userId: accessRequests.userId,
      requestedRole: accessRequests.requestedRole,
      status: accessRequests.status,
      createdAt: accessRequests.createdAt,
      updatedAt: accessRequests.updatedAt,
      userName: users.name,
      userEmail: users.email,
    })
    .from(accessRequests)
    .leftJoin(users, eq(accessRequests.userId, users.id))
    .where(eq(accessRequests.status, 'pending'));

    return NextResponse.json({ requests: pendingRequests }, { status: 200 });
  } catch (error) {
    console.error('Error fetching access requests:', error);
    return NextResponse.json({ message: 'Failed to fetch access requests' }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const { requestId, status, userId, newRole } = await req.json();

    if (!requestId || !status) {
      return NextResponse.json({ message: 'Request ID and status are required' }, { status: 400 });
    }

    // Update the access request status
    const updatedRequest = await db.update(accessRequests)
      .set({ status, updatedAt: new Date() })
      .where(eq(accessRequests.id, requestId))
      .returning();

    if (updatedRequest.length === 0) {
      return NextResponse.json({ message: 'Access request not found' }, { status: 404 });
    }

    // If approved, update the user's role
    if (status === 'approved' && userId && newRole) {
      await db.update(users)
        .set({ role: newRole })
        .where(eq(users.id, userId));
    }

    return NextResponse.json({ message: 'Access request updated successfully', request: updatedRequest[0] }, { status: 200 });
  } catch (error) {
    console.error('Error updating access request:', error);
    return NextResponse.json({ message: 'Failed to update access request' }, { status: 500 });
  }
}
