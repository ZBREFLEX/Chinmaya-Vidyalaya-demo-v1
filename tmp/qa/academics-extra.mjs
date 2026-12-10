import {chromium} from 'playwright';import assert from 'node:assert/strict';
const b=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const p=await b.newPage({viewport:{width:360,height:850},reducedMotion:'reduce'});await p.goto('http://127.0.0.1:5174/academics');
for(const id of ['curriculum','subject-combinations','question-papers','assessment','training-programmes','results']){
 await p.goto('http://127.0.0.1:5174/academics#'+id);await p.waitForTimeout(120);
 const top=await p.locator('#'+id).evaluate(el=>el.getBoundingClientRect().top);assert.ok(top>=90 && top<=150,id+': '+top);
}
await p.goto('http://127.0.0.1:5174/academics');await p.getByRole('button',{name:'Open menu',exact:true}).click();await p.getByRole('button',{name:'Academics sections',exact:true}).click();await p.screenshot({path:'tmp/qa/academics-menu-360.png'});assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
await p.getByRole('button',{name:'Academics sections',exact:true}).press('Escape');assert.equal(await p.getByRole('button',{name:'Academics sections',exact:true}).evaluate(el=>el===document.activeElement),true);
await p.getByRole('button',{name:'Academics sections',exact:true}).press('Escape');
await p.getByRole('button',{name:'Humanities 7 combinations'}).focus();await p.keyboard.press('Enter');assert.equal(await p.locator('.academic-interactive .academic-combinations li').count(),7);
const url=await p.getByRole('link',{name:'Enquire about subject choices'}).getAttribute('href');assert.ok(url.startsWith('https://wa.me/918547193153?text='));assert.ok(decodeURIComponent(url).includes('Humanities'));
await p.close();
for(const route of ['/','/incampus']){
 const q=await b.newPage({reducedMotion:'reduce'});await q.goto('http://127.0.0.1:5174'+route);await q.locator('.navbar').getByRole('link',{name:'Academics',exact:true}).click();assert.ok(q.url().endsWith('/academics'));await q.close();
}
const fallback=await b.newPage();await fallback.addInitScript(()=>{window.IntersectionObserver=undefined;Element.prototype.animate=undefined;});await fallback.goto('http://127.0.0.1:5174/academics#assessment',{waitUntil:'networkidle'});assert.equal(await fallback.locator('.academic-assessment-grid article').count(),3);assert.equal(await fallback.locator('.academic-assessment-grid article').first().evaluate(el=>getComputedStyle(el).opacity),'1');await fallback.close();
await b.close();console.log('Six direct anchors, mobile menu, keyboard, configured WhatsApp draft, shared routes and animation fallback passed');
