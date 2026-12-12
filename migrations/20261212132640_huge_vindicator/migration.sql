DROP INDEX "member_organizationId_userId_idx";--> statement-breakpoint
DROP INDEX "member_userId_idx";--> statement-breakpoint
CREATE UNIQUE INDEX "member_userId_idx" ON "member" ("user_id");--> statement-breakpoint
CREATE INDEX "member_organizationId_idx" ON "member" ("organization_id");