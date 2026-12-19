async (page) => {
  const dir = 'articles/spin-the-wheel/assets/';
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.locator('.wheel-stage').screenshot({ path: dir + '02-wheel.png' });
  await page.evaluate(() => window.scrollTo(0, 280));
  await page.screenshot({ path: dir + '03-list-bulk.png' });
  await page.evaluate(() => window.scrollTo(0, 1150));
  await page.screenshot({ path: dir + '04-advanced.png' });
  await page.evaluate(() => window.scrollTo(0, 1950));
  await page.screenshot({ path: dir + '05-tools.png' });
  await page.evaluate(() => window.scrollTo(0, 2550));
  await page.screenshot({ path: dir + '06-faq.png' });
  await page.evaluate(() => window.scrollTo(0, 0));
  return 'screenshots done';
}
