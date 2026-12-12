CREATE TYPE "public"."ACCESS_REQUEST_STATUS" AS ENUM('PENDING', 'APPROVED', 'REJECTED');--> statement-breakpoint
CREATE TABLE "access_request" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" uuid NOT NULL,
	"fullname" text NOT NULL,
	"email" text NOT NULL,
	"message" text,
	"status" "ACCESS_REQUEST_STATUS" DEFAULT 'PENDING' NOT NULL,
	"role_id" bigint,
	"handled_by_profile_id" uuid,
	"handled_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);
--> statement-breakpoint
ALTER TABLE "access_request" ADD CONSTRAINT "access_request_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "public"."organization"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "access_request" ADD CONSTRAINT "access_request_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "public"."role"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "access_request" ADD CONSTRAINT "access_request_handled_by_profile_id_fkey" FOREIGN KEY ("handled_by_profile_id") REFERENCES "public"."profile"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_access_request_organization_status" ON "access_request" USING btree ("organization_id","status");--> statement-breakpoint
CREATE INDEX "idx_access_request_email" ON "access_request" USING btree ("email");