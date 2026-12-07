import "dotenv/config";
import { randomBytes } from "node:crypto";
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";
import { hashPassword } from "better-auth/crypto";
import { z } from "zod";
import { getDatabase } from "../src/server/db/client";

const action = process.argv[2];
const customPassword = process.argv.includes("--custom-password");
if (!process.stdin.isTTY || !process.stdout.isTTY || !["provision", "recover"].includes(action)) {
  console.error("Run auth:owner with provision or recover in a private interactive terminal.");
  process.exit(1);
}

let hideInput = false;
const output = new Writable({
  write(chunk, encoding, callback) {
    if (hideInput) callback();
    else process.stdout.write(chunk, encoding, callback);
  },
});
const terminal = createInterface({ input: process.stdin, output, terminal: true, historySize: 0 });
const readLabel = async (prompt: string) => z.string().trim().min(1).max(120).parse(await terminal.question(prompt));
async function readPassword(prompt: string) {
  process.stdout.write(prompt);
  hideInput = true;
  try {
    return await terminal.question("");
  } finally {
    hideInput = false;
    process.stdout.write("\n");
  }
}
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

  const password = customPassword
    ? await readPassword("New owner password (8–128 characters): ")
    : randomBytes(24).toString("base64url");
  if (customPassword) {
    if (password.length < 8 || password.length > 128) {
      console.error("The password must contain 8–128 characters.");
      throw new Error("Invalid password length.");
    }
    if (password !== await readPassword("Confirm new owner password: ")) {
      console.error("The passwords do not match.");
      throw new Error("Password confirmation failed.");
    }
  }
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

  if (customPassword) {
    console.log("Owner password saved. The owner can sign in at /admin/login.");
  } else {
    console.log("Owner password (shown once): " + password);
    console.log("Deliver it privately. The owner can sign in at /admin/login.");
  }
} catch {
  console.error("The owner operation failed or was cancelled. No credentials were issued.");
  process.exitCode = 1;
} finally {
  terminal.close();
  await db.$disconnect();
}
