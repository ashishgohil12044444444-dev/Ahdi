// checks a built final.json against the shots schema and lists every problem: npx tsx scripts/validate-shots.ts projects/<name>/final.json
import fs from "node:fs";
import { shotsFile } from "../src/schema/shots";
const f = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const r = shotsFile.safeParse(f.shots);
if (!r.success) for (const i of r.error.issues) console.log(i.path.join("."), i.message); else console.log("ok");
