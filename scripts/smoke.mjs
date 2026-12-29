import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';

const base = process.env.SMOKE_URL || 'http://localhost:3000';
const screenshotDir = process.env.SMOKE_SCREENSHOTS;
const browser = await chromium.launch({headless:true, executablePath: process.env.SMOKE_BROWSER || undefined});
const screenshot = async (page, name) => {
  if (screenshotDir) {
    await mkdir(screenshotDir,{recursive:true});
    await page.screenshot({path:screenshotDir+'/'+name,animations:'disabled'});
  }
};
try {
 const page=await browser.newPage({viewport:{width:1366,height:900},deviceScaleFactor:1});
 let errors=[],external=[];
 page.on('pageerror', e=>errors.push(e.message));
 page.on('request',req=>{ if(!req.url().startsWith(base)&&!req.url().startsWith('data:')&&!req.url().startsWith('blob:')) external.push(req.url()); });
 await page.goto(base);
 await page.getByRole('heading',{name:/Подготовка к/}).waitFor();
 await screenshot(page,'home.png');
 await page.getByRole('button',{name:'Посмотреть задания'}).click();
 await page.getByRole('heading',{name:'Задания ЕГЭ 2027'}).waitFor();
 assert.equal(await page.getByRole('button',{name:'Решить'}).count(),19);
 await screenshot(page,'catalog.png');
 await page.getByRole('button',{name:'Решить'}).first().click();
 await page.getByRole('heading',{name:'Площадь ромба'}).waitFor();
 await page.getByRole('button',{name:'Войти и отправить решение репетитору'}).click();
 await page.getByRole('button',{name:'Ученик',exact:true}).click();
 await page.getByPlaceholder('Твой ответ').fill('140/2');
 await page.getByRole('button',{name:'Проверить',exact:true}).click();
 await page.getByText('Верно! Отличная работа.').waitFor();
 const svgProof=await page.evaluate(()=>{
   const c=document.createElement('canvas'); c.width=640; c.height=240;
   const ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);
   ctx.font='30px Arial';ctx.fillStyle='#111827';ctx.fillText('DEMO TEST - area = 70',24,90);
   ctx.fillText('10 x 14 / 2 = 70',24,150);
   return c.toDataURL('image/png').split(',')[1];
 });
 await page.locator('input[type=file]').setInputFiles({name:'demo.png',mimeType:'image/png',buffer:Buffer.from(svgProof,'base64')});
 await page.getByPlaceholder('Вопрос репетитору').fill('Демо-проверка');
 await page.getByRole('checkbox').check();
 await page.getByRole('button',{name:'Отправить решение',exact:true}).click();
 await page.getByText('Решение отправлено').waitFor({timeout:10000});
 await page.getByText('Ожидает проверки',{exact:true}).waitFor();
 await page.getByRole('button',{name:'Ученик',exact:true}).click();
 await page.getByRole('button',{name:'Выйти'}).click();
 await page.getByRole('button',{name:'Войти',exact:true}).click();
 await page.getByRole('button',{name:'Репетитор',exact:true}).click();
 await page.getByPlaceholder('Комментарий по шагам и исправления').fill('Демо: правильно.');
 await page.getByRole('button',{name:'Отправить отзыв'}).click();
 await page.getByText('Проверка сохранена').waitFor();
 await screenshot(page,'tutor.png');
 await page.getByRole('button',{name:'Репетитор',exact:true}).click();
 await page.getByRole('button',{name:'Выйти'}).click();
 await page.getByRole('button',{name:'Войти',exact:true}).click();
 await page.getByRole('button',{name:'Ученик',exact:true}).click();
 await page.getByRole('button',{name:'Мои решения'}).click();
 await page.getByText('Демо: правильно.',{exact:false}).waitFor();
 assert.deepEqual(errors,[]); assert.deepEqual(external,[]);
 const mobile=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
 await mobile.goto(base);
 await mobile.getByRole('heading',{name:/Подготовка к/}).waitFor();
 assert.equal(await mobile.evaluate(()=>document.documentElement.scrollWidth <= innerWidth),true);
 await screenshot(mobile,'mobile.png');
 console.log('PASS: 19 tasks, demo login, fraction checking, photo upload, review, student feedback, mobile layout, no outside requests or console page errors.');
} finally { await browser.close(); }
