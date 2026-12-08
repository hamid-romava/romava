export async function GET() {
  const homepage = "https://www.romavastudio.ir/";
  return new Response(`<!doctype html>
<html lang="fa" dir="rtl"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#f6f0e6"><title>پرسشنامه | روماوا</title>
<link rel="stylesheet" href="/survey-ui/form.css"><script src="/survey-ui/form.js" defer></script>
</head><body>
<header><a href="${homepage}" target="_blank" rel="noopener noreferrer" aria-label="صفحهٔ اصلی روماوا (در تب جدید)"><img width="96" src="/studio/assets/romava-earth-logo.svg" alt="روماوا"></a><span>پرسشنامه</span></header>
<main><h1 id="title" tabindex="-1">پرسشنامه</h1>
<p id="progress"></p><progress hidden aria-label="مرحلهٔ فعلی"></progress>
<p role="status" id="notice">در حال دریافت سؤال‌ها…</p>
<noscript>برای پاسخ دادن، جاوااسکریپت مرورگرت رو روشن کن.</noscript>
<form hidden autocomplete="off"><div id="questions"></div><div class="actions"><button type="button" id="back" hidden>قبلی</button><button type="submit" id="next">ادامه</button></div></form>
<button id="retry" type="button" hidden>تلاش دوباره</button></main>
<footer><a href="${homepage}" target="_blank" rel="noopener noreferrer" lang="en" dir="ltr">Powered by Romava</a></footer>
</body></html>`, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "Referrer-Policy": "no-referrer",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
