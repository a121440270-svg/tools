async (page) => {
  // verify English article page
  await page.goto('https://onlitools.com/blog/spin-the-wheel-complete-guide-253', { waitUntil: 'domcontentloaded', timeout: 45000 });
  const en = await page.evaluate(() => ({
    title: document.title,
    canonical: document.querySelector('link[rel=canonical]')?.getAttribute('href'),
    alternates: [...document.querySelectorAll('link[rel=alternate]')].map((e) => ({ hreflang: e.getAttribute('hreflang'), href: e.getAttribute('href') })),
    imgCount: (document.querySelector('.blog-content')?.innerHTML || '').match(/api\/file\//g)?.length || 0,
    h2Count: document.querySelectorAll('.blog-content h2').length
  }));

  // fetch API via browser context
  const api = await page.evaluate(async () => {
    const r = await fetch('/api/articles/253?lang=en&translations=1');
    const j = await r.json();
    return { title: j.articlel?.title, slug: j.articlel?.slug, lang: j.articlel?.lang_code, contentLen: (j.articlel?.content || '').length, imgCount: (j.articlel?.content || '').match(/api\/file\//g)?.length, translations: j.translations };
  });
  return { en, api };
}
