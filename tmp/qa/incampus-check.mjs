import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const base='http://127.0.0.1:5174';
const errors=[];
for(const width of [1440,768,390,360]){
 const page=await browser.newPage({viewport:{width,height:950},reducedMotion:'reduce'});
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base+'/',{waitUntil:'networkidle'});
 if(width<1191)await page.getByRole('button',{name:'Open menu',exact:true}).click();
 const campusLink=page.locator('.navbar').getByRole('link',{name:'Incampus',exact:true});
 assert.equal(await campusLink.getAttribute('href'),'/incampus');
 await campusLink.click();
 await page.waitForURL(base+'/incampus');
 assert.equal(await page.locator('main').count(),1);
 assert.equal(await page.locator('h1').count(),1);
 assert.equal(await page.locator('.navbar').count(),1);
 assert.equal(await page.locator('.site-footer').count(),1);
 assert.equal(await page.locator('.incampus-page > section').count(),3);
 assert.equal(await page.locator('.infra-tile').count(),9);
 assert.equal(await page.locator('.verdant-story').count(),3);
 assert.equal(await page.locator('.fac-target').count(),10);
 assert.equal(await page.locator('.infra-invitation, .verdant-closing').count(),0);
 assert.equal(await page.locator('main nav[aria-label="Breadcrumb"]').count(),1);
 assert.equal(await page.evaluate(()=>{const ids=[...document.querySelectorAll('[id]')].map(el=>el.id);return new Set(ids).size===ids.length;}),true);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 assert.equal(await page.locator('.navbar a.nav-dropdown__page-link[href="/incampus"]').getAttribute('aria-current'),'page');
 await page.screenshot({path:`tmp/qa/incampus-opening-${width}.png`});
 for(const [label,id] of [['Infrastructure','infrastructure'],['Verdant View','verdant-view'],['Facilities','facilities']]){
  if(width<1191)await page.getByRole('button',{name:'Open menu',exact:true}).click();
  await page.getByRole('button',{name:'Incampus sections',exact:true}).click();
  const link=page.locator('.navbar').getByRole('link',{name:label,exact:true});
  assert.equal(await link.getAttribute('href'),'#'+id);
  await link.click();await page.waitForTimeout(100);
  assert.equal(new URL(page.url()).hash,'#'+id);
  assert.ok(await page.locator('#'+id).evaluate(el=>el.getBoundingClientRect().top>=document.querySelector('.navbar__inner').getBoundingClientRect().bottom-1),id+' header offset');
  if(width<1191)assert.equal(await page.getByRole('button',{name:'Open menu',exact:true}).count(),1);
 }
 // All three sections continue to work together without hijacking one another's hashes.
 const finder=page.getByRole('combobox',{name:'Find a facility'});
 await finder.fill('AI lab');await page.keyboard.press('Enter');
 await page.waitForFunction(()=>document.activeElement?.id==='artificial-intelligence-lab');
 assert.equal(await page.locator('.fac-lab-panel:not([hidden]) h5').innerText(),'Artificial Intelligence Lab');
 await page.locator('.incampus-sections').getByRole('link',{name:'Infrastructure'}).click();
 await page.getByRole('searchbox',{name:'Find a campus space'}).fill('KG');
 await page.locator('.infra-tile').first().click();
 await page.waitForFunction(()=>document.activeElement?.id==='infra-detail-title');
 assert.equal(new URL(page.url()).hash,'#kg-block');
 await page.locator('.incampus-sections').getByRole('link',{name:'Verdant View'}).click();
 await page.locator('.verdant-garden-links').getByRole('link',{name:/Herbal Garden/}).click();
 await page.waitForFunction(()=>document.activeElement?.id==='herbal-garden-title');
 assert.equal(new URL(page.url()).hash,'#herbal-garden');
 await page.locator('#herbal-garden button').click();
 assert.equal(await page.getByRole('dialog',{name:'Herbal Garden',exact:true}).isVisible(),true);
 await page.keyboard.press('Escape');
 // Legacy page links preserve the correct section or nested detail.
 for(const [path,hash,target] of [['infrastructure','','infrastructure'],['verdant-view','','verdant-view'],['facilities','','facilities'],['infrastructure','#tapovan-maharaj-auditorium','tapovan-maharaj-auditorium'],['verdant-view','#vegetable-garden','vegetable-garden'],['facilities','#digital-classrooms','digital-classrooms'],['facilities','#artificial-intelligence-lab','artificial-intelligence-lab']]){
  await page.goto(base+'/incampus/'+path+hash,{waitUntil:'networkidle'});
  assert.equal(new URL(page.url()).pathname,'/incampus');
  assert.equal(new URL(page.url()).hash,hash||'#'+path);
  assert.ok(await page.locator('#'+target).evaluate(el=>el.getBoundingClientRect().top>=document.querySelector('.navbar__inner').getBoundingClientRect().bottom-1),path+hash+' legacy offset');
 }
 await page.goto(base+'/incampus#infrastructure',{waitUntil:'networkidle'});
 await page.locator('.incampus-sections').getByRole('link',{name:'Facilities'}).click();
 await page.waitForTimeout(100);
 await page.goBack();assert.equal(new URL(page.url()).hash,'#infrastructure');
 await page.goForward();assert.equal(new URL(page.url()).hash,'#facilities');
 if(width<1191)await page.getByRole('button',{name:'Open menu',exact:true}).click();
 await page.locator('.navbar').getByRole('link',{name:'About',exact:true}).click();
 await page.waitForURL(base+'/#about');
 assert.equal(await page.locator('#about').count(),1);
 if(width<1191)await page.getByRole('button',{name:'Open menu',exact:true}).click();
 await page.locator('.navbar').getByRole('link',{name:'Incampus',exact:true}).click();
 await page.waitForURL(base+'/incampus');
 console.log('Combined campus, global desktop/mobile navigation, section anchors, preserved interactions and legacy links passed:',width);
 await page.close();
}
assert.deepEqual(errors,[]);
await browser.close();
