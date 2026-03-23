import { Args, Mutation, Query, Resolver, Subscription } from '@nestjs/graphql';
import { ChatService } from './chat.service';
import { PubSub } from 'graphql-subscriptions';
import { ChatMessageModel } from './models/chat-message.model';
import { Authorized } from '@/src/shared/decorators/authorized.decorator';
import { User } from '@/prisma/generated';
import { ChangeChatSettingsInput } from './inputs/change-chat-settings.input';
import { Authorization } from '@/src/shared/decorators/auth.decorator';
import { SendMessageInput } from './inputs/send-message.input';

@Resolver('Chat')
export class ChatResolver {
  private readonly pubSub: PubSub;

  public constructor(private readonly chatService: ChatService) {
    this.pubSub = new PubSub();
  }

  @Query(() => [ChatMessageModel], { name: 'findChatMessagesByStream' })
  public async findChatMessagesByStream(@Args('streamId') streamId: string) {
    return this.chatService.findChatMessagesByStream(streamId);
  }

  @Authorization()
  @Mutation(() => ChatMessageModel, { name: 'sendChatMessage' })
  public async sendChatMessage(
    @Authorized('id') userId: string,
    @Args('data') input: SendMessageInput,
  ) {
    const message = await this.chatService.sendChatMessage(userId, input);

    this.pubSub.publish('CHAT_MESSAGE_ADDED', { chatMessageAdded: message });

    return message;
  }

  @Subscription(() => ChatMessageModel, {
    name: 'chatMessageAdded',
    filter: (payload, variables) =>
      payload.chatMessageAdded.streamId === variables.streamId,
  })
  public chatMessageAdded(@Args('streamId') streamId: string) {
    return this.pubSub.asyncIterableIterator('CHAT_MESSAGE_ADDED');
  }

  @Authorization()
  @Mutation(() => Boolean, { name: 'changeChatSettings' })
  public async changeChatSettings(
    @Authorized() user: User,
    @Args('data') input: ChangeChatSettingsInput,
  ) {
    return this.chatService.changeChatSettings(user, input);
  }
}
