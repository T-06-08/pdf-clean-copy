import { cp, mkdir, rm } from "node:fs/promises";
import path from "node:path";

const source = path.join(process.cwd(), "node_modules", "pdfjs-dist");
const destination = path.join(process.cwd(), "public", "pdfjs");
const directories = ["cmaps", "standard_fonts"];

await rm(destination, { recursive: true, force: true });
await mkdir(destination, { recursive: true });

for (const directory of directories) {
  await cp(
    path.join(source, directory),
    path.join(destination, directory),
    { recursive: true },
  );
}

console.log(`Copied PDF.js ${directories.join(" and ")} into public/pdfjs.`);
