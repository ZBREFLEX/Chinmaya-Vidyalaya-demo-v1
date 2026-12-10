import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { declarationDocuments } from '../../src/content/cbseDeclarations.js';
const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
for(const width of [1440,390]) {
 const page=await browser.newPage({viewport:{width,height:950},reducedMotion:'reduce'});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:5175/cbse/declarations',{waitUntil:'networkidle'});
 assert.match(await page.locator('h1').innerText(),/School Declarations/);
 assert.equal(await page.locator('.cbse-document').count(),4);
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await page.screenshot({path:`tmp/qa/declarations-${width}.png`,fullPage:true});
 for(const doc of declarationDocuments) {
   const row=page.locator(`article[id="${doc.id}"]`);
   await row.getByRole('button').click();
   assert.equal(await row.getByRole('button').getAttribute('aria-expanded'),'true');
   assert.equal(await row.locator('iframe').count(),1);
   const download=row.getByRole('link',{name:/Download PDF/});
   assert.equal(await download.getAttribute('download'),doc.fileName);
   const response=await page.request.get(new URL(await download.getAttribute('href'),page.url()).href);
   assert.equal(response.status(),200);
   assert.equal((await response.body()).subarray(0,5).toString(),'%PDF-');
 }
 await page.goBack();
 await page.waitForTimeout(100);
 assert.equal(await page.locator('#text-books-2025-2026 button').getAttribute('aria-expanded'),'true');
 await page.getByRole('textbox',{name:'Search disclosure documents'}).count().catch(()=>{});
 await page.getByRole('searchbox',{name:'Search disclosure documents'}).fill('zzzz');
 assert.ok(await page.getByRole('heading',{name:'No matching documents found'}).isVisible());
 await page.getByRole('button',{name:'View all 4 documents'}).click();
 await page.getByRole('button',{name:'Text Books',exact:true}).first().click();
 assert.equal(await page.locator('.cbse-document').count(),1);
 await page.getByRole('button',{name:'Reset filters'}).click();
 await page.goto('http://127.0.0.1:5175/cbse/declarations?doc=text-books-2025-2026');
 assert.equal(await page.locator('#text-books-2025-2026 button').getAttribute('aria-expanded'),'true');
 assert.equal(await page.getByRole('link',{name:/View results archive/}).getAttribute('href'),'/academics#results');
 if(width<1191)await page.getByRole('button',{name:'Open menu',exact:true}).click();
 await page.getByRole('button',{name:'CBSE sections',exact:true}).click();
 assert.equal(await page.locator('.nav-dropdown__item').filter({hasText:/^Declaration/}).getAttribute('href'),'/cbse/declarations');
 assert.equal(await page.locator('a.nav-dropdown__item').filter({hasText:/^Text Books/}).getAttribute('href'),'/cbse/declarations?doc=text-books-2025-2026');
 assert.deepEqual(errors,[]);
 console.log(`PASS ${width}: four originals, document viewer/download links, search/reset/category, history, direct links, navigation, results archive, responsive layout`);
 await page.close();
}
await browser.close();

