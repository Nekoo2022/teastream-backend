import { isDev } from '@/src/shared/utils/is-dev.util';
import type { ApolloDriverConfig } from '@nestjs/apollo';
import { ConfigService } from '@nestjs/config';
import { DateTimeResolver } from 'graphql-scalars';
import { join } from 'path';

export function getGraphQLConfig(
  configService: ConfigService,
): ApolloDriverConfig {
  return {
    playground: isDev(configService),
    path: configService.getOrThrow<string>('GRAPHQL_PREFIX'),
    autoSchemaFile: join(process.cwd(), 'src/core/graphql/schema.gql'),
    sortSchema: true,
    context: ({ req, res }) => ({ req, res }),
    installSubscriptionHandlers: true,
    resolvers: { DateTime: DateTimeResolver },
  };
}
