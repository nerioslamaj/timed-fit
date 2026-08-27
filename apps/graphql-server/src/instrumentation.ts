/**
 * OpenTelemetry bootstrap. Must be loaded via `node --require ./dist/instrumentation.js`
 * BEFORE any other module so auto-instrumentation can patch `http` on first require.
 */
import './env';

import { NodeSDK } from '@opentelemetry/sdk-node';
import { getNodeAutoInstrumentations } from '@opentelemetry/auto-instrumentations-node';
import { PinoInstrumentation } from '@opentelemetry/instrumentation-pino';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http';
import { OTLPMetricExporter } from '@opentelemetry/exporter-metrics-otlp-http';
import { OTLPLogExporter } from '@opentelemetry/exporter-logs-otlp-http';
import { PeriodicExportingMetricReader } from '@opentelemetry/sdk-metrics';
import { LoggerProvider, BatchLogRecordProcessor } from '@opentelemetry/sdk-logs';
import { logs } from '@opentelemetry/api-logs';
import { resourceFromAttributes } from '@opentelemetry/resources';
import { ATTR_SERVICE_NAME } from '@opentelemetry/semantic-conventions';
import { HostMetrics } from '@opentelemetry/host-metrics';

const instanceId = process.env.GRAFANA_CLOUD_OTLP_INSTANCE_ID;
const apiKey = process.env.GRAFANA_CLOUD_OTLP_API_KEY;
const otlpEndpoint = process.env.OTEL_EXPORTER_OTLP_ENDPOINT;

const otlpConfigured = Boolean(otlpEndpoint && instanceId && apiKey);

const otlpHeaders = otlpConfigured
  ? { Authorization: `Basic ${Buffer.from(`${instanceId}:${apiKey}`).toString('base64')}` }
  : undefined;

const resource = resourceFromAttributes({
  [ATTR_SERVICE_NAME]: 'graphql-server',
  'deployment.environment': process.env.APP_ENV ?? 'development',
});

const sdk = new NodeSDK({
  resource,
  instrumentations: [
    getNodeAutoInstrumentations({
      '@opentelemetry/instrumentation-fs': { enabled: false },
    }),
    new PinoInstrumentation(),
  ],
  ...(otlpConfigured
    ? {
        traceExporter: new OTLPTraceExporter({ url: `${otlpEndpoint}/v1/traces`, headers: otlpHeaders }),
        metricReader: new PeriodicExportingMetricReader({
          exporter: new OTLPMetricExporter({ url: `${otlpEndpoint}/v1/metrics`, headers: otlpHeaders }),
          exportIntervalMillis: 60_000,
        }),
      }
    : {}),
});

sdk.start();

if (otlpConfigured) {
  const loggerProvider = new LoggerProvider({
    resource,
    processors: [
      new BatchLogRecordProcessor({
        exporter: new OTLPLogExporter({ url: `${otlpEndpoint}/v1/logs`, headers: otlpHeaders }),
      }),
    ],
  });
  logs.setGlobalLoggerProvider(loggerProvider);

  const hostMetrics = new HostMetrics({ name: 'graphql-server-host' });
  hostMetrics.start();
}

process.on('SIGTERM', () => {
  sdk.shutdown().finally(() => process.exit(0));
});
