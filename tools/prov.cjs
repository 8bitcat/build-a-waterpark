const { starta, UT } = require('./pw.cjs');
(async () => { const s = await starta(), p = await s.ny(); await p.goto(s.bas + 'prov.html'); await p.waitForFunction('window.klar', null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(2500); await p.screenshot({ path: UT + '/a.png' });
  await p.evaluate(() => { v.avst = 17; v.mal.set(22, 0, 34); }).catch(() => {}); await p.waitForTimeout(900); await p.screenshot({ path: UT + '/b.png' });
  await p.evaluate(() => { v.avst = 20; v.mal.set(12, 0, 25); }).catch(() => {}); await p.waitForTimeout(900); await p.screenshot({ path: UT + '/c.png' });
  console.log(await p.evaluate(() => JSON.stringify({ ...v.r.info.render, gaster: sim.gaster.length })).catch(() => '')); console.log([...new Set(p.fel)].join('\n')); await s.slut(); })();
