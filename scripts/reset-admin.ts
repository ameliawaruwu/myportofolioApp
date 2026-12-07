/**
 * Sets a new password (and optionally a new email) for the CMS admin.
 *
 *   1. Fill ADMIN_PASSWORD (min 8 chars) in .env. ADMIN_EMAIL is optional:
 *      - empty      -> the only admin account keeps its email
 *      - filled     -> that admin is updated; if it doesn't exist yet and there
 *                      is exactly one admin, that admin's email is changed to it
 *   2. Run:  npm run admin:reset
 *
 *   npm run admin:reset -- --list   -> only shows the admin email(s)
 *
 * The password is stored as a bcrypt hash; it is never printed.
 */
import "dotenv/config";
import bcrypt from "bcryptjs";
import { initDatabase, loadDB, saveDB } from "../db";

async function main() {
  await initDatabase();
  const data = await loadDB();

  if (process.argv.includes("--list")) {
    if (data.users.length === 0) console.log("Belum ada akun admin.");
    for (const u of data.users) console.log(`- ${u.email}`);
    return;
  }

  const email = (process.env.ADMIN_EMAIL || "").trim();
  const password = process.env.ADMIN_PASSWORD || "";
  if (password.length < 8) {
    throw new Error("Isi ADMIN_PASSWORD di .env (minimal 8 karakter), lalu jalankan lagi.");
  }

  let user = email ? data.users.find((u) => u.email.toLowerCase() === email.toLowerCase()) : undefined;
  if (!user) {
    if (data.users.length === 1) {
      user = data.users[0];
    } else if (data.users.length === 0 && email) {
      user = { id: "admin_1", email, password: "" };
      data.users.push(user);
    } else if (!email) {
      throw new Error(`Ada ${data.users.length} akun admin. Isi ADMIN_EMAIL di .env untuk memilih yang mana.`);
    } else {
      throw new Error(`Admin ${email} tidak ditemukan. Lihat daftarnya dengan: npm run admin:reset -- --list`);
    }
  }

  const oldEmail = user.email;
  if (email) user.email = email;
  user.password = await bcrypt.hash(password, 12);
  await saveDB(data);

  console.log(
    oldEmail === user.email
      ? `Password admin ${user.email} berhasil diganti.`
      : `Admin ${oldEmail} diganti menjadi ${user.email}, dengan password baru.`
  );
  console.log("Silakan login ulang di /xadmin.");
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Gagal:", err.message || err);
    process.exit(1);
  });
