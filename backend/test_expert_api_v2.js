
async function test() {
  try {
    // 1. Login
    const loginRes = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'expert1@example.com',
        password: 'password123'
      })
    });
    const loginData = await loginRes.json();
    console.log('Login Data:', loginData);
    const token = loginData.data.token;
    console.log('Login successful, token obtained:', token);

    // 2. Get Projects
    const projectsRes = await fetch('http://localhost:5000/api/expert/projects', {
      headers: { Authorization: `Bearer ${token}` }
    });
    const projectsData = await projectsRes.json();

    console.log('Projects Response Data:');
    console.log(JSON.stringify(projectsData, null, 2));

  } catch (error) {
    console.error('Error:', error);
  }
}

test();
