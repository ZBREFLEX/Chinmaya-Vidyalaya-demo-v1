import { chromium } from 'playwright';
const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
for(const width of [1440,768,390,360]){
 const page=await browser.newPage({viewport:{width,height:950},reducedMotion:'reduce'});
 page.on('pageerror',e=>console.log('ERROR',e.message));
 await page.goto('http://127.0.0.1:5174/incampus/infrastructure',{waitUntil:'networkidle'});
 // Trigger each entrance for a complete layout screenshot.
 await page.locator('#campus-explorer').scrollIntoViewIfNeeded();
 await page.evaluate(()=>window.scrollTo(0,0));
 await page.screenshot({path:`tmp/qa/infrastructure-${width}.png`,fullPage:true});
 console.log(width,await page.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth,header:document.querySelector('.navbar__inner').getBoundingClientRect().width,body:innerWidth,tiles:document.querySelectorAll('.infra-tile').length})));
 await page.close();
}
await browser.close();
