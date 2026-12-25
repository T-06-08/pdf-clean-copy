import fs from "node:fs";
import path from "node:path";
import PDFDocument from "pdfkit";

const PAGE_WIDTH = 612;
const PAGE_HEIGHT = 792;
const OUTPUT_DIR = path.join(process.cwd(), "public", "samples");

fs.mkdirSync(OUTPUT_DIR, { recursive: true });

function newDocument(title) {
  return new PDFDocument({
    size: [PAGE_WIDTH, PAGE_HEIGHT],
    margin: 0,
    autoFirstPage: false,
    info: {
      Title: title,
      Author: "PDF Clean Copy fixtures",
      CreationDate: new Date(0),
    },
  });
}

async function save(name, title, build) {
  const document = newDocument(title);
  const chunks = [];
  document.on("data", (chunk) => chunks.push(chunk));
  const ended = new Promise((resolve, reject) => {
    document.on("end", resolve);
    document.on("error", reject);
  });

  build(document);
  document.end();
  await ended;

  fs.writeFileSync(path.join(OUTPUT_DIR, name), Buffer.concat(chunks));
}

function text(document, value, x, y, size = 12, font = "Helvetica") {
  document
    .font(font)
    .fontSize(size)
    .fillColor("#111111")
    .text(value, x, y, { lineBreak: false });
}

await save("single-column.pdf", "Single column", (document) => {
  document.addPage();
  text(document, "A Single Column Sample", 72, 60, 20, "Helvetica-Bold");
  text(document, "This PDF is intentionally simple.", 72, 120);
  text(document, "It should be converted into one", 72, 135);
  text(document, "clean paragraph.", 72, 150);
  text(document, "A second paragraph sits below.", 72, 190);
  text(document, "It stays on one line.", 72, 205);
});

await save("two-column.pdf", "Two columns", (document) => {
  document.addPage();
  text(
    document,
    "A Full-Width Heading Spanning Both Columns",
    72,
    50,
    18,
    "Helvetica-Bold",
  );

  text(document, "Left column starts", 72, 100);
  text(document, "here and continues", 72, 115);
  text(document, "on a third line.", 72, 130);
  text(document, "A second left paragraph.", 72, 170);

  text(document, "Right column starts", 332, 100);
  text(document, "on its own side.", 332, 115);
  text(document, "It must come after the", 332, 130);
  text(document, "whole left column.", 332, 145);
});

await save("headers-footers.pdf", "Headers and footers", (document) => {
  ["one", "two", "three"].forEach((word, index) => {
    document.addPage();
    text(document, "Quarterly Notes", 72, 30, 9);
    text(document, `Body of page ${word}.`, 72, 150);
    text(document, `Page ${index + 1} of 3`, 72, 750, 9);
  });
});

await save("mixed-layout.pdf", "Mixed layout", (document) => {
  document.addPage();
  text(
    document,
    "A Mixed Layout with Full-Width Headings and Two Columns",
    72,
    50,
    18,
    "Helvetica-Bold",
  );

  text(document, "First band left line one.", 72, 100);
  text(document, "First band left line two.", 72, 115);
  text(document, "First band right line one.", 332, 100);
  text(document, "First band right line two.", 332, 115);

  text(
    document,
    "Second Band: Another Full-Width Section Heading",
    72,
    150,
    16,
    "Helvetica-Bold",
  );

  text(document, "Second band left line one.", 72, 200);
  text(document, "Second band left line two.", 72, 215);
  text(document, "Second band right line one.", 332, 200);
  text(document, "Second band right line two.", 332, 215);
});

await save("edge-cases.pdf", "Edge cases", (document) => {
  document.addPage();
  text(document, "A hyphenated word: inter-", 72, 100);
  text(document, "national.", 72, 115);
  text(document, "A code: COVID-", 72, 130);
  text(document, "19.", 72, 145);
  text(document, "A compound: non-", 72, 160);
  text(document, "English.", 72, 175);
  text(document, "A paragraph break follows.", 72, 215);
  text(document, "Another paragraph.", 72, 255);

  // A page with no text layer at all.
  document.addPage();
});

async function saveEncryptedFixture() {
  const document = new PDFDocument({
    size: [PAGE_WIDTH, PAGE_HEIGHT],
    margin: 0,
    autoFirstPage: false,
    userPassword: "secret",
    ownerPassword: "owner-secret",
    info: {
      Title: "Encrypted fixture",
      Author: "PDF Clean Copy fixtures",
      CreationDate: new Date(0),
    },
  });
  const chunks = [];
  document.on("data", (chunk) => chunks.push(chunk));
  const ended = new Promise((resolve, reject) => {
    document.on("end", resolve);
    document.on("error", reject);
  });

  document.addPage();
  text(document, "This page is locked.", 72, 100);
  document.end();
  await ended;

  const outputDir = path.join(process.cwd(), "tests", "fixtures");
  fs.mkdirSync(outputDir, { recursive: true });
  fs.writeFileSync(path.join(outputDir, "encrypted.pdf"), Buffer.concat(chunks));
}

await saveEncryptedFixture();

console.log(`Wrote fixtures to ${OUTPUT_DIR}`);
