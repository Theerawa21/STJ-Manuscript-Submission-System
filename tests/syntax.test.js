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

const systemHtml = fs.readFileSync('system.html', 'utf8');
if (!systemHtml.includes("location.replace('student.html')")) throw new Error('Signed-in account route must use student dashboard');
if (!systemHtml.includes("authorToken&&location.hash==='#account'")) throw new Error('Direct account route must redirect signed-in authors');
if (!systemHtml.includes("home.href='student.html'") || !systemHtml.includes("home.textContent='หน้าหลักนักเรียน'")) throw new Error('Signed-in home link must stay inside student dashboard');
if (!studentHtml.includes('href="student.html">หน้าหลักนักเรียน')) throw new Error('Student dashboard home link must remain internal');
console.log('PASS signed-in account dashboard routing');


const entryHtml = fs.readFileSync('index.html', 'utf8');
if (!entryHtml.includes("sessionStorage.getItem('stjAuthorToken')?'student.html':'login.html'")) throw new Error('Root page must route signed-in students to dashboard and others to login');
if (!entryHtml.includes('location.replace(destination)')) throw new Error('Root page must replace itself with the sign-in destination');
if (!fs.existsSync('journal.html')) throw new Error('Public journal information page must remain available separately');
console.log('PASS root sign-in routing');
