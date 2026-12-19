async (page) => {
  await page.bringToFront();
  const history = await page.evaluate(() => {
    const btn = [...document.querySelectorAll('button')].find((b) => b.innerText.includes('清空记录'));
    const panel = btn?.parentElement?.parentElement;
    return (panel?.innerText || '').trim().slice(0, 300);
  });
  await page.locator('.wheel-tab').first().click();
  await page.evaluate(() => {
    const cb = document.querySelectorAll('input[type=checkbox]')[2];
    cb.checked = true;
    cb.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await page.waitForTimeout(200);
  await page.locator('.spin-hub').click();
  await page.waitForTimeout(5000);
  const notify = await page.evaluate(() => [...document.querySelectorAll('[class*=notify],[class*=winner],[class*=toast]')]
    .map((e) => ({ cls: (e.className || '').toString().slice(0, 60), txt: (e.innerText || '').trim().slice(0, 50) }))
    .slice(0, 10));
  await page.screenshot({ path: 'articles/spin-the-wheel/assets/09-notify.png' });
  await page.evaluate(() => {
    const cb = document.querySelectorAll('input[type=checkbox]')[2];
    cb.checked = false;
    cb.dispatchEvent(new Event('change', { bubbles: true }));
  });
  return { history, notify };
}
