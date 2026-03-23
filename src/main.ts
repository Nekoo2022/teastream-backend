import { NestFactory } from '@nestjs/core';
import { CoreModule } from './core/core.module';
import { ConfigService } from '@nestjs/config';
import * as cookieParser from 'cookie-parser';
import * as session from 'express-session';
import * as graphqlUploadExpress from 'graphql-upload/graphqlUploadExpress.js';
import { RedisStore } from 'connect-redis';
import { createClient } from 'redis';
import { ms, StringValue } from './shared/utils/ms.util';
import { parseBoolean } from './shared/utils/parse-boolean.util';

async function bootstrap() {
  const app = await NestFactory.create(CoreModule, { rawBody: true });
  const config = app.get(ConfigService);

  const redisClient = createClient({
    url: config.getOrThrow<string>('REDIS_URI'),
  });
  await redisClient.connect();

  app.use(cookieParser(config.getOrThrow<string>('COOKIES_SECRET')));
  app.use(config.getOrThrow<string>('GRAPHQL_PREFIX'), graphqlUploadExpress());

  app.enableCors({
    origin: config.get('ALLOWED_ORIGIN'),
    credentials: true, // важно для cookies/session
  });

  app.use(
    session({
      store: new RedisStore({
        client: redisClient,
        prefix: config.getOrThrow<string>('SESSION_FOLDER'),
      }),
      name: config.getOrThrow<string>('SESSION_NAME'),
      secret: config.getOrThrow<string>('SESSION_SECRET'),
      resave: false,
      saveUninitialized: false,
      cookie: {
        domain: config.getOrThrow<string>('SESSION_DOMAIN'),
        maxAge: ms(config.getOrThrow<StringValue>('SESSION_MAX_AGE')),
        httpOnly: parseBoolean(config.getOrThrow<string>('SESSION_HTTP_ONLY')),
        secure: parseBoolean(config.getOrThrow<string>('SESSION_SECURE')),
        sameSite: 'lax',
      },
    }),
  );

  await app.listen(config.getOrThrow<number>('APPLICATION_PORT'));
}
bootstrap();
