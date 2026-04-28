import { Module } from '@nestjs/common';
import { AppController } from './app.cotroller';
import { AppService } from './app.service';

@Module({
  controllers: [AppController],
  providers: [AppService],
})
export class AppsModule {}
