import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class CreateUserDto {
  @IsEmail()
  @IsNotEmpty()
  @MaxLength(100)
  @ApiProperty({ example: 'mosttest@hotmail.com' })
  'email': string;
  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  @ApiProperty({ example: '123' })
  'password': string;
  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  @ApiProperty({ example: 'Most' })
  'name': string;
}
