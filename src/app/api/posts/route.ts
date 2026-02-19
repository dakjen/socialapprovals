import { NextResponse } from 'next/server';
import { db } from '@/db';
import { posts, profiles, users, postStatusEnum } from '@/db/schema'; // Import profiles table and users
import { eq } from 'drizzle-orm';
import { put } from '@vercel/blob';
import { getServerSession } from 'next-auth'; // Import getServerSession
import { authOptions } from '../auth/[...nextauth]/route'; // Import authOptions

export async function GET(req: Request) {
  console.log('API /api/posts GET handler started');
  try {
    const { searchParams } = new URL(req.url);
    const statusFilter = searchParams.get('status');

    let query = db
      .select({
        id: posts.id,
        caption: posts.caption,
        imageUrls: posts.imageUrls,
        postDate: posts.postDate,
        status: posts.status, // Include status in the returned data
        profile: {
          username: profiles.username,
          profilePicUrl: profiles.profilePicUrl,
          platform: profiles.platform, // Include platform
        },
      })
      .from(posts)
      .leftJoin(profiles, eq(posts.profileId, profiles.id));

    if (statusFilter) {
      query = query.where(eq(posts.status, statusFilter as typeof postStatusEnum.enumValues[number]));
    }

    const allPosts = await query;

    console.log('API /api/posts successfully fetched posts:', allPosts);
    return NextResponse.json({ posts: allPosts });
  } catch (error) {
    console.error('Error fetching social media posts:', error);
    return NextResponse.json({ error: 'Failed to fetch social media posts' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  console.log('API /api/posts POST handler started');
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user || !session.user.id) {
      return NextResponse.json({ message: 'Not authenticated' }, { status: 401 });
    }
    const createdBy = parseInt(session.user.id.toString()); // Get createdBy from session

    if (!req.body) {
      return NextResponse.json({ error: 'Request body is empty' }, { status: 400 });
    }

    const formData = await req.formData();
    
    const profileId = formData.get('profileId')?.toString();
    const caption = formData.get('caption')?.toString();
    const postDateStr = formData.get('postDate')?.toString(); // Changed from 'date' to 'postDate' to match schema
    
    if (!profileId || !caption || !postDateStr) {
      console.error('API /api/posts missing required fields');
      return NextResponse.json({ error: 'Missing required fields: profileId, caption, postDate' }, { status: 400 });
    }

    const imageUrls: string[] = [];
    const imageFiles = formData.getAll('images') as File[];

    for (const imageFile of imageFiles) {
      if (imageFile instanceof File) {
        const blob = await put(imageFile.name, imageFile, {
          access: 'public',
          addRandomSuffix: true,
        });
        imageUrls.push(blob.url);
      }
    }

    // Verify if profileId exists
    const existingProfile = await db.select().from(profiles).where(eq(profiles.id, parseInt(profileId))).limit(1);
    if (existingProfile.length === 0) {
      console.error('API /api/posts social media profile not found');
      return NextResponse.json({ error: 'Social media profile not found' }, { status: 404 });
    }

    const newPost = await db.insert(posts).values({
      profileId: parseInt(profileId),
      createdBy: createdBy, // Set createdBy from session
      caption,
      postDate: new Date(postDateStr),
      imageUrls: imageUrls,
      status: 'pending', // Default status for newly created posts
      // approverId is not set at creation; it will be assigned later
    }).returning();
    console.log('API /api/posts successfully inserted new post:', newPost[0]);

    return NextResponse.json({ success: true, post: newPost[0] }, { status: 201 });

  } catch (error) {
    console.error('Error creating post:', error);
    return NextResponse.json({ error: 'Failed to create post' }, { status: 500 });
  }
}

// DELETE a social media post

export async function DELETE(req: Request) {

  console.log('API /api/posts DELETE handler started');

  try {

    const { searchParams } = new URL(req.url);

    const id = searchParams.get('id');

    console.log('API /api/posts deleting post with id:', id);



    if (!id) {

      return NextResponse.json({ error: 'Missing post ID' }, { status: 400 });

    }



    const deletedPost = await db.delete(posts).where(eq(posts.id, parseInt(id))).returning();



    if (deletedPost.length === 0) {

      return NextResponse.json({ error: 'Post not found' }, { status: 404 });

    }



    console.log('API /api/posts successfully deleted post:', deletedPost[0]);

    return NextResponse.json({ success: true, post: deletedPost[0] }, { status: 200 });

  } catch (error) {

    console.error('Error deleting post:', error);

    return NextResponse.json({ error: 'Failed to delete post' }, { status: 500 });

  }

}



// PUT (update) a social media post (e.g., status, comments)

export async function PUT(req: Request) {

  console.log('API /api/posts PUT handler started');

  try {

    const { searchParams } = new URL(req.url);

    const id = searchParams.get('id');



    if (!id) {

      return NextResponse.json({ error: 'Post ID is required for update' }, { status: 400 });

    }



    const body = await req.json();

    const { status, approverId, comments } = body;



    if (!status) {

      return NextResponse.json({ error: 'Status is required for update' }, { status: 400 });

    }



    const updateData: { status: any; approverId?: number; comments?: any } = { status };



    if (approverId) {

      // Verify if approverId exists

      const existingApprover = await db.select().from(users).where(eq(users.id, parseInt(approverId))).limit(1);

      if (existingApprover.length === 0) {

        return NextResponse.json({ error: 'Approver not found' }, { status: 404 });

      }

      updateData.approverId = parseInt(approverId);

    }



    // Handle comments: append new comments to existing ones

    if (comments) {

      const existingPost = await db.select().from(posts).where(eq(posts.id, parseInt(id))).limit(1);

      const currentComments = existingPost[0]?.comments || [];

      updateData.comments = [...currentComments, ...comments];

    }



    const updatedPost = await db.update(posts)

      .set(updateData)

      .where(eq(posts.id, parseInt(id)))

      .returning();



    if (updatedPost.length === 0) {

      return NextResponse.json({ error: 'Post not found or no changes made' }, { status: 404 });

    }



    console.log('API /api/posts successfully updated post:', updatedPost[0]);

    return NextResponse.json({ success: true, post: updatedPost[0] }, { status: 200 });

  } catch (error) {

    console.error('Error updating post:', error);

    return NextResponse.json({ error: 'Failed to update post' }, { status: 500 });

  }

}
