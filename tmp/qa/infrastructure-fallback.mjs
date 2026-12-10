import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const page=await browser.newPage({viewport:{width:1440,height:950},reducedMotion:'reduce'});
await page.addInitScript(()=>{window.IntersectionObserver=undefined;document.startViewTransition=undefined;});
await page.goto('http://127.0.0.1:5174/incampus/infrastructure',{waitUntil:'networkidle'});
assert.equal(await page.locator('.infra-tile').count(),9);
assert.equal(await page.locator('.infra-tile.infra-awaiting').count(),0);
await page.locator('.infra-tile').first().focus();
await page.keyboard.press('Enter');
await page.waitForFunction(()=>document.activeElement.id==='infra-detail-title');
assert.equal(new URL(page.url()).hash,'#kg-block');
await page.screenshot({path:'tmp/qa/infrastructure-kg-detail.png'});
for(const width of [1191,1280,600]){
 await page.setViewportSize({width,height:950});
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,`${width}px overflow`);
}
await page.emulateMedia({media:'print'});
await page.pdf({path:'tmp/qa/infrastructure-print.pdf',format:'A4',printBackground:true,margin:{top:'12mm',bottom:'12mm',left:'12mm',right:'12mm'}});
console.log('Keyboard selection, animation API fallback, intermediate widths and final print passed.');
await browser.close();
