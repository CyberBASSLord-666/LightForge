'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {JSDOM} = require('jsdom');

const root = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');
const page = () => new JSDOM(read('web/index.html'), {
  url: 'https://appassets.androidplatform.net/index.html', runScripts: 'outside-only'
});

test('Guide carries the complete published privacy text without needing a connection or script', () => {
  const app = page();
  const policy = new JSDOM(read('docs/privacy.html'));
  try {
    const guide = app.window.document.querySelector('#guide .privacy-details');
    assert.equal(guide.querySelector('summary').textContent, 'Privacy policy');
    const article = guide.querySelector('#privacyPolicy');
    assert.equal(article.outerHTML, policy.window.document.querySelector('#privacyPolicy').outerHTML);
    assert.equal(policy.window.document.querySelectorAll('script,iframe,[src],link[rel="stylesheet"]').length, 0);
    assert.equal(article.querySelector('a').href, 'https://github.com/CyberBASSLord-666/LightForge/issues');
    assert.match(article.textContent, /Issues are public/);
    assert.match(article.textContent, /clear LightForge’s app storage/);
    assert.match(app.window.document.querySelector('#exportSuccess').textContent, /full song/);
    assert.match(app.window.document.querySelector('#guide .show-safety').textContent, /flashing lights/);
  } finally {
    app.window.close();
    policy.window.close();
  }
});

test('The Android app uses local files and standard settings instead of requesting battery exemption', () => {
  const manifest = new JSDOM(read('android/AndroidManifest.xml'), {contentType: 'text/xml'});
  try {
    const xml = manifest.window.document;
    const names = [...xml.querySelectorAll('uses-permission, uses-permission-sdk-23')].map(node => node.getAttribute('android:name'));
    assert.deepEqual(names.sort(), [
      'android.permission.FOREGROUND_SERVICE',
      'android.permission.FOREGROUND_SERVICE_DATA_SYNC',
      'android.permission.FOREGROUND_SERVICE_MEDIA_PROCESSING',
      'android.permission.POST_NOTIFICATIONS',
      'android.permission.WAKE_LOCK'
    ]);
    assert.equal(xml.querySelector('application').getAttribute('android:allowBackup'), 'false');
    const activity = read('android/src/com/cyberbasslord/lightforge/MainActivity.java');
    assert.doesNotMatch(activity, /REQUEST_IGNORE_BATTERY_OPTIMIZATIONS/);
    assert.match(activity, /ACTION_APPLICATION_DETAILS_SETTINGS/);
    assert.match(activity, /ACTION_APP_NOTIFICATION_SETTINGS/);
    assert.match(activity, /ACTION_OPEN_DOCUMENT/);
    assert.doesNotMatch(read('web/app.js') + read('web/index.html'), /allow screen-off processing|allow unrestricted use/i);
  } finally {
    manifest.window.close();
  }
});

test('Every notice opens on demand as bundled plain text with no cross-origin fetches', async () => {
  const app = page();
  const w = app.window;
  try {
    const calls = [];
    w.fetch = async (file, options) => {
      calls.push({file, options});
      return {ok: true, text: async () => read('web/' + file)};
    };
    assert.ok(w.document.querySelector('script[defer][src="privacy.js"]'));
    w.eval(read('web/privacy.js'));
    const panels = [...w.document.querySelectorAll('#guide .credits-details .notice-file')];
    const paths = panels.map(panel => panel.dataset.notice);
    assert.equal(new Set(paths).size, panels.length);
    for (const name of ['analysis/models/deux/NOTICE.txt', 'analysis/models/game/NOTICE.txt',
                        'preview/models/CREDITS.md', 'licenses/onnxruntime-native-ThirdPartyNotices.txt']) {
      assert.ok(paths.includes(name), name);
    }
    assert.equal(calls.length, 0);
    for (const panel of panels) {
      const file = panel.dataset.notice;
      assert.match(file, /^(analysis|licenses|preview|fonts)\/[A-Za-z0-9/_-]+\.(txt|md)$/);
      panel.querySelector('summary').click();
      await new Promise(resolve => w.setTimeout(resolve, 0));
      const call = calls.at(-1);
      assert.equal(call.file, file);
      assert.equal(call.options.mode, 'same-origin');
      assert.equal(call.options.redirect, 'error');
      assert.equal(panel.querySelector('pre').textContent, read('web/' + file));
    }
    assert.equal(calls.length, panels.length);
  } finally {
    w.close();
  }
});

test('A failed notice can be reopened and its contents never become executable markup', async () => {
  const app = page();
  const w = app.window;
  try {
    let attempts = 0;
    w.fetch = async () => ({ok: ++attempts > 1, text: async () => '<b>License</b>'});
    w.eval(read('web/privacy.js'));
    const panel = w.document.querySelector('.notice-file');
    const toggle = async () => {
      panel.querySelector('summary').click();
      await new Promise(resolve => w.setTimeout(resolve, 0));
    };
    await toggle();
    assert.match(panel.querySelector('pre').textContent, /reopen/);
    await toggle();
    await toggle();
    assert.equal(panel.querySelector('pre').textContent, '<b>License</b>');
    assert.equal(panel.querySelector('pre').children.length, 0);
    await toggle();
    await toggle();
    assert.equal(attempts, 2);
  } finally {
    w.close();
  }
});
