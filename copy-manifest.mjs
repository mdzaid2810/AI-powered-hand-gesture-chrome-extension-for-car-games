import { copyFile, mkdir } from "node:fs/promises";
await mkdir("dist", { recursive: true });
await copyFile("manifest.json", "dist/manifest.json");
await copyFile("service-worker.js", "dist/service-worker.js");
await copyFile("content.js", "dist/content.js");
