import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir:"./tests",
  timeout:45000,
  expect:{timeout:10000},
  fullyParallel:true,
  workers:3,
  reporter:"list",
  use:{
    baseURL:"http://127.0.0.1:3100",
    browserName:"chromium",
    screenshot:"only-on-failure",
    trace:"retain-on-failure",
  },
  webServer:{
    command:"npm run start -- --port 3100 --hostname 127.0.0.1",
    url:"http://127.0.0.1:3100",
    reuseExistingServer:!process.env.CI,
    timeout:60000,
  },
});
