import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { FollowService } from './follow.service';
import { FollowModel } from './models/follow.model';
import { Authorization } from '@/src/shared/decorators/auth.decorator';
import { Authorized } from '@/src/shared/decorators/authorized.decorator';
import { User } from '@/prisma/generated';

@Resolver('Follow')
export class FollowResolver {
  public constructor(private readonly followService: FollowService) {}

  @Query(() => [FollowModel], { name: 'findMyFollowers' })
  @Authorization()
  public async findMyFollowers(@Authorized() user: User) {
    return this.followService.findMyFollowers(user);
  }

  @Query(() => [FollowModel], { name: 'findMyFollowings' })
  @Authorization()
  public async findMyFollowings(@Authorized() user: User) {
    return this.followService.findMyFollowings(user);
  }

  @Mutation(() => Boolean, { name: 'followChannel' })
  @Authorization()
  public async followChannel(
    @Authorized() user: User,
    @Args('channelId') channelId: string,
  ) {
    return this.followService.followChannel(user, channelId);
  }

  @Mutation(() => Boolean, { name: 'unFollowChannel' })
  @Authorization()
  public async unFollowChannel(
    @Authorized() user: User,
    @Args('channelId') channelId: string,
  ) {
    return this.followService.unFollowChannel(user, channelId);
  }
}
