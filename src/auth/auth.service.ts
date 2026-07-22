import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from 'prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(
    private prismaService: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async loginService(loginDto: LoginDto) {
    const user = await this.prismaService.users.findFirst({
      where: {
        email: loginDto.email,
      },
    });
    if (!user) {
      throw new UnauthorizedException('email หรือ password ไม่ถูกต้อง');
    }
    const chkPassword = await bcrypt.compare(loginDto.password, user.password);

    if (!chkPassword) {
      throw new UnauthorizedException('email หรือ password ไม่ถูกต้อง');
    }
    const token = this.jwtService.sign({
      userId: user.id,
      email: user.email,
      name: user.name,
    });

    return { accessToken: token };
  }
}
