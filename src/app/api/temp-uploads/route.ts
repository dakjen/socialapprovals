import { put } from '@vercel/blob';
import { NextResponse } from 'next/server';

export const config = {
  api: {
    bodyParser: false, // Disable body parser for file uploads
  },
};

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const formData = await request.formData();
    const files = formData.getAll('images') as File[];

    if (!files || files.length === 0) {
      return NextResponse.json({ error: 'No files uploaded' }, { status: 400 });
    }

    const imageUrls: string[] = [];
    for (const file of files) {
      // Check if file is actually a File object
      if (file instanceof File) {
        const blob = await put(file.name, file, {
          access: 'public',
          addRandomSuffix: true,
        });
        imageUrls.push(blob.url);
      } else {
        console.warn('Received non-File object in images array:', file);
      }
    }

    return NextResponse.json({ imageUrls }, { status: 200 });
  } catch (error: any) {
    console.error('Error uploading temporary images:', error);
    return NextResponse.json({ error: error.message || 'Failed to upload temporary images' }, { status: 500 });
  }
}
