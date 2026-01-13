import { NextResponse } from 'next/server';
import { db } from '@/db';
import { profiles } from '@/db/schema';
import { inArray } from 'drizzle-orm';

export async function GET() {
  try {
    const defaultPlatforms = ['Instagram', 'Facebook', 'LinkedIn', 'TikTok'];

    // Check for existing platforms
    const existingProfiles = await db.selectDistinct({
      platform: profiles.platform,
    }).from(profiles).where(inArray(profiles.platform, defaultPlatforms));

    const existingPlatforms = existingProfiles.map(p => p.platform);
    
    // Insert missing platforms
    for (const platform of defaultPlatforms) {
      if (!existingPlatforms.includes(platform)) {
        try {
          await db.insert(profiles).values({
            platform,
            username: `${platform.toLowerCase()}_placeholder`,
            userId: 1, // Placeholder userId, assuming a user with ID 1 exists
          });
          console.log(`Inserted missing platform: ${platform}`);
        } catch (error) {
          console.error(`Error inserting platform ${platform}:`, error);
        }
      }
    }

    const result = await db.selectDistinct({
      platform: profiles.platform,
    }).from(profiles);

    const platforms = result.map(p => p.platform).filter(p => p !== null) as string[];

    return NextResponse.json({ platforms });
  } catch (error) {
    console.error('Error fetching platforms:', error);
    return NextResponse.json({ error: 'Failed to fetch platforms' }, { status: 500 });
  }
}
