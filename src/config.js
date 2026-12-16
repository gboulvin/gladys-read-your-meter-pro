// Defaults: they MUST stay consistent with the `default` values declared in the
// `config_schema` of the manifest. `email` and `password` have none.
export const DEFAULT_CONFIG = {
  // Seconds between two reads of the cloud (Gladys polls once a minute at most).
  poll_frequency: 900,
};

/**
 * Merge the user config with the defaults and force the types (a form can
 * send numbers as strings).
 */
export function normalizeConfig(raw = {}) {
  const frequency = Number(raw.poll_frequency ?? DEFAULT_CONFIG.poll_frequency);
  return {
    ...DEFAULT_CONFIG,
    ...raw,
    email: raw.email ? String(raw.email).trim() : '',
    password: raw.password ? String(raw.password) : '',
    poll_frequency: Number.isFinite(frequency) ? frequency : DEFAULT_CONFIG.poll_frequency,
  };
}
