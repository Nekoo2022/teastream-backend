import { PrismaService } from '@/src/core/prisma/prisma.service';
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { MailService } from '../../libs/mail/mail.service';
import { ConfigService } from '@nestjs/config';
import type { Request } from 'express';
import { TokenType, type User } from '@/prisma/generated';
import { destroySession } from '@/src/shared/utils/session.util';
import { generateToken } from '@/src/shared/utils/generate-token.util';
import { getSessionMetadata } from '@/src/shared/utils/session-metadata.util';
import { DeactivateAccountInput } from './inputs/deactivate.input';
import { verify } from 'argon2';
import { TelegramService } from '../../libs/telegram/telegram.service';
import { StoredSession } from '../session/session.service';
import { SessionData } from 'express-session';
import { RedisService } from '@/src/core/redis/redis.service';

@Injectable()
export class DeactivateService {
  public constructor(
    private readonly prismaService: PrismaService,
    private readonly mailService: MailService,
    private readonly configService: ConfigService,
    private readonly telegramService: TelegramService,
    private readonly redisService: RedisService,
  ) {}

  public async deactivateAccount(
    req: Request,
    input: DeactivateAccountInput,
    user: User,
    userAgent: string,
  ) {
    const { email, password, pin } = input;

    if (user.email !== email) {
      throw new BadRequestException('Неверный email');
    }

    const isValidPassword = await verify(user.password, password);
    if (!isValidPassword) {
      throw new BadRequestException('Неверный пароль');
    }

    if (!pin) {
      await this.sendDeactivateToken(req, user, userAgent);

      return { message: 'Требуется код подтверждения' };
    }

    await this.validateDeactivateToken(req, pin);

    return { user };
  }

  //Проверяет токен, если все нормально, тогда isDeactivated становится true, удаляется токен и вызывается destroySession
  private async validateDeactivateToken(req: Request, token: string) {
    const existingToken = await this.prismaService.token.findUnique({
      where: {
        token,
        type: TokenType.DEACTIVATE_ACCOUNT,
      },
    });

    if (!existingToken) {
      throw new NotFoundException('Токен не найден');
    }

    const hasExpired = new Date(existingToken.expiresIn) < new Date(); //Проверка истек ли токен

    if (hasExpired) {
      throw new BadRequestException('Токен истек');
    }

    if (!existingToken.userId) {
      throw new BadRequestException('У токена нет связанного пользователя');
    }

    const user = await this.prismaService.user.update({
      where: {
        id: existingToken.userId,
      },
      data: {
        isDeactivated: true,
        deactivatedAt: new Date(),
      },
    });

    await this.prismaService.token.delete({
      where: {
        id: existingToken.id,
        type: TokenType.DEACTIVATE_ACCOUNT,
      },
    });

    await this.clearSessions(user.id);

    return destroySession(req, this.configService);
  }

  private async sendDeactivateToken(
    req: Request,
    user: User,
    userAgent: string,
  ) {
    const verificationToken = await generateToken(
      this.prismaService,
      user,
      TokenType.DEACTIVATE_ACCOUNT,
      false,
    );

    const userNotifcationSettings =
      await this.prismaService.notificationSettings.findUnique({
        where: {
          userId: user.id,
        },
      });

    const metadata = getSessionMetadata(req, userAgent);

    await this.mailService.sendDeactivateToken(
      user.email,
      verificationToken.token,
      metadata,
    );

    if (user.telegramId && userNotifcationSettings?.telegramNotifications) {
      await this.telegramService.sendDeactivateToken(
        user.telegramId,
        verificationToken.token,
        metadata,
      );
    }

    return true;
  }

  private async clearSessions(userId: string) {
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
          await this.redisService.del(key);
        }
      }
    }
  }
}
