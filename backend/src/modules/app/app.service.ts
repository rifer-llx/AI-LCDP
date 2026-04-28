import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import { CreateAppDto } from '../app/dto/create-app.dto';
import { UpdateAppDto } from '../app/dto/update-app.dto';

@Injectable()
export class AppService {
  constructor(private prismaService: PrismaService) {}

  async create(userId: string, createAppDto: CreateAppDto) {
    return this.prismaService.application.create({
      data: {
        ...createAppDto,
        userId,
      },
      select: {
        id: true,
        name: true,
        description: true,
        icon: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async findAll(userId: string) {
    return this.prismaService.application.findMany({
      where: { userId },
      orderBy: { updatedAt: 'desc' },
      select: {
        id: true,
        name: true,
        description: true,
        icon: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async findOne(userId: string, id: string) {
    const app = await this.prismaService.application.findUnique({
      where: { id },
      include: {
        workflows: {
          select: {
            id: true,
            name: true,
            description: true,
            createdAt: true,
            updatedAt: true,
          },
        },
      },
    });

    if (!app) {
      throw new NotFoundException('应用不存在');
    }

    if (app.userId !== userId) {
      throw new ForbiddenException('您没有权限访问此应用');
    }

    return app;
  }

  async update(userId: string, id: string, updateAppDto: UpdateAppDto) {
    const app = await this.prismaService.application.findUnique({
      where: { id },
    });

    if (!app) {
      throw new NotFoundException('应用不存在');
    }

    if (app.userId !== userId) {
      throw new ForbiddenException('您没有权限更新此应用');
    }

    return this.prismaService.application.update({
      where: { id },
      data: updateAppDto,
      select: {
        id: true,
        name: true,
        description: true,
        icon: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async remove(userId: string, id: string) {
    const app = await this.prismaService.application.findUnique({
      where: { id },
    });

    if (!app) {
      throw new NotFoundException('应用不存在');
    }

    if (app.userId !== userId) {
      throw new ForbiddenException('您没有权限删除此应用');
    }

    await this.prismaService.application.delete({
      where: { id },
    });

    return { success: true };
  }

  async publish(userId: string, id: string) {
    const app = await this.prismaService.application.findUnique({
      where: { id },
    });

    if (!app) {
      throw new NotFoundException('应用不存在');
    }

    if (app.userId !== userId) {
      throw new ForbiddenException('您没有权限发布此应用');
    }

    return this.prismaService.application.update({
      where: { id },
      data: { status: 'published' },
      select: {
        id: true,
        name: true,
        status: true,
      },
    });
  }

  async unpublish(userId: string, id: string) {
    const app = await this.prismaService.application.findUnique({
      where: { id },
    });

    if (!app) {
      throw new NotFoundException('应用不存在');
    }

    if (app.userId !== userId) {
      throw new ForbiddenException('您没有权限下线此应用');
    }

    return this.prismaService.application.update({
      where: { id },
      data: { status: 'draft' },
      select: {
        id: true,
        name: true,
        status: true,
      },
    });
  }
}
