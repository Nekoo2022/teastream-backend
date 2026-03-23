import { SocialLink } from '@/prisma/generated';
import { Field, ID, Int, ObjectType } from '@nestjs/graphql';
import { UserModel } from '../../account/models/user.model';

@ObjectType()
export class SocialLinkModel implements SocialLink {
  @Field(() => ID)
  id: string;

  @Field(() => String)
  title: string;

  @Field(() => Int)
  position: number;

  @Field(() => String)
  url: string;

  @Field(() => UserModel, { nullable: true })
  user?: UserModel | null;

  @Field(() => String, { nullable: true })
  userId: string | null;

  @Field(() => Date)
  createdAt: Date;

  @Field(() => Date)
  updatedAt: Date;
}
