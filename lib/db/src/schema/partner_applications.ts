import { pgTable, serial, integer, varchar, text, pgEnum, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const partnerTypeEnum = pgEnum("partner_type", [
  "Affiliate",
  "Influencer",
  "Gym",
  "Corporate",
  "Partner Associate",
]);

export const applicationStatusEnum = pgEnum("application_status", [
  "pending",
  "approved",
  "rejected",
]);

export const partnerApplicationsTable = pgTable("partner_applications", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .references(() => usersTable.id, { onDelete: "cascade" })
    .notNull(),
  partnerType: partnerTypeEnum("partner_type").notNull(),
  businessName: varchar("business_name", { length: 255 }).notNull(),
  phone: varchar("phone", { length: 50 }),
  website: varchar("website", { length: 500 }),
  audienceSize: integer("audience_size"),
  description: text("description"),
  status: applicationStatusEnum("status").default("pending").notNull(),
  rejectionReason: text("rejection_reason"),
  appliedAt: timestamp("applied_at", { withTimezone: true }).notNull().defaultNow(),
  reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
  reviewedBy: integer("reviewed_by").references(() => usersTable.id),
});

export const insertPartnerApplicationSchema = createInsertSchema(partnerApplicationsTable).omit({
  id: true,
  appliedAt: true,
  reviewedAt: true,
  reviewedBy: true,
});
export type InsertPartnerApplication = z.infer<typeof insertPartnerApplicationSchema>;
export type PartnerApplication = typeof partnerApplicationsTable.$inferSelect;
