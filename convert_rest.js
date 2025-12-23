const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

(async () => {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();

  const filePath = path.join(__dirname, 'resume.html');
  let htmlContent = fs.readFileSync(filePath, 'utf8');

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

          /* For the 'rest' PDF, normalize page margins so all pages use the
             internal resume padding instead of @page margins. This keeps
             alignment consistent with the first-page PDF when stitched. */
          @page {
            margin: 0;
          }

          /* Optional: Hide the footer links included in the raw HTML */
          .list-inline { display: none !important; }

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

  await page.setContent(fullHtml, { waitUntil: 'networkidle0' });

  await page.pdf({
    path: 'rest.pdf',
    format: 'Letter',
    printBackground: true,
    margin: {
      top: '0in',
      right: '0in',
      bottom: '0in',
      left: '0in'
    }
  });

  console.log("PDF (rest) created successfully: rest.pdf");
  await browser.close();
})();
