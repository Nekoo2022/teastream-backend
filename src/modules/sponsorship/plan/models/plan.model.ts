import type { SponsorshipPlan } from '@/prisma/generated';
import { UserModel } from '@/src/modules/auth/account/models/user.model';
import { Field, Float, ID, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class PlanModel implements SponsorshipPlan {
  @Field(() => ID)
  id: string;

  @Field(() => String)
  title: string;

  @Field(() => String, { nullable: true })
  description: string | null;

  @Field(() => Float)
  price: number;

  @Field(() => String)
  stripePlanId: string;

  @Field(() => String)
  stripeProductId: string;

  @Field(() => UserModel)
  channel: UserModel;

  @Field(() => String)
  channelId: string;

  @Field(() => Date)
  createdAt: Date;

  @Field(() => Date)
  updatedAt: Date;
}
