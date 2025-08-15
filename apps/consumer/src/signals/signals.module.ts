import { Module } from '@nestjs/common';
import { SignalsService } from './signals.service';
import { SignalsController } from './signals.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { SignalSchema } from './schemas/signal.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: 'Signal', schema: SignalSchema }]),
  ],
  providers: [SignalsService],
  controllers: [SignalsController],
  exports: [SignalsService],
})
export class SignalsModule {}
