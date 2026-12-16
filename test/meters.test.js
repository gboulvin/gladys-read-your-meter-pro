import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { normalizeConfig } from '../src/config.js';
import { CannotConnectError, UnauthorizedError, deviceIdFor, isoDay } from '../src/rympro.js';
import {
  NEW_READING_TRIGGER,
  buildDevice,
  createPoller,
  discoverDevices,
  lastReadings,
  meterIdOf,
  refreshAll,
  resetClient,
} from '../src/meters.js';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { WIDGETS, refreshWidgets } from '../src/widgets.js';

const config = normalizeConfig({ email: 'me@example.com', password: 'secret' });

// A fake cloud: `state.read` is the meter index, `state.calls` logs the paths.
function fakeCloud(state = { read: 100.5, calls: [], loginCode: undefined }) {
  const json = (body, status = 200) => ({ status, json: async () => body });
  const impl = async (url, options = {}) => {
    const path = url.replace('https://eu-customerportal-api.harmonyencoremdm.com', '');
    state.calls.push(path);
    if (path === '/consumer/login') {
      return state.loginCode
        ? json({ code: state.loginCode, error: 'nope' })
        : json({ token: 'tok' });
    }
    if (options.headers['x-access-token'] !== 'tok') return json({}, 401);
    if (path === '/consumption/last-read') return json([{ meterCount: 7, read: state.read }]);
    if (path.startsWith('/consumption/forecast/')) return json({ estimatedConsumption: 9 });
    if (path.startsWith('/consumption/daily/')) return json([{ cons: 0.25 }]);
    if (path.startsWith('/consumption/monthly/')) return json([]);
    return json({}, 404);
  };
  return { impl, state };
}

test('every feature carries the fields Gladys stores NOT NULL', () => {
  const device = buildDevice(createFakeGladys(), 7);
  assert.equal(device.features.length, 4);
  for (const f of device.features) {
    assert.ok(f.name && Number.isFinite(f.min) && Number.isFinite(f.max) && f.min <= f.max);
    assert.equal(f.read_only, true);
    assert.equal(f.has_feedback, false);
  }
});

test('discovery publishes one device per meter, id from the platform', async () => {
  const gladys = createFakeGladys();
  const { impl } = fakeCloud();
  resetClient();
  const devices = await discoverDevices(gladys, config, impl);
  assert.equal(devices.length, 1);
  assert.equal(meterIdOf(gladys, devices[0]), '7');
  assert.equal(devices[0].external_id, gladys.externalIds('water-meter', '7').device);
});

test('polling publishes the four states, fires the trigger when the index moves', async () => {
  const gladys = createFakeGladys();
  const cloud = fakeCloud();
  resetClient();
  lastReadings.clear();
  const poll = createPoller(cloud.impl);
  const device = buildDevice(gladys, 7);
  assert.equal(await poll(gladys, device, config), true);
  assert.equal(gladys.fake.states.length, 4);
  assert.equal(
    gladys.fake.states.find((s) => s.device_feature_external_id.endsWith('total')).state,
    100.5,
  );
  assert.equal(gladys.fake.sceneEvents.length, 0, 'first reading: nothing to compare');
  // Within the interval: skipped. Then the index moves and the interval is 60 s.
  assert.equal(await poll(gladys, device, config), false);
  cloud.state.read = 101;
  const fast = normalizeConfig({ ...config, poll_frequency: 60 });
  const later = createPoller(cloud.impl);
  await later(gladys, device, fast);
  assert.equal(gladys.fake.sceneEvents.length, 1);
  assert.equal(gladys.fake.sceneEvents[0].key, NEW_READING_TRIGGER);
  assert.equal(gladys.fake.sceneEvents[0].data.total, 101);
});

test('the poller ignores devices that are not meters', async () => {
  const poll = createPoller(fakeCloud().impl);
  assert.equal(await poll(createFakeGladys(), { external_id: 'other' }, config), false);
});

test('an expired token triggers one new login', async () => {
  const cloud = fakeCloud();
  resetClient();
  await discoverDevices(createFakeGladys(), config, cloud.impl);
  assert.equal(cloud.state.calls.filter((p) => p === '/consumer/login').length, 1);
});

test('wrong credentials and network failures are told apart', async () => {
  resetClient();
  await assert.rejects(
    discoverDevices(createFakeGladys(), config, fakeCloud({ calls: [], loginCode: 5060 }).impl),
    UnauthorizedError,
  );
  resetClient();
  await assert.rejects(
    discoverDevices(createFakeGladys(), config, async () => {
      throw new Error('offline');
    }),
    CannotConnectError,
  );
  resetClient();
  await assert.rejects(
    discoverDevices(createFakeGladys(), normalizeConfig(), fakeCloud().impl),
    UnauthorizedError,
  );
});

test('deviceIdFor is stable and isoDay formats a local date', () => {
  assert.equal(deviceIdFor('A@b.c'), deviceIdFor('a@b.c'));
  assert.match(isoDay(new Date(2026, 0, 5)), /^2026-01-05$/);
});

test('scene action refresh_readings reads and returns the declared outputs', async () => {
  const gladys = createFakeGladys();
  resetClient();
  const cloud = fakeCloud();
  // The action uses the shared client: prime it with the fake cloud.
  await discoverDevices(gladys, config, cloud.impl);
  const out = await SCENE_ACTIONS.refresh_readings(gladys, { fields: {}, config });
  assert.deepEqual(out, { meters: 1, total: 100.5, daily: 0.25 });
});

test('the widget content is valid, empty or filled, and its refresh button works', async () => {
  const gladys = createFakeGladys();
  const widget = WIDGETS.water_summary;
  lastReadings.clear();
  assert.deepEqual(validateWidgetContent(await widget.get(gladys, { config })), []);
  resetClient();
  const cloud = fakeCloud();
  await discoverDevices(gladys, config, cloud.impl);
  await refreshAll(gladys, config);
  const content = await widget.get(gladys, { config });
  assert.deepEqual(validateWidgetContent(content), []);
  const button = content.components.find((c) => c.type === 'button');
  const toast = await widget.action(gladys, { actionKey: button.action.key, params: {}, config });
  assert.ok(toast.en.length <= 200);
  await assert.rejects(widget.action(gladys, { actionKey: 'x', params: {}, config }), /Unknown/);
  refreshWidgets(gladys);
  assert.deepEqual(gladys.fake.widgetRefreshes, Object.keys(WIDGETS));
});
