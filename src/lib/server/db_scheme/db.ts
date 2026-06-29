import * as pg from "drizzle-orm/pg-core";

export const enumeRole = pg.pgEnum("role_type", ["user", "admin", "moderator"]); 

export const users = pg.pgTable("users", {
  uuid: pg.uuid("uuid").defaultRandom().primaryKey(),
  name: pg.text("name").notNull(),
  username: pg.text("username").notNull(),
  password: pg.text("password").notNull(),
  role: enumeRole("role").default("user").notNull(),
  chatId: pg.text("chat_id").unique().notNull(),
  profilePicture: pg.text("profile_picture"),
  bio: pg.text("bio"),
  createdAt: pg.timestamp("created_at", {
    withTimezone: true
  }).defaultNow().notNull(),
}, table => [
  pg.uniqueIndex("username_unique").on(table.username)
]);