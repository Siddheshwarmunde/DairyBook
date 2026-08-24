import { Controller, Get } from '@nestjs/common';
import { PrismaService } from './prisma/prisma.service';

@Controller()
export class AppController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  getHello() {
    return 'DairyBook API is running';
  }

  @Get('health/database')
  async databaseHealth() {
    const result = await this.prisma.$queryRaw<
      { current_database: string; current_user: string }[]
    >`SELECT current_database(), current_user`;

    return {
      status: 'ok',
      database: result[0]?.current_database,
      user: result[0]?.current_user,
    };
  }
}
