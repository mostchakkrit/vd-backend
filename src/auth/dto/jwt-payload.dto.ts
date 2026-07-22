import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class JwtPayloadDto {
  @IsString()
  @IsNotEmpty()
  'userId': string;
  @IsEmail()
  @IsNotEmpty()
  'email': string;
  @IsString()
  @IsNotEmpty()
  'name': string;
}
