import { Field, InputType } from '@nestjs/graphql';
import { IsNotEmpty, IsString, Length } from 'class-validator';

@InputType()
export class EnableTotpInput {
  @Field(() => String)
  @IsString()
  @IsNotEmpty()
  secret: string;

  @Field(() => String)
  @IsNotEmpty()
  @Length(6, 6)
  @IsString()
  pin: string;
}
