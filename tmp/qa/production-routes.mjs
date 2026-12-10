import {chromium} from 'playwright';
const b=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});const p=await b.newPage();p.on('pageerror',e=>console.log('PAGE ERROR',e.message));p.on('response',r=>{if(r.status()>=400)console.log('HTTP ERROR',r.status(),r.url())});
for(const route of ['/','/incampus','/academics','/campus-life','/achievements','/about','/incampus/infrastructure','/incampus/verdant-view','/incampus/facilities']){await p.goto('http://127.0.0.1:4173'+route,{waitUntil:'networkidle'});console.log(route,'=>',p.url(),'MAIN',await p.locator('main').count(),'H1',await p.locator('h1').allTextContents(),'BODY',(await p.locator('body').innerText()).slice(0,170));}
await b.close();
