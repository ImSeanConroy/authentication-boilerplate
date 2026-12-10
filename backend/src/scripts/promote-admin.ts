import { eq } from "drizzle-orm";
import { db } from "../db/db.js";
import { user } from "../db/schemas/auth-schema.js";

const email = process.argv[2]?.trim().toLowerCase();

if (!email) {
  console.error("Usage: npm run admin:promote -- <email>");
  process.exit(1);
}

const [updated] = await db
  .update(user)
  .set({ role: "admin" })
  .where(eq(user.email, email))
  .returning({ id: user.id, email: user.email });

if (!updated) {
  console.error(`No user found with email ${email}`);
  process.exit(1);
}

console.log(`Promoted ${updated.email} (${updated.id}) to admin`);
process.exit(0);
