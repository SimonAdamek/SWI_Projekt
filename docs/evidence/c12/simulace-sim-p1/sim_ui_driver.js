// SIMULACE C12 (SIM-P1): skript, který v prohlížeči provedl kroky simulovaného účastníka. Není to záznam skutečného člověka.
// Spuštění: node sim_ui_driver.js (API :8000 a UI :5173 běží, fixture z c11_fixture.py; id promítání a sedadla podle fixture listu).
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 860 }, locale: 'cs-CZ', timezoneId: 'Europe/Prague' });
  const shot = async n => { await p.screenshot({ path: `/tmp/c12/shots/${n}.png` }); console.log(new Date().toISOString(), 'shot', n); };
  // Swagger first look (A2 context)
  await p.goto('http://localhost:8000/docs'); await p.waitForTimeout(2500); await shot('a2-01-swagger');
  const ops = await p.locator('.opblock-summary-path').allInnerTexts(); console.log('SWAGGER ops:', ops.join(' | '));
  // A1
  await p.goto('http://localhost:5173/'); await p.waitForTimeout(1500); await shot('a1-01-login');
  await p.fill('#email', 'ucastnik-a@example.test'); await p.fill('#password', 'heslo123');
  await p.click('button[type=submit]'); await p.waitForTimeout(2000); await shot('a1-02-home');
  console.log('HOME text:', (await p.locator('main').innerText()).slice(0, 600).replace(/\n/g,' / '));
  await p.getByText('Pulp Fiction', { exact: false }).first().click(); await p.waitForTimeout(800); await shot('a1-03-movie-selected');
  console.log('AFTER MOVIE:', (await p.locator('main').innerText()).slice(0, 400).replace(/\n/g,' / '));
  // calendar: click day 5
  await p.locator('main button', { hasText: /^5$/ }).first().click(); await p.waitForTimeout(800); await shot('a1-04-day');
  console.log('DAY:', (await p.locator('main').innerText()).slice(0, 700).replace(/\n/g,' / '));
  await p.getByRole('button', { name: '21:30' }).click(); await p.waitForTimeout(1500); await shot('a1-05-seatmap');
  // orphan attempt: E2,E3
  await p.getByRole('button', { name: 'Sedadlo E2', exact: true }).click(); await p.getByRole('button', { name: 'Sedadlo E3', exact: true }).click();
  await p.waitForTimeout(400); await shot('a1-06-orphan');
  console.log('ORPHAN MSG:', await p.locator('p.min-h-10').innerText(), '| button:', await p.locator('button', { hasText: 'Rezervovat' }).innerText(), 'disabled=', await p.locator('button', { hasText: 'Rezervovat' }).isDisabled());
  await p.getByRole('button', { name: 'Sedadlo E2', exact: true }).click(); await p.getByRole('button', { name: 'Sedadlo E3', exact: true }).click();
  await p.getByRole('button', { name: 'Sedadlo C4', exact: true }).click(); await p.getByRole('button', { name: 'Sedadlo C5', exact: true }).click();
  await p.waitForTimeout(300); await shot('a1-07-selected');
  await p.locator('button', { hasText: 'Rezervovat' }).click(); await p.waitForTimeout(1500); await shot('a1-08-result');
  console.log('RESULT MSG:', await p.locator('p.min-h-10').innerText());
  await p.getByRole('button', { name: 'Hotovo' }).click(); await p.waitForTimeout(800); await shot('a1-09-after-hotovo');
  console.log('AFTER HOTOVO:', (await p.locator('body').innerText()).slice(0, 300).replace(/\n/g,' / '));
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
