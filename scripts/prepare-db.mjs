import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const schemaPath = path.join(root, "prisma", "schema.prisma");
const envPath = path.join(root, ".env");

function readEnvFile(file) {
  if (!fs.existsSync(file)) return {};
  const out = {};
  for (const line of fs.readFileSync(file, "utf8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    out[key] = value;
  }
  return out;
}

const fileEnv = {
  ...readEnvFile(envPath),
  ...readEnvFile(path.join(root, ".env.local")),
};

const databaseUrl =
  process.env.DATABASE_URL || fileEnv.DATABASE_URL || "file:./dev.db";

if (!process.env.DATABASE_URL) {
  process.env.DATABASE_URL = databaseUrl;
}

if (!fs.existsSync(envPath) && !fileEnv.DATABASE_URL) {
  fs.writeFileSync(envPath, `DATABASE_URL="${databaseUrl}"\n`);
} else if (fs.existsSync(envPath)) {
  const current = fs.readFileSync(envPath, "utf8");
  if (!/^DATABASE_URL=/m.test(current)) {
    fs.appendFileSync(envPath, `DATABASE_URL="${databaseUrl}"\n`);
  }
}

const isPostgres =
  databaseUrl.startsWith("postgres://") ||
  databaseUrl.startsWith("postgresql://");
const provider = isPostgres ? "postgresql" : "sqlite";

let schema = fs.readFileSync(schemaPath, "utf8");
schema = schema.replace(
  /provider = "(sqlite|postgresql)"/,
  `provider = "${provider}"`,
);
fs.writeFileSync(schemaPath, schema);

console.log(
  `[folio] database provider=${provider} url=${isPostgres ? "(postgres)" : databaseUrl}`,
);
