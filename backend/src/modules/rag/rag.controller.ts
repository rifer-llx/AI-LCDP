import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
  UseInterceptors,
  UploadedFile,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { RAGService } from './rag.service';
import { CreateKnowledgeBaseDto } from './dto/create-knowledge-base.dto';
import { UpdateKnowledgeBaseDto } from './dto/update-knowledge-base.dto';
import { JwtAuthGuard } from '../../common/jwt-auth.guard';
import { CurrentUser } from '../../common/current-user.decorator';

interface MulterFile {
  mimetype?: string;
  originalname?: string;
  buffer?: Buffer;
  path?: string;
  size?: number;
}

@Controller('rag')
@UseGuards(JwtAuthGuard)
export class RAGController {
  constructor(private readonly ragService: RAGService) {}

  // 知识库管理
  @Post('knowledge-bases')
  createKnowledgeBase(
    @CurrentUser('userId') userId: string,
    @Body() createKnowledgeBaseDto: CreateKnowledgeBaseDto,
  ) {
    return this.ragService.createKnowledgeBase(userId, createKnowledgeBaseDto);
  }

  @Get('knowledge-bases')
  findKnowledgeBases(@CurrentUser('userId') userId: string) {
    return this.ragService.findKnowledgeBases(userId);
  }

  @Get('knowledge-bases/:id')
  findKnowledgeBaseById(
    @CurrentUser('userId') userId: string,
    @Param('id') id: string,
  ) {
    return this.ragService.findKnowledgeBaseById(userId, id);
  }

  @Patch('knowledge-bases/:id')
  updateKnowledgeBase(
    @CurrentUser('userId') userId: string,
    @Param('id') id: string,
    @Body() updateKnowledgeBaseDto: UpdateKnowledgeBaseDto,
  ) {
    return this.ragService.updateKnowledgeBase(
      userId,
      id,
      updateKnowledgeBaseDto,
    );
  }

  @Delete('knowledge-bases/:id')
  deleteKnowledgeBase(
    @CurrentUser('userId') userId: string,
    @Param('id') id: string,
  ) {
    return this.ragService.deleteKnowledgeBase(userId, id);
  }

  // 文档管理
  @Post('documents/upload')
  @UseInterceptors(FileInterceptor('file'))
  uploadDocument(
    @CurrentUser('userId') userId: string,
    @Body('knowledgeBaseId') knowledgeBaseId: string,
    @UploadedFile() file: MulterFile | undefined,
  ) {
    console.log('[Upload] userId:', userId)
    console.log('[Upload] knowledgeBaseId:', knowledgeBaseId)
    console.log('[Upload] file:', file)
    console.log('[Upload] file keys:', file ? Object.keys(file) : 'none')
    return this.ragService.uploadDocument(
      userId,
      knowledgeBaseId,
      file as MulterFile,
    );
  }

  @Get('documents/:documentId/chunks')
  getDocumentChunks(
    @CurrentUser('userId') userId: string,
    @Param('documentId') documentId: string,
  ) {
    return this.ragService.getDocumentChunks(userId, documentId);
  }

  @Delete('documents/:documentId')
  deleteDocument(
    @CurrentUser('userId') userId: string,
    @Param('documentId') documentId: string,
  ) {
    return this.ragService.deleteDocument(userId, documentId);
  }

  // 检索
  @Post('retrieve')
  retrieve(
    @Body('query') query: string,
    @Body('knowledgeBaseId') knowledgeBaseId: string,
    @Body('topK') topK = 5,
  ) {
    return this.ragService.retrieve(query, knowledgeBaseId, topK);
  }
}
