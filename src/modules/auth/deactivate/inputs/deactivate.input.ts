import { Field, InputType } from '@nestjs/graphql';
import {
  IsEmail,
  IsNotEmpty,
  IsString,
  Length,
  MinLength,
} from 'class-validator';

@InputType()
export class DeactivateAccountInput {
  @Field(() => String)
  @IsEmail()
  @IsString()
  @IsNotEmpty()
  email: string;

  @Field(() => String)
  @IsString()
  @IsNotEmpty()
  @MinLength(8)
  password: string;

  @Field(() => String, { nullable: true })
  @IsString()
  @IsNotEmpty()
  @Length(6, 6)
  pin?: string;
}
