# Read Your Meter Pro

Read Your Meter Pro water meters: cumulative and per-period water consumption

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **Read Your Meter Pro** and click **Install**.
3. Wait for the container to start.

## Configuration

Open the **Configuration** tab and enter the email and password of your Read Your Meter Pro account (the one of the mobile app). Set the refresh interval (15 minutes by default), then use **Test the connection**. The service is cloud only: the meters are read through the Read Your Meter Pro servers.

## Usage

Run a scan: one device is created per water meter. Each has four sensors in m³: **total** index, consumption **today**, consumption **this month**, and the **forecast** for the month. History is kept for charts.

## Scenes and dashboards

- Trigger **New meter reading**: fired when a meter index changes (variables: total, daily, monthly).
- Action **Refresh water readings**: reads all meters now (outputs: meters, total, daily).
- Widget **Water consumption**: totals, today and month for each meter, with a Refresh button.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-read-your-meter-pro/issues).
