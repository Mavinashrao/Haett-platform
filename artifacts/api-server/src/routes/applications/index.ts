import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { partnerApplicationsTable } from "@workspace/db";
import { eq, and, or } from "drizzle-orm";
import { SubmitApplicationBody } from "@workspace/api-zod";
import { authenticate } from "../../middlewares/auth";

const router: IRouter = Router();

router.post("/applications", authenticate, async (req, res): Promise<void> => {
  const userId = req.user!.id;

  if (req.user!.role === "admin") {
    res.status(403).json({ error: "Admins cannot submit applications" });
    return;
  }

  const parsed = SubmitApplicationBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [existing] = await db
    .select()
    .from(partnerApplicationsTable)
    .where(
      and(
        eq(partnerApplicationsTable.userId, userId),
        or(
          eq(partnerApplicationsTable.status, "pending"),
          eq(partnerApplicationsTable.status, "approved"),
        ),
      ),
    );

  if (existing) {
    res.status(409).json({ error: "You already have a pending or approved application" });
    return;
  }

  const { partner_type, business_name, phone, website, audience_size, description } = parsed.data;

  const [application] = await db
    .insert(partnerApplicationsTable)
    .values({
      userId,
      partnerType: partner_type as "Affiliate" | "Influencer" | "Gym" | "Corporate" | "Partner Associate",
      businessName: business_name,
      phone: phone ?? null,
      website: website ?? null,
      audienceSize: audience_size ?? null,
      description: description ?? null,
      status: "pending",
    })
    .returning();

  res.status(201).json({
    id: application.id,
    status: application.status,
    applied_at: application.appliedAt.toISOString(),
  });
});

export default router;
