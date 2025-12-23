// Stitch page1.pdf (first page) and rest.pdf (pages 2..end) into Sunwoo_Yang_Resume.pdf
// Requires: npm install pdf-lib

const fs = require('fs');
const path = require('path');
const { PDFDocument } = require('pdf-lib');

(async () => {
  const page1Path = path.join(__dirname, 'page1.pdf');
  const restPath = path.join(__dirname, 'rest.pdf');
  const outPath = path.join(__dirname, 'Sunwoo_Yang_Resume.pdf');

  const page1Bytes = fs.readFileSync(page1Path);
  const restBytes = fs.readFileSync(restPath);

  const page1Doc = await PDFDocument.load(page1Bytes);
  const restDoc = await PDFDocument.load(restBytes);

  const merged = await PDFDocument.create();

  // Copy first page from page1.pdf
  const [firstPage] = await merged.copyPages(page1Doc, [0]);
  merged.addPage(firstPage);

  // Copy pages 2..end from rest.pdf (skip its first page)
  const restPageCount = restDoc.getPageCount();
  if (restPageCount > 1) {
    const restPages = await merged.copyPages(
      restDoc,
      Array.from({ length: restPageCount - 1 }, (_, i) => i + 1)
    );
    restPages.forEach(p => merged.addPage(p));
  }

  const mergedBytes = await merged.save();
  fs.writeFileSync(outPath, mergedBytes);

  console.log('Stitched PDF created successfully: Sunwoo_Yang_Resume.pdf');
})();
