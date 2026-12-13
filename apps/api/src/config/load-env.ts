import { existsSync } from "node:fs";
import path from "node:path";
import { config } from "dotenv";

/**
 * DEV metu `.env` laikomas repo šaknyje. Docker aplinkoje kintamieji ateina iš
 * compose, todėl failo nebuvimas yra normalu.
 */
const candidates = [
  path.resolve(process.cwd(), ".env"),
  path.resolve(process.cwd(), "../../.env"),
  path.resolve(__dirname, "../../../../.env"),
];

for (const candidate of candidates) {
  if (existsSync(candidate)) {
    config({ path: candidate });
    break;
  }
}
