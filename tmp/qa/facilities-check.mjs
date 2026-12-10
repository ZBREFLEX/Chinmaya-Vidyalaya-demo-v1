import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {facilities,laboratoryEntries} from '../../src/content/facilities.js';
const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const base='http://127.0.0.1:5174';
const errors=[];
for(const width of [1440,768,390,360]){
 const page=await browser.newPage({viewport:{width,height:950},reducedMotion:'reduce'});
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base+'/incampus/facilities',{waitUntil:'networkidle'});
 assert.match(await page.title(),/Facilities/);
 assert.equal(await page.locator('main').count(),1);
 assert.equal(await page.locator('h1').count(),1);
 assert.equal(await page.locator('.fac-target').count(),10);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 assert.equal(await page.evaluate(()=>{const ids=[...document.querySelectorAll('[id]')].map(e=>e.id);return new Set(ids).size===ids.length;}),true);
 assert.equal(await page.locator('video, main button[aria-label*="Play"], main iframe').count(),0);
 const finder=page.getByRole('combobox',{name:'Find a facility'});
 await finder.click();
 assert.equal(await page.getByRole('option').count(),10);
 assert.equal(await page.getByRole('group',{name:'Learning & Discovery',exact:true}).count(),1);
 await page.screenshot({path:`tmp/qa/facilities-finder-${width}.png`});
 await page.keyboard.press('ArrowDown');
 assert.equal(await finder.getAttribute('aria-activedescendant'),'facility-option-library');
 await page.keyboard.press('End');
 assert.equal(await finder.getAttribute('aria-activedescendant'),'facility-option-sick-bay');
 await page.keyboard.press('Home');
 assert.equal(await finder.getAttribute('aria-activedescendant'),'facility-option-library');
 await page.keyboard.press('Escape');
 assert.equal(await finder.getAttribute('aria-expanded'),'false');
 assert.equal(await finder.evaluate(e=>e===document.activeElement),true);
 for(const [query,id] of [['AI lab','artificial-intelligence-lab'],['bus','transport'],['first aid','apan-mithra'],['books','library'],['smart class','digital-classrooms']]){
  await finder.fill(query);
  assert.equal(await finder.evaluate(e=>document.activeElement===e),true);
  await page.keyboard.press('Enter');
  await page.waitForFunction(id=>document.activeElement?.id===(id.endsWith('-lab')?id:id+'-title'),id);
  assert.equal(new URL(page.url()).hash,'#'+id);
  const destination=page.locator('#'+id);
  assert.ok(await destination.evaluate(e=>e.getBoundingClientRect().top>=document.querySelector('.navbar__inner').getBoundingClientRect().bottom-1),id+' offset');
  if(id==='artificial-intelligence-lab'){
   assert.equal(await page.getByRole('button',{name:'Artificial Intelligence',exact:true}).getAttribute('aria-pressed'),'true');
   assert.match(await page.locator('.fac-lab-panel:not([hidden]) img').getAttribute('src'),/artificial-intelligence/);
  }
  if(id==='digital-classrooms')assert.equal(await page.locator('.fac-details').evaluate(e=>e.open),true);
 }
 await finder.fill('zzzz');
 assert.equal(await page.getByRole('option').count(),0);
 await page.getByRole('button',{name:'Show all facilities',exact:true}).click();
 assert.equal(await page.getByRole('option').count(),10);
 await finder.fill('health');
 await page.getByRole('button',{name:'Clear facility search'}).click();
 assert.equal(await page.getByRole('option').count(),10);
 await page.getByRole('option',{name:'Sick Bay',exact:true}).click();
 await page.waitForFunction(()=>document.activeElement?.id==='sick-bay-title');
 // Visit each lab with the keyboard; every label maps to its own image.
 for(const lab of laboratoryEntries){
  const control=page.getByRole('button',{name:lab.name,exact:true});
  await control.focus();await page.keyboard.press('Enter');
  assert.equal(await control.getAttribute('aria-pressed'),'true');
  assert.equal(new URL(page.url()).hash,'#'+lab.id);
  assert.equal(await page.locator('.fac-lab-panel:not([hidden]) img').getAttribute('src'),lab.photo.src);
 }
 await page.locator('.fac-lab-panel:not([hidden]) .fac-photo button').click();
 const lightbox=page.getByRole('dialog',{name:'Laboratories',exact:true});
 await lightbox.waitFor({state:'visible'});
 const scroll=await page.evaluate(()=>scrollY);
 assert.equal(await page.locator('body').evaluate(e=>e.style.overflow),'hidden');
 await page.keyboard.press('ArrowLeft');
 assert.match(await lightbox.locator('img').getAttribute('src'),/computer-science/);
 await page.keyboard.press('ArrowRight');
 assert.match(await lightbox.locator('img').getAttribute('src'),/artificial-intelligence/);
 await page.getByRole('button',{name:'Close enlarged photograph'}).focus();
 await page.keyboard.press('Shift+Tab');
 assert.equal(await page.getByRole('button',{name:'Next photograph'}).evaluate(e=>document.activeElement===e),true);
 await page.keyboard.press('Tab');
 assert.equal(await page.getByRole('button',{name:'Close enlarged photograph'}).evaluate(e=>document.activeElement===e),true);
 await page.screenshot({path:`tmp/qa/facilities-lightbox-${width}.png`});
 await page.keyboard.press('Escape');
 await lightbox.waitFor({state:'detached'});
 assert.equal(await page.locator('.fac-lab-panel:not([hidden]) .fac-photo button').evaluate(e=>document.activeElement===e),true);
 assert.equal(await page.evaluate(()=>scrollY),scroll);
 assert.notEqual(await page.locator('body').evaluate(e=>e.style.overflow),'hidden');
 // Both badminton photos remain available in the shared gallery.
 await page.locator('#badminton-court .fac-photo button').first().click();
 await page.getByRole('button',{name:'Next photograph'}).click();
 assert.match(await page.getByRole('dialog',{name:'Badminton Court',exact:true}).locator('img').getAttribute('src'),/badminton-additional/);
 await page.getByRole('button',{name:'Close enlarged photograph'}).click();
 await page.locator('#digital-classrooms summary').click();
 assert.equal(await page.locator('.fac-details').evaluate(e=>e.open),false);
 await page.locator('#digital-classrooms summary').click();
 assert.equal(await page.locator('.fac-details').evaluate(e=>e.open),true);
 // Direct links to every facility and every individual laboratory.
 for(const target of [...facilities,...laboratoryEntries]){
  await page.goto(base+'/incampus/facilities#'+target.id,{waitUntil:'networkidle'});
  assert.ok(await page.locator('#'+target.id).evaluate(e=>e.getBoundingClientRect().top>=document.querySelector('.navbar__inner').getBoundingClientRect().bottom-1),target.id+' direct offset');
  if(target.id.endsWith('-lab'))assert.equal(await page.locator('.fac-lab-panel:not([hidden]) h4').getAttribute('id'),target.id);
 }
 await page.goto(base+'/incampus/facilities',{waitUntil:'networkidle'});
 await finder.fill('AI lab');await page.keyboard.press('Enter');
 await page.waitForFunction(()=>location.hash==='#artificial-intelligence-lab');
 await finder.fill('bus');await page.keyboard.press('Enter');
 await page.waitForFunction(()=>location.hash==='#transport');
 await page.goBack();
 assert.equal(new URL(page.url()).hash,'#artificial-intelligence-lab');
 assert.equal(await page.locator('.fac-lab-panel:not([hidden]) h4').getAttribute('id'),'artificial-intelligence-lab');
 await page.goForward();assert.equal(new URL(page.url()).hash,'#transport');
 await page.locator('.fac-closing').getByRole('button',{name:'Enquire Now'}).click();
 assert.equal(await page.getByRole('dialog',{name:'A brighter beginning.'}).isVisible(),true);
 await page.keyboard.press('Escape');
 assert.equal(await page.getByRole('link',{name:'Enquire about transport'}).getAttribute('href'),'#contact');
 await page.emulateMedia({media:'print'});
 assert.equal(await page.locator('.fac-lab-panel:visible').count(),6);
 assert.equal(await page.locator('.fac-chapter img:visible').count(),16);
 if(width===1440)await page.pdf({path:'tmp/qa/facilities-print.pdf',format:'A4',printBackground:true,margin:{top:'12mm',bottom:'12mm',left:'12mm',right:'12mm'}});
 await page.emulateMedia({media:'screen'});
 assert.equal(await page.locator('.fac-lab-panel:visible').count(),1);
 if(width<1191)await page.getByRole('button',{name:'Open menu',exact:true}).click();
 await page.getByRole('button',{name:'Incampus',exact:true}).click();
 const menu=page.locator('.nav-dropdown').filter({has:page.getByRole('button',{name:'Incampus',exact:true})});
 assert.equal(await menu.getByRole('link',{name:'Facilities',exact:true}).getAttribute('aria-current'),'page');
 assert.equal(await menu.getByRole('link').count(),3);
 console.log('Facilities passed finder/aliases, six labs, details, lightbox, 16 direct links, history, print and navigation at',width);
 await page.close();
}
assert.deepEqual(errors,[]);
await browser.close();
