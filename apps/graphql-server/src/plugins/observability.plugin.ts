import type { ApolloServerPlugin } from '@apollo/server';
import { trace, metrics } from '@opentelemetry/api';
import type { GraphQLContext } from '../context';
import { logger } from '../logger';

const meter = metrics.getMeter('graphql-server');

const requestsTotal = meter.createCounter('graphql_requests_total', {
  description: 'Count of GraphQL operations by name, type, and status',
});
const requestDuration = meter.createHistogram('graphql_request_duration_seconds', {
  description: 'GraphQL operation duration in seconds',
  unit: 's',
});
const errorsTotal = meter.createCounter('graphql_errors_total', {
  description: 'Count of GraphQL errors by operation name and error code',
});

export const observabilityPlugin: ApolloServerPlugin<GraphQLContext> = {
  async requestDidStart() {
    const startTime = process.hrtime.bigint();

    return {
      async willSendResponse(requestContext) {
        const { operationName, operation, errors, contextValue } = requestContext;
        const name = operationName ?? 'anonymous';
        const type = operation?.operation ?? 'unknown';
        const durationSeconds = Number(process.hrtime.bigint() - startTime) / 1e9;
        const status = errors && errors.length > 0 ? 'error' : 'ok';
        const labels = { operation_name: name, operation_type: type };

        const span = trace.getActiveSpan();
        if (span) {
          span.updateName(`graphql.${type} ${name}`);
          span.setAttribute('graphql.operation.name', name);
          span.setAttribute('graphql.operation.type', type);
          const profile = (contextValue as GraphQLContext).profile;
          if (profile) {
            span.setAttribute('profile.id', profile.id);
            span.setAttribute('profile.role', profile.roles.join(','));
          }
        }

        requestsTotal.add(1, { ...labels, status });
        requestDuration.record(durationSeconds, labels);

        if (errors && errors.length > 0) {
          for (const error of errors) {
            const errorCode = (error.extensions?.code as string) ?? 'UNKNOWN';
            errorsTotal.add(1, { operation_name: name, error_code: errorCode });
            logger.error(
              { err: error, operationName: name, operationType: type, errorCode },
              'GraphQL operation errored',
            );
          }
        } else {
          logger.info(
            { operationName: name, operationType: type, durationSeconds },
            'GraphQL operation completed',
          );
        }
      },
    };
  },
};
