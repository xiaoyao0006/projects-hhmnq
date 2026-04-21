import { pgTable, serial, text, timestamp, varchar, index, integer } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"

export const users = pgTable(
  "users",
  {
    id: serial().primaryKey(),
    username: varchar("username", { length: 50 }).notNull().unique(),
    password: varchar("password", { length: 255 }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
  },
  (table) => [
    index("users_username_idx").on(table.username)
  ]
);

export const blogPosts = pgTable(
  "blog_posts",
  {
    id: serial().primaryKey(),
    title: varchar("title", { length: 255 }).notNull(),
    summary: text("summary").notNull(),
    content: text("content").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
  },
  (table) => [
    index("blog_posts_created_at_idx").on(table.createdAt)
  ]
);

export const gameRecords = pgTable(
  "game_records",
  {
    id: serial().primaryKey(),
    userId: integer("user_id").notNull(),
    scenario: varchar("scenario", { length: 100 }).notNull(),
    finalScore: integer("final_score").notNull(),
    result: varchar("result", { length: 20 }).notNull(), // 'win' | 'lose'
    playedAt: timestamp("played_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
  },
  (table) => [
    index("game_records_user_id_idx").on(table.userId),
    index("game_records_played_at_idx").on(table.playedAt)
  ]
);

export const healthCheck = pgTable("health_check", {
	id: serial().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow(),
});
