// Abstract marks only. No client data or canvas text is sent to the browser.
function sampleBoards() {
  const block = (x:number,y:number,w:number,h:number,tone:string) => {
    const lines = Array.from({length:Math.floor((h-24)/7)},(_,i)=>{
      const length=(w-20)*[.95,.78,.9,.52][i%4];
      return `<rect x="${w-10-length}" y="${23+i*7}" width="${length}" height="2.6" rx="1.3" fill="#797469" opacity=".45"/>`;
    }).join("");
    return `<g transform="translate(${x} ${y})"><rect width="${w}" height="${h}" rx="5" fill="${tone}"/><circle cx="${w-12}" cy="12" r="4" fill="#8f694c"/><rect x="${w*.43}" y="10" width="${w*.31}" height="4" rx="2" fill="#434d40"/>${lines}</g>`;
  };
  return `<svg class="discovery-sample" viewBox="0 0 540 238" role="img" aria-label="نمای محو سه بوم نمونه با مسیر رسیدن به هدف، نمودار رشد و پالت رنگ">
    <defs><filter id="soft"><feGaussianBlur stdDeviation="1.65"/></filter>
    <filter id="paper" x="-35%" y="-35%" width="170%" height="180%"><feDropShadow dx="0" dy="7" stdDeviation="9" flood-color="#382d23" flood-opacity=".17"/></filter>
    <rect id="sheet" width="270" height="174" rx="11" fill="#fffefb" stroke="#ded9cd"/></defs>
    <g transform="translate(24 43) rotate(-8 135 87)"><use href="#sheet" filter="url(#paper)"/><g filter="url(#soft)">
    <rect x="10" y="10" width="250" height="53" rx="6" fill="#b8795b"/>
    <path d="M22 28h97m-97 9h70m-70 9h86" stroke="#f6ddc9" stroke-width="4"/>
    </g><rect x="10" y="69" width="105" height="94" rx="6" fill="#f8eee3"/>
    <path d="M22 90h82M22 110h82M22 130h82M22 150h82" stroke="#ddd2bf"/>
    <path d="M29 150v-16m17 16v-29m17 29v-23m17 23v-40m17 40V94" stroke="#a4ab91" stroke-width="10"/>
    <path d="M23 120l22-14 17 6 36-32m-13 1 13-1-1 13" fill="none" stroke="#95482f" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/><g filter="url(#soft)">${block(120,69,140,94,"#efeee7")}</g></g>
    <g transform="translate(246 43) rotate(8 135 87)"><use href="#sheet" filter="url(#paper)"/><g filter="url(#soft)">
    ${block(10,10,250,78,"#eee9df")}${["#3f4939","#939575","#d6bc9d","#af6247","#703837"].map((c,i)=>`<rect x="${10+i*51}" y="94" width="46" height="69" rx="5" fill="${c}"/>`).join("")}</g></g>
    <g transform="translate(135 22)"><use href="#sheet" filter="url(#paper)"/><g filter="url(#soft)">
    <rect x="10" y="10" width="250" height="27" rx="5" fill="#374331"/><path d="M245 23h-44m-13 0H44" stroke="#ebe5d7" stroke-width="4"/>
    ${block(10,112,79,51,"#f5ede1")}${block(94,112,82,51,"#e8ebdf")}${block(181,112,79,51,"#f2e5df")}
    </g>
    <rect x="10" y="42" width="250" height="65" rx="6" fill="#f6f4eb"/>
    <path d="M230 79C197 79 207 59 176 59S153 91 120 91 96 75 47 75" stroke="#68745a" stroke-width="2.6" stroke-dasharray="4 5" stroke-linecap="round" fill="none"/>
    <g fill="#758363" stroke="white" stroke-width="2"><circle cx="176" cy="59" r="9"/><circle cx="120" cy="91" r="9"/></g>
    <path d="M172 59l3 3 5-6m-64 35 3 3 5-6" fill="none" stroke="white" stroke-width="2"/>
    <g fill="#43533d"><circle cx="230" cy="67" r="7"/><path d="M217 86q0-12 13-12t13 12z"/></g>
    <circle cx="47" cy="75" r="25" fill="#a34e38"/><circle cx="47" cy="75" r="19" fill="#fff9ee"/><circle cx="47" cy="75" r="13" fill="#a34e38"/><circle cx="47" cy="75" r="7" fill="#fff9ee"/>
    <path d="M47 75l26-26m-8 8v-8l8-8v8h8l-8 8z" stroke="#384533" fill="#384533" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
    </g></svg>`;
}

export function discoveryIntro(url:string, complete:boolean, started:boolean) {
  return `<style>
  .discovery-intro{text-align:center;max-width:510px;margin:clamp(32px,5vh,48px) auto 0;text-wrap:pretty}
  .discovery-intro h1{font-size:clamp(24px,5vw,34px);line-height:1.55;margin:0 0 10px;letter-spacing:-.6px}
  .discovery-intro p{font-size:16px;line-height:1.95;margin:0 auto;max-width:45ch;color:#494b43}
  .discovery-sample{display:block;width:100%;height:auto;max-height:26svh;margin:12px auto 4px}
  .discovery-intro figure{margin:0 0 16px}.discovery-intro figcaption{font-size:13px;color:#68685e}
  .discovery .discovery-intro a{margin:22px auto 0;background:#37412f;color:white;border-radius:16px;padding:13px 20px;text-decoration:none;font-weight:bold;max-width:390px}
  @media(max-width:480px){.discovery-intro{margin-top:30px}.discovery-intro p{line-height:1.75}.discovery .discovery-intro a{margin-top:15px}}
  @media(min-width:481px) and (max-height:800px){.discovery-intro{margin-top:36px}.discovery-intro p{max-width:510px;line-height:1.75}.discovery-sample{max-height:22svh;margin-top:6px}.discovery-intro figure{margin-bottom:8px}.discovery .discovery-intro a{margin-top:12px}}
  </style><div class="discovery-intro">
  <h1>هر مسیری نیاز به شفافیت داره</h1>
  <p>مسیر تولید محتوای تو هم با یه استراتژی دقیق شفاف می‌شه.</p>
  <p style="margin-top:10px">برای مشخص شدن استراتژی‌ات، کافیه حدود نیم ساعت وقت بذاری و پرسشنامه‌ی کشف رو تکمیل کنی.</p>
  <figure>${sampleBoards()}<figcaption>چشم‌انداز · استراتژی · هویت بصری</figcaption></figure>
  <p>با جواب‌هات سه تا بوم می‌سازیم تا بدونیم قراره به کجا برسیم، برای کی و از چی حرف بزنیم و پیجت چه حال‌وهوایی داشته باشه.</p>
  <a href="${url}">${complete?"مرور جواب‌ها و نسخه‌ها":started?"ادامه‌ی پرسشنامه":"شروع پرسشنامه"} ←</a>
  </div>`;
}
