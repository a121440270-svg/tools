async (page) => {
  await page.goto('https://onlitools.com/', { waitUntil: 'domcontentloaded', timeout: 45000 });
  const r = await page.evaluate(async () => {
    const files = ['/__sitemap__/en.xml', '/__sitemap__/zh-CN.xml'];
    const out = {};
    for (const f of files) {
      const res = await fetch(f);
      const t = await res.text();
      const urls = [...t.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).filter((u) => u.includes('spin-the-wheel'));
      out[f] = { status: res.status, len: t.length, wheelUrls: urls };
    }
    return out;
  });
  return r;
}
