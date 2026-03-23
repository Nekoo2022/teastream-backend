import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { StreamService } from './stream.service';
import { StreamModel } from './models/stream.model';
import { FilterInput } from './inputs/filter.input';
import { ChangeStreamInfoInput } from './inputs/change-stream-info.input';
import { Authorized } from '@/src/shared/decorators/authorized.decorator';
import { User } from '@/prisma/generated';
import { Authorization } from '@/src/shared/decorators/auth.decorator';
import * as Upload from 'graphql-upload/Upload.js';
import * as GraphQLUpload from 'graphql-upload/GraphQLUpload.js';
import { FileValidationPipe } from '@/src/shared/pipes/file-validation.pipe';
import { GenerateStreamTokenModel } from './models/generate-stream-token.model';
import { GenerateStreamTokenInput } from './inputs/generate-stream-token.input';

@Resolver('Stream')
export class StreamResolver {
  public constructor(private readonly streamService: StreamService) {}

  @Query(() => [StreamModel], { name: 'findAllStreams' })
  public async findAllStreams(@Args('filters') input: FilterInput) {
    return this.streamService.findAllStreams(input);
  }

  @Query(() => [StreamModel], { name: 'findRandomStreams' })
  public async findRandomStreams() {
    return this.streamService.findRandomStreams();
  }

  @Authorization()
  @Mutation(() => Boolean, { name: 'changeStreamInfo' })
  public async changeStreamInfo(
    @Args('data') input: ChangeStreamInfoInput,
    @Authorized() user: User,
  ) {
    return this.streamService.changeStreamInfo(user, input);
  }

  @Authorization()
  @Mutation(() => Boolean, { name: 'changeStreamThumbnail' })
  public async changeStreamThumbnail(
    @Args('thumbnail', { type: () => GraphQLUpload }, FileValidationPipe)
    thumbnail: Upload,
    @Authorized() user: User,
  ) {
    return this.streamService.changeStreamThumbnail(user, thumbnail);
  }

  @Authorization()
  @Mutation(() => Boolean, { name: 'removeStreamThumbnail' })
  public async removeStreamThumbnail(@Authorized() user: User) {
    return this.streamService.removeStreamThumbnail(user);
  }

  @Mutation(() => GenerateStreamTokenModel, { name: 'generateStreamToken' })
  public async generateStreamToken(
    @Args('data') input: GenerateStreamTokenInput,
  ) {
    return this.streamService.generateStreamToken(input);
  }
}
