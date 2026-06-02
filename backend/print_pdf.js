import { chromium } from "playwright";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function run() {
  console.log("Launching Chromium browser to print PDF...");
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  
  // Resolve absolute path to portfolio.html
  const htmlPath = path.resolve(__dirname, "..", "portfolio.html");
  const fileUrl = `file:///${htmlPath.replace(/\\/g, "/")}`;
  
  console.log(`Loading portfolio template from: ${fileUrl}`);
  await page.goto(fileUrl);
  
  // Wait for images to render
  await page.waitForTimeout(2000);
  
  const pdfPath = path.resolve(__dirname, "..", "portfolio.pdf");
  console.log(`Printing PDF page layout to: ${pdfPath}`);
  
  await page.pdf({
    path: pdfPath,
    format: "A4",
    printBackground: true,
    margin: {
      top: "0mm",
      right: "0mm",
      bottom: "0mm",
      left: "0mm"
    }
  });

  console.log("PDF generated successfully!");
  await browser.close();
}

run().catch((err) => {
  console.error("PDF generation failed:", err);
  process.exit(1);
});
