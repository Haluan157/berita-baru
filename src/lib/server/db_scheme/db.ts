import * as pg from "drizzle-orm/pg-core";

export const enumeRole = pg.pgEnum("role_type", ["user", "admin", "moderator"]);  

export const users = pg.pgTable("users", {
  uuid: pg.uuid("uuid").defaultRandom().primaryKey(),
  username: pg.text("username").notNull(),
  password: pg.text("password").notNull(),
  role: enumeRole("role").default("user"),
  chatId: pg.text("chat_id").unique(),
  profilePicture: pg.text("profile_picture"),
  verified: pg.boolean("verified").default(false),
  bio: pg.text("bio"),
  createdAt: pg.timestamp("created_at").defaultNow().notNull(),
});