import { pgTable, serial, integer, varchar, pgEnum, boolean, decimal, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";
import { partnerApplicationsTable } from "./partner_applications";

export const discountTypeEnum = pgEnum("discount_type", ["percentage", "fixed"]);

export const discountCodesTable = pgTable("discount_codes", {
  id: serial("id").primaryKey(),
  applicationId: integer("application_id")
    .references(() => partnerApplicationsTable.id, { onDelete: "cascade" })
    .notNull(),
  userId: integer("user_id")
    .references(() => usersTable.id, { onDelete: "cascade" })
    .notNull(),
  code: varchar("code", { length: 50 }).unique().notNull(),
  discountType: discountTypeEnum("discount_type").notNull(),
  discountValue: decimal("discount_value", { precision: 10, scale: 2 }).notNull(),
  timesUsed: integer("times_used").default(0).notNull(),
  totalDiscountGiven: decimal("total_discount_given", { precision: 10, scale: 2 }).default("0").notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertDiscountCodeSchema = createInsertSchema(discountCodesTable).omit({
  id: true,
  createdAt: true,
});
export type InsertDiscountCode = z.infer<typeof insertDiscountCodeSchema>;
export type DiscountCode = typeof discountCodesTable.$inferSelect;
