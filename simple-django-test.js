// Simple Django connection test using built-in modules
const http = require('http');

// Configuration
const host = '127.0.0.1';
const port = 5000;
const endpoint = '/api/';

console.log(`Testing Django connection to http://${host}:${port}${endpoint}`);

// Create a simple GET request
const req = http.get(`http://${host}:${port}${endpoint}`, { timeout: 5000 }, (res) => {
  console.log(`\n✅ Connected successfully! Status code: ${res.statusCode}`);
  
  let data = '';
  res.on('data', (chunk) => data += chunk);
  res.on('end', () => {
    console.log('Response body:');
    try {
      // Try to parse JSON
      const json = JSON.parse(data);
      console.log(JSON.stringify(json, null, 2));
      
      // Check if endpoints are available
      if (json.endpoints) {
        console.log('\nAvailable Django API endpoints:');
        Object.entries(json.endpoints).forEach(([name, path]) => {
          console.log(`- ${name}: ${path}`);
        });
      }
    } catch (e) {
      // If not JSON, print raw data
      console.log(data);
    }
  });
});

req.on('error', (error) => {
  console.error(`\n❌ Connection failed: ${error.message}`);
  
  if (error.code === 'ECONNREFUSED') {
    console.error('\nThe connection was refused. This likely means:');
    console.error('1. The Django server is not running');
    console.error('2. The server is running on a different port');
    console.error('\nTry running the Django server with:');
    console.error('cd D:\\Project\\JP\\jobapi');
    console.error('python manage.py runserver 5000');
  }
});

req.on('timeout', () => {
  console.error('\n⚠️ Request timed out after 5 seconds');
  req.destroy();
});
