async (page) => {
  await page.bringToFront();
  await page.evaluate(() => window.scrollTo(0, 0));

  const old = await page.evaluate(() => {
    const w = document.querySelector('.weight-input');
    const before = w.value;
    w.value = '5';
    w.dispatchEvent(new Event('input', { bubbles: true }));
    w.dispatchEvent(new Event('change', { bubbles: true }));
    return before;
  });
  await page.waitForTimeout(600);
  await page.locator('.wheel-stage').screenshot({ path: 'articles/spin-the-wheel/assets/10-weight.png' });
  await page.evaluate(() => {
    const w = document.querySelector('.weight-input');
    w.value = '1';
    w.dispatchEvent(new Event('input', { bubbles: true }));
    w.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await page.waitForTimeout(300);

  await page.evaluate(() => document.querySelector('.panel-toggle')?.click());
  await page.waitForTimeout(500);
  await page.screenshot({ path: 'articles/spin-the-wheel/assets/11-collapse.png' });
  await page.evaluate(() => document.querySelector('.panel-toggle')?.click());
  await page.waitForTimeout(300);

  await page.evaluate(() => {
    const st = document.querySelector('.wheel-stage');
    st.style.position = 'fixed';
    st.style.inset = '0';
    st.style.zIndex = '9999';
    st.style.padding = '32px';
    st.style.background = '#ffffff';
    document.body.style.overflow = 'hidden';
  });
  await page.waitForTimeout(400);
  await page.screenshot({ path: 'articles/spin-the-wheel/assets/12-fullscreen.png' });
  await page.evaluate(() => {
    const st = document.querySelector('.wheel-stage');
    st.style.cssText = '';
    document.body.style.overflow = '';
  });
  return { oldWeight: old };
}
