async (page) => {
  await page.bringToFront();
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.locator('.spin-hub').click();
  await page.waitForTimeout(6000);
  const state = await page.evaluate(() => ({
    focused: document.hasFocus(),
    spinning: document.querySelector('[class*=spinning]')?.className || null,
    notify: [...document.querySelectorAll('[class*=notify],[class*=toast],[class*=win]')]
      .map((e) => ({ cls: (e.className || '').toString().slice(0, 70), txt: e.innerText.trim().slice(0, 40) }))
      .slice(0, 12),
    canvas: [...document.querySelectorAll('canvas')].map((c) => ({ cls: (c.className || '').toString().slice(0, 60), w: c.width, h: c.height })),
    resultCount: document.querySelector('.wheel-tab-count')?.innerText || null
  }));
  await page.screenshot({ path: 'articles/spin-the-wheel/assets/07-winner.png' });
  return state;
}
