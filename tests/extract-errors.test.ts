import fs from "node:fs";
import path from "node:path";
import { expect, it } from "vitest";
import { extractPages } from "../src/core/extract";
import { loadPdf } from "./pdf-loader";

it("rejects a password-protected PDF with PDF.js's PasswordException", async () => {
  const data = new Uint8Array(
    fs.readFileSync(
      path.join(process.cwd(), "tests", "fixtures", "encrypted.pdf"),
    ),
  );

  await expect(extractPages(loadPdf, data)).rejects.toMatchObject({
    name: "PasswordException",
  });
});
