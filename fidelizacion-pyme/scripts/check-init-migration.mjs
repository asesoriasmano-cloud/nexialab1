// Verifica que la migración inicial sea idéntica a supabase/schema.sql
// (CLAUDE.md: `pnpm db:migrate` aplica schema.sql como migración inicial).
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "supabase");
const schema = readFileSync(join(root, "schema.sql"), "utf8");
const init = readFileSync(join(root, "migrations", "20260101000000_init.sql"), "utf8");

if (schema !== init) {
  console.error(
    "✗ supabase/migrations/20260101000000_init.sql difiere de supabase/schema.sql.\n" +
      "  La migración inicial es inmutable: cambios nuevos van en una migración nueva.",
  );
  process.exit(1);
}
console.log("✔ migración inicial == schema.sql");
