// Quick test script for retroactive company linking
const BASE = 'http://localhost:5000/api';

async function api(method, path, token, body) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const opts = { method, headers };
  if (body) opts.body = JSON.stringify(body);

  const res = await fetch(`${BASE}${path}`, opts);
  const text = await res.text();
  try {
    return JSON.parse(text);
  } catch {
    console.error(`  [ERROR] ${method} ${path} → status ${res.status}, body: ${text.slice(0, 200)}`);
    return {};
  }
}

async function main() {
  // 1. Register or login as employer
  let empData = await api('POST', '/auth/register', null, {
    name: 'Retro Test', email: 'retro@test.et', password: 'jobconnect123', role: 'employer',
  });
  if (!empData.token) {
    console.log('Register failed, trying login...', empData.error || '');
    empData = await api('POST', '/auth/login', null, {
      email: 'retro@test.et', password: 'jobconnect123',
    });
  }
  const empToken = empData.token;
  console.log('1. Employer:', empData.user?._id || '(no user)');

  // 2. Post a job before company exists
  const jobRes = await api('POST', '/jobs', empToken, {
    title: 'Retro Test Job', category: 'Finance', location: 'Addis Ababa',
    type: 'Full Time', workMode: 'Remote', description: 'Testing', deadline: '2026-12-31',
  });
  const jobId = jobRes.job?._id;
  console.log('2. Job BEFORE company approved:');
  console.log('   companyName:', jobRes.job?.companyName);
  console.log('   companyId:', jobRes.job?.companyId);

  // 3. Create a company
  const compRes = await api('POST', '/companies', empToken, {
    name: 'Retro Co Ltd', industry: 'Finance', location: 'Addis Ababa', description: 'Test company',
  });
  const compId = compRes.company?._id;
  console.log('3. Company created:', compId, '(approved:', compRes.company?.approved + ')');

  // 4. Login as admin and approve the company
  const adminLogin = await api('POST', '/auth/login', null, {
    email: 'admin@jobconnect.et', password: 'Admin@1234',
  });
  const approveRes = await api('PUT', `/admin/companies/${compId}/approve`, adminLogin.token);
  console.log('4. Company approved:', approveRes.company?.approved);
  console.log('   openJobs:', approveRes.company?.openJobs);

  // 5. Check the job is now retroactively linked
  const jobCheck = await api('GET', `/jobs/${jobId}`);
  console.log('5. Job AFTER company approved:');
  console.log('   companyName:', jobCheck.job?.companyName);
  console.log('   companyId:', jobCheck.job?.companyId);

  // Result
  console.log('\n=== RESULT ===');
  if (jobCheck.job?.companyId && jobCheck.job?.companyName === 'Retro Co Ltd') {
    console.log('PASS: Retroactive linking works!');
  } else {
    console.log('FAIL: Job not linked.');
  }
}

main().catch(err => console.error('FATAL:', err));
