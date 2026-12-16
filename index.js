// -----------------------------------------------------------------------------
// Entry point of the Read Your Meter Pro integration: SDK wiring only. The
// logic lives in src/ (cloud client, meters, scene actions, widget).
// -----------------------------------------------------------------------------

import { GladysIntegration, logger } from '@gladysassistant/integration-sdk';
import { normalizeConfig } from './src/config.js';
import { createPoller, discoverDevices, getClient } from './src/meters.js';
import { SCENE_ACTIONS } from './src/scenes.js';
import { WIDGETS, refreshWidgets } from './src/widgets.js';

const gladys = new GladysIntegration();

// Current configuration (hot-reloaded via onConfigUpdated).
let config = normalizeConfig();

const credentialsMissing = {
  en: 'Enter your Read Your Meter Pro email and password.',
  fr: 'Saisissez votre email et votre mot de passe Read Your Meter Pro.',
  de: 'Geben Sie Ihre Read Your Meter Pro E-Mail und Ihr Passwort ein.',
  es: 'Introduzca su correo y contraseña de Read Your Meter Pro.',
};

async function publishMeters() {
  const devices = await discoverDevices(gladys, config);
  await gladys.publishDiscoveredDevices(devices);
  return devices.length;
}

gladys.onScanRequest(async () => {
  logger.info('onScanRequest -> publishing the meters of the account');
  await publishMeters();
});

const pollDevice = createPoller();
gladys.onPoll(async (device) => {
  if (await pollDevice(gladys, device, config)) {
    refreshWidgets(gladys);
  }
});

// Manifest action: the "Test the connection" button of the Configuration screen.
gladys.onAction('test_connection', async () => {
  const meters = await getClient(config).lastRead();
  return {
    en: `Connection OK: ${meters.size} meter(s) found.`,
    fr: `Connexion OK : ${meters.size} compteur(s) trouvé(s).`,
    de: `Verbindung OK: ${meters.size} Zähler gefunden.`,
    es: `Conexión OK: ${meters.size} contador(es) encontrado(s).`,
  };
});

for (const [actionKey, handler] of Object.entries(SCENE_ACTIONS)) {
  gladys.onSceneAction(actionKey, (fields) => handler(gladys, { fields, config }));
}

for (const [widgetKey, widget] of Object.entries(WIDGETS)) {
  gladys.onWidgetGet(widgetKey, (request) => widget.get(gladys, { ...request, config }));
  gladys.onWidgetAction(widgetKey, (actionKey, params, { settings }) =>
    widget.action(gladys, { actionKey, params, settings, config }),
  );
}

// Never log the credentials: only the outcome.
async function connectToCloud() {
  if (!config.email || !config.password) {
    await gladys.setConnectionStatus(false, credentialsMissing);
    return;
  }
  try {
    const count = await publishMeters();
    logger.info(`Connected to Read Your Meter Pro: ${count} meter(s)`);
    await gladys.setConnectionStatus(true);
    refreshWidgets(gladys);
  } catch (err) {
    logger.error(`Cloud connection failed: ${err.message}`);
    await gladys
      .setConnectionStatus(false, {
        en: 'Cannot log in to Read Your Meter Pro, check your credentials.',
        fr: 'Connexion à Read Your Meter Pro impossible, vérifiez vos identifiants.',
        de: 'Anmeldung bei Read Your Meter Pro fehlgeschlagen, Zugangsdaten prüfen.',
        es: 'No se puede iniciar sesión en Read Your Meter Pro, revise sus credenciales.',
      })
      .catch(() => {});
  }
}

gladys.onConfigUpdated(async (newConfig) => {
  logger.info('onConfigUpdated -> new configuration received');
  config = normalizeConfig(newConfig);
  await connectToCloud();
});

gladys.on('connected', async () => {
  try {
    config = normalizeConfig(await gladys.getConfig());
    await connectToCloud();
  } catch (err) {
    logger.error('Post-connection initialization failed', err);
  }
});

gladys.handleShutdown((signal) => {
  logger.info(`Received ${signal} -> graceful shutdown`);
});

logger.info('Starting the Read Your Meter Pro integration...');
gladys.connect().catch((err) => {
  logger.error('Initial connection failed', err);
  process.exit(1);
});
