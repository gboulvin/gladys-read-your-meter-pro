// Scene actions: operations a scene author places in a scene. Declared in the
// manifest `scene_actions`, keyed by the same `key`. The trigger side
// (`new_reading`) is fired by src/meters.js.

import { createLogger } from '@gladysassistant/integration-sdk';
import { refreshAll } from './meters.js';

const logger = createLogger({ name: 'scenes' });

export const SCENE_ACTIONS = {
  async refresh_readings(gladys, { config }) {
    logger.info('Scene action refresh_readings');
    const readings = await refreshAll(gladys, config);
    return {
      meters: readings.length,
      total: readings.reduce((sum, r) => sum + r.total, 0),
      daily: readings.reduce((sum, r) => sum + r.daily, 0),
    };
  },
};
