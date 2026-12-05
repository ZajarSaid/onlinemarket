import "dotenv/config";
import { randomBytes } from "node:crypto";
import { createInterface } from "node:readline/promises";
import { hashPassword } from "better-auth/crypto";
import { z } from "zod";
import { getDatabase } from "../src/server/db/client";

const action = process.argv[2];
if (!process.stdin.isTTY || !process.stdout.isTTY || !["provision", "recover"].includes(action)) {
  console.error("Run auth:owner with provision or recover in a private interactive terminal.");
  process.exit(1);
}

const terminal = createInterface({ input: process.stdin, output: process.stdout });
const readLabel = async (prompt: string) => z.string().trim().min(1).max(120).parse(await terminal.question(prompt));
const db = getDatabase();

try {
  const operator = await readLabel("Operator name or ID: ");
  const email = z.email().max(254).parse((await terminal.question("Owner email: ")).trim().toLowerCase());
  const name = action === "provision" ? await readLabel("Owner display name: ") : "";
  if (action === "recover" && await terminal.question(
    "After verifying the owner out of band and pausing application traffic, type RECOVER: ",
  ) !== "RECOVER") {
    throw new Error("Recovery confirmation missing.");
  }

  const password = randomBytes(24).toString("base64url");
  const hashedPassword = await hashPassword(password);
  await db.$transaction(async (tx) => {
    const current = await tx.user.findUnique({ where: { ownerSlot: "owner" } });
    if (action === "provision") {
      if (current) throw new Error("An owner already exists.");
      const owner = await tx.user.create({ data: { name, email, ownerSlot: "owner" } });
      await tx.account.create({ data: {
        accountId: owner.id,
        userId: owner.id,
        providerId: "credential",
        password: hashedPassword,
      } });
      await tx.ownerAuthAudit.create({ data: { ownerId: owner.id, action, operator } });
      return;
    }

    if (!current || current.email !== email) throw new Error("Owner does not match.");
    await tx.account.update({
      where: { providerId_accountId: { providerId: "credential", accountId: current.id } },
      data: { password: hashedPassword },
    });
    await tx.session.deleteMany({ where: { userId: current.id } });
    await tx.twoFactor.deleteMany({ where: { userId: current.id } });
    // Owner-only auth uses this table for pending challenges and their attempt counters.
    await tx.verification.deleteMany();
    await tx.user.update({ where: { id: current.id }, data: { twoFactorEnabled: false } });
    await tx.ownerAuthAudit.create({ data: { ownerId: current.id, action, operator } });
  }, { isolationLevel: "Serializable" });

  console.log("Owner password (shown once): " + password);
  console.log("Deliver it privately. The owner can sign in at /admin/login.");
} catch {
  console.error("The owner operation failed or was cancelled. No credentials were issued.");
  process.exitCode = 1;
} finally {
  terminal.close();
  await db.$disconnect();
}
