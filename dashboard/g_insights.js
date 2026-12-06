const { open } = require('./lib');
const ROLES = ['Sales', 'Supply', 'Operations', 'Admin', 'Executive'];
const SCREENS = [['orders', 'orders'], ['clients', 'clients'], ['contractors', 'contractors'], ['drivers', 'resources'], ['vehicles', 'resources'], ['monthly', 'monthly-orders']];
(async () => {
  for (const [mode, size, scale, clipH] of [['m', [390, 844], 2, 520], ['d', [1440, 900], 1, 360]]) {
    for (const role of ROLES) {
      const s = await open({ role, size, scale }); const p = s.p;
      for (const [id, key] of SCREENS) {
        await s.nav(key);
        if (id === 'vehicles') { await p.getByRole('tab', { name: 'Vehicles' }).click(); await p.waitForTimeout(700); }
        if (id === 'drivers') { await p.getByRole('tab', { name: 'Drivers' }).click().catch(() => {}); await p.waitForTimeout(500); }
        const y = mode === 'm' ? 56 : 0;
        await s.shot(`INS-${id}-${role.toLowerCase()}-${mode}`, { clip: { x: 0, y, width: size[0], height: clipH }, wait: 500 });
      }
      await s.close();
    }
  }
})().catch(e => { console.log('FAIL', e.message.split('\n')[0]); process.exit(1); });
