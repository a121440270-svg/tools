async (page) => {
  return await page.evaluate(() => {
    const ranges = [...document.querySelectorAll('input[type=range]')].map((el) => {
      let p = el.parentElement;
      for (let k = 0; k < 3 && p; k++) {
        if ((p.innerText || '').trim().length > 4) break;
        p = p.parentElement;
      }
      return { val: el.value, label: (p?.innerText || '').trim().slice(0, 140) };
    });
    const nums = [...document.querySelectorAll('input[type=number]')];
    const last = nums[nums.length - 1];
    let p = last?.parentElement;
    for (let k = 0; k < 3 && p; k++) {
      if ((p.innerText || '').trim().length > 4) break;
      p = p.parentElement;
    }
    const h = [...document.querySelectorAll('h2,h3')].find((e) => e.innerText.includes('常见问题'));
    const faq = h?.parentElement?.innerText.slice(0, 900);
    return { ranges, num100: { val: last?.value, label: (p?.innerText || '').trim().slice(0, 140) }, faq };
  });
}
