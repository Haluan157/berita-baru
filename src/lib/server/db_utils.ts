import { db } from "$lib/server/db_init"
import { eq, sql } from "drizzle-orm"
import { users } from "./db_scheme/db"

export const getUser = db.select({
    username: users.username
}).from(users).where(eq(users.username, sql.placeholder("username"))).prepare("get_user")

export const getChatID = db.select({
    chatId: users.chatId
}).from(users).where(eq(users.chatId, sql.placeholder("chatId"))).prepare("get_chat_id")

export const insertNewUser = db.insert(users).values({
          username: sql.placeholder("username"),
          name: sql.placeholder("name"),
          password: sql.placeholder("password"),
          chatId: sql.placeholder("chatId")
        }).returning({ uuid: users.uuid, name: users.name, username: users.username, role: users.role }).prepare("insert_new_username")