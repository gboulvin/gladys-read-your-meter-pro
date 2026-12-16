// -----------------------------------------------------------------------------
// Client of the Read Your Meter Pro cloud API (the one the Home Assistant
// `rympro` integration reaches through `pyrympro`). Cloud only: there is no
// local access to these meters. `fetchImpl` is injectable so tests never touch
// the network.
// -----------------------------------------------------------------------------

import { createHash } from 'node:crypto';

export const BASE_URL = 'https://eu-customerportal-api.harmonyencoremdm.com';

export class UnauthorizedError extends Error {}
export class CannotConnectError extends Error {}

// The API wants a device id at login: derive a stable one from the account, so
// the same install always presents itself the same way and nothing is stored.
export function deviceIdFor(email) {
  return `gladys-${createHash('sha256').update(String(email).toLowerCase()).digest('hex').slice(0, 16)}`;
}

// Local date as YYYY-MM-DD, the format of the consumption endpoints.
export function isoDay(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export class RymProClient {
  constructor({ email, password, fetchImpl = globalThis.fetch } = {}) {
    this.email = email;
    this.password = password;
    this.fetch = fetchImpl;
    this.token = null;
  }

  async login() {
    if (!this.email || !this.password) {
      throw new UnauthorizedError('Email and password are required');
    }
    let json;
    try {
      const response = await this.fetch(`${BASE_URL}/consumer/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: this.email,
          pw: this.password,
          deviceId: deviceIdFor(this.email),
        }),
        signal: AbortSignal.timeout(20_000),
      });
      json = await response.json();
    } catch (err) {
      throw new CannotConnectError(`Cannot reach Read Your Meter Pro: ${err.message}`);
    }
    if (json.code === 5060) {
      throw new UnauthorizedError('Wrong email or password');
    }
    if (!json.token || json.code) {
      throw new CannotConnectError(`Login refused (code ${json.code})`);
    }
    this.token = json.token;
    return json.token;
  }

  async get(path, retry = true) {
    if (!this.token) {
      await this.login();
    }
    let response;
    try {
      response = await this.fetch(`${BASE_URL}${path}`, {
        headers: { 'Content-Type': 'application/json', 'x-access-token': this.token },
        signal: AbortSignal.timeout(20_000),
      });
    } catch (err) {
      throw new CannotConnectError(`Cannot reach Read Your Meter Pro: ${err.message}`);
    }
    if (response.status === 401 && retry) {
      // The token expired: log in again once.
      this.token = null;
      return this.get(path, false);
    }
    if (response.status === 401) {
      throw new UnauthorizedError('The session was refused');
    }
    if (response.status !== 200) {
      throw new CannotConnectError(`Unexpected answer ${response.status}`);
    }
    return response.json();
  }

  /** Latest reading of every meter, keyed by meter id. */
  async lastRead() {
    const list = await this.get('/consumption/last-read');
    return new Map(list.map((meter) => [String(meter.meterCount), meter]));
  }

  async forecast(meterId) {
    return (await this.get(`/consumption/forecast/${meterId}`)).estimatedConsumption;
  }

  // No reading yet today (just after midnight) means nothing consumed so far.
  async daily(meterId, day = isoDay()) {
    const rows = await this.get(`/consumption/daily/${meterId}/${day}/${day}`);
    return rows[0]?.cons ?? 0;
  }

  async monthly(meterId, day = isoDay()) {
    const rows = await this.get(`/consumption/monthly/${meterId}/${day}/${day}`);
    return rows[0]?.cons ?? 0;
  }
}
