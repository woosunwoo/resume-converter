const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

(async () => {
  // 1. Launch browser
  const browser = await puppeteer.launch();
  const page = await browser.newPage();

  // 2. Read your HTML file
  const filePath = path.join(__dirname, 'resume.html');
  let htmlContent = fs.readFileSync(filePath, 'utf8');

  // 3. Wrap in a basic skeleton if strictly needed (helps with font rendering)
  // We also force -webkit-print-color-adjust to keep your blue headers
  const fullHtml = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8">
        <style>
          body { 
            -webkit-print-color-adjust: exact; 
            print-color-adjust: exact; 
          }

          /* Optional: Hide the footer links included in the raw HTML */
          .list-inline { display: none !important; }

          /* NOTE: Header and content spacing is controlled by resume.html's own CSS
             (e.g., .hmargins, .nameSec, .SECTION_CNTC). We avoid overriding it here
             so the first page layout matches the original template. */


          /* Hide in-editor rename controls so they don't show as text in headers */
          .rename-section { display: none !important; }

          /* Hide builder UI chrome that shows as weird ellipses/pills in PDF */
          .sec-tool,
          .document-tool,
          .section-overlay,
          .para-overlay,
          .btn-icon-tertiary,
          .btn-icon-move,
          .badge-edit {
            display: none !important;
          }

          /* Ensure section heading separators are clearly visible in PDF */
          .skn-hdr3 .heading {
            border-bottom: 1px solid #e3d7da;
            padding-bottom: 4px;
            margin-bottom: 4px;
          }
        </style>
      </head>
      <body>
        ${htmlContent}
      </body>
    </html>
  `;

  // 4. Load content
  await page.setContent(fullHtml, { waitUntil: 'networkidle0' });

  // 5. Generate PDF
  await page.pdf({
    path: 'page1.pdf',
    format: 'Letter',
    printBackground: true, // ESSENTIAL for the blue headers/bars
    margin: {
      top: '0in',
      right: '0in',
      bottom: '0in',
      left: '0in'
    }
  });

  console.log("PDF (page1) created successfully: page1.pdf");

  await browser.close();
})();