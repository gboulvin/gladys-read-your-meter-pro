// -----------------------------------------------------------------------------
// Water meters: one Gladys device per meter of the account, refreshed by
// polling the cloud. The meter id given by the platform is the external id.
// -----------------------------------------------------------------------------

import {
  createLogger,
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_FEATURE_UNITS,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';
import { RymProClient } from './rympro.js';

const logger = createLogger({ name: 'meters' });

export const DEVICE_TYPE = 'water-meter';
export const NEW_READING_TRIGGER = 'new_reading';

// Feature keys are stored by Gladys: never rename them.
export const FEATURES = {
  TOTAL: { key: 'total', name: 'Total consumption', field: 'total' },
  DAILY: { key: 'daily', name: 'Consumption today', field: 'daily' },
  MONTHLY: { key: 'monthly', name: 'Consumption this month', field: 'monthly' },
  FORECAST: { key: 'forecast', name: 'Forecast for the month', field: 'forecast' },
};

let client = null;
let clientKey = '';

/** The shared API client, rebuilt when the credentials change. */
export function getClient(config, fetchImpl) {
  const key = `${config.email}\n${config.password}`;
  if (!client || key !== clientKey || fetchImpl) {
    client = new RymProClient({ email: config.email, password: config.password, fetchImpl });
    clientKey = key;
  }
  return client;
}

export function resetClient() {
  client = null;
  clientKey = '';
}

export function buildDevice(gladys, meterId) {
  const ids = gladys.externalIds(DEVICE_TYPE, String(meterId));
  return {
    name: `Water meter ${meterId}`,
    external_id: ids.device,
    // Read once when the device is created, then at most once a minute: the
    // user's own interval is applied by the poller (see createPoller).
    should_poll: true,
    poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
    features: Object.values(FEATURES).map((feature) => ({
      name: feature.name,
      external_id: ids.feature(feature.key),
      category: DEVICE_FEATURE_CATEGORIES.VOLUME_SENSOR,
      type: DEVICE_FEATURE_TYPES.VOLUME_SENSOR.DECIMAL,
      unit: DEVICE_FEATURE_UNITS.CUBIC_METER,
      min: 0,
      max: 1_000_000,
      read_only: true,
      has_feedback: false,
      keep_history: true,
    })),
  };
}

/** Discovery: one device per meter found on the account. */
export async function discoverDevices(gladys, config, fetchImpl) {
  const meters = await getClient(config, fetchImpl).lastRead();
  return [...meters.keys()].map((meterId) => buildDevice(gladys, meterId));
}

/** Meter id from a device external id (`ext:<selector>:water-meter:<id>`). */
export function meterIdOf(gladys, device) {
  const prefix = gladys.externalIds(DEVICE_TYPE, '').device;
  return device.external_id.startsWith(prefix) ? device.external_id.slice(prefix.length) : null;
}

/** Read the cloud for one meter. */
export async function readMeter(config, meterId, fetchImpl) {
  const api = getClient(config, fetchImpl);
  const meters = await api.lastRead();
  const meter = meters.get(String(meterId));
  if (!meter) {
    throw new Error(`Meter ${meterId} not found on the account`);
  }
  const [daily, monthly, forecast] = await Promise.all([
    api.daily(meterId),
    api.monthly(meterId),
    api.forecast(meterId),
  ]);
  return { meterId: String(meterId), total: Number(meter.read), daily, monthly, forecast };
}

// Last reading per meter: feeds the widget and the "new reading" trigger.
export const lastReadings = new Map();

/** Publish the states of one meter, and fire the trigger when the index moved. */
export async function publishReading(gladys, reading) {
  const ids = gladys.externalIds(DEVICE_TYPE, reading.meterId);
  const states = Object.values(FEATURES)
    .filter((feature) => Number.isFinite(Number(reading[feature.field])))
    .map((feature) => ({
      device_feature_external_id: ids.feature(feature.key),
      state: Number(reading[feature.field]),
    }));
  await gladys.publishStates(states);
  const previous = lastReadings.get(reading.meterId);
  lastReadings.set(reading.meterId, reading);
  if (previous && previous.total !== reading.total) {
    await gladys.publishSceneEvent(NEW_READING_TRIGGER, {
      device: ids.device,
      total: reading.total,
      daily: reading.daily,
      monthly: reading.monthly,
    });
  }
}

/**
 * Create the `onPoll` dispatcher: reads a meter at the interval of the config
 * (Gladys polls every minute, slower intervals skip polls). A failed read is
 * retried at the next poll.
 */
export function createPoller(fetchImpl) {
  const lastReads = new Map();
  const tolerance = DEVICE_POLL_FREQUENCIES.EVERY_MINUTES / 2;
  return async function pollDevice(gladys, device, config) {
    const meterId = meterIdOf(gladys, device);
    if (meterId === null) {
      return false;
    }
    const now = Date.now();
    const last = lastReads.get(meterId);
    if (last !== undefined && now - last < config.poll_frequency * 1000 - tolerance) {
      return false;
    }
    logger.info(`Reading meter ${meterId}`);
    await publishReading(gladys, await readMeter(config, meterId, fetchImpl));
    lastReads.set(meterId, now);
    return true;
  };
}

/** Read and publish every meter of the account now. Resolves the readings. */
export async function refreshAll(gladys, config, fetchImpl) {
  const meters = await getClient(config, fetchImpl).lastRead();
  const readings = [];
  for (const meterId of meters.keys()) {
    const reading = await readMeter(config, meterId, fetchImpl);
    await publishReading(gladys, reading);
    readings.push(reading);
  }
  return readings;
}
