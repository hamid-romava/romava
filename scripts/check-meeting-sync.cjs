const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),ts=require('typescript');
const env={ROMAVA_TEAM_PASSWORD_HASH:'a'.repeat(64)};
const setupProgress = new Map();
const dashboardStorage = { default: Promise.resolve({db:()=>({collection:()=>({
  findOne:async ({_id})=>setupProgress.get(_id) ?? null,
  find:()=>({toArray:async()=>[...setupProgress.values()].filter(row=>row.member && row.password)}),
  deleteOne:async ({_id})=>({deletedCount:setupProgress.get(_id)?.member && setupProgress.delete(_id) ? 1 : 0}),
  updateOne:async ({_id,step,teamStep,password,"password.sessionKey":sessionKey}, {$set,$setOnInsert}, options)=>{
    const row=setupProgress.get(_id);
    if (password && row?.password) throw Object.assign(new Error('duplicate'),{code:11000});
    if (sessionKey && row?.password?.sessionKey !== sessionKey) return {matchedCount:0,upsertedCount:0};
    if (step !== undefined && row?.step !== step) return {matchedCount:0,upsertedCount:0};
    if (teamStep !== undefined && row?.teamStep !== (typeof teamStep === "number" ? teamStep : undefined)) return {matchedCount:0,upsertedCount:0};
    if (!row && !options?.upsert) return {matchedCount:0,upsertedCount:0};
    setupProgress.set(_id,{...row,...(!row && $setOnInsert),...$set});
    return {matchedCount:row ? 1 : 0,upsertedCount:row ? 0 : 1};
  },
})})}) };
function load(path,imports={}){const exports={};vm.runInNewContext(ts.transpile(fs.readFileSync(path,'utf8'),{module:ts.ModuleKind.CommonJS}),{exports,require:name=>imports[name]||(name==="@/lib/mongodb"?dashboardStorage:null)||(name.endsWith("/onboarding")?{requireOnboarding:async()=>null}:null)||(name.startsWith(".")?load(require("node:path").resolve(require("node:path").dirname(path),name)+(name.endsWith(".mjs")?"":".ts")):require(name)),process:{env},Buffer,Response,Request,Date,URL,Intl});return exports;}
const booking=load('lib/meeting-booking.ts');
const auth=load('lib/report-auth.ts'),report={token:'b'.repeat(48),passwordHash:'c'.repeat(64),data:{name:'تست'}};env.ROMAVA_REPORTS_CONFIG=JSON.stringify({[auth.hash(report.token)]:report});
const records=new Map(),realStore=load('lib/meeting-store.ts',{'@/lib/report-auth':auth,'@/lib/meeting-booking':booking,mongoose:{}});
const store={...realStore,currentCycle:()=> '2026-11',clientMeetings:async token=>Array.from(records.entries()).filter(([key])=>key.startsWith(token)).map(([,row])=>row),saveMeeting:async(token,name,sessionId,answers,context)=>{const key=token+sessionId;if(records.has(key))return null;const row={...answers,...context,sessionId,updatedAt:new Date()};records.set(key,row);return row;}};
const route=load('app/r/meeting/data/route.ts',{'@/lib/report-auth':auth,'../../../../lib/pricing-store':{getPricing:async()=>load('lib/pricing-plans.ts').defaultPricing},'@/lib/meeting-store':store,'@/lib/meeting-booking':booking});
const cookie=auth.createSession(new Request('https://example.com/r/test'),report).split(';')[0];
const input={reportMonth:1,sessionId:'12345678-1234-4234-8234-123456789abc',notes:Object.fromEntries(realStore.meetingKeys.map(k=>[k,'پاسخ تست']))};input.notes.liked='متن تست';input.booking={plan:'seed',shootDate:booking.addDays(booking.tehranToday(),3),shootSlot:'morning',paymentModel:'split',firstPaymentDate:booking.tehranToday(),secondPaymentDate:booking.addDays(booking.tehranToday(),10)};
const request=(payload,extra={})=>new Request('https://example.com/r/meeting/data',{method:'PUT',headers:{cookie,origin:'https://example.com','content-type':'application/json','x-csrf-token':auth.meetingCsrf(new Request('https://example.com/r/meeting/data',{headers:{cookie}})),...extra},body:JSON.stringify(payload)});
(async()=>{assert.equal((await route.GET(new Request('https://example.com/r/meeting/data'))).status,401);assert.equal((await route.PUT(request(input,{'x-csrf-token':'wrong'}))).status,403);assert.equal((await route.PUT(request({...input,notes:{liked:'x'}}))).status,400);assert.equal((await route.PUT(request({...input,notes:{...input.notes,ideas:'  \n '}}))).status,400);assert.equal((await route.PUT(request({...input,quotedTotal:1}))).status,412);assert.equal((await route.PUT(request(input))).status,200);assert.equal((await route.PUT(request({...input,notes:{...input.notes,liked:'overwrite attempt'}}))).status,409);assert.equal((await route.PUT(request({...input,sessionId:'22345678-1234-4234-8234-123456789abc'}))).status,200);assert.equal((await route.PUT(request({...input,sessionId:'32345678-1234-4234-8234-123456789abc',booking:{...input.booking,shootDate:booking.tehranToday()}}))).status,400);assert.equal((await route.PUT(request({...input,booking:undefined}))).status,400);
assert.equal((await route.PUT(request({...input,reportMonth:2}))).status,422);
const response=await route.GET(new Request('https://example.com/r/meeting/data',{headers:{cookie}}));const saved=(await response.json()).sessions[0];assert.equal(saved.notes.liked,'متن تست');assert.equal(saved.booking.secondPaymentDate,booking.addDays(booking.tehranToday(),10));assert.equal(saved.reportMonth,1);assert.equal(saved.renewalMonth,2);const team=load('lib/team-auth.ts',{'@/lib/report-auth':auth});assert(!await team.teamRole(new Request('https://example.com/blackhorse',{headers:{cookie}})));const teamCookie=team.teamCookie(new Request('https://example.com/blackhorse')).split(';')[0];assert(await team.teamRole(new Request('https://example.com/blackhorse',{headers:{cookie:teamCookie}})));assert(!await team.teamRole(new Request('https://example.com/blackhorse',{headers:{cookie:teamCookie+'x'}})));env.ROMAVA_TEAM_PASSWORD_HASH=auth.hash('team-test-password');
const teamRoute=load('app/blackhorse/route.ts',{'@/lib/report-auth':auth,'@/lib/team-auth':team,'@/lib/meeting-store':{listMeetings:async()=>[]},'@/lib/meeting-booking':booking});
const requestsUrl = 'https://example.com/blackhorse?view=requests';
let contactReads = 0;
const cursor = {
  sort() { return this; }, skip() { return this; }, limit() { return this; },
  async toArray() { contactReads++; return [{ name: 'درخواست نمونه', message: '<script>example</script>', phone: '09120000000' }]; },
};
const requestsRoute = load('app/blackhorse/route.ts', {
  '@/lib/report-auth': auth, '@/lib/team-auth': team, '@/lib/meeting-booking': booking,
  '@/lib/meeting-store': { listMeetings: async () => [] },
  '@/lib/mongodb': { default: Promise.resolve({ db: name => {
    assert.equal(name, 'mydb');
    return { collection: name => {
      if (name === 'client_feedback') return { find: () => ({
        ...cursor,
        async toArray() { return [{ clientName: 'مشتری نمونه', kind: 'idea', message: '<b>پیام نمونه</b>' }]; },
      }) };
      assert.equal(name, 'contacts');
      return { find: () => cursor };
    }};
  }}) },
});
const denied = await requestsRoute.GET(new Request(requestsUrl));
assert(!(await denied.text()).includes('درخواست نمونه'));
assert.equal(contactReads, 0);
const authorizedCookie = team.teamCookie(new Request(requestsUrl)).split(';')[0];
const requests = await requestsRoute.GET(new Request(requestsUrl, { headers: { cookie: authorizedCookie } }));
assert.equal(requests.status, 200);
assert.match(requests.headers.get('cache-control'), /no-store/);
const requestsHtml = await requests.text();
assert(requestsHtml.includes('درخواست نمونه'));
assert(requestsHtml.includes('&lt;script&gt;example&lt;/script&gt;'));
assert.equal(contactReads, 1);
const feedbackUrl = requestsUrl.replace('view=requests', 'view=feedback');
const privateFeedback = await requestsRoute.GET(new Request(feedbackUrl, { headers: { cookie: cookie } }));
assert(!(await privateFeedback.text()).includes('مشتری نمونه'));
const feedbackResponse = await requestsRoute.GET(new Request(feedbackUrl, { headers: { cookie: authorizedCookie } }));
assert.equal(feedbackResponse.status, 200);
const feedbackHtml = await feedbackResponse.text();
assert(feedbackHtml.includes('ایده · مشتری نمونه'));
assert(feedbackHtml.includes('&lt;b&gt;پیام نمونه&lt;/b&gt;'));
const notificationUrl = requestsUrl.replace('view=requests', 'view=notification-feed');
const notificationRows = {
  contacts: [{ _id: 1, name: 'درخواست نمونه', createdAt: new Date(1000) }],
  meeting_answers: [{ _id: 2, doctorName: 'جلسه نمونه', updatedAt: new Date(2000) }],
  client_feedback: [{ _id: 3, clientName: 'بازخورد نمونه', createdAt: new Date(3000) }],
};
const notifications = load('lib/team-notifications.ts', {
  '@/lib/mongodb': { default: Promise.resolve({ db: () => ({
    collection: name => ({ find: () => ({
      sort() { return this; }, limit() { return this; },
      async toArray() { return notificationRows[name]; },
    }) }),
  }) }) },
});
const notificationRoute = load('app/blackhorse/route.ts', {
  '@/lib/team-auth': team, '@/lib/report-auth': auth, '@/lib/meeting-booking': booking,
  '@/lib/meeting-store': { listMeetings: async () => [] },
  '../../lib/team-notifications': notifications,
});
assert.equal((await notificationRoute.GET(new Request(notificationUrl, { headers: { cookie } }))).status, 401);
const feed = await notificationRoute.GET(new Request(notificationUrl, { headers: { cookie: authorizedCookie } }));
assert.equal(feed.status, 200);
assert.match(feed.headers.get('cache-control'), /no-store/);
assert.deepEqual((await feed.json()).items.map(item => item.view), ['feedback', 'meetings', 'requests']);
assert.match(feedbackHtml, /id="team-notification-toggle"/);
assert.match(feedbackHtml, /<nav class="team-nav team-menu-links"[^>]*>[\s\S]*?فیدبک ماهانه[\s\S]*?<\/nav>/);
assert.doesNotMatch(feedbackHtml.match(/<nav class="app-tabs"[\s\S]*?<\/nav>/)[0], /فیدبک ماهانه/);
const drawerLinks = feedbackHtml.match(/<nav class="team-nav team-menu-links"[^>]*>[\s\S]*?<\/nav>/)[0];
assert.doesNotMatch(drawerLinks, /view=(requests|analytics|shoots)/);

const loginPage=await teamRoute.GET(new Request('https://example.com/blackhorse'));
const nonce=(await loginPage.text()).match(/name="csrf" value="([a-f0-9]+)"/)[1];
const loginCookie=loginPage.headers.get('set-cookie').split(';')[0];
for(const origin of [null,'null','https://chatgpt.com']){
 const headers={cookie:loginCookie,'content-type':'application/x-www-form-urlencoded'};if(origin)headers.origin=origin;
 const response=await teamRoute.POST(new Request('https://example.com/blackhorse',{method:'POST',headers,body:new URLSearchParams({username:'romava',password:'team-test-password',csrf:nonce})}));
 assert.equal(response.status,303);assert(response.headers.get('set-cookie').startsWith('romava_team_session='));
}
env.ROMAVA_CREATOR_PASSWORD_HASH=auth.hash('creator-test-password');
const creatorLogin=await teamRoute.POST(new Request('https://example.com/blackhorse',{
 method:'POST',headers:{cookie:loginCookie},body:new URLSearchParams({username:'creator',password:'creator-test-password',csrf:nonce}),
}));
assert.equal(creatorLogin.status,303);
assert.equal(creatorLogin.headers.get('location'),'/blackhorse?view=shoots');
const creatorCookie=creatorLogin.headers.get('set-cookie').split(';')[0];
for(const view of ['requests','analytics','feedback','pricing','notification-feed','meetings']){
 assert.equal((await teamRoute.GET(new Request('https://example.com/blackhorse?view='+view,{headers:{cookie:creatorCookie}}))).status,403);
}
assert.equal((await teamRoute.POST(new Request('https://example.com/blackhorse',{
 method:'POST',headers:{cookie:creatorCookie},body:new URLSearchParams({action:'save-pricing',csrf:auth.hash(creatorCookie.split('=')[1]+':pricing')}),
}))).status,403);
const creatorQc=await teamRoute.GET(new Request('https://example.com/blackhorse?view=qc',{headers:{cookie:creatorCookie}}));
assert.equal(creatorQc.status,200);
assert.match(await creatorQc.text(),/روشن کردن حالت تست گوگل/);
const creatorQcWrite=await teamRoute.POST(new Request('https://example.com/blackhorse',{
 method:'POST',headers:{cookie:creatorCookie},body:new URLSearchParams({action:'analytics-test',enabled:'1',csrf:auth.hash(creatorCookie.split('=')[1]+':analytics-test')}),
}));
assert.equal(creatorQcWrite.status,303);
assert.equal(creatorQcWrite.headers.get('location'),'/blackhorse?view=qc');
const addendum=await teamRoute.GET(new Request('https://example.com/blackhorse?view=culture-addendum',{headers:{cookie:creatorCookie}}));
assert.equal(addendum.status,200);
const addendumHtml=await addendum.text();
assert.match(addendumHtml,/رازدار زره‌پوش/);
assert.match(addendumHtml,/href="\/culture"/);
assert.match(addendumHtml,/view=qc/);
assert.match(addendumHtml,/view=password[^>]*>تغییر رمز/);
assert.match(addendumHtml,/view=shoots/);
assert.doesNotMatch(addendumHtml,/view=(requests|analytics|pricing|feedback)|id="team-notification-toggle"/);
const onboarding = load('lib/onboarding.ts');
const setupURL = 'https://example.com/r/onboarding';
const dashboardURL = '/r/sample?view=monthly';
const setupSession = 'sample-session';
const setupPost = (step, confirmed='1', csrf=auth.hash(setupSession+':dashboard-onboarding'), extra={}) =>
 onboarding.dashboardOnboarding(new Request(setupURL,{method:'POST',body:new URLSearchParams({step,confirmed,csrf,...extra})}),'client','client:sample',setupSession,dashboardURL,auth.hash('initial-password'),key=>'test='+key);
assert.equal((await onboarding.requireOnboarding('client','client:sample')).headers.get('location'),'/r/onboarding');
assert.equal((await setupPost('1')).headers.get('location'),'/r/onboarding');
assert.equal((await setupPost('0','1','bad')).status,403);
assert.equal(setupProgress.size,0);
assert.equal((await setupPost('0','0')).headers.get('location'),'/r/onboarding');
assert.equal((await setupPost('1','0')).status,400);
const rotation = await setupPost('1','1',undefined,{'current-password':'initial-password','new-password':'newPass1','confirm-password':'newPass1'});
assert.equal(rotation.headers.get('location'),'/r/onboarding');
assert.match(rotation.headers.get('set-cookie'),/^test=[a-f0-9]{64}$/);
for(const [index,title] of ['شناخت و اصول همکاری','گزارش ماهانه','آمادگی ضبط'].entries()){
 const current=await onboarding.dashboardOnboarding(new Request(setupURL),'client','client:sample',setupSession,dashboardURL,auth.hash('initial-password'),()=> '');
 assert.ok((await current.text()).includes(title));
 assert.equal((await setupPost(String(index+2))).headers.get('location'),index===2 ? dashboardURL : '/r/onboarding');
}
assert.equal(await onboarding.requireOnboarding('client','client:sample'),null);
assert.equal((await onboarding.requireOnboarding('client','client:other')).status,303);
assert.equal((await onboarding.requireOnboarding('team','team:creator')).status,303);
const managerSetup = 'https://example.com/blackhorse?view=onboarding';
setupProgress.set('team:manager',{step:1});
assert.equal((await onboarding.requireOnboarding('team','team:manager')).status,303);
const managerRoute = load('app/blackhorse/route.ts',{
 '@/lib/report-auth':auth, '@/lib/team-auth':team, '@/lib/meeting-booking':booking,
 '@/lib/meeting-store':{listMeetings:async()=>[]}, '../../lib/onboarding':onboarding,
});
const teamPasswordPage = await managerRoute.GET(new Request(managerSetup,{headers:{cookie:authorizedCookie}}));
const managerCsrf = (await teamPasswordPage.text()).match(/name="csrf" value="([a-f0-9]+)"/)[1];
const nextTeamPassword = 'newTeam2';
const managerRotation = await managerRoute.POST(new Request(managerSetup,{method:'POST',headers:{cookie:authorizedCookie},body:new URLSearchParams({
 csrf:managerCsrf,step:'0','current-password':'team-test-password','new-password':nextTeamPassword,'confirm-password':nextTeamPassword,
})}));
assert.equal(managerRotation.headers.get('location'),'/blackhorse?view=onboarding');
const onboardCookie = managerRotation.headers.get('set-cookie').split(';')[0];
for (const [i, title] of ['فرهنگ‌نامهٔ روماوا', 'متمم فرهنگ‌نامه', 'برندبوک روماوا', 'مدل همکاری و درآمد'].entries()) {
  const page = await managerRoute.GET(new Request(managerSetup,{headers:{cookie:onboardCookie}}));
  assert.equal(page.status, 200);
  const html = await page.text();
  assert.ok(html.includes(title));
  if (i === 0) assert.match(html, /name="confirmed" value="1" required disabled/);
  const csrf = html.match(/name="csrf" value="([a-f0-9]+)"/)[1];
  const result = await managerRoute.POST(new Request(managerSetup,{method:'POST',headers:{cookie:onboardCookie},body:new URLSearchParams({
    csrf,step:String(i+1),confirmed:'1',
  })}));
  assert.equal(result.headers.get('location'), i === 3 ? '/blackhorse' : '/blackhorse?view=onboarding');
}
assert.equal(await onboarding.requireOnboarding('team','team:manager'),null);
assert.equal(await team.teamRole(new Request(managerSetup,{headers:{cookie:authorizedCookie}})),null);
assert.equal(await team.teamRole(new Request(managerSetup,{headers:{cookie:managerRotation.headers.get('set-cookie').split(';')[0]}})),'manager');
assert.equal(await team.teamLoginKey('manager','team-test-password'),null);
assert.ok(await team.teamLoginKey('manager',nextTeamPassword));
const changeUrl = 'https://example.com/blackhorse?view=password';
const firstRotatedCookie = managerRotation.headers.get('set-cookie').split(';')[0];
const changePage = await managerRoute.GET(new Request(changeUrl,{headers:{cookie:firstRotatedCookie}}));
assert.equal(changePage.status,200);
const changeHtml = await changePage.text();
assert.match(changeHtml,/ذخیرهٔ رمز جدید/);
const changeCsrf = changeHtml.match(/name="csrf" value="([a-f0-9]+)"/)[1];
const finalPassword = 'lastTeam3';
const change = (csrf, currentPassword) => managerRoute.POST(new Request(changeUrl,{method:'POST',headers:{cookie:firstRotatedCookie},body:new URLSearchParams({
 csrf,step:'0','current-password':currentPassword,'new-password':finalPassword,'confirm-password':finalPassword,
})}));
assert.equal((await change(managerCsrf,nextTeamPassword)).status,403);
assert.equal((await change(changeCsrf,'team-test-password')).status,400);
const changed = await change(changeCsrf,nextTeamPassword);
assert.equal(changed.headers.get('location'),'/blackhorse');
assert.equal(await team.teamRole(new Request(changeUrl,{headers:{cookie:firstRotatedCookie}})),null);
assert.equal(await team.teamRole(new Request(changeUrl,{headers:{cookie:changed.headers.get('set-cookie').split(';')[0]}})),'manager');
assert.equal(await team.teamLoginKey('manager',nextTeamPassword),null);
assert.ok(await team.teamLoginKey('manager',finalPassword));
const memberPassword = 'temporary7';
assert.equal(await team.createTeamMember('کاربر نمونه', 'director', memberPassword), true);
assert.equal(await team.createTeamMember('کاربر نمونه', 'manager', memberPassword), false);
assert.equal(await team.signInTeamMember(new Request(managerSetup), 'کاربر نمونه', 'wrong'), null);
const memberCookie = (await team.signInTeamMember(new Request(managerSetup), 'کاربر نمونه', memberPassword)).split(';')[0];
const memberRequest = view => new Request('https://example.com/blackhorse?view='+view, { headers:{cookie:memberCookie} });
const member = await team.teamAccount(memberRequest('shoots'));
assert.equal(member.role, 'director');
assert.equal(setupProgress.get(member.id).requirePasswordChange, true);
assert.equal((await managerRoute.GET(memberRequest('shoots'))).headers.get('location'), '/blackhorse?view=onboarding');
Object.assign(setupProgress.get(member.id), { requirePasswordChange:false, teamStep:4 });
assert.equal((await managerRoute.GET(memberRequest('pricing'))).status, 403);
assert.equal((await managerRoute.GET(memberRequest('qc'))).status, 200);
const optionsUrl = 'https://example.com/blackhorse?view=onboarding-options';
const memberOptions = await managerRoute.GET(memberRequest('onboarding-options'));
const memberCsrf = (await memberOptions.text()).split('<main class="card">').pop().match(/name="csrf" value="([a-f0-9]+)"/)[1];
const restart = action => managerRoute.POST(new Request(optionsUrl, {method:'POST', headers:{cookie:memberCookie}, body:new URLSearchParams({csrf:memberCsrf,action})}));
assert.equal((await restart('team-onboarding-reset')).status, 303);
assert.equal(await onboarding.requireOnboarding('team',member.id), null);
await team.signInTeamMember(memberRequest('shoots'), 'کاربر نمونه', memberPassword);
assert.equal((await onboarding.requireOnboarding('team',member.id)).status, 303);
setupProgress.get(member.id).teamStep = 4;
assert.equal((await restart('team-onboarding-replay')).headers.get('location'),'/blackhorse?view=onboarding');
assert.equal((await onboarding.requireOnboarding('team',member.id)).status,303);
const adminCookie = changed.headers.get('set-cookie').split(';')[0];
const adminPage = await managerRoute.GET(new Request('https://example.com/blackhorse?view=team-members',{headers:{cookie:adminCookie}}));
const adminHtml = await adminPage.text();
assert.match(adminHtml, /حساب‌های فعال/);
assert.match(adminHtml, /حذف حساب کاربر نمونه/);
const deletionCsrf = adminHtml.split('<main class="card">').pop().match(/name="csrf" value="([a-f0-9]+)"/)[1];
const remove = (cookie, confirmation) => managerRoute.POST(new Request('https://example.com/blackhorse',{
  method:'POST',headers:{cookie},body:new URLSearchParams({action:'team-member-delete',csrf:deletionCsrf,'member-name':'کاربر نمونه','confirm-delete':confirmation}),
}));
assert.equal((await remove(adminCookie,'0')).status,403);
assert.equal((await remove(adminCookie,'1')).headers.get('location'),'/blackhorse?view=team-members&deleted=1');
assert.equal(await team.teamRole(memberRequest('qc')),null);
assert.equal(await team.signInTeamMember(memberRequest('qc'),'کاربر نمونه',memberPassword),null);
const forged=await teamRoute.POST(new Request('https://example.com/blackhorse',{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded'},body:new URLSearchParams({username:'romava',password:'team-test-password',csrf:nonce})}));
assert(!forged.headers.get('set-cookie').startsWith('romava_team_session='));
console.log('PASS meeting sync: authenticated account, origin/validation, persistent readback, conflict protection, separate team session, tampering');})().catch(e=>{console.error(e);process.exitCode=1;});

assert.equal(booking.tehranToday(new Date('2026-11-08T21:00:00Z')),'2026-11-09');
const valid={plan:'bamboo',shootDate:'2026-11-11',shootSlot:'afternoon',paymentModel:'split',firstPaymentDate:'2026-11-08',secondPaymentDate:'2026-11-22'};
assert.equal(booking.validateBooking(valid,'2026-11-08').secondPaymentDate,'2026-11-22');
for(const patch of [{shootDate:'2026-11-09'},{shootDate:'2026-11-23'},{firstPaymentDate:'2026-11-07'},{firstPaymentDate:'2026-11-10'},{firstPaymentDate:'2026-11-11'},{shootDate:'2026-02-30'},{plan:'other'},{shootSlot:'night'},{paymentModel:'credit'}])assert.equal(booking.validateBooking({...valid,...patch},'2026-11-08'),null);
assert.equal(booking.validateBooking({...valid,paymentModel:'full'},'2026-11-08').secondPaymentDate,null);
assert.equal(booking.addDays('2026-12-25',14),'2027-01-08');assert.equal(booking.reportMeetingMonth({months:{'1':{},'2':{}}}),2);

const template=load('lib/meeting-template.ts',{'@/lib/meeting-booking':booking});
const html=template.meetingTemplate('a'.repeat(48),'synthetic','2026-11','csrf',2);new vm.Script(html.match(/<script>([\s\S]*)<\/script>/)[1]);assert(html.includes('بررسی ماه دوم و تمدید ماه سوم'));assert(html.includes('data-panel="7"'));assert(html.includes('phase-booking'));

assert(booking.validateBooking({...valid,shootDate:'2026-11-10'},'2026-11-08'));
assert(booking.validateBooking({...valid,shootDate:'2026-11-22'},'2026-11-08'));

for(const secondPaymentDate of [null,'2026-11-08','2026-11-07','2026-11-23'])assert.equal(booking.validateBooking({...valid,secondPaymentDate},'2026-11-08'),null);assert.equal(booking.validateBooking({...valid,secondPaymentDate:'2026-11-09'},'2026-11-08').secondPaymentDate,'2026-11-09');

assert.equal(booking.validateBooking({...valid,totalPrice:1,firstPaymentAmount:1},'2026-11-08').totalPrice,107000000);assert.equal(booking.validateBooking(valid,'2026-11-08').firstPaymentAmount,53500000);assert.equal(booking.validateBooking({...valid,paymentModel:'full'},'2026-11-08').firstPaymentAmount,107000000);assert.equal(booking.validateBooking({...valid,paymentModel:'full'},'2026-11-08').secondPaymentAmount,null);

assert(booking.validateBooking({...valid,firstPaymentDate:'2026-11-09'},'2026-11-08'));
