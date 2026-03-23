import { PrismaService } from '@/src/core/prisma/prisma.service';
import { BadRequestException, Injectable } from '@nestjs/common';
import { LivekitService } from '../libs/livekit/livekit.service';
import { NotificationService } from '../notification/notification.service';
import { TelegramService } from '../libs/telegram/telegram.service';
import Stripe from 'stripe';
import { TransactionStatus } from '@/prisma/generated';
import { ConfigService } from '@nestjs/config';
import { StripeService } from '../libs/stripe/stripe.service';

@Injectable()
export class WebhookService {
  public constructor(
    private readonly prismaService: PrismaService,
    private readonly configService: ConfigService,
    private readonly livekitService: LivekitService,
    private readonly stripeService: StripeService,
    private readonly notificationService: NotificationService,
    private readonly telegramService: TelegramService,
  ) {}

  public async receiveWebhookLivekit(body: string, authorization: string) {
    const event = this.livekitService.receiver.receive(
      body,
      authorization,
      true,
    );

    console.log(event.event);

    if (event.event === 'ingress_started') {
      console.log('stream start');
      const stream = await this.prismaService.stream.update({
        where: {
          ingressId: event.ingressInfo?.ingressId,
        },
        data: {
          isLive: true,
        },
        include: {
          user: true,
        },
      });

      const follows = await this.prismaService.follow.findMany({
        where: {
          followingId: stream.userId,
          follower: {
            isDeactivated: false,
          },
        },
        include: {
          follower: {
            include: {
              notificationSettings: true,
            },
          },
          following: true,
        },
      });

      for (const follow of follows) {
        const follower = follow.follower;

        if (follower.notificationSettings?.siteNotifications) {
          await this.notificationService.createStreamStart(
            follower.id,
            follow.following,
          );
        }

        if (
          follower.telegramId &&
          follower.notificationSettings?.telegramNotifications
        ) {
          await this.telegramService.sendStreamStart(
            follower.telegramId,
            follow.following,
          );
        }
      }
    }

    if (event.event === 'ingress_ended') {
      console.log('stream ended');
      const stream = await this.prismaService.stream.update({
        where: {
          ingressId: event.ingressInfo?.ingressId,
        },
        data: {
          isLive: false,
        },
      });

      await this.prismaService.chatMessage.deleteMany({
        where: {
          streamId: stream.id,
        },
      });
    }
  }

  public async receiveWebhookStripe(event: Stripe.Event) {
    const session = event.data.object as Stripe.Checkout.Session;

    if (event.type === 'checkout.session.completed') {
      const { planId, userId, channelId } = session.metadata ?? {};

      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 30);

      const sponsorshipSubscriptions =
        await this.prismaService.sponsorshipSubscriptions.create({
          data: {
            planId,
            userId,
            channelId,
            expiresAt,
          },
          include: {
            plan: true,
            user: true,
            channel: {
              include: {
                notificationSettings: true,
              },
            },
          },
        });

      await this.prismaService.transaction.updateMany({
        where: {
          stripeSubscriptionsId: session.id,
          status: TransactionStatus.PENDING,
        },
        data: {
          status: TransactionStatus.SUCCESS,
        },
      });

      if (sponsorshipSubscriptions.user && sponsorshipSubscriptions.plan) {
        const notificationSettings =
          sponsorshipSubscriptions.channel?.notificationSettings;

        if (
          notificationSettings?.siteNotifications &&
          sponsorshipSubscriptions.channelId
        ) {
          await this.notificationService.createNewSponsorship(
            sponsorshipSubscriptions.channelId,
            sponsorshipSubscriptions.plan,
            sponsorshipSubscriptions.user,
          );
        }

        const telegramId = sponsorshipSubscriptions.channel?.telegramId;

        if (notificationSettings?.telegramNotifications && telegramId) {
          await this.telegramService.sendNewSponsorship(
            telegramId,
            sponsorshipSubscriptions.plan,
            sponsorshipSubscriptions.user,
          );
        }
      }
    }

    if (event.type === 'checkout.session.expired') {
      await this.prismaService.transaction.updateMany({
        where: {
          stripeSubscriptionsId: session.id,
        },
        data: {
          status: TransactionStatus.EXPIRED,
        },
      });
    }

    if (event.type === 'checkout.session.async_payment_failed') {
      await this.prismaService.transaction.updateMany({
        where: {
          stripeSubscriptionsId: session.id,
        },
        data: {
          status: TransactionStatus.FAILED,
        },
      });
    }

    if (event.type === 'checkout.session.async_payment_succeeded') {
      await this.prismaService.transaction.updateMany({
        where: {
          stripeSubscriptionsId: session.id,
        },
        data: {
          status: TransactionStatus.SUCCESS,
        },
      });
    }
  }

  public constructStripeEvent(payload: any, signature: any) {
    return this.stripeService.webhooks.constructEvent(
      payload,
      signature,
      this.configService.getOrThrow<string>('STRIPE_WEBHOOK_SECRET'),
    );
  }
}
