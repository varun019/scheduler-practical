import assert from 'node:assert/strict';
import { once } from 'node:events';
import { randomUUID } from 'node:crypto';
import test from 'node:test';
import { chromium } from 'playwright-core';
import mongoose from 'mongoose';

const button = (page, name) => page.getByRole('button', { name, exact: true });
const input = (page, name) => page.locator('input[name="' + name + '"]');
const capture = async (page, name) => {
  if (process.env.UI_SCREENSHOTS === '1') {
    await page.screenshot({ path: 'docs/screenshots/' + name + '.png', fullPage: true });
  }
};

async function registerAndLogin(host, base) {
  const password = randomUUID();
  await host.goto(base + '/register');
  await input(host, 'name').fill('Riya Shah');
  await input(host, 'email').fill('riya@example.com');
  await input(host, 'password').fill(password);
  await input(host, 'confirmPassword').fill('wrong');
  await button(host, 'Create account').click();
  await host.getByText('Passwords do not match').waitFor();
  await input(host, 'confirmPassword').fill(password);
  await button(host, 'Create account').click();
  await host.waitForURL(base + '/login');
  await host.getByText(/Account created/).waitFor();
  await input(host, 'password').fill(password);
  await button(host, 'Log in').click();
  await host.getByText('RS', { exact: true }).waitFor();
}

async function shareAvailability(host) {
  const start = host.getByLabel('Start time', { exact: true });
  const end = host.getByLabel('End time', { exact: true });
  await start.selectOption('23:30');
  assert.equal(await end.inputValue(), '24:00');
  assert.equal(await end.locator('option').count(), 1);
  await start.selectOption('10:00');
  await end.selectOption('13:00');
  await button(host, 'Save availability').click();
  await host.getByText('Availability saved.').waitFor();
  await button(host, 'Generate link').click();
  const link = host.locator('a[href*="/book/"]');
  const url = await link.getAttribute('href');
  await button(host, 'Dismiss notification').click();
  await capture(host, 'dashboard');
  await host.reload();
  await host.getByText('Nothing saved yet').waitFor();
  return url;
}

async function bookSlot(guest, url) {
  await guest.goto(url);
  await guest.getByRole('button', { name: /has open times/ }).click();
  await button(guest, '10:30 AM').click();
  await input(guest, 'name').fill('Kabir Das');
  await input(guest, 'email').fill('kabir@example.com');
  await capture(guest, 'booking');
  const review = button(guest, 'Book 10:30 AM');
  await review.click();
  await button(guest, 'Cancel').click();
  assert.equal(await mongoose.connection.collection('bookings').countDocuments(), 0);
  await review.click();
  await button(guest, 'Confirm booking').waitFor();
  await capture(guest, 'review');
  await button(guest, 'Confirm booking').click();
  await guest.getByText(/You're booked with/).waitFor();
  assert.equal(await mongoose.connection.collection('bookings').countDocuments(), 1);
  await guest.reload();
  await guest.getByRole('button', { name: /has open times/ }).click();
  await button(guest, '11:00 AM').waitFor();
  assert.equal(await button(guest, '10:30 AM').count(), 0);
}

async function checkLastSlot(host) {
  const start = host.getByLabel('Start time', { exact: true });
  const today = button(host, 'Friday, 12 April 2030');
  await host.clock.setFixedTime(new Date('2030-04-12T23:15:00+05:30'));
  await host.reload();
  await today.click();
  assert.equal(await start.inputValue(), '23:30');
  assert.equal(await start.locator('option:disabled').count(), 47);
  await host.clock.setFixedTime(new Date('2030-04-12T23:30:00+05:30'));
  await host.reload();
  await today.click();
  assert.ok(await button(host, 'Save availability').isDisabled());
}

test('host registration, scheduling and public booking', async (t) => {
  const database = 'openslot_ui_' + randomUUID().replaceAll('-', '');
  const uri = 'mongodb://127.0.0.1:27017/' + database;
  Object.assign(process.env, { NODE_ENV: 'production', JWT_SECRET: randomUUID(), MONGODB_URI: uri });
  const { createApp } = await import('../backend/dist/app.js');
  const { connectDatabase, disconnectDatabase } = await import('../backend/dist/config/db.js');
  await connectDatabase(uri);
  const server = createApp().listen(0, '127.0.0.1');
  let browser;
  t.after(async () => {
    await browser?.close();
    server.close();
    if (mongoose.connection.name === database) await mongoose.connection.dropDatabase();
    await disconnectDatabase();
  });
  await once(server, 'listening');
  const base = 'http://127.0.0.1:' + server.address().port;
  browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome' });
  const options = { viewport: { width: 1280, height: 940 }, timezoneId: 'Asia/Kolkata' };
  const host = await browser.newPage(options);
  const guest = await browser.newPage(options);

  await registerAndLogin(host, base);
  const url = await shareAvailability(host);
  await bookSlot(guest, url);
  await checkLastSlot(host);
});
