import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { after, before, test } from "node:test";
import { preview } from "vite";

let server;
let origin;

before(async () => {
  server = await preview({
    configFile: false,
    preview: { host: "127.0.0.1", port: 0, open: false },
  });
  origin = `http://127.0.0.1:${server.httpServer.address().port}`;
});

after(async () => {
  if (server) await new Promise((resolve, reject) => {
    server.httpServer.close((error) => error ? reject(error) : resolve());
  });
});

test("build contains a static app entry and browser assets", async () => {
  const html = await readFile(new URL("../dist/index.html", import.meta.url), "utf8");
  assert.match(html, /<html lang="ko">/);
  assert.match(html, /<title>CON — 잘하는 사람과 제대로 연결되다<\/title>/);
  assert.match(html, /<div id="root"><\/div>/);
  const assets = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map((match) => match[1]);
  assert.ok(assets.some((asset) => asset.endsWith(".js")));
  assert.ok(assets.some((asset) => asset.endsWith(".css")));
  for (const asset of assets) {
    const response = await fetch(`${origin}${asset}`);
    assert.equal(response.status, 200, asset);
    const body = await response.text();
    assert.ok(body.length > 0, asset);
    assert.doesNotMatch(body, /\/api\/v1|NEXT_PUBLIC_API|OAUTH_START_URL/);
  }
  const entries = await readdir(new URL("../dist/", import.meta.url));
  assert.ok(!entries.includes("server"), "no server bundle is required");
  assert.ok(!entries.includes("_worker.js"), "no Worker is required");
});

test("direct page URLs serve the same static SPA entry", async () => {
  const entry = await readFile(new URL("../dist/index.html", import.meta.url), "utf8");
  for (const path of [
    "/", "/freelancers", "/freelancers?keyword=React&category=WEB_DEVELOPMENT",
    "/freelancers/freelancer_001", "/services", "/services/service_001",
    "/auth/login", "/auth/signup/terms", "/auth/signup/profile",
    "/auth/signup/verify", "/auth/signup/complete", "/dashboard",
    "/messages/room_001", "/orders/order_001", "/projects/new",
    "/my/profile", "/my/wallet/charge", "/my/wallet/withdraw",
    "/seller/profile", "/seller/services/new",
  ]) {
    const response = await fetch(`${origin}${path}`);
    assert.equal(response.status, 200, path);
    assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i, path);
    assert.equal(await response.text(), entry, path);
  }
});

test("brand, preview image and local fonts remain available", async () => {
  for (const [path, contentType] of [
    ["/assets/brand/con-logo.svg", /image\/svg\+xml/],
    ["/og-v4.png", /image\/png/],
    ["/fonts/paperlogy/Paperlogy-4Regular.woff2", /font\/woff2/],
    ["/fonts/paperlogy/Paperlogy-8ExtraBold.woff2", /font\/woff2/],
  ]) {
    const response = await fetch(`${origin}${path}`);
    assert.equal(response.status, 200, path);
    assert.match(response.headers.get("content-type") ?? "", contentType, path);
  }
});
