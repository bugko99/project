const axios = require('axios');

async function test() {
  try {
    // 1. Login
    const loginRes = await axios.post('http://localhost:5000/api/auth/login', {
      email: 'expert1@example.com',
      password: 'password123'
    });
    const token = loginRes.data.token;
    console.log('Login successful, token obtained.');

    // 2. Get Projects
    const projectsRes = await axios.get('http://localhost:5000/api/expert/projects', {
      headers: { Authorization: `Bearer ${token}` }
    });

    console.log('Projects Response Data:');
    console.log(JSON.stringify(projectsRes.data, null, 2));

  } catch (error) {
    console.error('Error:', error.response ? error.response.data : error.message);
  }
}

test();
