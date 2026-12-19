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
