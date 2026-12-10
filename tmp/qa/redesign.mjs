import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const browser = await chromium.launch({ headless: true, executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const failures = [];
for (const width of [1440, 768, 360]) {
 const p = await browser.newPage({ viewport: { width, height: 950 }, reducedMotion: 'reduce' });
 p.on('pageerror', error => failures.push(error.message));
 await p.goto('http://127.0.0.1:5173/about', { waitUntil: 'networkidle' });
 assert.equal(await p.locator('details[open]').count(), 0);
 assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
 const duplicateIds = await p.evaluate(() => { const ids = [...document.querySelectorAll('[id]')].map(el => el.id); return ids.filter((id, i) => ids.indexOf(id) !== i); });
 assert.deepEqual(duplicateIds, []);
 await p.screenshot({ path: `tmp/qa/redesign-opening-${width}.png` });
 await p.screenshot({ path: `tmp/qa/redesign-full-${width}.png`, fullPage: true });

 await p.locator('#full-story summary').click();
 assert.ok(await p.locator('#story-detail-7').isVisible());
 await p.getByRole('button', { name: 'Collapse the full story' }).click();
 assert.equal(await p.locator('#full-story').getAttribute('open'), null);
 assert.ok(await p.locator('#full-story summary').evaluate(el => el === document.activeElement));

 for (const year of ['1979', '1990', '1991', '2006', 'December 2009']) {
   await p.locator('.year-controls').getByRole('button', { name: year, exact: true }).click();
   assert.equal(await p.locator('.year-controls [aria-pressed="true"]').innerText(), year);
 }
 const panelHeights=[];
 for (let i=0;i<5;i++) {
   await p.locator('.year-controls button').nth(i).click();
   panelHeights.push(await p.locator('.timeline-panels').evaluate(el=>Math.round(el.getBoundingClientRect().height)));
 }
 assert.equal(new Set(panelHeights).size,1);
 for (let i=0;i<4;i++) {
   await p.locator('.pillar-controls button').nth(i).click();
   assert.ok(await p.locator(`#pillar-${i+1}`).isVisible());
 }
 await p.locator('#principal-message summary').click();
 assert.ok(await p.locator('#principal-letter').isVisible());
 assert.equal(await p.locator('.principal-excerpt').isVisible(), false);
 assert.ok((await p.locator('#principal-letter').innerText()).includes('Hari Om!'));
 await p.getByRole('button',{name:'Close the complete message'}).click();
 assert.ok(await p.locator('.principal-excerpt').isVisible());

 const search = p.locator('.find-section input');
 await search.fill('class 6 uniform');
 const girls=p.locator('.find-section .search-results li').filter({hasText:'Girls’ uniform — Classes VI–VII'});
 await girls.getByRole('button',{name:/View instructions/}).click();
 await p.waitForTimeout(100);
 assert.ok(await p.locator('#uniform-2').isVisible());
 assert.equal(await p.locator('#uniform-class').inputValue(),'6');
 assert.equal(await p.evaluate(()=>document.activeElement.id),'uniform-2');
 assert.ok(await p.locator('#uniform-2').evaluate(el=>el.getBoundingClientRect().top>=document.querySelector('.navbar').getBoundingClientRect().bottom));
 await search.fill('TC');
 const tc=p.locator('.find-section .search-results li').filter({hasText:'paid the fees and other dues'});
 await tc.getByRole('button',{name:/View information/}).click();
 await p.waitForTimeout(100);
 assert.ok(await p.locator('#admission-rule-03').isVisible());
 assert.equal(await p.evaluate(()=>document.activeElement.id),'admission-rule-03');
 await search.fill('Spiritual Development');
 await p.locator('.find-section .search-results li').first().getByRole('button',{name:/View information/}).click();
 await p.waitForTimeout(100);
 assert.ok(await p.locator('#pillar-1-part-4').isVisible());
 assert.equal(await p.locator('#pillar-more-1').getAttribute('open'),'');
 await search.fill('Smt. Preethi P Nair');
 await p.locator('.find-section .search-results li').first().getByRole('button',{name:/View information/}).click();
 await p.waitForTimeout(100);
 assert.ok(await p.locator('#people-directory').evaluate(el=>el.open));
 assert.ok(await p.locator('#administration').isVisible());
 const directorySearch = p.getByLabel('Search by name, department or role');
 await directorySearch.fill('Librarian');
 assert.equal(await p.locator('#administration .screen-directory .about-directory > div').count(),1);
 await directorySearch.fill('zzzz');
 assert.ok(await p.locator('#administration .directory-empty').isVisible());
 await p.getByRole('button',{name:'Reset search',exact:true}).click();
 assert.equal(await p.locator('#administration .screen-directory .about-directory > div').count(),23);

 await p.goto('http://127.0.0.1:5173/about#non-teaching-person-17');
 await p.waitForTimeout(100);
 assert.ok(await p.locator('#non-teaching-person-17').isVisible());
 await p.locator('.floating-find').click();
 assert.ok(await p.locator('dialog').evaluate(el=>el.open));
 assert.equal(await p.evaluate(()=>document.body.style.overflow),'hidden');
 assert.ok(await p.locator('dialog input').evaluate(el=>el===document.activeElement));
 await p.locator('dialog').getByRole('button',{name:'Close search'}).focus();
 await p.keyboard.press('Shift+Tab');
 assert.ok(await p.evaluate(()=>document.activeElement.closest('dialog')!==null));
 await p.keyboard.press('Escape');
 assert.equal(await p.locator('dialog').evaluate(el=>el.open),false);
 assert.notEqual(await p.evaluate(()=>document.body.style.overflow),'hidden');
 await p.waitForFunction(()=>document.querySelector('.floating-find')===document.activeElement);
 await p.locator('.floating-find').click();
 await p.locator('dialog input').fill('boys grade 12 uniform');
 await p.locator('dialog .search-results li').first().getByRole('button',{name:/View instructions/}).click();
 await p.waitForTimeout(100);
 assert.equal(await p.locator('dialog').evaluate(el=>el.open),false);
 assert.ok(await p.locator('#uniform-5').isVisible());
 assert.equal(await p.evaluate(()=>document.activeElement.id),'uniform-5');
 await p.goBack(); await p.waitForTimeout(100);
 assert.ok(await p.locator('#non-teaching-person-17').isVisible());
 await p.goForward(); await p.waitForTimeout(100);
 assert.ok(await p.locator('#uniform-5').isVisible());
 await p.goto('http://127.0.0.1:5173/about#administration');
 await p.waitForTimeout(100);
 assert.ok(await p.locator('#administration').isVisible());
 await p.locator('.rules-actions').getByRole('button',{name:'Expand all',exact:true}).click();
 assert.equal(await p.locator('[id^="rules-"][open]').count(),5);
 await p.locator('.rules-actions').getByRole('button',{name:'Collapse all',exact:true}).click();
 assert.equal(await p.locator('[id^="rules-"][open]').count(),0);
 await p.evaluate(()=>window.dispatchEvent(new Event('beforeprint')));
 await p.emulateMedia({media:'print'});
 for(let i=1;i<=5;i++) assert.ok(await p.locator(`#uniform-${i}`).isVisible());
 for(let i=1;i<=4;i++) assert.ok(await p.locator(`#pillar-${i}`).isVisible());
 for(const group of ['management','administration','non-teaching']) assert.ok(await p.locator(`#${group} .print-directory`).isVisible());
 if(width===1440) await p.pdf({path:'tmp/qa/redesign-print.pdf',format:'A4',printBackground:true});
 await p.emulateMedia({media:'screen'});
 await p.evaluate(()=>window.dispatchEvent(new Event('afterprint')));
 await p.goto('http://127.0.0.1:5173/');
 assert.equal(await p.locator('.hero').count(),1);
 console.log(`PASS ${width}px: compact overview, full history, stable timeline, pillars, message, aliases/search reveal, directory, detail links/history, dialog/focus/scroll, policies, print, homepage`);
 await p.close();
}
assert.deepEqual(failures,[]);
await browser.close();
