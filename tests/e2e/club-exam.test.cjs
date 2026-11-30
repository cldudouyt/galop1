const { test, freshPage, BASE_URL, createPlayer } = require('./harness.cjs');

test('connexion à 320 px : sauvegardes ouvertes, Entrée et reprise sans débordement', async ({browser,assert})=>{
  const {ctx,page}=await freshPage(browser,{viewport:{width:320,height:500}});
  await page.goto(BASE_URL);
  await page.click('.backup-controls summary');
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  await page.fill('input[name=firstName]','Mobile');
  await page.press('input[name=firstName]','Enter');
  await page.waitForSelector('nav >> text=Parcours');
  await page.reload(); await page.waitForSelector('nav >> text=Parcours');
  assert.match(await page.textContent('body'),/Bonjour Mobile/);
  await page.click('nav >> text=Moi'); await page.click('[data-act=pony]');
  await page.click('[data-act=robe][data-r=blanc]');
  await page.reload(); await page.waitForSelector('nav >> text=Parcours');
  await page.click('nav >> text=Moi'); await page.click('[data-act=pony]');
  assert.match(await page.textContent('.pony-name'),/blanc/);
  assert.deepEqual(page.errors,[]); await ctx.close();
});

test('examen pratique : sept épreuves, résultat et record conservé', async ({browser,assert})=>{
  const {ctx,page}=await freshPage(browser);
  await page.goto(BASE_URL); await createPlayer(page,'Test pratique');
  await page.click('nav >> text=Jeux'); await page.click('[data-act=px-start]');
  for(let task=0;task<7;task++){
    const n=task===0?4:task===1?3:task===2?4:1;
    for(let v=0;v<n;v++){
      const selector=task===4?'[data-act=px-pick][data-v=pas]':`[data-act=px-pick][data-v="${v}"]`;
      await page.click(selector);
    }
    await page.click('[data-act=px-next]');
  }
  await page.waitForSelector('.px-results');
  assert.equal(await page.locator('.px-results li').count(),7);
  assert.match(await page.textContent('.px-msg'),/Ton record|Nouveau record/);
  await page.reload(); await page.waitForSelector('nav >> text=Jeux');
  await page.click('nav >> text=Jeux');
  assert.match(await page.textContent('[data-act=px-start]'),/Record : [6-7] \/ 7/);
  assert.deepEqual(page.errors,[]); await ctx.close();
});
