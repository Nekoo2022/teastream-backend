import { Follow, SponsorshipPlan, User } from '@/prisma/generated';
import { Field, ID, ObjectType } from '@nestjs/graphql';
import { SocialLinkModel } from '../../profile/models/social-link.model';
import { StreamModel } from '@/src/modules/stream/models/stream.model';
import { FollowModel } from '@/src/modules/follow/models/follow.model';
import { NotificationModel } from '@/src/modules/notification/models/notification.model';
import { NotificationSettingsModel } from '@/src/modules/notification/models/notification-settings.model';
import { PlanModel } from '@/src/modules/sponsorship/plan/models/plan.model';
import { SubscriptionModel } from '@/src/modules/sponsorship/subscription/models/subscription.model';

@ObjectType()
export class UserModel implements User {
  @Field(() => ID)
  id: string;

  @Field(() => String)
  email: string;

  @Field(() => String)
  password: string;

  @Field(() => String)
  username: string;

  @Field(() => String)
  displayName: string;

  @Field(() => String, { nullable: true })
  bio: string;

  @Field(() => String, { nullable: true })
  telegramId: string;

  @Field(() => String, { nullable: true })
  avatar: string;

  @Field(() => Boolean)
  isEmailVerified: boolean;

  @Field(() => Boolean)
  isTotpEnabled: boolean;

  @Field(() => Boolean)
  isDeactivated: boolean;

  @Field(() => Date, { nullable: true })
  deactivatedAt: Date;

  @Field(() => String)
  totpSecret: string;

  @Field(() => Boolean)
  isVerified: boolean;

  @Field(() => [SocialLinkModel])
  socialLinks: SocialLinkModel[];

  @Field(() => [FollowModel])
  follower: FollowModel[];

  @Field(() => [FollowModel])
  followings: FollowModel[];

  @Field(() => StreamModel)
  stream: StreamModel;

  @Field(() => [NotificationModel])
  notifications: NotificationModel[];

  @Field(() => NotificationSettingsModel)
  notificationSettings: NotificationSettingsModel;

  @Field(() => [PlanModel])
  sponsorshipPlans: PlanModel[];

  @Field(() => [SubscriptionModel])
  sponsorshipSubscription: SubscriptionModel[];

  @Field(() => Date)
  createdAt: Date;

  @Field(() => Date)
  updatedAt: Date;
}
