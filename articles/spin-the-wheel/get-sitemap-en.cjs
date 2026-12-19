async (page) => {
  await page.goto('https://onlitools.com/', { waitUntil: 'domcontentloaded', timeout: 45000 });
  const urls = await page.evaluate(async () => {
    const r = await fetch('/sitemap.xml');
    const t = await r.text();
    const all = [...t.matchAll(/https:\/\/onlitools\.com\/[^\s<]+/g)].map((m) => m[0]);
    return all.filter((u) => u.includes('spin-the-wheel'));
  });
  return { count: urls.length, urls };
}
