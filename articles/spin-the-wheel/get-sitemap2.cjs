async (page) => {
  await page.goto('https://onlitools.com/', { waitUntil: 'domcontentloaded', timeout: 45000 });
  const r = await page.evaluate(async () => {
    const res = await fetch('/sitemap.xml');
    const t = await res.text();
    return { status: res.status, len: t.length, head: t.slice(0, 600), hasWheel: t.includes('spin-the-wheel'), hasBlog: t.includes('/blog/') };
  });
  return r;
}
