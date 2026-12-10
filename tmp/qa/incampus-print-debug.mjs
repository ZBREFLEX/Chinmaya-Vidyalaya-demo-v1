import {chromium} from 'playwright';
const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const page=await browser.newPage({viewport:{width:1440,height:950},reducedMotion:'reduce'});
await page.goto('http://127.0.0.1:5174/incampus',{waitUntil:'networkidle'});
await page.emulateMedia({media:'print'});
console.log(await page.locator('.fac-chapter img').evaluateAll(els=>els.map(e=>({src:e.getAttribute('src'),h:e.getBoundingClientRect().height,w:e.getBoundingClientRect().width,disp:getComputedStyle(e).display,panel:e.closest('.fac-lab-panel')&&getComputedStyle(e.closest('.fac-lab-panel')).display,natural:e.naturalWidth}))));
await page.pdf({path:'tmp/qa/incampus-print.pdf',format:'A4',printBackground:true,margin:{top:'12mm',bottom:'12mm',left:'12mm',right:'12mm'}});
console.log('postpdf',await page.locator('.fac-chapter img:visible').count());
await browser.close();
