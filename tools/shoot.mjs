const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('/home/hatch/workspace/tools/shots/node_modules/playwright');

const outDir = path.resolve(process.argv[2] || 'out');
const screenshotsDir = path.resolve(process.argv[3] || 'screenshots');

if (!fs.existsSync(screenshotsDir)) {
  fs.mkdirSync(screenshotsDir, { recursive: true });
}

const mimeTypes = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.json': 'application/json',
  '.png': 'image/png'
};

const server = http.createServer((req, res) => {
  let reqUrl = req.url.split('?')[0];
  let filePath = path.join(outDir, reqUrl === '/' ? 'dashboard/index.html' : reqUrl);
  if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
    filePath = path.join(filePath, 'index.html');
  }
  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('Not found');
    } else {
      const ext = path.extname(filePath);
      res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'application/octet-stream' });
      res.end(content);
    }
  });
});

server.listen(0, async () => {
  const port = server.address().port;
  const url = `http://localhost:${port}/dashboard/`;

  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } });

  try {
    await page.goto(url, { waitUntil: 'networkidle' });
    await page.screenshot({ path: path.join(screenshotsDir, '1-board.png') });

    await page.click('tbody tr');
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(screenshotsDir, '2-detail.png') });

    const closeBtn = await page.$('.close');
    if (closeBtn) await closeBtn.click();
    await page.waitForTimeout(300);

    await page.fill('#q', 'lend');
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(screenshotsDir, '3-filtered.png') });
  } finally {
    await browser.close();
    server.close();
  }
});
