import { Field, InputType, Int } from '@nestjs/graphql';
import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

@InputType()
export class FilterInput {
  @Field(() => Int, { nullable: true })
  @IsNumber()
  @IsNotEmpty()
  @IsOptional()
  take?: number;

  @Field(() => Int, { nullable: true })
  @IsNumber()
  @IsNotEmpty()
  @IsOptional()
  skip?: number;

  @Field(() => String, { nullable: true })
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  searchTerm?: string;
}
