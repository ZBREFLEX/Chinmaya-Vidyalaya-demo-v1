import {chromium} from 'playwright';
const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
for(const width of [1440,768,390,360]){
 const page=await browser.newPage({viewport:{width,height:950},reducedMotion:'reduce'});
 page.on('pageerror',e=>console.log('ERROR',e.message));
 await page.goto('http://127.0.0.1:5174/incampus/facilities',{waitUntil:'networkidle'});
 for(const id of ['library','laboratories','digital-classrooms','playground','basketball-court','sick-bay','transport'])await page.locator('#'+id).scrollIntoViewIfNeeded();
 await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
 await page.screenshot({path:`tmp/qa/facilities-${width}.png`,fullPage:true});
 console.log(width,await page.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth,headings:document.querySelectorAll('main article > h3,main article h3').length})));
 await page.close();
}
await browser.close();
