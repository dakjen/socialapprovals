import { NextResponse } from 'next/server';
import { db } from '@/db';
import { posts, profiles, platformEnum } from '@/db/schema'; // Import profiles
import { eq, and, count } from 'drizzle-orm';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const approverId = searchParams.get('approverId');
    const platform = searchParams.get('platform');
    const status = 'pending';

    let conditions = [
      eq(posts.status, status)
    ];

    if (approverId) {
      conditions.push(eq(posts.approverId, parseInt(approverId)));
    }
    // If platform is provided, filter by platform
    // This will require joining with the profiles table in the future
    // For now, we'll assume the platform is available directly on the post or can be inferred
    // Actually, the posts table does not directly have a platform column.
    // We need to join with profiles.

    const result = await db.select({
      count: count()
    }).from(posts)
    // .where(and(...conditions)); // This would be the query if platform was directly on posts table

    // Correct query with join to profiles table
    const query = db.select({
      count: count()
    }).from(posts).leftJoin(profiles, eq(posts.profileId, profiles.id))
      .where(and(
        eq(posts.status, status),
        approverId ? eq(posts.approverId, parseInt(approverId)) : undefined,
        platform ? eq(profiles.platform, platform as typeof platformEnum.enumValues[number]) : undefined
      ));

    const postCount = await query;

    return NextResponse.json({ count: postCount[0].count });
  } catch (error) {
    console.error('Error fetching post count:', error);
    return NextResponse.json({ error: 'Failed to fetch post count' }, { status: 500 });
  }
}
