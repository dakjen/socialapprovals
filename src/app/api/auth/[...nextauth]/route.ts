import NextAuth, { AuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";

export const authOptions: AuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "text" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        console.log('Authorize function called with credentials:', credentials);
        if (!credentials) {
          return null;
        }

        const { email, password } = credentials;

        try {
          // Fetch user from database
          const foundUsers = await db.select().from(users).where(eq(users.email, email)).limit(1);
          const user = foundUsers[0];
          console.log('User found in database:', user);

          if (user && user.passwordHash) {
            // Compare hashed password
            const isValidPassword = await bcrypt.compare(password, user.passwordHash);
            console.log('Password validation result:', isValidPassword);

            if (isValidPassword) {
              // Return user object (NextAuth.js will store this in the session)
              const returnedUser = {
                id: user.id.toString(), // NextAuth expects string ID
                name: user.name,
                email: user.email,
                role: user.role, // Include role in the session
              };
              console.log('Returning user from authorize:', returnedUser);
              return returnedUser;
            }
          }
        } catch (error) {
          console.error("Authentication error:", error);
          return null;
        }

        console.log('Authentication failed, returning null from authorize');
        return null; // If authentication fails
      }
    })
  ],
  pages: {
    signIn: "/login", // Specify your custom sign-in page
  },
  callbacks: {
    async jwt({ token, user }) {
      // Persist the user ID and role to the token right after signin
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }
      return token;
    },
    async session({ session, token }) {
      // Send properties to the client, like an access_token and user ID from a JWT.
      session.user.id = token.id;
      session.user.role = token.role;
      return session;
    },
  },
  session: {
    strategy: "jwt",
  },
  secret: process.env.NEXTAUTH_SECRET, // Requires NEXTAUTH_SECRET environment variable
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };