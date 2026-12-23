const fs = require('fs');
const vm = require('vm');

for (const file of ['backend/apps-script/Core.gs','backend/apps-script/Code.gs','backend/apps-script/AuthorAccounts.gs']) {
  new vm.Script(fs.readFileSync(file, 'utf8'), { filename: file });
  console.log('PASS syntax', file);
}

const html = fs.readFileSync('backend/apps-script/Index.html', 'utf8');
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
if (!scripts.length) throw new Error('No inline script found');
scripts.forEach((source, index) => new vm.Script(source, { filename: `Index-inline-${index}.js` }));
console.log('PASS syntax backend/apps-script/Index.html inline scripts');

const loginHtml = fs.readFileSync('login.html', 'utf8');
const loginScripts = [...loginHtml.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
if (!loginScripts.length) throw new Error('No login inline script found');
loginScripts.forEach((source, index) => new vm.Script(source, { filename: `login-inline-${index}.js` }));
if (!loginHtml.includes("stjApi('authorLogin'") || !loginHtml.includes("sessionStorage.setItem('stjAuthorToken'")) throw new Error('Login page is not wired to the author session');
for (const marker of ['@media(max-width:920px)', '@media(max-width:599px)', '(orientation:landscape)', '100dvh', 'min-height:44px']) if (!loginHtml.includes(marker)) throw new Error(`Login responsive contract missing ${marker}`);
console.log('PASS syntax and contract login.html');

const studentHtml = fs.readFileSync('student.html', 'utf8');
const studentScripts = [...studentHtml.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
if (!studentScripts.length) throw new Error('No student dashboard inline script found');
studentScripts.forEach((source, index) => new vm.Script(source, { filename: `student-inline-${index}.js` }));
for (const marker of ["stjApi('getMyManuscripts'", "stjApi('authorLogout'", "system.html#submission", "login.html", "@media(max-width:600px)"]) if (!studentHtml.includes(marker)) throw new Error(`Student dashboard contract missing ${marker}`);
console.log('PASS syntax and contract student.html');

const reviewerHtml = fs.readFileSync('reviewer.html', 'utf8');
const apiClient = fs.readFileSync('api-client.js', 'utf8');
const bridgeHtml = fs.readFileSync('backend/apps-script/Bridge.html', 'utf8');
if (!apiClient.includes("'reviewerSharedLogin'") || !bridgeHtml.includes("'reviewerSharedLogin'")) throw new Error('Reviewer shared login must be allowed end-to-end');
if (!reviewerHtml.includes('ระบบประเมินบทความ')) throw new Error('Reviewer portal introduction is missing');
const systemHtml = fs.readFileSync('system.html', 'utf8');
if (!systemHtml.includes('api-client.js?v=53')) throw new Error('Submission page must load the current API client without stale cache');
if (!systemHtml.includes("location.replace('student.html')")) throw new Error('Signed-in account route must use student dashboard');
if (!systemHtml.includes("authorToken&&location.hash==='#account'")) throw new Error('Direct account route must redirect signed-in authors');
if (!systemHtml.includes("home.href='student.html'") || !systemHtml.includes("home.textContent='หน้าหลักนักเรียน'")) throw new Error('Signed-in home link must stay inside student dashboard');
if (!studentHtml.includes('href="student.html">หน้าหลักนักเรียน')) throw new Error('Student dashboard home link must remain internal');
console.log('PASS signed-in account dashboard routing');
for (const heading of ['ข้อมูลบทความ','ข้อมูลผู้เขียน','ที่มาและประเภทของผลงาน','จริยธรรมการวิจัยและการใช้ Generative AI','อัปโหลดเอกสารประกอบ','ตรวจสอบข้อมูลและยืนยัน','ยืนยันการส่งบทความ']) if (!systemHtml.includes(heading)) throw new Error(`Submission heading missing ${heading}`);
if (!systemHtml.includes("stepTitles[n]")) throw new Error('Submission progress must show the current heading');
console.log('PASS submission step headings');
if (!systemHtml.includes("x.hidden=!current") || !systemHtml.includes("aria-hidden',current?'false':'true'")) throw new Error('Submission wizard must expose exactly one current page');
for (let step = 2; step <= 7; step++) if (!systemHtml.includes(`data-step="${step}" hidden aria-hidden="true"`)) throw new Error(`Submission page ${step} must start hidden`);
console.log('PASS one-page-at-a-time submission wizard');
for (const marker of ['togglePreviewMode()','ดูตัวอย่างโดยไม่ต้องกรอก','!previewMode&&!valid()','โหมดดูตัวอย่างไม่สามารถส่งบทความได้']) if (!systemHtml.includes(marker)) throw new Error(`Submission preview mode missing ${marker}`);
console.log('PASS no-input submission preview mode');
if (!systemHtml.includes('name="word_file"') || !systemHtml.includes('name="pdf_file"')) throw new Error('Required Word and PDF inputs are missing');
for (const removed of ['certificate_file','ai_disclosure_file','ethics_file']) if (systemHtml.includes(`name="${removed}"`)) throw new Error(`Extra attachment input must be removed: ${removed}`);
console.log('PASS Word and PDF only attachments');
for (const visible of ['สถานะ*','รหัสประจำตัวนักเรียน*','ชื่อ–นามสกุลนักเรียน','ชั้น','คำนำหน้าชื่อ*','ชื่อ*','นามสกุล*']) if (!systemHtml.includes(visible)) throw new Error(`Role-based author form missing ${visible}`);
for (const behavior of ['authorRoleChange(this)','function fillStudentName(input)',"sessionStorage.getItem('stjAuthorUsername')"]) if (!systemHtml.includes(behavior)) throw new Error(`Author role behavior missing ${behavior}`);
if (systemHtml.includes('ชื่อ–นามสกุลภาษาอังกฤษ*') || systemHtml.includes('ครูที่ปรึกษา*')) throw new Error('Unnecessary author fields remain visible');
if (!loginHtml.includes("sessionStorage.setItem('stjAuthorUsername'")) throw new Error('Login must remember student ID for author lookup');
console.log('PASS student and teacher author form');
if (!systemHtml.includes("stjApi('lookupStudent'") || !systemHtml.includes('scheduleStudentLookup(this)')) throw new Error('Student IDs must use the authenticated directory lookup');
const accountsGs = fs.readFileSync('backend/apps-script/AuthorAccounts.gs', 'utf8');
if (!accountsGs.includes('function lookupStudent(data)') || !accountsGs.includes('requireAuthor_(data&&data.token)')) throw new Error('Secure student lookup backend is missing');
console.log('PASS authenticated student directory lookup');
if (!systemHtml.includes("grade.value=found.gradeLevel||''") || systemHtml.includes('อีเมล*<input data-field="email"') || systemHtml.includes('โทรศัพท์*<input data-field="phone"')) throw new Error('Student name and class auto-fill with reduced contact fields is incomplete');
if (!accountsGs.includes('gradeLevel:match?match[1]')) throw new Error('Student lookup must return the stored class');
console.log('PASS student class auto-fill without email and phone');
if (!accountsGs.includes("isStudent?password==='123456'") || !loginHtml.includes('รหัสผ่านที่ใช้ทุกครั้ง: <b>123456</b>')) throw new Error('Student shared password policy is incomplete');
console.log('PASS fixed student password policy');
for (const field of ['ai_ethics_participation','ai_ethics_accuracy','ai_ethics_privacy','ai_ethics_intellectual_property','ai_ethics_fairness','ai_ethics_consent']) if (!systemHtml.includes(`name="${field}" required`)) throw new Error(`Required Generative AI ethics field missing ${field}`);
if (!fs.readFileSync('backend/apps-script/Core.gs','utf8').includes("'ai_ethics_consent'")) throw new Error('Backend Generative AI ethics enforcement is missing');
console.log('PASS required Generative AI ethics confirmations');


const entryHtml = fs.readFileSync('index.html', 'utf8');
if (!entryHtml.includes("stjApi('authorLogin'") || !entryHtml.includes('เข้าสู่ระบบ')) throw new Error('Root page must contain the full sign-in experience');
if (entryHtml.includes('location.replace(destination)')) throw new Error('Root page must not be a redirect-only page');
if (!fs.existsSync('journal.html')) throw new Error('Public journal information page must remain available separately');
console.log('PASS sign-in homepage');

const draftHtml = fs.readFileSync('draft-demo.html','utf8');
const advisorHtml = fs.readFileSync('advisor.html','utf8');
const draftsGs = fs.readFileSync('backend/apps-script/Drafts.gs','utf8');
for (const source of [['draft-demo.html',draftHtml],['advisor.html',advisorHtml],['backend/apps-script/Drafts.gs',draftsGs]]) {
  if (source[0].endsWith('.html')) for (const script of source[1].matchAll(/<script(?![^>]*src)[^>]*>([\s\S]*?)<\/script>/gi)) new Function(script[1]);
  else new Function(source[1]);
}
for (const method of ['submitDraft','getMyDrafts','getDraftsForAdvisor','reviewDraft']) if (!draftsGs.includes(`function ${method}(`)) throw new Error(`Draft workflow missing ${method}`);
for (const text of ['ส่งฉบับร่าง ข้อ 1–7','สมาชิกผู้จัดทำ','ครูที่ปรึกษา','getMyDrafts']) if (!draftHtml.includes(text)) throw new Error(`Draft page missing ${text}`);
for (const text of ['รายการฉบับร่าง ข้อ 1–7','เปิด Google Docs ฉบับร่าง','reviewDraft']) if (!advisorHtml.includes(text)) throw new Error(`Advisor page missing ${text}`);
console.log('PASS draft submission and advisor review workflow');
