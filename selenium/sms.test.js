/**
 * Task 4 – Selenium WebDriver (JavaScript) automation
 * Student Management System (Flask)
 *
 * Setup:   cd selenium && npm install
 * Run:     (start Flask first)  node sms.test.js
 * Options: BASE_URL, ADMIN_USER, ADMIN_PASS, HEADLESS=true
 *
 * IMPORTANT: the FIRST account registered in a fresh DB becomes admin. Use a fresh
 * students.db, or set ADMIN_USER / ADMIN_PASS to an existing admin account.
 * If your login page uses different element ids, edit the LOC block below.
 */
const { Builder, By, until } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const BASE_URL = process.env.BASE_URL || 'http://127.0.0.1:5000';
const ADMIN = { username: process.env.ADMIN_USER || 'admin_test', email: 'admin_test@example.com', password: process.env.ADMIN_PASS || 'Admin@123' };
const USER  = { username: 'user_test', email: 'user_test@example.com', password: 'User@123' };

// ---- Locators (adjust to your templates if needed) ----
const LOC = {
  username: By.css('#username, input[name="username"]'),
  password: By.css('#password, input[name="password"]'),
  submit:   By.css('button[type="submit"], #loginBtn, button'),
  error:    By.css('#alert'),
};

const OUT = path.join(__dirname, 'results');
fs.mkdirSync(OUT, { recursive: true });
const LOG_FILE = path.join(OUT, 'selenium-log.txt');
fs.writeFileSync(LOG_FILE, '');
const results = [];

function log(msg) {
  const line = `[${new Date().toISOString()}] ${msg}`;
  console.log(line);
  fs.appendFileSync(LOG_FILE, line + '\n');
}

async function shot(driver, name) {
  const img = await driver.takeScreenshot();
  fs.writeFileSync(path.join(OUT, `${name}.png`), img, 'base64');
}

function buildOptions() {
  const o = new chrome.Options();
  if (process.env.HEADLESS === 'true') o.addArguments('--headless=new');
  o.addArguments('--window-size=1280,900');
  return o;
}

// Create account through the REST endpoint (precondition set-up, not a test)
async function ensureAccount(acc) {
  const res = await fetch(`${BASE_URL}/register`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(acc),
  });
  log(`Setup: register ${acc.username} -> HTTP ${res.status}`);
}

async function login(driver, username, password) {
  await driver.get(`${BASE_URL}/login`);
  const userField = await driver.wait(until.elementLocated(LOC.username), 10000);   // explicit wait
  await driver.wait(until.elementIsVisible(userField), 5000);
  await userField.clear();
  await userField.sendKeys(username);
  await driver.findElement(LOC.password).sendKeys(password);
  await driver.findElement(LOC.submit).click();
}

async function runTest(id, title, fn) {
  const driver = await new Builder().forBrowser('chrome').setChromeOptions(buildOptions()).build();
  await driver.manage().setTimeouts({ pageLoad: 30000, script: 30000 });   // no implicit wait: explicit waits only
  log(`START ${id} - ${title}`);
  try {
    await fn(driver);
    results.push({ id, title, status: 'PASS' });
    log(`PASS  ${id}`);
    await shot(driver, `${id}_PASS`);
  } catch (e) {
    results.push({ id, title, status: 'FAIL', error: e.message });
    log(`FAIL  ${id}: ${e.message}`);
    try { await shot(driver, `${id}_FAIL`); } catch (_) {}
  } finally {
    await driver.quit();
  }
}

(async () => {
  await ensureAccount(ADMIN);   // must be first account in fresh DB -> admin
  await ensureAccount(USER);    // second account -> normal user

  // TC-SEL-01  POSITIVE: valid admin login
  await runTest('TC-SEL-01', 'Valid admin login redirects to admin dashboard', async (d) => {
    await login(d, ADMIN.username, ADMIN.password);
    await d.wait(until.urlContains('/admin/dashboard'), 10000);
    assert.ok((await d.getCurrentUrl()).includes('/admin/dashboard'));
  });

  // TC-SEL-02  NEGATIVE: wrong password
  await runTest('TC-SEL-02', 'Invalid password shows error and stays on login', async (d) => {
    await login(d, ADMIN.username, 'WrongPass!');
    const err = await d.wait(until.elementLocated(LOC.error), 8000);
    await d.wait(until.elementIsVisible(err), 3000);
    assert.ok((await err.getText()).trim().length > 0, 'error message should not be empty');
    assert.ok((await d.getCurrentUrl()).includes('/login'));
  });

  // TC-SEL-03  NEGATIVE: empty form
  await runTest('TC-SEL-03', 'Empty credentials are rejected', async (d) => {
    await d.get(`${BASE_URL}/login`);
    const btn = await d.wait(until.elementLocated(LOC.submit), 10000);
    await btn.click();
    await d.sleep(500); // brief pause only to let a client-side validation/fetch settle
    assert.ok((await d.getCurrentUrl()).includes('/login'), 'must remain on login page');
  });

  // TC-SEL-04  NEGATIVE: protected page without session
  await runTest('TC-SEL-04', 'Unauthenticated access to /admin/dashboard redirects to login', async (d) => {
    await d.get(`${BASE_URL}/admin/dashboard`);
    await d.wait(until.urlContains('/login'), 10000);
    assert.ok((await d.getCurrentUrl()).includes('/login'));
  });

  // TC-SEL-05  Role-based access control
  await runTest('TC-SEL-05', 'Normal user lands on user dashboard and cannot open admin pages', async (d) => {
    await login(d, USER.username, USER.password);
    await d.wait(until.urlContains('/user/dashboard'), 10000);
    await d.get(`${BASE_URL}/admin/users`);
    await d.wait(until.urlContains('/login'), 10000);
    assert.ok((await d.getCurrentUrl()).includes('/login'), 'non-admin must be redirected away');
  });

  // TC-SEL-06  State transition: logged-in -> logged-out
  await runTest('TC-SEL-06', 'Logout ends the session', async (d) => {
    await login(d, ADMIN.username, ADMIN.password);
    await d.wait(until.urlContains('/admin/dashboard'), 10000);
    await d.get(`${BASE_URL}/logout`);
    await d.wait(until.urlContains('/login'), 10000);
    await d.get(`${BASE_URL}/admin/dashboard`);
    await d.wait(until.urlContains('/login'), 10000);
    assert.ok((await d.getCurrentUrl()).includes('/login'));
  });

  // ---- Summary ----
  fs.writeFileSync(path.join(OUT, 'selenium-results.json'), JSON.stringify(results, null, 2));
  const passed = results.filter(r => r.status === 'PASS').length;
  log(`SUMMARY: ${passed}/${results.length} passed`);
  process.exit(passed === results.length ? 0 : 1);
})();
