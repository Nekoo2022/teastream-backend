import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { TransactionService } from './transaction.service';
import { Authorized } from '@/src/shared/decorators/authorized.decorator';
import { User } from '@/prisma/generated';
import { Authorization } from '@/src/shared/decorators/auth.decorator';
import { TransactionModel } from './models/transaction.model';
import { MakePaymentModel } from './models/make-payment.model';

@Resolver('Transaction')
export class TransactionResolver {
  public constructor(private readonly transactionService: TransactionService) {}

  @Query(() => [TransactionModel], { name: 'findMyTransactions' })
  @Authorization()
  public async findMyTransactions(@Authorized() user: User) {
    return this.transactionService.findMyTransactions(user);
  }

  @Mutation(() => MakePaymentModel, { name: 'makePayment' })
  @Authorization()
  public async makePayment(
    @Authorized() user: User,
    @Args('planId') planId: string,
  ) {
    return this.transactionService.makePayment(user, planId);
  }
}
