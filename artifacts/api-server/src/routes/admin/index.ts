import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { partnerApplicationsTable, usersTable, discountCodesTable } from "@workspace/db";
import { eq, count } from "drizzle-orm";
import {
  ListAdminApplicationsQueryParams,
  ApproveApplicationParams,
  RejectApplicationParams,
  RejectApplicationBody,
  ToggleDiscountCodeParams,
} from "@workspace/api-zod";
import { authenticate, requireAdmin } from "../../middlewares/auth";

const router: IRouter = Router();

function generateCode(partnerType: string): string {
  const abbrevMap: Record<string, string> = {
    Affiliate: "AFF",
    Influencer: "INF",
    Gym: "GYM",
    Corporate: "CORP",
    "Partner Associate": "PA",
  };
  const abbrev = abbrevMap[partnerType] ?? "PTR";
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let random = "";
  for (let i = 0; i < 6; i++) {
    random += chars[Math.floor(Math.random() * chars.length)];
  }
  return `HAETT-${abbrev}-${random}`;
}

router.get("/admin/applications", authenticate, requireAdmin, async (req, res): Promise<void> => {
  const params = ListAdminApplicationsQueryParams.safeParse(req.query);
  const statusFilter = params.success ? params.data.status : "all";

  const pendingCount = await db
    .select({ count: count() })
    .from(partnerApplicationsTable)
    .where(eq(partnerApplicationsTable.status, "pending"));
  const approvedCount = await db
    .select({ count: count() })
    .from(partnerApplicationsTable)
    .where(eq(partnerApplicationsTable.status, "approved"));
  const rejectedCount = await db
    .select({ count: count() })
    .from(partnerApplicationsTable)
    .where(eq(partnerApplicationsTable.status, "rejected"));

  const counts = {
    pending: Number(pendingCount[0]?.count ?? 0),
    approved: Number(approvedCount[0]?.count ?? 0),
    rejected: Number(rejectedCount[0]?.count ?? 0),
    all: 0,
  };
  counts.all = counts.pending + counts.approved + counts.rejected;

  let applicationsQuery = db
    .select({
      app: partnerApplicationsTable,
      user: {
        id: usersTable.id,
        name: usersTable.name,
        email: usersTable.email,
      },
    })
    .from(partnerApplicationsTable)
    .innerJoin(usersTable, eq(partnerApplicationsTable.userId, usersTable.id));

  let applications: Array<{app: typeof partnerApplicationsTable.$inferSelect; user: {id: number; name: string; email: string}}>;
  if (statusFilter && statusFilter !== "all") {
    applications = await applicationsQuery.where(
      eq(partnerApplicationsTable.status, statusFilter as "pending" | "approved" | "rejected"),
    );
  } else {
    applications = await applicationsQuery;
  }

  const appIds = applications
    .filter((a) => a.app.status === "approved")
    .map((a) => a.app.id);

  const codesMap: Record<number, typeof discountCodesTable.$inferSelect[]> = {};
  for (const appId of appIds) {
    const codes = await db
      .select()
      .from(discountCodesTable)
      .where(eq(discountCodesTable.applicationId, appId));
    codesMap[appId] = codes;
  }

  const formatted = applications.map(({ app, user }) => ({
    id: app.id,
    status: app.status,
    partner_type: app.partnerType,
    business_name: app.businessName,
    website: app.website ?? null,
    audience_size: app.audienceSize ?? null,
    description: app.description ?? null,
    applied_at: app.appliedAt.toISOString(),
    rejection_reason: app.rejectionReason ?? null,
    applicant: user,
    codes: (codesMap[app.id] ?? []).map((c) => ({
      id: c.id,
      code: c.code,
      is_active: c.isActive,
      discount_type: c.discountType,
      discount_value: parseFloat(c.discountValue),
      times_used: c.timesUsed,
      total_discount_given: parseFloat(c.totalDiscountGiven),
      expires_at: c.expiresAt?.toISOString() ?? null,
      created_at: c.createdAt.toISOString(),
    })),
  }));

  res.json({ counts, applications: formatted });
});

