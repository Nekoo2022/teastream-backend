import { Stream, User } from '@/prisma/generated';
import { Field, ID, ObjectType } from '@nestjs/graphql';
import { UserModel } from '../../auth/account/models/user.model';
import { CategoryModel } from '../../category/models/category.model';
import { ChatMessageModel } from '../../chat/models/chat-message.model';

@ObjectType()
export class StreamModel implements Stream {
  @Field(() => ID)
  id: string;

  @Field(() => String)
  title: string;

  @Field(() => String, { nullable: true })
  ingressId: string | null;

  @Field(() => String, { nullable: true })
  thumbnailUrl: string | null;

  @Field(() => String, { nullable: true })
  serverUrl: string | null;

  @Field(() => String, { nullable: true })
  streamKey: string | null;

  @Field(() => String, { nullable: true })
  categoryId: string | null;

  @Field(() => Boolean)
  isLive: boolean;

  @Field(() => UserModel)
  user: UserModel;

  @Field(() => CategoryModel)
  category: CategoryModel;

  @Field(() => String)
  userId: string;

  @Field(() => [ChatMessageModel])
  chatMessages: ChatMessageModel[];

  @Field(() => Boolean)
  isChatEnabled: boolean;

  @Field(() => Boolean)
  isChatFollowersOnly: boolean;

  @Field(() => Boolean)
  isChatPremiumFollowersOnly: boolean;

  @Field(() => Date)
  createdAt: Date;

  @Field(() => Date)
  updatedAt: Date;
}
