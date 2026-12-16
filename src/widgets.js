// Dashboard widget: water consumption of the account at a glance.

import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { lastReadings, refreshAll } from './meters.js';

const logger = createLogger({ name: 'widgets' });

export const WATER_SUMMARY_WIDGET = 'water_summary';
const ACTIONS = { REFRESH: 'refresh' };

const m3 = (value) => `${Number(value).toFixed(3)} m³`;

export const WIDGETS = {
  [WATER_SUMMARY_WIDGET]: {
    async get() {
      const readings = [...lastReadings.values()];
      if (readings.length === 0) {
        return {
          ttl_seconds: 60,
          components: [
            {
              type: 'text',
              text: {
                en: 'No reading yet: add your meters, then refresh.',
                fr: 'Pas encore de relevé : ajoutez vos compteurs, puis actualisez.',
                de: 'Noch keine Ablesung: Zähler hinzufügen, dann aktualisieren.',
                es: 'Aún no hay lecturas: añada sus contadores y actualice.',
              },
            },
            refreshButton(),
          ],
        };
      }
      return {
        ttl_seconds: 300,
        components: [
          {
            type: 'status',
            items: readings.flatMap((r) => [
              {
                label: {
                  en: `Meter ${r.meterId}: total`,
                  fr: `Compteur ${r.meterId} : total`,
                  de: `Zähler ${r.meterId}: gesamt`,
                  es: `Contador ${r.meterId}: total`,
                },
                icon: 'droplet',
                value: m3(r.total),
                color: WIDGET_COLORS.PRIMARY,
              },
              {
                label: { en: 'Today', fr: "Aujourd'hui", de: 'Heute', es: 'Hoy' },
                icon: 'calendar',
                value: m3(r.daily),
                color: WIDGET_COLORS.INFO,
              },
              {
                label: { en: 'This month', fr: 'Ce mois-ci', de: 'Diesen Monat', es: 'Este mes' },
                icon: 'bar-chart',
                value: m3(r.monthly),
                color: WIDGET_COLORS.NEUTRAL,
              },
            ]),
          },
          refreshButton(),
        ],
      };
    },

    async action(gladys, { actionKey, config }) {
      logger.info(`onWidgetAction <- ${WATER_SUMMARY_WIDGET}.${actionKey}`);
      if (actionKey === ACTIONS.REFRESH) {
        const readings = await refreshAll(gladys, config);
        return {
          en: `${readings.length} meter(s) refreshed.`,
          fr: `${readings.length} compteur(s) actualisé(s).`,
          de: `${readings.length} Zähler aktualisiert.`,
          es: `${readings.length} contador(es) actualizado(s).`,
        };
      }
      throw new Error(`Unknown widget action: ${actionKey}`);
    },
  },
};

function refreshButton() {
  return {
    type: 'button',
    label: { en: 'Refresh', fr: 'Actualiser', de: 'Aktualisieren', es: 'Actualizar' },
    icon: 'refresh-cw',
    style: 'secondary',
    action: { key: ACTIONS.REFRESH, params: {} },
  };
}

/** Ask the core to re-pull the widgets now (fire-and-forget). */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