router.post(
  "/admin/applications/:id/approve",
  authenticate,
  requireAdmin,
  async (req, res): Promise<void> => {
    const params = ApproveApplicationParams.safeParse(req.params);
    if (!params.success) {
      res.status(400).json({ error: "Invalid application id" });
      return;
    }

    const appId = params.data.id;
    const [application] = await db
      .select()
      .from(partnerApplicationsTable)
      .where(eq(partnerApplicationsTable.id, appId));

    if (!application) {
      res.status(404).json({ error: "Application not found" });
      return;
    }

    await db
      .update(partnerApplicationsTable)
      .set({ status: "approved", reviewedAt: new Date(), reviewedBy: req.user!.id })
      .where(eq(partnerApplicationsTable.id, appId));

    const code = generateCode(application.partnerType);
    const [discountCode] = await db
      .insert(discountCodesTable)
      .values({
        applicationId: appId,
        userId: application.userId,
        code,
        discountType: "percentage",
        discountValue: "20",
        timesUsed: 0,
        totalDiscountGiven: "0",
        isActive: true,
      })
      .returning();

    res.json({
      message: "Application approved",
      application_id: appId,
      discount_code: {
        id: discountCode.id,
        code: discountCode.code,
        is_active: discountCode.isActive,
        discount_type: discountCode.discountType,
        discount_value: parseFloat(discountCode.discountValue),
        times_used: discountCode.timesUsed,
        total_discount_given: parseFloat(discountCode.totalDiscountGiven),
        expires_at: discountCode.expiresAt?.toISOString() ?? null,
        created_at: discountCode.createdAt.toISOString(),
      },
    });
  },
);

router.post(
  "/admin/applications/:id/reject",
  authenticate,
  requireAdmin,
  async (req, res): Promise<void> => {
    const params = RejectApplicationParams.safeParse(req.params);
    if (!params.success) {
      res.status(400).json({ error: "Invalid application id" });
      return;
    }

    const parsed = RejectApplicationBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Rejection reason is required" });
      return;
    }

    const appId = params.data.id;
    const [application] = await db
      .select()
      .from(partnerApplicationsTable)
      .where(eq(partnerApplicationsTable.id, appId));

    if (!application) {
      res.status(404).json({ error: "Application not found" });
      return;
    }

    await db
      .update(partnerApplicationsTable)
      .set({
        status: "rejected",
        rejectionReason: parsed.data.reason,
        reviewedAt: new Date(),
        reviewedBy: req.user!.id,
      })
      .where(eq(partnerApplicationsTable.id, appId));

    res.json({ message: "Application rejected", application_id: appId });
  },
);

router.patch(
  "/admin/codes/:id/toggle",
  authenticate,
  requireAdmin,
  async (req, res): Promise<void> => {
    const params = ToggleDiscountCodeParams.safeParse(req.params);
    if (!params.success) {
      res.status(400).json({ error: "Invalid code id" });
      return;
    }

    const codeId = params.data.id;
    const [code] = await db
      .select()
      .from(discountCodesTable)
      .where(eq(discountCodesTable.id, codeId));

    if (!code) {
      res.status(404).json({ error: "Code not found" });
      return;
    }

    const [updated] = await db
      .update(discountCodesTable)
      .set({ isActive: !code.isActive })
      .where(eq(discountCodesTable.id, codeId))
      .returning();

    res.json({
      id: updated.id,
      code: updated.code,
      is_active: updated.isActive,
      discount_type: updated.discountType,
      discount_value: parseFloat(updated.discountValue),
      times_used: updated.timesUsed,
      total_discount_given: parseFloat(updated.totalDiscountGiven),
      expires_at: updated.expiresAt?.toISOString() ?? null,
      created_at: updated.createdAt.toISOString(),
    });
  },
);

export default router;
