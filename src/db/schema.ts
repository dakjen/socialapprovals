import { pgTable, serial, text, varchar, timestamp, integer, pgEnum } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm'; // Import relations

export const roleEnum = pgEnum('role', ['user', 'approver', 'admin', 'superadmin']);

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 256 }).notNull(),
  email: varchar('email', { length: 256 }).unique().notNull(),
  passwordHash: text('password_hash').notNull(),
  role: roleEnum('role').default('user').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const profiles = pgTable('profiles', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id), // Temporarily nullable
  platform: varchar('platform', { length: 256 }), // Temporarily nullable
  username: varchar('username', { length: 256 }), // Temporarily nullable
  profilePicUrl: text('profile_pic_url'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const posts = pgTable('posts', {
  id: serial('id').primaryKey(),
  profileId: integer('profile_id').references(() => profiles.id), // Temporarily nullable
  caption: text('caption').notNull(),
  postDate: timestamp('post_date').notNull(),
  imageUrls: text('image_urls').array().notNull().default([]),
  approverId: integer('approver_id').references(() => users.id), // New field for approver
  status: varchar('status', { length: 50 }).notNull().default('draft'), // New field for post status
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Define relations
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const usersRelations = relations(users, ({ many }) => ({
  profiles: many(profiles),
}));

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const profilesRelations = relations(profiles, ({ one, many }) => ({
  user: one(users, {
    fields: [profiles.userId],
    references: [users.id],
  }),
  posts: many(posts),
}));

export const postsRelations = relations(posts, ({ one }) => ({
  profile: one(profiles, {
    fields: [posts.profileId],
    references: [profiles.id],
  }),
}));

export const clients = pgTable('clients', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id).notNull(), // Client associated with a user
  name: varchar('name', { length: 256 }).notNull(),
  company: varchar('company', { length: 256 }).notNull(),
  industry: varchar('industry', { length: 256 }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const clientsRelations = relations(clients, ({ one, many }) => ({
  user: one(users, {
    fields: [clients.userId],
    references: [users.id],
  }),
  // Potentially many profiles per client, or many posts per client if that's the model
}));

export const accessRequests = pgTable('access_requests', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id).notNull(),
  requestedRole: varchar('requested_role', { length: 50 }).notNull(), // e.g., 'admin', 'editor'
  status: varchar('status', { length: 50 }).notNull().default('pending'), // 'pending', 'approved', 'rejected'
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(), // For tracking status changes
});

export const accessRequestsRelations = relations(accessRequests, ({ one }) => ({
  user: one(users, {
    fields: [accessRequests.userId],
    references: [users.id],
  }),
}));
