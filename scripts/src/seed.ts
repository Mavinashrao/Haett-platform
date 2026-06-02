import bcrypt from "bcrypt";
import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import { usersTable, partnerApplicationsTable, discountCodesTable } from "../../lib/db/src/schema/index.js";

const { Pool } = pg;

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL must be set");
}

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle(pool);

async function seed() {
  console.log("Seeding database...");

  const adminHash = await bcrypt.hash("admin123", 10);
  const userHash = await bcrypt.hash("user123", 10);
  const approvedHash = await bcrypt.hash("approved123", 10);

  const [admin] = await db
    .insert(usersTable)
    .values({ email: "admin@haett.com", passwordHash: adminHash, name: "Admin", role: "admin" })
    .onConflictDoNothing()
    .returning();

  const [testUser] = await db
    .insert(usersTable)
    .values({ email: "user@haett.com", passwordHash: userHash, name: "Jane Doe", role: "user" })
    .onConflictDoNothing()
    .returning();

  const [approvedUser] = await db
    .insert(usersTable)
    .values({ email: "approved@haett.com", passwordHash: approvedHash, name: "Alex Partner", role: "user" })
    .onConflictDoNothing()
    .returning();

  console.log("Users created:", { admin: admin?.email, testUser: testUser?.email, approvedUser: approvedUser?.email });

  if (testUser) {
    const [pendingApp] = await db
      .insert(partnerApplicationsTable)
      .values({
        userId: testUser.id,
        partnerType: "Influencer",
        businessName: "Jane's Kitchen",
        phone: "+91 9876543210",
        website: "https://instagram.com/janeskitchen",
        audienceSize: 50000,
        description: "I create healthy meal content for my 50k Instagram followers.",
        status: "pending",
      })
      .onConflictDoNothing()
      .returning();
    console.log("Pending application created:", pendingApp?.id);
  }

  if (approvedUser && admin) {
    const [approvedApp] = await db
      .insert(partnerApplicationsTable)
      .values({
        userId: approvedUser.id,
        partnerType: "Influencer",
        businessName: "Alex Fitness Hub",
        phone: "+91 9988776655",
        website: "https://instagram.com/alexfitness",
        audienceSize: 120000,
        description: "Fitness and nutrition influencer with 120k followers across platforms.",
        status: "approved",
        reviewedAt: new Date(),
        reviewedBy: admin.id,
      })
      .onConflictDoNothing()
      .returning();

    if (approvedApp) {
      await db.insert(discountCodesTable).values([
        {
          applicationId: approvedApp.id,
          userId: approvedUser.id,
          code: "HAETT-INF-A3B7K2",
          discountType: "percentage",
          discountValue: "20",
          timesUsed: 145,
          totalDiscountGiven: "29000.00",
          isActive: true,
        },
        {
          applicationId: approvedApp.id,
          userId: approvedUser.id,
          code: "HAETT-INF-X9P2M4",
          discountType: "percentage",
          discountValue: "15",
          timesUsed: 38,
          totalDiscountGiven: "5700.00",
          isActive: true,
        },
        {
          applicationId: approvedApp.id,
          userId: approvedUser.id,
          code: "HAETT-INF-Z1Q8N6",
          discountType: "fixed",
          discountValue: "100",
          timesUsed: 12,
          totalDiscountGiven: "1200.00",
          isActive: false,
        },
      ]).onConflictDoNothing();
      console.log("Approved application and 3 discount codes created");
    }
  }

  console.log("Seed complete!");
  await pool.end();
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
