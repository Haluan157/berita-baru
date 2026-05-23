CREATE TYPE "public"."role_type" AS ENUM('user', 'admin', 'moderator');--> statement-breakpoint
CREATE TABLE "users" (
	"uuid" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"username" text NOT NULL,
	"password" text NOT NULL,
	"role" "role_type" DEFAULT 'user',
	"chat_id" text,
	"profile_picture" text,
	"verified" boolean DEFAULT false,
	"bio" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "users_chat_id_unique" UNIQUE("chat_id")
);
