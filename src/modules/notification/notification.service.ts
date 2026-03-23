import {
  NotificationType,
  SponsorshipPlan,
  TokenType,
  type User,
} from '@/prisma/generated';
import { PrismaService } from '@/src/core/prisma/prisma.service';
import { Injectable } from '@nestjs/common';
import { ChangeNotificationSettingsInput } from './inputs/change-notification-settings.input';
import { generateToken } from '@/src/shared/utils/generate-token.util';

@Injectable()
export class NotificationService {
  public constructor(private readonly prismaService: PrismaService) {}

  public async findUnreadNotificationCount(user: User) {
    const count = await this.prismaService.notification.count({
      where: {
        userId: user.id,
        isRead: false,
      },
    });

    return count;
  }

  public async findNotificationsByUser(user: User) {
    await this.prismaService.notification.updateMany({
      where: {
        isRead: false,
        userId: user.id,
      },
      data: {
        isRead: true,
      },
    });

    const notifications = await this.prismaService.notification.findMany({
      where: {
        userId: user.id,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return notifications;
  }

  public async createStreamStart(userId: string, channel: User) {
    const notification = await this.prismaService.notification.create({
      data: {
        message: `<b class="font-medium">Не пропустите!</b><p>Присоединяйтесь к стриму на канале <a href='/${channel.username}' class='font-semibold'>${channel.displayName}</a>.</p>`,
        user: {
          connect: {
            id: userId,
          },
        },
        type: NotificationType.STREAM_START,
      },
    });

    return notification;
  }

  public async createNewFollowing(userId: string, follower: User) {
    const notification = await this.prismaService.notification.create({
      data: {
        message: `<b class="font-medium">У вас новый подписчик!</b><p>Это пользователь <a href='/${follower.username}' class='font-semibold'>${follower.displayName}</a>.</p>`,
        user: {
          connect: {
            id: userId,
          },
        },
        type: NotificationType.NEW_FOLLOWER,
      },
    });

    return notification;
  }

  public async createNewSponsorship(
    userId: string,
    plan: SponsorshipPlan,
    sponsor: User,
  ) {
    const notification = await this.prismaService.notification.create({
      data: {
        message: `<b class="font-medium">У вас новый спонсор!</b><p>пользователь <a href='/${sponsor.username}' class='font-semibold'>${sponsor.displayName}</a> стал вашим спонсором, выбрав план <strong>${plan.title}</strong></p>`,
        user: {
          connect: {
            id: userId,
          },
        },
        type: NotificationType.NEW_SPONSORSHIP,
      },
    });

    return notification;
  }

  public async createEnableTwoFactor(userId: string) {
    const notification = await this.prismaService.notification.create({
      data: {
        message: `<b class="font-medium">Обеспечьте свою безопасность!</b><p>Включите двухфакторную аутентификацию в настройках вашего аккаунта, чтобы повысить уровень защиты.</p>`,
        type: NotificationType.ENABLE_TWO_FACTOR,
        user: {
          connect: {
            id: userId,
          },
        },
      },
    });

    return notification;
  }

  public async createVerifyChannel(userId: string) {
    const notification = await this.prismaService.notification.create({
      data: {
        message: `<b class="font-medium">Поздравляем!</b><p>Ваш канал верифицирован, и теперь рядом с вашим каналом будет галочка.</p>`,
        type: NotificationType.VERIFIED_CHANNEL,
        user: {
          connect: {
            id: userId,
          },
        },
      },
    });

    return notification;
  }

  public async changeNotificationSettings(
    user: User,
    input: ChangeNotificationSettingsInput,
  ) {
    const { siteNotifications, telegramNotifications } = input;

    const notificationSettings =
      await this.prismaService.notificationSettings.upsert({
        where: {
          userId: user.id,
        },
        create: {
          userId: user.id,
          siteNotifications,
          telegramNotifications,
        },
        update: {
          siteNotifications,
          telegramNotifications,
        },
        include: {
          user: true,
        },
      });

    if (
      notificationSettings.telegramNotifications &&
      !notificationSettings.user.telegramId
    ) {
      const telegramAuthToken = await generateToken(
        this.prismaService,
        user,
        TokenType.TELEGRAM_AUTH,
      );

      return {
        notificationSettings,
        telegramAuthToken: telegramAuthToken.token,
      };
    }

    if (
      !notificationSettings.telegramNotifications &&
      notificationSettings.user.telegramId
    ) {
      await this.prismaService.user.update({
        where: {
          id: user.id,
        },
        data: {
          telegramId: null,
        },
      });

      return { notificationSettings };
    }

    return { notificationSettings };
  }
}
