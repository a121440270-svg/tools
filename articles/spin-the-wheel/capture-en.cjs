async (page) => {
  const dir = 'articles/spin-the-wheel/assets-en/';
  const scroll = (y) => page.evaluate((v) => window.scrollTo(0, v), y);
  const wait = (ms) => page.waitForTimeout(ms);
  await page.bringToFront();

  // static area screenshots
  await scroll(0);
  await page.screenshot({ path: dir + '01-overview-en.png' });
  await page.locator('.wheel-stage').screenshot({ path: dir + '02-wheel-en.png' });
  await scroll(280); await page.screenshot({ path: dir + '03-list-bulk-en.png' });
  await scroll(1150); await page.screenshot({ path: dir + '04-advanced-en.png' });
  await scroll(1950); await page.screenshot({ path: dir + '05-tools-en.png' });
  await scroll(2550); await page.screenshot({ path: dir + '06-faq-en.png' });
  await scroll(0);

  // winner popup + confetti
  await page.locator('.spin-hub').click();
  await wait(6000);
  await page.screenshot({ path: dir + '07-winner-en.png' });

  // close popup -> results tab -> history
  await page.evaluate(() => {
    const btns = [...document.querySelectorAll('.winner-pop-actions button')];
    const close = btns.find((b) => /close|关闭/i.test(b.innerText)) || btns[btns.length - 1];
    if (close) close.click();
  });
  await wait(300);
  await page.locator('.wheel-tab').nth(1).click();
  await wait(300);
  await page.screenshot({ path: dir + '08-history-en.png' });

  // compact notify
  await page.locator('.wheel-tab').first().click();
  await page.evaluate(() => {
    const cb = document.querySelectorAll('input[type=checkbox]')[2];
    cb.checked = true;
    cb.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await wait(200);
  await page.locator('.spin-hub').click();
  await wait(5000);
  await page.screenshot({ path: dir + '09-notify-en.png' });
  await page.evaluate(() => {
    const cb = document.querySelectorAll('input[type=checkbox]')[2];
    cb.checked = false;
    cb.dispatchEvent(new Event('change', { bubbles: true }));
  });

  // weight effect
  await page.evaluate(() => {
    const w = document.querySelector('.weight-input');
    w.value = '5';
    w.dispatchEvent(new Event('input', { bubbles: true }));
    w.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await wait(600);
  await page.locator('.wheel-stage').screenshot({ path: dir + '10-weight-en.png' });
  await page.evaluate(() => {
    const w = document.querySelector('.weight-input');
    w.value = '1';
    w.dispatchEvent(new Event('input', { bubbles: true }));
    w.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await wait(300);

  // collapse panel
  await page.evaluate(() => document.querySelector('.panel-toggle')?.click());
  await wait(500);
  await page.screenshot({ path: dir + '11-collapse-en.png' });
  await page.evaluate(() => document.querySelector('.panel-toggle')?.click());
  await wait(300);

  // fullscreen simulation
  await page.evaluate(() => {
    const st = document.querySelector('.wheel-stage');
    st.style.position = 'fixed';
    st.style.inset = '0';
    st.style.zIndex = '9999';
    st.style.padding = '32px';
    st.style.background = '#ffffff';
    document.body.style.overflow = 'hidden';
  });
  await wait(400);
  await page.screenshot({ path: dir + '12-fullscreen-en.png' });
  await page.evaluate(() => {
    const st = document.querySelector('.wheel-stage');
    st.style.cssText = '';
    document.body.style.overflow = '';
  });
  return 'en screenshots done';
}
