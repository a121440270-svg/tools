async (page) => {
  return await page.evaluate(() => {
    const checks = [...document.querySelectorAll('input[type=checkbox]')].map((cb, i) => ({
      i,
      checked: cb.checked,
      html: (cb.parentElement?.outerHTML || '').slice(0, 450)
    }));
    const tabs = document.querySelector('.wheel-tabs');
    const siblings = [];
    let n = tabs;
    for (let k = 0; k < 4 && n; k++) {
      n = n.nextElementSibling;
      if (n) siblings.push({ cls: (n.className || '').toString().slice(0, 70), txt: (n.innerText || '').slice(0, 300) });
    }
    return { checks, siblings };
  });
}
