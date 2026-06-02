import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { partnerApplicationsTable, discountCodesTable } from "@workspace/db";
import { eq, and, sum } from "drizzle-orm";
import { authenticate } from "../../middlewares/auth";

const router: IRouter = Router();

router.get("/partner/dashboard", authenticate, async (req, res): Promise<void> => {
  const userId = req.user!.id;

  const [application] = await db
    .select()
    .from(partnerApplicationsTable)
    .where(
      and(
        eq(partnerApplicationsTable.userId, userId),
        eq(partnerApplicationsTable.status, "approved"),
      ),
    );

  if (!application) {
    res.status(403).json({ error: "You are not an approved partner" });
    return;
  }

  const codes = await db
    .select()
    .from(discountCodesTable)
    .where(eq(discountCodesTable.applicationId, application.id));

  const totalUses = codes.reduce((acc, c) => acc + c.timesUsed, 0);
  const totalDiscountGiven = codes.reduce(
    (acc, c) => acc + parseFloat(c.totalDiscountGiven),
    0,
  );

  res.json({
    partner: {
      partner_type: application.partnerType,
      business_name: application.businessName,
      approved_at: application.reviewedAt?.toISOString() ?? null,
    },
    summary: {
      total_codes: codes.length,
      total_uses: totalUses,
      total_discount_given: totalDiscountGiven,
    },
    codes: codes.map((c) => ({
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
  });
});

export default router;
