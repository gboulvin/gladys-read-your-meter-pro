# Read Your Meter Pro

Contadores de agua Read Your Meter Pro: consumo acumulado y por periodo

## Instalación

1. En Gladys, abra **Integraciones** y la tienda de integraciones externas.
2. Busque **Read Your Meter Pro** y pulse **Instalar**.
3. Espere a que arranque el contenedor.

## Configuración

Abra la pestaña **Configuración** e introduzca el correo y la contraseña de su cuenta Read Your Meter Pro (la de la app móvil). Ajuste el intervalo de actualización (15 minutos por defecto) y use **Probar la conexión**. El servicio es solo en la nube: los contadores se leen a través de los servidores de Read Your Meter Pro.

## Uso

Inicie una búsqueda: se crea un dispositivo por contador de agua. Cada uno tiene cuatro sensores en m³: índice **total**, consumo **de hoy**, consumo **de este mes** y **previsión** del mes. El historial se conserva para los gráficos.

## Escenas y paneles

- Disparador **Nueva lectura de contador**: se emite cuando cambia el índice de un contador (variables: total, daily, monthly).
- Acción **Actualizar lecturas de agua**: lee todos los contadores ahora (salidas: meters, total, daily).
- Widget **Consumo de agua**: total, hoy y mes de cada contador, con botón Actualizar.

## Ayuda

¿Una pregunta o un problema? Pregunte en el [foro de Gladys](https://community.gladysassistant.com) o abra una incidencia en el [repositorio de GitHub](https://github.com/gboulvin/gladys-read-your-meter-pro/issues).
