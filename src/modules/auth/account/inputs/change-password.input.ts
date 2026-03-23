import { Field, InputType } from '@nestjs/graphql';
import { IsNotEmpty, IsString, MinLength } from 'class-validator';

@InputType()
export class ChangePasswordInput {
  @Field(() => String)
  @MinLength(8)
  @IsString()
  @IsNotEmpty()
  oldPassword: string;

  @Field(() => String)
  @MinLength(8)
  @IsString()
  @IsNotEmpty()
  newPassword: string;
}
