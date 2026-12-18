import { applyDashboardBrand, dashboardLogo, dashboardSymbol } from "./dashboard-brand";

export { dashboardLogo };

const paths = {
 cards:'M8 4h12v15H8zM4 7v15h12M14 8l3 3-3 3-3-3z',
 lock:'M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4m-4 4v2',
 people:'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-4M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8',
 book:'M4 4h15v16H4zm4 0v16m3-12h5m-5 4h5',
 idea:'M9 18h6m-5 3h4m-5-6a6 6 0 1 1 6 0v3H9z',
 exit:'M11 4H4v16h7m-2-8h12m-4-4 4 4-4 4',
 home:'M3 10l9-7 9 7v10H3zM9 20v-7h6v7',
 prep:'M5 5h14v15H5zM8 3v4m8-4v4m-8 6 3 3 5-6',
 renewal:'M4 6h16v14H4zM8 3v5m8-5v5M4 10h16m-5 4a3.2 3.2 0 1 0 .3 3m.2-5v3h-3',
 meet:'M4 5h16v12H9l-5 4zM8 9h8m-8 4h5',
 bell:'M18 8a6 6 0 0 0-12 0c0 6-3 7-3 9h18c0-2-3-3-3-9m-8 12a2 2 0 0 0 4 0',
 back:'m14 5-7 7 7 7',
 chart:'M4 4v16h16M8 16v-4m4 4V8m4 8v-6',
 inbox:'M4 5h16v15H4zM4 13h5l2 3h2l2-3h5',
 shoot:'M3 6h12v12H3zM15 10l6-3v10l-6-3',
} as const;
type Icon = keyof typeof paths;
type Tab = [href: string, label: string, icon: Icon];
const icon = (name: Icon) =>`<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
const menuIcons: Record<string, Icon> = {
  "/": "home", "/blackhorse": "renewal", "/r/plans": "chart", "/r/collaboration": "book",
  "/r/discovery": "prep", "/r/concerns": "idea", "/r/feedback": "meet",
  "/r/onboarding?view=replay": "renewal", "/r/onboarding?view=password": "lock",
  concerns: "idea", "client-accounts": "people", discovery: "prep", feedback: "meet",
  "team-members": "people", collaboration: "people", brandbook: "book",
  "culture-addendum": "book", "recording-rules": "shoot", "card-games": "cards", "onboarding-options": "renewal",
  password: "lock", pricing: "chart", "project-shares": "chart", qc: "prep",
};
function menuRows(markup: string) {
  return markup.replace(/(<a\b[^>]*href="([^"]+)"[^>]*>)([^<]+)(<\/a>)/g,
    (_, open, href: string, label: string, close) => {
      const key = href.startsWith("/blackhorse?view=") ? href.slice("/blackhorse?view=".length) : href;
      return open + icon(menuIcons[key] ?? "book") + "<span>" + label + "</span>" + icon("back") + close;
    });
}
export const dashboardMenuIcon = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>';
const css=`
.app-header{display:grid!important;grid-template-columns:minmax(60px,1fr) minmax(0,2fr) minmax(60px,1fr);align-items:center;gap:8px}
.app-header>.app-brand,.app-header>.team-brand{grid-area:1/1;display:flex;align-items:center;gap:6px;min-width:0}
.dashboard-version{margin:14px 0 0;color:#657186;font-size:12px;text-align:center}.dashboard-version bdi{font-variant-numeric:tabular-nums}
.drawer-logo{display:block;width:min(148px,100%);height:auto}.team-menu-toggle{flex:none}
.app-header .account{display:none}
.app-header>.app-title,.app-header>h1{grid-area:1/2;margin:0;text-align:center;font-size:clamp(13px,3.2vw,19px);line-height:1.55;font-weight:700;overflow-wrap:anywhere;color:#26324a}
.app-header .month-picker{grid-area:2/1/3/-1}.app-header>.app-back{grid-area:1/3;justify-self:end}
.app-button{display:inline-grid;place-items:center;flex:none;width:44px;height:44px;padding:0;border:1px solid #dce3f0;border-radius:12px;color:#2847a8;background:white;font:inherit;text-decoration:none;cursor:pointer}
.team-header-actions{grid-area:1/3;justify-self:end;display:flex;gap:6px;align-items:center}
.team-header-actions .app-button{position:relative}.app-header:has(.team-header-actions .app-back){grid-template-columns:1fr minmax(0,2fr) minmax(max-content,1fr)}
.team-notification-count{position:absolute;top:-5px;right:-5px;min-width:20px;padding:0 4px;border-radius:12px;background:#2855f5;color:#fff;font-size:11px;line-height:20px}
.team-notification-count[hidden]{display:none}
.team-notifications{position:fixed;inset:70px auto auto 16px;width:min(360px,calc(100vw - 32px));max-height:70vh;margin:0;padding:16px;border:1px solid #dce3f0;border-radius:16px;background:#fff;color:#26324a;box-shadow:0 12px 35px #15243c26;overflow:auto}
.team-notifications h2{margin:0 0 8px;font-size:17px}
.team-notifications p{margin:0;color:#58667d}.team-notifications p:empty{display:none}
.team-notifications ul{list-style:none;margin:0;padding:0}
.team-notifications li+li{border-top:1px solid #e8edf5}
.team-notifications a{display:grid;gap:3px;padding:9px 4px;color:inherit;text-decoration:none;font-size:14px}
.team-notifications small{color:#58667d}
.app-tabs{position:fixed;inset:auto 0 0;z-index:30;display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:3px;width:min(100%,560px);margin:auto;padding:7px 8px max(8px,env(safe-area-inset-bottom));border:1px solid #dde4f0;border-radius:18px 18px 0 0;background:white;box-shadow:0 -8px 28px #15243c12;color:#526078}
.app-tabs a{display:flex;flex-direction:column;justify-content:center;align-items:center;gap:3px;min-height:52px;padding:3px;border-radius:11px;font-size:12px;line-height:1.4;text-align:center;color:inherit;text-decoration:none}.app-tabs a[aria-current]{background:#eef2ff;color:#244df0;font-weight:bold}

.app-tabs.app-tabs-floating {
  bottom: calc(12px + env(safe-area-inset-bottom, 0px));
  width: min(calc(100% - 48px), 408px);
  padding: 4px;
  gap: 2px;
  background: linear-gradient(145deg, #f0f4ff, #fdfdfe 60%, #fffaeb);
  border-radius: 999px;
  box-shadow: 0 4px 12px rgb(0 0 0 / 10%);
}
.app-tabs-floating a {
  min-width: 0;
  min-height: 44px;
  border-radius: 999px;
  gap: 2px;
  padding: 2px 4px;
  font-size: 11px;
}
.client-dock .client-more{display:grid;place-items:center;justify-self:center;align-self:center;width:42px;height:42px;border:1px solid #aebdaa;border-radius:50%;background:#e2eadf;color:#182719;font:700 25px/1 system-ui;cursor:pointer}
.client-dock .client-more[aria-current]{background:#cad9c5}
.client-dock,.client-quick-menu{--dock-inset:max(clamp(30px,calc(20vw - 34px),44px),calc((100% - 344px)/2))}
.client-dock{position:fixed;inset:auto 0 calc(12px + env(safe-area-inset-bottom,0px));z-index:30;display:flex;align-items:center;gap:8px;width:calc(100% - 2 * var(--dock-inset));margin-inline:auto}
body .client-dock .app-tabs.app-tabs-floating{position:relative;inset:auto;flex:1;min-width:0;width:auto;margin:0}
.client-dock .client-more{flex:none}
.client-dock::before{content:"";position:absolute;inset:0 calc(-1 * var(--dock-inset)) calc(-12px - env(safe-area-inset-bottom,0px));z-index:-1;pointer-events:none;background:linear-gradient(to top,rgb(255 255 255 / 28%),rgb(255 255 255 / 14%) 44%,transparent);-webkit-backdrop-filter:blur(9px);backdrop-filter:blur(9px);-webkit-mask-image:linear-gradient(to top,black 78%,transparent);mask-image:linear-gradient(to top,black 78%,transparent)}
body .client-dock > :is(.app-tabs.app-tabs-floating,.client-more){box-shadow:0 3px 5px -2px rgb(25 32 28 / 7%),0 8px 15px -5px rgb(25 32 28 / 11%)}
@media(max-width:375px){.client-dock .app-tabs-floating a{padding-inline:0;font-size:10px}}
.client-quick-menu{position:fixed;inset:auto auto calc(72px + env(safe-area-inset-bottom,0px)) var(--dock-inset);margin:0;width:max-content;padding:6px;border:1px solid #d6dacd;border-radius:16px;background:#fcfcf8;color:#233323;box-shadow:0 6px 24px #17261a26}
.client-quick-menu a{display:flex;align-items:center;gap:8px;padding:12px;border-radius:11px;color:inherit;text-decoration:none}
.client-quick-menu .quick-primary{background:#374831;color:#fff;font-weight:700}
.client-quick-menu .quick-primary:hover{background:#293a25}
.client-quick-menu a + a{margin-top:4px}
.client-quick-menu::backdrop{background:transparent}
.app-tabs-floating svg { width: 18px; height: 18px; }
.app-tabs-floating a:focus-visible {
  outline: 2px solid #244df0;
  outline-offset: -2px;
}
body:has(.app-tabs-floating) {
  padding-bottom: calc(80px + env(safe-area-inset-bottom, 0px));
}
body:has(.app-tabs):not(:has(.app-tabs-floating)){padding-bottom:calc(80px + env(safe-area-inset-bottom))}
.app-drawer,.team-menu{position:fixed;inset:0;width:100%;height:100vh;height:100dvh;max-width:none;max-height:none;box-sizing:border-box;margin:0;padding:calc(20px + env(safe-area-inset-top)) max(20px,calc((100% - 560px)/2)) calc(20px + env(safe-area-inset-bottom));border:0;background:#fff;color:#26324a;overflow-y:auto;overscroll-behavior:contain}
.app-drawer:popover-open,.team-menu:popover-open{display:flex;flex-direction:column}
.app-drawer::backdrop,.team-menu::backdrop{background:#101b32a0}
.app-drawer-head,.team-menu-heading{display:flex;align-items:center;justify-content:space-between;gap:16px;border-bottom:1px solid #e1e6ef;padding-bottom:16px;font-size:18px}
.app-drawer-head .app-button,.team-menu-heading button{font-size:24px}
.app-drawer form,.team-menu form{margin-top:auto;padding-top:24px}
.app-drawer .app-link,.team-menu .team-menu-links a{display:block;width:100%;padding:10px 14px;border:1px solid #dce2ef;border-radius:10px;background:white;color:inherit;text-align:right;text-decoration:none;font:inherit}
.app-drawer .app-drawer-links,.team-menu .team-menu-links{display:flex;flex-direction:column;gap:10px;margin:20px 0}
.team-menu-group{display:grid;gap:6px}.team-menu-group+.team-menu-group{border-top:1px solid #e1e6ef;padding-top:10px}.team-menu-group h2{font-size:13px;color:#526078;margin:0 0 2px}
.app-drawer .history{margin:0}
@media(prefers-reduced-motion:no-preference){.app-drawer:popover-open,.team-menu:popover-open{animation:dashboard-drawer-in .26s cubic-bezier(.2,.75,.25,1)}@keyframes dashboard-drawer-in{from{opacity:0;transform:translateX(12px)}to{opacity:1;transform:translateX(0)}}}

`;
const tabs = (items: Tab[], current: string, floating = false, locked: string[] = []) =>`<nav class="app-tabs${floating ? " app-tabs-floating" : ""}" aria-label="منوی اصلی داشبورد">${items.map(([href,label,glyph])=>locked.includes(href)?`<a aria-disabled="true" aria-label="${label}، قفل" style="opacity:.5">${icon(glyph)}<span>${label}</span></a>`:`<a href="${href}"${href===current?' aria-current="page"':''}>${icon(glyph)}<span>${label}</span></a>`).join('')}</nav>`;
const clientBottomNav = (home: string, current: string, demo = false) => {
  const bank = "/r/concerns";
  const active = current.startsWith(home + "?") ? home + "?view=reports" : current.startsWith(bank) ? bank : current;
  const nav = tabs(clientTabs(home), active, true, demo ? [home + "?view=reports", "/r/meeting"] : []);
  return `<div class="client-dock">${nav}
    <button type="button" class="client-more" popovertarget="client-quick-menu" aria-label="باز کردن گزینه‌های ایده‌ها"${active === bank ? ' aria-current="page"' : ""}>＋</button></div>`
    + `<div id="client-quick-menu" class="client-quick-menu" popover><a class="quick-primary" href="${bank}?bank=1">${icon("book")}<span>ایده با بانک</span></a><a href="${bank}?free=1">${icon("idea")}<span>ایده از خودم</span></a></div>`;
};
const clientTabs = (home: string): Tab[] => [
  [home + "?view=reports", "گزارش‌ها", "chart"],
  ["/r/preparation", "آمادگی ضبط", "prep"],
  ["/r/meeting", "بررسی و تمدید", "renewal"],
];

export function clientTabSpotlight(home: string, target: "monthly" | "preparation" | "idea", demo = false) {
  const href = target === "monthly" ? home + "?view=reports" : target === "idea" ? "/r/concerns" : "/r/preparation";
  return {
    styles: css,
    navigation: `<div class="setup-tab-preview" inert aria-hidden="true">${clientBottomNav(home, href, demo)}</div>`,
  };
}
export const dashboardBackIcon = icon("back");
const back = (href: string, label: string) =>`<a class="app-button app-back" href="${href}" aria-label="${label}">${dashboardBackIcon}</a>`;
export const dashboardVersion = "1.30";
const dashboardVersionLabel = `<p class="dashboard-version">نسخهٔ داشبورد <bdi dir="ltr">${dashboardVersion}</bdi></p>`;

export function clientNavigation(html: string, token: string, current: string, demo = false, parent?: readonly [string,string]) {
  const hero=html.match(/<header[^>]*>([\s\S]*?)<\/header>/);
  if(!hero)return html;
  const home='/r/'+token;
  const isMeeting=current==='/r/meeting';
  const archived=isMeeting?html.match(/<details class="history">[\s\S]*?<\/details>/)?.[0]:null;
  const context=isMeeting?html.match(/<p class="meeting-context" id="meeting-context">([\s\S]*?)<\/p>/):null;
  const picker=hero[1].match(/<form class="month-picker"[\s\S]*?<\/form>/)?.[0]??'';
  const title=context?.[1]??(current===home+'?view=monthly'?'گزارش ماهانه':current===home?'خانه':current===home+'?view=reports'?'گزارش‌ها':null)??(({ '/r/collaboration':'شناخت و اصول همکاری','/r/concerns?new=1':'ایده جدید','/r/concerns':'بانک بچه ایده‌ها','/r/discovery':'پرسشنامهٔ کشف','/r/feedback':'انتقادات و پیشنهادات','/r/preparation':'آمادگی ضبط','/r/plans':'طرح‌های پیشنهادی تولید محتوا','/r/meeting':'جلسه ماهانه' } as Record<string, string>)[current]??'گزارش عملکرد');
  const header=`<header class="topbar app-header"><div class="app-brand"><button class="app-button" type="button" popovertarget="client-drawer" aria-label="منوی بیشتر">${dashboardMenuIcon}</button><img class="dashboard-mark" src="${dashboardSymbol}" alt="روماوا"></div><p class="app-title"${isMeeting?' id="meeting-context"':''}>${title}</p>${current===home?'':parent ? back(...parent) : back(demo ? '/r/preparation' : home,'بازگشت به داشبورد')}${current.startsWith(home)?'<span id="accountName" hidden></span>':''}${picker}</header>`;
  const drawerLink = (href: string, label: string) =>
    `<a class="app-link" href="${href}"${current === href ? ' aria-current="page"' : ""}>${label}</a>`;
  const drawerGroup = (title: string, items: string) =>
    `<section class="team-menu-group" aria-label="${title}"><h2>${title}</h2>${items}</section>`;
  const start = drawerGroup("شروع مسیر", [
    drawerLink("/r/collaboration", "شناخت و اصول همکاری"),
    drawerLink("/r/discovery", "پرسشنامهٔ کشف"),
    drawerLink("/r/onboarding?view=replay", "مرور دوبارهٔ آنبوردینگ"),
  ].join(""));
  const continuePath = drawerGroup("ادامه‌ی مسیر", [
    drawerLink("/r/concerns", "بانک بچه ایده‌ها"),
    drawerLink("/r/plans", "طرح‌های پیشنهادی تولید محتوا"),
    archived ?? "",
  ].join(""));
  const support = drawerGroup("پشتیبانی", drawerLink("/r/feedback", "انتقادات و پیشنهادات"));
  const account = drawerGroup("اکانت", [
    drawerLink("/r/onboarding?view=password", "تغییر رمز"),
    `<form class="drawer-signout" method="post" action="${home}"><input type="hidden" name="action" value="logout"><button class="app-link">${icon("exit")}<span>خروج از حساب</span></button></form>`,
  ].join(""));
  const drawer = `<div id="client-drawer" class="app-drawer" popover>
    <div class="app-drawer-head"><img class="drawer-logo" src="${dashboardLogo}" alt="روماوا"><button class="app-button" type="button" popovertarget="client-drawer" popovertargetaction="hide" aria-label="بستن منو">×</button></div>
    <nav class="app-drawer-links" aria-label="بخش‌های داشبورد">${start}${continuePath}${support}${account}</nav>
    ${dashboardVersionLabel}
  </div>`;
  html=html.replace(hero[0],()=>header);
  if(archived)html=html.replace(archived,'');
  if(context)html=html.replace(context[0],'');
  return applyDashboardBrand(html.replace('</head>',`<style>${css}</style></head>`).replace('</body>',()=>menuRows(drawer)+clientBottomNav(home,current,demo)+'</body>'));
}

export function teamNavigationLayout(html: string, view: string, backLink?: readonly [string,string]) {
  if (!html.includes('id="team-menu"')) return applyDashboardBrand(html);
  const active = html.match(/href="\/blackhorse\?view=([a-z-]+)" aria-current="page"/)?.[1] ?? view;
  const team='/blackhorse';
  const creator = html.includes('data-team-role="creator"');
  const logout=html.match(/<form method="post" action="\/blackhorse">[\s\S]*?<\/form>/)?.[0];
  if(logout)html=html.replace(logout,'').replace('</nav>\n  </div>',()=>'</nav>'+logout.replace('>خروج<',`>${icon("exit")}<span>خروج از حساب</span><`)+dashboardVersionLabel+'</div>');
  const bottomTabs: Tab[] = creator
    ? [[team+'?view=shoots','چک‌لیست آفیش','shoot'],[team+'?view=qc','QC سایت','prep']]
    : [[team+'?view=requests','درخواست‌ها','inbox'],[team+'?view=analytics','آمار سایت','chart'],[team+'?view=shoots','چک‌لیست آفیش','shoot']];
  html=html.replace(/(<nav class="team-nav team-menu-links"[^>]*>)([\s\S]*?)<\/nav>/,(_all,open,links: string)=>{
    const menuLinks = new Map<string, string>();
    for (const [link, href] of Array.from(links.matchAll(/<a href="([^"]+)"[^>]*>[^<]*<\/a>/g))) {
      if (!bottomTabs.some(([url]) => url === href)) menuLinks.set(href, link);
    }
    const linkTo = (view: string, label: string) => {
      const href = team + "?view=" + view;
      menuLinks.set(href, `<a href="${href}"${active === view ? ' aria-current="page"' : ""}>${label}</a>`);
      return href;
    };
    const onboarding = linkTo("onboarding-options", "آنبوردینگ");
    const groups = [
      ["کلاینت‌ها", creator ? (html.includes('data-can-discover="true"')?[linkTo("concerns","بانک بچه ایده‌ها")]:[]) : [linkTo("concerns","بانک بچه ایده‌ها"), linkTo("client-accounts", "حساب‌های کلاینت‌ها"), team, linkTo("discovery", "پرسشنامهٔ کشف"), linkTo("feedback", "تیکت کلاینت‌ها")]],
      ["روماوا و تیم", [
        ...(!creator ? [linkTo("team-members", "حساب‌های تیم")] : []),
        team + "?view=collaboration", team + "?view=brandbook", team + "?view=culture-addendum", linkTo("recording-rules", "قوانین ضبط"),
        linkTo("card-games", "بازی‌های کارتی"), onboarding,
      ]],
      ["استراتژی و تنظیمات", creator ? [] : [team + "?view=pricing", team + "?view=project-shares", team + "?view=qc"]],
      ["اکانت", [team + "?view=password"]],
    ] as const;
    return open + groups.map(([label, hrefs]) => {
      const items = menuRows(hrefs.map(href => menuLinks.get(href) ?? "").join(""));
      return items ? `<section class="team-menu-group" aria-label="${label}"><h2>${label}</h2>${items}</section>` : "";
    }).join("") + "</nav>";
  });
  html=html.replace(/<header[^>]*>/,'<header class="app-header">');
  const header = html.match(/<header class="app-header">[\s\S]*?<\/header>/)?.[0];
  const pageTitle = html.match(/<h1(?:\s[^>]*)?>[\s\S]*?<\/h1>/)?.[0];
  if (header && pageTitle && !header.includes("<h1")) {
    html = html.replace(pageTitle, "").replace("</header>", () => pageTitle + "</header>");
  }
  const notificationButton = creator ? "" : `<button id="team-notification-toggle" class="app-button" type="button" popovertarget="team-notifications" aria-label="نوتیفیکیشن‌ها">${icon('bell')}<span class="team-notification-count" id="team-notification-count" hidden></span></button>`;
  html=html.replace('</header>',()=>`<div class="team-header-actions">${notificationButton}${backLink ? back(...backLink) : ''}</div></header>`);
  const notifications = creator ? '' : '<section class="team-notifications" id="team-notifications" popover aria-labelledby="team-notification-title"><h2 id="team-notification-title">نوتیفیکیشن‌ها</h2><p id="team-notification-status" role="status">در حال دریافت…</p><ul id="team-notification-list"></ul></section><script src="/team-notifications.js" defer></script>';
  return applyDashboardBrand(html.replace('</head>',`<style>${css}</style></head>`).replace('</body>',()=>`${notifications}<div class="team-dock">${tabs(bottomTabs,active?team+'?view='+active:team)}</div>`+'</body>'));
}
