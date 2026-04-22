import { NextResponse } from 'next/server';
import { db } from '@/db';
import { posts, profiles } from '@/db/schema'; // Import profiles
import { eq, and, count } from 'drizzle-orm';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const approverId = searchParams.get('approverId');
    const platform = searchParams.get('platform');
    const status = 'pending_approval';

    const query = db.select({
      count: count()
    }).from(posts).leftJoin(profiles, eq(posts.profileId, profiles.id))
      .where(and(
        eq(posts.status, status),
        approverId ? eq(posts.approverId, parseInt(approverId)) : undefined,
        platform ? eq(profiles.platform, platform) : undefined
      ));

    const postCount = await query;

    return NextResponse.json({ count: postCount[0].count });
  } catch (error) {
    console.error('Error fetching post count:', error);
    return NextResponse.json({ error: 'Failed to fetch post count' }, { status: 500 });
  }
}
