const puppeteer = require('puppeteer');

(async () => {
  try {
    const browser = await puppeteer.launch({ headless: 'new' });
    const page = await browser.newPage();
    
    // Catch console logs to see if there are JS errors
    page.on('console', msg => console.log('BROWSER LOG:', msg.text()));
    page.on('pageerror', error => console.log('BROWSER ERROR:', error.message));
    
    await page.goto('http://localhost:8081', { waitUntil: 'networkidle2' });
    
    // Log in
    console.log('Logging in...');
    await page.type('#loginUsername', 'admin');
    await page.type('#loginPassword', 'admin');
    await page.click('button[type="submit"]');
    
    await page.waitForTimeout(1000);
    
    // Click on Restaurant menu
    console.log('Navigating to Restaurant...');
    const restaurantLink = await page.$('a[href="#/admin/restaurant"]');
    if (restaurantLink) {
      await restaurantLink.click();
      await page.waitForTimeout(1000);
    } else {
      console.log('Could not find restaurant link!');
    }
    
    // Dump HTML of the restaurant container
    const appHtml = await page.evaluate(() => {
      const container = document.querySelector('.admin-main-content');
      return container ? container.innerHTML : 'No content';
    });
    
    require('fs').writeFileSync('puppeteer_output.html', appHtml);
    console.log('Done, dumped HTML.');
    
    await browser.close();
  } catch(e) {
    console.error('Puppeteer Script Error:', e);
  }
})();
