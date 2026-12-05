const { chromium } = require('playwright-core');

const BASE = 'http://localhost:8081';
const OUT = 'docs/screenshots';

const demoAccount = {
  id: 'demo-shot',
  pharmacyName: 'Pharmacie du Centre',
  identifier: 'demo@pharmacie.tn',
  password: 'demo',
  createdAt: new Date().toISOString(),
  address: '12 Avenue Habib Bourguiba',
  city: 'Tunis',
  phone: '+216 71 000 000',
  location: { latitude: 36.8009, longitude: 10.1857 },
  status: 'open',
  schedule: {
    mon: { closed: false, open: '08:30', close: '19:00' },
    tue: { closed: false, open: '08:30', close: '19:00' },
    wed: { closed: false, open: '08:30', close: '19:00' },
    thu: { closed: false, open: '08:30', close: '19:00' },
    fri: { closed: false, open: '08:30', close: '19:00' },
    sat: { closed: false, open: '08:30', close: '19:00' },
    sun: { closed: true, open: '09:00', close: '13:00' },
  },
};

const shots = [
  { path: '/', name: 'home' },
  { path: '/signin', name: 'client-signin' },
  { path: '/pharmacy/login', name: 'pharmacy-login' },
  { path: '/pharmacy/dashboard', name: 'pharmacy-dashboard', seed: true },
  { path: '/admin/dashboard', name: 'admin-dashboard' },
];

(async () => {
  const browser = await chromium.launch({ channel: 'msedge' });
  const page = await browser.newPage({
    viewport: { width: 414, height: 896 },
    deviceScaleFactor: 2,
  });

  await page.context().addInitScript((account) => {
    window.localStorage.setItem('wini.language', 'en');
    if (account) {
      window.localStorage.setItem('wini.pharmacyAccounts', JSON.stringify([account]));
    }
  }, demoAccount);

  for (const shot of shots) {
    if (shot.seed) {
      await page.context().addInitScript(() => {
        window.localStorage.setItem('wini.pharmacySession', 'demo-shot');
      });
    }

    try {
      await page.goto(`${BASE}${shot.path}`, { waitUntil: 'networkidle', timeout: 45000 });
    } catch {
      await page.goto(`${BASE}${shot.path}`, { waitUntil: 'load', timeout: 45000 });
    }
    await page.waitForTimeout(3500);
    await page.screenshot({ path: `${OUT}/${shot.name}.png`, fullPage: true });
    console.log(`saved ${shot.name}`);
  }

  await browser.close();
})();
