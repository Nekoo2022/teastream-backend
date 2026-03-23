import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { NotificationService } from './notification.service';
import { Authorized } from '@/src/shared/decorators/authorized.decorator';
import { User } from '@/prisma/generated';
import { NotificationModel } from './models/notification.model';
import { ChangeNotificationSettingsInput } from './inputs/change-notification-settings.input';
import { ChangeNotificationSettingsResponse } from './models/notification-settings.model';
import { Authorization } from '@/src/shared/decorators/auth.decorator';

@Resolver('Notification')
export class NotificationResolver {
  public constructor(
    private readonly notificationService: NotificationService,
  ) {}

  @Authorization()
  @Query(() => Number, { name: 'findUnreadNotificationCount' })
  public async findUnreadNotificationCount(@Authorized() user: User) {
    return this.notificationService.findUnreadNotificationCount(user);
  }

  @Authorization()
  @Query(() => [NotificationModel], { name: 'findNotificationsByUser' })
  public async findNotificationsByUser(@Authorized() user: User) {
    return this.notificationService.findNotificationsByUser(user);
  }

  @Authorization()
  @Mutation(() => ChangeNotificationSettingsResponse, {
    name: 'changeNotificationSettings',
  })
  public async changeNotificationSettings(
    @Authorized() user: User,
    @Args('data') input: ChangeNotificationSettingsInput,
  ) {
    return this.notificationService.changeNotificationSettings(user, input);
  }
}
