/**
 * Regenerates the English side of every multilingual field in the database
 * from its Indonesian text (profile, projects, experiences, custom sections…).
 *
 *   npm run i18n:translate
 *
 * New saves from the admin are translated automatically; this is for content
 * that was entered before automatic translation existed.
 */
import "dotenv/config";
import { initDatabase, loadDB, saveDB } from "../db";
import { translateDeep } from "../translate";

async function main() {
  await initDatabase();
  const data = await loadDB();
  let total = 0;
  total += await translateDeep(data.profileSettings);
  for (const key of ["skills", "experiences", "educations", "certifications", "projects", "customSections"] as const) {
    total += await translateDeep(data[key]);
  }
  await saveDB(data);
  console.log(`Selesai: ${total} teks diterjemahkan ke English.`);
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Gagal:", err.message || err);
    process.exit(1);
  });
