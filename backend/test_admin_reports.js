import fetch from 'node-fetch';

async function testAdminReports() {
  try {
    // 1. Login as Admin
    const loginRes = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@example.com',
        password: 'password123'
      })
    });
    const loginData = await loginRes.json();
    const token = loginData.data.token;
    console.log('Admin Login Token:', token);

    // 2. Get Reports
    const reportsRes = await fetch('http://localhost:5000/api/reports', {
      headers: { Authorization: `Bearer ${token}` }
    });
    const reportsData = await reportsRes.json();

    console.log('Reports Data:');
    // console.log(JSON.stringify(reportsData, null, 2));
    
    if (reportsData.success) {
        reportsData.data.forEach(r => {
            console.log(`Report ID: ${r.report_id}, Status: ${r.status}`);
            console.log(`Reviews:`, r.reviews);
        });
    }

  } catch (error) {
    console.error('Error:', error);
  }
}

testAdminReports();
