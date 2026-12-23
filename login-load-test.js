import http from 'k6/http';
import { check } from 'k6';
import { SharedArray } from 'k6/data';
import exec from 'k6/execution';

// Step 2: request defaults (override with -e BASE_URL=...)
const BASE_URL = __ENV.BASE_URL || 'http://localhost:8080';

// Step 3: CSV data, loaded once and shared by all VUs
const users = new SharedArray('users', () =>
  open('./users.csv')
    .split(/\r?\n/)
    .filter((line) => line.trim() !== '' && line !== 'username,password')
    .map((line) => {
      const i = line.indexOf(',');
      return { username: line.slice(0, i), password: line.slice(i + 1) };
    })
);

// Step 1: 50 VUs, 30s ramp-up, 300s total
export const options = {
  scenarios: {
    login_load_50_vus: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '30s', target: 50 },
        { duration: '270s', target: 50 },
      ],
      gracefulRampDown: '30s',
    },
  },
  thresholds: {
    checks: ['rate==1.0'], // every response must pass every check
  },
};

export default function () {
  // Next row across all VUs, wrapping at the end (Recycle on EOF)
  const user = users[exec.scenario.iterationInTest % users.length];

  // Step 4: login request
  const res = http.post(
    `${BASE_URL}/api/v1/auth/login`,
    JSON.stringify({ username: user.username, password: user.password }),
    { headers: { 'Content-Type': 'application/json' }, tags: { name: 'Login' } }
  );

  // Step 5: token correlation
  let authToken = 'EXTRACTION_FAILED';
  try {
    authToken = res.json('data.accessToken') || authToken;
  } catch (e) {
    // body was empty or not JSON; keep the default
  }

  // Step 6: assertions
  check(res, {
    'status is 200': (r) => r.status === 200,
    'body contains accessToken': (r) => String(r.body).includes('accessToken'),
    'token extracted': () => authToken !== 'EXTRACTION_FAILED',
  });

  // Later requests in this iteration would send:
  // { headers: { Authorization: `Bearer ${authToken}` } }
}
