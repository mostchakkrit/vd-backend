import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
} from '@nestjs/common';
import { LoginDto } from './dto/login.dto';
import { AuthService } from './auth.service';
import type { Request } from 'express';
import { access } from 'fs';
import { ApiBearerAuth } from '@nestjs/swagger';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}
  @Post('login')
  @HttpCode(HttpStatus.OK)
  login(@Body() loginDto: LoginDto) {
    return this.authService.loginService(loginDto);
  }

  @Get('socket-token')
  @ApiBearerAuth('access-token')
  getData(@Req() req: Request) {
    console.log('REQ', req.headers);
    const authHeader = req.headers?.authorization;
    const token = authHeader?.replace('Bearer ', '');
    return { accessToken: token };
  }
}
