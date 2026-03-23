import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { PlanService } from './plan.service';
import { Authorization } from '@/src/shared/decorators/auth.decorator';
import { Authorized } from '@/src/shared/decorators/authorized.decorator';
import { User } from '@/prisma/generated';
import { PlanModel } from './models/plan.model';
import { CreatePlanInput } from './inputs/create-plan.input';

@Resolver('Plan')
export class PlanResolver {
  public constructor(private readonly planService: PlanService) {}

  @Query(() => [PlanModel], { name: 'findMySponsorshipPlans' })
  @Authorization()
  public async findMyPlans(@Authorized() user: User) {
    return this.planService.findMyPlans(user);
  }

  @Mutation(() => Boolean, { name: 'createNewSponsorshipPlan' })
  @Authorization()
  public async createNewPlan(
    @Authorized() user: User,
    @Args('data') input: CreatePlanInput,
  ) {
    return this.planService.createNewPlan(user, input);
  }

  @Mutation(() => Boolean, { name: 'removeSponsorshipPlan' })
  @Authorization()
  public async removePlan(@Args('planId') planId: string) {
    return this.planService.removePlan(planId);
  }
}
