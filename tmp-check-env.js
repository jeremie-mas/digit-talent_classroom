const fs = require('fs');
const e = fs.readFileSync('apps/dashboard/.env', 'utf8');
const a = fs.readFileSync('apps/api/.env', 'utf8');
for (const [label, content] of [['dashboard', e], ['api', a]]) {
  console.log('==' + label + '==');
  for (const k of ['PUBLIC_SERVER_URL', 'PRIVATE_SERVER_URL', 'PRIVATE_SERVER_KEY', 'PUBLIC_IS_SELFHOSTED', 'TRUSTED_ORIGINS', 'DATABASE_URL', 'REDIS_URL', 'DASHBOARD_ORIGIN']) {
    const m = content.match(new RegExp('^' + k + '=(.*)$', 'm'));
    if (!m) {
      console.log(k + '=MISSING');
      continue;
    }
    let v = m[1].trim().replace(/^"|"$/g, '');
    if (k.includes('KEY') || k.includes('SECRET')) console.log(k + '=set(len=' + v.length + ')');
    else console.log(k + '=' + v);
  }
}
