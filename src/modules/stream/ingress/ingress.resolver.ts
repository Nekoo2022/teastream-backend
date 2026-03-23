import { Args, Mutation, Resolver } from '@nestjs/graphql';
import { IngressService } from './ingress.service';
import { Authorized } from '@/src/shared/decorators/authorized.decorator';
import type { User } from '@/prisma/generated';
import type { IngressInput } from 'livekit-server-sdk';
import { Authorization } from '@/src/shared/decorators/auth.decorator';

@Resolver('Ingress')
export class IngressResolver {
  public constructor(private readonly ingressService: IngressService) {}

  @Authorization()
  @Mutation(() => Boolean, { name: 'createStreamIngress' })
  public async create(
    @Authorized() user: User,
    @Args('ingressType') ingressType: IngressInput,
  ) {
    return this.ingressService.createStreamIngress(user, ingressType);
  }
}
