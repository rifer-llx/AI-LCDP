import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../../common/prisma.service';
import { CreateSkillDto } from '../dto/create-skill.dto';
import { UpdateSkillDto } from '../dto/update-skill.dto';
import { executeBuiltinSkill } from '../utils/builtin-skills';
import { Skill, SkillConfig, CustomSkillResult, BuiltinSkill } from '../types';
import axios from 'axios';

@Injectable()
export class SkillService {
  constructor(private prisma: PrismaService) {}

  async createSkill(userId: string, createSkillDto: CreateSkillDto) {
    const existingSkill = await this.prisma.skill.findFirst({
      where: { name: createSkillDto.name, userId },
    });

    if (existingSkill) {
      throw new BadRequestException('Skill with this name already exists');
    }

    return this.prisma.skill.create({
      data: {
        name: createSkillDto.name,
        description: createSkillDto.description,
        type: createSkillDto.type,
        builtinType: createSkillDto.builtinType,
        isActive: createSkillDto.isActive,
        userId,
        config: createSkillDto.config
          ? JSON.stringify(createSkillDto.config)
          : undefined,
        inputSchema: createSkillDto.inputSchema
          ? JSON.stringify(createSkillDto.inputSchema)
          : undefined,
        outputSchema: createSkillDto.outputSchema
          ? JSON.stringify(createSkillDto.outputSchema)
          : undefined,
      },
    });
  }

  async findSkills(userId: string) {
    return this.prisma.skill.findMany({
      where: { userId },
    });
  }

  async findSkillById(userId: string, id: string) {
    const skill = await this.prisma.skill.findUnique({
      where: { id },
    });

    if (!skill) {
      throw new NotFoundException('Skill not found');
    }

    if (skill.userId !== userId) {
      throw new BadRequestException(
        'You do not have permission to access this skill',
      );
    }

    return skill;
  }

  async updateSkill(
    userId: string,
    id: string,
    updateSkillDto: UpdateSkillDto,
  ) {
    await this.findSkillById(userId, id);

    return this.prisma.skill.update({
      where: { id },
      data: {
        name: updateSkillDto.name,
        description: updateSkillDto.description,
        type: updateSkillDto.type,
        builtinType: updateSkillDto.builtinType,
        isActive: updateSkillDto.isActive,
        config: updateSkillDto.config
          ? JSON.stringify(updateSkillDto.config)
          : undefined,
        inputSchema: updateSkillDto.inputSchema
          ? JSON.stringify(updateSkillDto.inputSchema)
          : undefined,
        outputSchema: updateSkillDto.outputSchema
          ? JSON.stringify(updateSkillDto.outputSchema)
          : undefined,
      },
    });
  }

  async deleteSkill(userId: string, id: string) {
    await this.findSkillById(userId, id);

    return this.prisma.skill.delete({ where: { id } });
  }

  async executeSkill(
    skillId: string,
    params: Record<string, unknown>,
  ): Promise<unknown> {
    const skill = await this.prisma.skill.findUnique({
      where: { id: skillId },
    });

    if (!skill) {
      throw new NotFoundException('Skill not found');
    }

    if (!skill.isActive) {
      throw new BadRequestException('Skill is not active');
    }

    if (skill.type === 'builtin') {
      return executeBuiltinSkill(skill.builtinType as string, params);
    } else {
      return this.executeCustomSkill(skill, params);
    }
  }

  private async executeCustomSkill(
    skill: Skill,
    params: Record<string, unknown>,
  ): Promise<CustomSkillResult> {
    const config: SkillConfig = JSON.parse(skill.config || '{}') as SkillConfig;
    const { url, method = 'POST', headers = {} } = config;

    if (!url) {
      return {
        success: true,
        data: params,
        message: 'Custom skill executed (Echo mode, no URL configured)',
      };
    }

    try {
      const response = await axios({
        url,
        method,
        headers,
        data: params,
      });

      return {
        success: true,
        data: response.data,
      };
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error';
      throw new Error(`Custom skill execution failed: ${errorMessage}`);
    }
  }

  getBuiltinSkills(): BuiltinSkill[] {
    return [
      {
        type: 'time',
        name: '时间工具',
        description: '获取当前时间和日期',
        inputSchema: {},
        outputSchema: {
          datetime: 'string',
          timestamp: 'number',
          date: 'string',
          time: 'string',
        },
      },
      {
        type: 'http',
        name: 'HTTP请求',
        description: '发送HTTP请求',
        inputSchema: {
          url: 'string',
          method: 'string',
          headers: 'object',
          body: 'object',
        },
        outputSchema: {
          status: 'number',
          data: 'any',
          headers: 'object',
        },
      },
      {
        type: 'json',
        name: 'JSON处理',
        description: '解析或生成JSON',
        inputSchema: {
          action: 'string',
          data: 'any',
        },
        outputSchema: {
          result: 'any',
        },
      },
      {
        type: 'regex',
        name: '正则表达式',
        description: '使用正则表达式匹配文本',
        inputSchema: {
          text: 'string',
          pattern: 'string',
          flags: 'string',
        },
        outputSchema: {
          matches: 'array',
          groups: 'object',
        },
      },
    ];
  }
}
