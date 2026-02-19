import { NextResponse } from 'next/server';
import { db } from '@/db';
import { profiles, users, platformEnum } from '@/db/schema';
import { eq, and } from 'drizzle-orm';
import { put } from '@vercel/blob'; // Import Vercel Blob put function

// GET all social media profiles
export async function GET() {
  try {
    const allProfiles = await db.select().from(profiles);
    return NextResponse.json(allProfiles, { status: 200 });
  } catch (error) {
    console.error('Error fetching social media profiles:', error);
    return NextResponse.json({ error: 'Failed to fetch social media profiles' }, { status: 500 });
  }
}

// POST a new social media profile with file upload
export async function POST(req: Request) {
  try {
    if (!req.body) {
      return NextResponse.json({ error: 'Request body is empty' }, { status: 400 });
    }

    const formData = await req.formData();
    
    const userId = formData.get('userId')?.toString();
    const platform = formData.get('platform')?.toString();
    const username = formData.get('username')?.toString();
    const profilePicFile = formData.get('profilePic') as File | null;
    let profilePicUrl: string | null = null;

    if (!userId || !platform || !username) {
      return NextResponse.json({ error: 'Missing required fields: userId, platform, username' }, { status: 400 });
    }

    // Upload profile picture to Vercel Blob
    if (profilePicFile) {
      const blob = await put(profilePicFile.name, profilePicFile, {
        access: 'public',
        addRandomSuffix: true,
      });
      profilePicUrl = blob.url;
    }

    // Check if user exists
    const existingUser = await db.select().from(users).where(eq(users.id, parseInt(userId))).limit(1);
    if (existingUser.length === 0) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Check if a profile with the same user, platform, and username already exists
    const existingProfile = await db.select().from(profiles).where(
      and(
        eq(profiles.userId, parseInt(userId)),
        eq(profiles.platform, platform as typeof platformEnum.enumValues[number]),
        eq(profiles.username, username)
      )
    ).limit(1);

    if (existingProfile.length > 0) {
      return NextResponse.json({ error: 'Profile with this user, platform, and username already exists' }, { status: 409 });
    }

    const newProfile = await db.insert(profiles).values({
      userId: parseInt(userId),
      platform,
      username,
      profilePicUrl,
    }).returning();

    return NextResponse.json(newProfile[0], { status: 201 });

  } catch (error) {
    console.error('Error creating social media profile:', error);
    return NextResponse.json({ error: 'Failed to create social media profile' }, { status: 500 });
  }
}

// DELETE a social media profile
export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Profile ID is required' }, { status: 400 });
    }

    const deletedProfiles = await db.delete(profiles).where(eq(profiles.id, parseInt(id))).returning();

    if (deletedProfiles.length === 0) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Profile deleted successfully' }, { status: 200 });
  } catch (error) {
    console.error('Error deleting social media profile:', error);
    return NextResponse.json({ error: 'Failed to delete social media profile' }, { status: 500 });
  }
}

// PUT (update) an existing social media profile
export async function PUT(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Profile ID is required for update' }, { status: 400 });
    }

    if (!req.body) {
      return NextResponse.json({ error: 'Request body is empty' }, { status: 400 });
    }

    const formData = await req.formData();
    const platform = formData.get('platform')?.toString();
    const username = formData.get('username')?.toString();
    const profilePicFile = formData.get('profilePic') as File | null;
    let profilePicUrl: string | undefined = undefined; // Use undefined to not update if not provided

    if (!platform || !username) {
      return NextResponse.json({ error: 'Missing required fields: platform, username' }, { status: 400 });
    }

    // Upload new profile picture to Vercel Blob if provided
    if (profilePicFile) {
      const blob = await put(profilePicFile.name, profilePicFile, {
        access: 'public',
        addRandomSuffix: true,
      });
      profilePicUrl = blob.url;
    }

    const updatedProfile = await db.update(profiles)
      .set({
        platform: platform as typeof platformEnum.enumValues[number],
        username,
        profilePicUrl: profilePicFile ? profilePicUrl : undefined, // Only update if a new file was provided
        updatedAt: new Date(), // Assuming updatedAt field exists in schema
      })
      .where(eq(profiles.id, parseInt(id)))
      .returning();

    if (updatedProfile.length === 0) {
      return NextResponse.json({ error: 'Profile not found or no changes made' }, { status: 404 });
    }

    return NextResponse.json(updatedProfile[0], { status: 200 });
  } catch (error) {
    console.error('Error updating social media profile:', error);
    return NextResponse.json({ error: 'Failed to update social media profile' }, { status: 500 });
  }
}

