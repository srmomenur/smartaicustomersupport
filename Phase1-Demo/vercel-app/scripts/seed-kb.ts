import "dotenv/config";
import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { db } from "../lib/supabase.js";

const folder = resolve(dirname(fileURLToPath(import.meta.url)), "../../knowledge-base");

const rows = readdirSync(folder)
  .filter((file) => file.endsWith(".md"))
  .map((file) => {
    const content = readFileSync(resolve(folder, file), "utf8").trim();
    const [first = file, ...rest] = content.split("\n");

    return {
      category: file.replace(/\.md$/, "").replace(/-/g, " "),
      title: first.replace(/^#+\s*/, "") || file,
      content: rest.join("\n").trim() || content,
    };
  });

if (!rows.length) throw new Error("No knowledge-base markdown files found");

const { error: clearError } = await db
  .from("kb_chunks")
  .delete()
  .neq("id", "00000000-0000-0000-0000-000000000000");
if (clearError) throw new Error(clearError.message);

const { error } = await db.from("kb_chunks").insert(rows);
if (error) throw new Error(error.message);

console.log(`Seeded ${rows.length} knowledge-base documents into Supabase.`);
