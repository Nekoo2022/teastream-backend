import { PrismaService } from '@/src/core/prisma/prisma.service';
import {
  BadRequestException,
  ConflictException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { LoginInput } from './inputs/login.input';
import { verify } from 'argon2';
import type { Request } from 'express';
import { ConfigService } from '@nestjs/config';
import { getSessionMetadata } from '@/src/shared/utils/session-metadata.util';
import { RedisService } from '@/src/core/redis/redis.service';
import { SessionData } from 'express-session';
import { parseBoolean } from '@/src/shared/utils/parse-boolean.util';
import { destroySession, saveSession } from '@/src/shared/utils/session.util';
import { VerificationService } from '../verification/verification.service';
import { TOTP } from 'otpauth';

export type StoredSession = SessionData & { id: string };

@Injectable()
export class SessionService {
  public constructor(
    private readonly prismaService: PrismaService,
    private readonly redisService: RedisService,
    private readonly verificationService: VerificationService,
    private readonly configService: ConfigService,
  ) {}

  public async findSessionsByUser(req: Request) {
    const userId = req.session.userId;

    if (!userId)
      throw new NotFoundException('Пользователь не обнаружен в сессии');

    const keys = await this.redisService.keys('*');

    const userSessions: StoredSession[] = [];

    if (!keys) throw new NotFoundException('Ключи сессий не найдены');

    for (const key of keys) {
      const sessionData = await this.redisService.get(key);

      if (sessionData) {
        const session = JSON.parse(sessionData) as SessionData;

        if (session.userId === userId) {
          const storedSession: StoredSession = {
            ...session,
            id: key.split(':')[1],
          };
          userSessions.push(storedSession);
        }
      }
    }

    userSessions.sort((a, b) => {
      const aTime = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const bTime = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return bTime - aTime;
    });

    const newUserSessions = userSessions.map(
      (session: (typeof userSessions)[0]) => {
        return {
          ...session,
          createdAt: session.createdAt ? new Date(session.createdAt) : null,
        };
      },
    );

    console.log(userSessions);

    return newUserSessions.filter((session) => session.id !== req.session.id);
  }

  public async findCurrent(req: Request) {
    const sessionId = req.session.id;

    const sessionData = await this.redisService.get(
      `${this.configService.getOrThrow<string>('SESSION_FOLDER')}${sessionId}`,
    );

    const session = JSON.parse(sessionData || '');

    console.log(session.id);

    return {
      ...session,
      id: sessionId,
      createdAt: session.createdAt ? new Date(session.createdAt) : null,
    };
  }

  public async login(req: Request, input: LoginInput, userAgent: string) {
    const { login, password, pin } = input;

    const user = await this.prismaService.user.findFirst({
      where: {
        OR: [{ username: { equals: login } }, { email: { equals: login } }],
      },
    });

    if (!user || user.isDeactivated) {
      throw new NotFoundException('Пользователь не найден');
    }

    const isValidPassword = await verify(user.password, password);

    if (!isValidPassword) {
      throw new UnauthorizedException('Неверный пароль');
    }

    if (!user.isEmailVerified) {
      await this.verificationService.sendVerifictionToken(user);

      throw new BadRequestException(
        'Аккаунт не верифицирован. Пожалуйста проверьте свою почту для подтверждения',
      );
    }

    if (user.isTotpEnabled) {
      if (!pin) {
        return {
          message: 'Необходим код для завершения авторизации',
        };
      }

      const totp = new TOTP({
        issuer: 'TeaStream',
        label: `${user.email}`,
        algorithm: 'SHA1',
        digits: 6,
        secret: user.totpSecret || undefined,
      });

      const delta = totp.validate({ token: pin });

      if (delta === null) {
        throw new BadRequestException('Неверный код');
      }
    }

    const metadata = getSessionMetadata(req, userAgent);

    return saveSession(req, user, metadata);
  }

  public async logout(req: Request) {
    return destroySession(req, this.configService);
  }

  public async clearSession(req: Request) {
    req.res?.clearCookie(
      this.configService.getOrThrow<string>('SESSION_NAME'),
      {
        domain: this.configService.getOrThrow<string>('SESSION_DOMAIN'), // совпадает с установкой
        path: '/', // совпадает с установкой
        httpOnly: parseBoolean(
          this.configService.getOrThrow<string>('SESSION_HTTP_ONLY'),
        ),
        secure: parseBoolean(
          this.configService.getOrThrow<string>('SESSION_SECURE'),
        ),
        sameSite: 'lax', // совпадает с установкой
      },
    );

    return true;
  }

  public async remove(req: Request, id: string) {
    if (req.session.id === id) {
      throw new ConflictException('Текущую сессию удалить нельзя');
    }

    await this.redisService.del(
      `${this.configService.getOrThrow<string>('SESSION_FOLDER')}${id}`,
    );

    return true;
  }
}
