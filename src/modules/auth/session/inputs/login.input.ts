import { Field, InputType } from '@nestjs/graphql';
import { IsNotEmpty, IsString, Length, MinLength } from 'class-validator';

@InputType()
export class LoginInput {
  @Field(() => String)
  @IsNotEmpty()
  @IsString()
  login: string;

  @Field(() => String)
  @MinLength(8)
  @IsString()
  @IsNotEmpty()
  password: string;

  @Field(() => String, { nullable: true })
  @IsString()
  @IsNotEmpty()
  @Length(6, 6)
  pin?: string;
}
