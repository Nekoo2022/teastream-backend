import { SponsorshipPlan, SponsorshipSubscriptions } from '@/prisma/generated';
import { UserModel } from '@/src/modules/auth/account/models/user.model';
import { Field, ID, ObjectType, registerEnumType } from '@nestjs/graphql';
import { PlanModel } from '../../plan/models/plan.model';

@ObjectType()
export class SubscriptionModel implements SponsorshipSubscriptions {
  @Field(() => ID)
  id: string;

  @Field(() => Date)
  expiresAt: Date;

  @Field(() => PlanModel)
  plan: PlanModel;

  @Field(() => String)
  planId: string;

  @Field(() => UserModel)
  user: UserModel;

  @Field(() => String, { nullable: true })
  userId: string | null;

  @Field(() => UserModel)
  channel: UserModel;

  @Field(() => String)
  channelId: string;

  @Field(() => Date)
  createdAt: Date;

  @Field(() => Date)
  updatedAt: Date;
}
