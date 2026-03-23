import { SponsorshipPlan, TokenType, User } from '@/prisma/generated';
import { PrismaService } from '@/src/core/prisma/prisma.service';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Action, Command, Ctx, Start, Update } from 'nestjs-telegraf';
import { Context, Telegraf } from 'telegraf';
import { MESSAGES } from './telegram.messages';
import { BUTTONS } from './telegram.buttons';
import type { SessionMetadataModel } from '../../auth/session/models/session.model';

@Update()
@Injectable()
export class TelegramService extends Telegraf {
  private readonly _token: string;

  public constructor(
    private readonly prismaService: PrismaService,
    private readonly configService: ConfigService,
  ) {
    super(configService.getOrThrow<string>('TELEGRAM_BOT_TOKEN'));
    this._token = configService.getOrThrow<string>('TELEGRAM_BOT_TOKEN');
  }

  @Start()
  public async onStart(@Ctx() ctx: any) {
    const chatId = ctx.chat.id.toString();
    const token = ctx.message.text.split(' ')[1];

    if (token) {
      const authToken = await this.prismaService.token.findUnique({
        where: {
          token,
          type: TokenType.TELEGRAM_AUTH,
        },
      });

      if (!authToken) {
        await ctx.reply(MESSAGES.invalidToken);
        return;
      }

      const hasExpired = new Date(authToken?.expiresIn) < new Date();

      if (hasExpired) {
        await ctx.reply(MESSAGES.invalidToken);
        return;
      }

      if (!authToken.userId) {
        await ctx.reply(MESSAGES.invalidToken);
        return;
      }

      await this.connectTelegram(authToken.userId, chatId);

      await this.prismaService.token.delete({
        where: {
          token,
          type: TokenType.TELEGRAM_AUTH,
        },
      });

      await ctx.replyWithHTML(MESSAGES.authSuccess, BUTTONS.authSuccess);
    }

    const user = await this.findUserByChatId(chatId);

    if (user) {
      await this.onMe(ctx);
    } else {
      await ctx.replyWithHTML(MESSAGES.welcome, BUTTONS.profile);
    }
  }

  @Command('me')
  @Action('me')
  public async onMe(@Ctx() ctx: Context) {
    const chatId = ctx.message?.chat.id.toString();

    if (!chatId) {
      await ctx.reply('Не найден chatId');
      return;
    }
    const user = await this.findUserByChatId(chatId);
    const followersCount = await this.prismaService.follow.count({
      where: {
        followingId: user?.id,
      },
    });

    if (!user) {
      await ctx.reply('Пользователь не найден');
      return;
    }

    await ctx.replyWithHTML(
      MESSAGES.profile(user, followersCount),
      BUTTONS.profile,
    );
  }

  @Command('followings')
  @Action('followings')
  public async onFollows(@Ctx() ctx: Context) {
    const chatId = ctx.message?.chat.id.toString();

    if (!chatId) {
      await ctx.reply('Не найден chatId');
      return;
    }

    const user = await this.findUserByChatId(chatId);
    const follows = await this.prismaService.follow.findMany({
      where: {
        followerId: user?.id,
      },
      include: {
        following: true,
      },
    });

    if (user && follows.length) {
      const followingsList = follows
        .map((follow) => MESSAGES.follows(follow.following))
        .join('\n');
      const message = `<b>📋 Каналы на которые вы подписаны:</b>\n\n${followingsList}`;

      await ctx.replyWithHTML(message);
    } else {
      await ctx.replyWithHTML('<b>❌ У вас не подписок.</b>');
    }
  }

  public async sendPasswordResetToken(
    chatId: string,
    token: string,
    metadata: SessionMetadataModel,
  ) {
    await this.telegram.sendMessage(
      chatId,
      MESSAGES.resetPassword(token, metadata),
      { parse_mode: 'HTML' },
    );
  }

  public async sendDeactivateToken(
    chatId: string,
    token: string,
    metadata: SessionMetadataModel,
  ) {
    await this.telegram.sendMessage(
      chatId,
      MESSAGES.deactivate(token, metadata),
      { parse_mode: 'HTML' },
    );
  }

  public async sendAccountDeletion(chatId: string) {
    await this.telegram.sendMessage(chatId, MESSAGES.accountDeleted, {
      parse_mode: 'HTML',
    });
  }

  public async sendStreamStart(chatId: string, channel: User) {
    await this.telegram.sendMessage(chatId, MESSAGES.streamStart(channel), {
      parse_mode: 'HTML',
    });
  }

  public async sendNewFollowing(chatId: string, follower: User) {
    const user = await this.findUserByChatId(chatId);
    if (user) {
      const followersCount = await this.prismaService.follow.count({
        where: {
          followingId: user.id,
        },
      });
      await this.telegram.sendMessage(
        chatId,
        MESSAGES.newFollowing(follower, followersCount),
        { parse_mode: 'HTML' },
      );
    }
  }

  public async sendNewSponsorship(
    chatId: string,
    plan: SponsorshipPlan,
    sponsor: User,
  ) {
    await this.telegram.sendMessage(
      chatId,
      MESSAGES.newSponsorship(plan, sponsor),
      { parse_mode: 'HTML' },
    );
  }

  public async sendEnableTwoFactor(chatId: string) {
    await this.telegram.sendMessage(chatId, MESSAGES.enableTwoFactor, {
      parse_mode: 'HTML',
    });
  }

  public async sendVerifyChannel(chatId: string) {
    await this.telegram.sendMessage(chatId, MESSAGES.verifyChannel, {
      parse_mode: 'HTML',
    });
  }

  private async connectTelegram(userId: string, chatId: string) {
    await this.prismaService.user.update({
      where: {
        id: userId,
      },
      data: {
        telegramId: chatId,
      },
    });
  }

  private async findUserByChatId(chatId: string) {
    const user = await this.prismaService.user.findUnique({
      where: {
        telegramId: chatId,
      },
      include: {
        followers: true,
        followings: true,
      },
    });

    return user;
  }
}
