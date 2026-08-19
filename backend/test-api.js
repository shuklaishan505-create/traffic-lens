/**
 * Automated Backend API Verification Script (Including Real Delhi GTFS Tests)
 */
const http = require('http');

const endpoints = [
  { path: '/api/health', method: 'GET' },
  { path: '/api/data-sources', method: 'GET' },
  { path: '/api/hubs', method: 'GET' },
  { path: '/api/traffic', method: 'GET' },
  { path: '/api/air-quality', method: 'GET' },
  { path: '/api/public-transport', method: 'GET' },
  { path: '/api/public-transport/routes', method: 'GET' },
  { path: '/api/public-transport/stops', method: 'GET' },
  { path: '/api/public-transport/routes/DTC_502', method: 'GET' },
  { path: '/api/public-transport/stops/ST_KG_ISBT', method: 'GET' },
  { path: '/api/public-transport/search?q=Mehrauli', method: 'GET' },
  { path: '/api/public-transport/upcoming?stopId=ST_KG_ISBT', method: 'GET' },
  { path: '/api/parking', method: 'GET' },
  { path: '/api/recommendation', method: 'GET' },
  { path: '/api/alerts', method: 'GET' },
  { path: '/api/prediction', method: 'GET' },
  { path: '/api/problems-solved', method: 'GET' },
  {
    path: '/api/routes',
    method: 'POST',
    body: JSON.stringify({ origin: 'ST_RC', destination: 'ST_CYBER_CITY', mode: 'all' })
  },
  {
    path: '/api/simulate',
    method: 'POST',
    body: JSON.stringify({ scenario: 'rush_hour' })
  }
];

function testEndpoint(endpoint) {
  return new Promise((resolve) => {
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: endpoint.path,
      method: endpoint.method,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => { data += chunk; });
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          resolve({
            path: endpoint.path,
            status: res.statusCode,
            success: res.statusCode === 200,
            hasData: Boolean(json)
          });
        } catch (e) {
          resolve({
            path: endpoint.path,
            status: res.statusCode,
            success: false,
            error: 'Invalid JSON'
          });
        }
      });
    });

    req.on('error', (err) => {
      resolve({
        path: endpoint.path,
        status: 'CONN_ERR',
        success: false,
        error: err.message
      });
    });

    if (endpoint.body) {
      req.write(endpoint.body);
    }
    req.end();
  });
}

async function runAllTests() {
  console.log('🧪 Starting API automated verification (Delhi OTD GTFS endpoints included)...\n');
  let allPassed = true;

  for (const ep of endpoints) {
    const result = await testEndpoint(ep);
    if (result.success) {
      console.log(`✅ [${ep.method}] ${ep.path} -> Status ${result.status} (OK)`);
    } else {
      console.error(`❌ [${ep.method}] ${ep.path} -> FAILED (${result.status}): ${result.error || ''}`);
      allPassed = false;
    }
  }

  console.log('\n=============================================');
  if (allPassed) {
    console.log('🎉 ALL BACKEND API & GTFS ENDPOINTS PASSED AUTOMATED TESTS!');
  } else {
    console.error('❌ Some API tests failed.');
  }
  console.log('=============================================\n');
}

runAllTests();
