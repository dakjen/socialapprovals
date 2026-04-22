import 'dotenv/config';
import { db } from '@/db';
import { profiles } from '@/db/schema';

async function main() {
  const platforms = ['Instagram', 'Facebook', 'LinkedIn', 'TikTok'];

  for (const platform of platforms) {
    try {
      await db.insert(profiles).values({
        platform,
        // Add other required fields with placeholder values if necessary
        // For example, if 'username' is required:
        username: `${platform.toLowerCase()}_placeholder`,
      });
      console.log(`Inserted platform: ${platform}`);
    } catch (error) {
      // @ts-expect-error Drizzle unique constraint error
      if (error.code === '23505') { // Unique violation
        console.log(`Platform already exists: ${platform}`);
      } else {
        console.error(`Error inserting platform ${platform}:`, error);
      }
    }
  }
}

main().catch(console.error);
