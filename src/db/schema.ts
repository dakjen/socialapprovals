import { pgTable, serial, text, varchar, timestamp, integer, pgEnum, jsonb } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

export const roleEnum = pgEnum('role', ['user', 'approver', 'admin', 'superadmin']);
export const platformEnum = pgEnum('platform', ['instagram', 'facebook', 'linkedin', 'tiktok']);
export const postStatusEnum = pgEnum('post_status', ['draft', 'pending', 'approved', 'changes_requested']);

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
  userId: integer('user_id').references(() => users.id),
  createdBy: integer('created_by').references(() => users.id),
  platform: platformEnum('platform').notNull(),
  username: varchar('username', { length: 256 }),
  profilePicUrl: text('profile_pic_url'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const posts = pgTable('posts', {
  id: serial('id').primaryKey(),
  profileId: integer('profile_id').references(() => profiles.id),
  createdBy: integer('created_by').references(() => users.id),
  caption: text('caption').notNull(),
  postDate: timestamp('post_date').notNull(),
  imageUrls: text('image_urls').array().notNull().default([]),
  approverId: integer('approver_id').references(() => users.id),
  status: postStatusEnum('status').notNull().default('draft'),
  comments: jsonb('comments').default([]),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Define relations
export const usersRelations = relations(users, ({ many }) => ({
  profiles: many(profiles),
  posts: many(posts),
}));

export const profilesRelations = relations(profiles, ({ one, many }) => ({
  user: one(users, {
    fields: [profiles.userId],
    references: [users.id],
  }),
  creator: one(users, {
    fields: [profiles.createdBy],
    references: [users.id],
  }),
  posts: many(posts),
}));

export const postsRelations = relations(posts, ({ one }) => ({
  profile: one(profiles, {
    fields: [posts.profileId],
    references: [profiles.id],
  }),
  creator: one(users, {
    fields: [posts.createdBy],
    references: [users.id],
  }),
  approver: one(users, {
    fields: [posts.approverId],
    references: [users.id],
  }),
}));

export const clients = pgTable('clients', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id).notNull(),
  name: varchar('name', { length: 256 }).notNull(),
  company: varchar('company', { length: 256 }).notNull(),
  industry: varchar('industry', { length: 256 }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const clientsRelations = relations(clients, ({ one }) => ({
  user: one(users, {
    fields: [clients.userId],
    references: [users.id],
  }),
}));

export const accessRequests = pgTable('access_requests', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id).notNull(),
  requestedRole: varchar('requested_role', { length: 50 }).notNull(),
  status: varchar('status', { length: 50 }).notNull().default('pending'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const accessRequestsRelations = relations(accessRequests, ({ one }) => ({
  user: one(users, {
    fields: [accessRequests.userId],
    references: [users.id],
  }),
}));
