async (page) => {
  await page.evaluate(() => {
    const btns = [...document.querySelectorAll('.winner-pop-actions button')];
    const close = btns.find((b) => b.innerText.includes('关闭'));
    if (close) close.click();
  });
  await page.waitForTimeout(300);
  const options = await page.evaluate(() => {
    return [...document.querySelectorAll('input[type=checkbox]')].map((cb, i) => {
      let p = cb.parentElement;
      for (let k = 0; k < 4 && p; k++) {
        if ((p.innerText || '').trim().length > 4) break;
        p = p.parentElement;
      }
      return { i, checked: cb.checked, label: (p?.innerText || '').trim().slice(0, 90) };
    });
  });
  await page.locator('.wheel-tab:not(.active)').click();
  await page.waitForTimeout(300);
  const result = await page.evaluate(() => {
    const tab = [...document.querySelectorAll('.wheel-tab')].find((e) => e.innerText.includes('结果'));
    const panel = tab?.parentElement?.nextElementSibling;
    return { tabHtml: tab?.outerHTML.slice(0, 300), panelText: (panel?.innerText || '').slice(0, 400) };
  });
  await page.screenshot({ path: 'articles/spin-the-wheel/assets/08-history.png' });
  return { options, result };
}
