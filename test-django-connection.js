// Use built-in http module instead of axios
const http = require('http');

// Try multiple potential ports and both localhost and 127.0.0.1
const ports = [5000, 8000, 4000];
const hosts = ['localhost', '127.0.0.1'];

function httpGet(url) {
  return new Promise((resolve, reject) => {
    const req = http.get(url, { timeout: 3000 }, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => {
        try {
          // Try to parse as JSON
          const jsonData = JSON.parse(data);
          resolve({ statusCode: res.statusCode, data: jsonData });
        } catch (e) {
          // Return as text if not valid JSON
          resolve({ statusCode: res.statusCode, data: data });
        }
      });
    });
    
    req.on('error', (error) => reject(error));
    req.on('timeout', () => {
      req.destroy();
      reject(new Error('Request timeout'));
    });
    
    req.end();
  });
}

async function testPort(port, host) {
  try {
    console.log(`Testing connection to Django on ${host}:${port}...`);
    const response = await httpGet(`http://${host}:${port}/api/`);
    console.log(`✅ Successfully connected to Django on ${host}:${port}!`);
    console.log(`Response:`, response.data);
    return { success: true, host, port };
  } catch (error) {
    if (error.code === 'ECONNREFUSED') {
      console.log(`❌ Connection refused on ${host}:${port} - Django not running here`);
    } else if (error.code === 'ENOTFOUND') {
      console.log(`❌ Host ${host} not found`);
    } else {
      console.log(`⚠️ Got error on ${host}:${port}:`, error.message);
    }
    return { success: false, host, port };
  }
}

async function testJobDataExtraction(port) {
  try {
    console.log(`\n🧪 Testing job data extraction endpoint on port ${port}...`);
    
    const sampleJobDescription = `
      Software Development Engineer at Prime Video
      
      Prime Video is a first-stop entertainment destination offering customers a vast collection of premium programming in one app available across thousands of devices. Prime members can customize their viewing experience and find their favorite movies, series, documentaries, and live sports – including Amazon MGM Studios-produced series and movies; licensed fan favorites; and programming from Prime Video add-on subscriptions such as Apple TV+, Max, Crunchyroll and MGM+.
      
      The ideal candidate will have:
      - Strong background in OO design
      - Solid time management/communication skills
      - 3+ years of front-end development experience
      
      Location: Remote, Seattle WA, or Arlington VA
      Job Type: Full-time
      Salary Range: $129,300 - $223,600 per year
    `;
    
    const response = await axios.post(
      `http://localhost:${port}/api/extract_job_data/`,
      {
        description: sampleJobDescription
      },
      {
        headers: {
          'Content-Type': 'application/json'
        }
      }
    );
    
    console.log(`✅ Job data extraction successful!`);
    console.log(`Extracted Data:`, JSON.stringify(response.data, null, 2));
    return true;
  } catch (error) {
    console.log(`❌ Job data extraction failed:`, error.response?.data || error.message);
    return false;
  }
}

async function testPaginatedJobs(host, port) {
  try {
    console.log(`\n🧪 Testing paginated_jobs endpoint on ${host}:${port}...`);
    
    // Create a POST request using http module
    const data = JSON.stringify({
      page_no: 1,
      page_size: 10
    });
    
    const options = {
      hostname: host,
      port: port,
      path: '/api/paginated_jobs/',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': data.length
      },
      timeout: 5000
    };
    
    const response = await new Promise((resolve, reject) => {
      const req = http.request(options, (res) => {
        let responseData = '';
        res.on('data', (chunk) => responseData += chunk);
        res.on('end', () => {
          try {
            const jsonData = JSON.parse(responseData);
            resolve({ statusCode: res.statusCode, data: jsonData });
          } catch (e) {
            reject(new Error(`Invalid JSON response: ${responseData}`));
          }
        });
      });
      
      req.on('error', (error) => reject(error));
      req.on('timeout', () => {
        req.destroy();
        reject(new Error('Request timeout'));
      });
      
      req.write(data);
      req.end();
    });
    
    console.log(`✅ Paginated jobs endpoint successful!`);
    console.log(`Received ${response.data.jobs?.length || 0} jobs`);
    if (response.data.jobs?.length > 0) {
      console.log(`First job: ${response.data.jobs[0].title}`);
    }
    return true;
  } catch (error) {
    console.log(`❌ Paginated jobs endpoint failed:`, error.message);
    return false;
  }
}

async function main() {
  console.log('🔍 Testing Django server connectivity...');
  
  let connection = null;
  
  // Try all host:port combinations
  for (const host of hosts) {
    for (const port of ports) {
      const result = await testPort(port, host);
      if (result.success) {
        connection = result;
        console.log(`\n✨ Django server confirmed running on ${host}:${port}`);
        console.log(`Update your .env DJANGO_END_POINT to: http://${host}:${port}/api`);
        
        // Test the paginated jobs endpoint
        await testPaginatedJobs(host, port);
        break;
      }
    }
    if (connection) break;
  }
  
  if (!connection) {
    console.log('\n❌ Could not connect to Django on any tested host:port combination.');
    console.log('\nPossible solutions:');
    console.log('1. Make sure your Django server is running:');
    console.log('   cd D:\\Project\\JP\\jobapi');
    console.log('   python manage.py runserver 5000');
    console.log('2. Check for any firewall issues blocking connections');
    console.log('3. Make sure your Django API endpoints are properly configured');
  }
  console.log('Please ensure Django server is running with:');
  console.log('cd D:\\Project\\JP\\jobapi');
  console.log('python manage.py runserver 5000');
}

main();
