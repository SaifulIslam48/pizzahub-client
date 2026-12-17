import { auth } from "../lib/auth";
import { db, mongoClient } from "../lib/db";

async function main() {
  const email = (process.env.ADMIN_EMAIL || "").toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "";
  const name = process.env.ADMIN_NAME || "PizzaHub Admin";
  if (!email || !password) throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD in .env.local");

  const users = db.collection("user");
  if (!(await users.findOne({ email }))) {
    await auth.api.signUpEmail({ body: { name, email, password } });
    console.log("Admin user created:", email);
  } else {
    console.log("User already exists, promoting to admin:", email);
  }
  await users.updateOne({ email }, { $set: { role: "admin", isBlocked: false, emailVerified: true } });
  console.log("Role set to admin ✅");
  await mongoClient.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
