import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from 'prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { CreateUserDto } from './dto/create-user.dto';
@Injectable()
export class UsersService {
  constructor(private prismaService: PrismaService) {}
  async createUser(dtDto: CreateUserDto) {
    const emailIsExisting = await this.prismaService.users.findFirst({
      where: {
        email: dtDto.email,
      },
    });
    if (emailIsExisting) {
      throw new BadRequestException('Email ซ้ำในระบบ');
    }
    const hashedPassword = await bcrypt.hash(dtDto.password, 10);
    const user = await this.prismaService.users.create({
      data: {
        email: dtDto.email,
        password: hashedPassword,
        name: dtDto.name,
      },
    });

    const { password: _password, ...result } = user;
    return result;
  }
}
