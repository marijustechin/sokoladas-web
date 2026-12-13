#!/usr/bin/env node
/**
 * Laukti, kol PostgreSQL priims ryšius. Naudojama `pnpm dev` ir CI.
 */
import net from "node:net";

const url = new URL(process.env.DATABASE_URL ?? "postgresql://sokoladas:sokoladas-dev-pass@localhost:5433/sokoladas");
const host = url.hostname;
const port = Number(url.port || 5432);
const deadline = Date.now() + 60_000;

function tryConnect() {
  return new Promise((resolve) => {
    const socket = net.connect({ host, port });
    socket.once("connect", () => {
      socket.end();
      resolve(true);
    });
    socket.once("error", () => resolve(false));
  });
}

while (Date.now() < deadline) {
  if (await tryConnect()) {
    console.log(`PostgreSQL pasiekiamas ${host}:${port}`);
    process.exit(0);
  }
  await new Promise((resolve) => setTimeout(resolve, 1000));
}

console.error(`Nepavyko prisijungti prie PostgreSQL ${host}:${port} per 60 s`);
process.exit(1);
