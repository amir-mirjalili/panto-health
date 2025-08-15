import { Module } from '@nestjs/common';
import { RabbitMQService } from './services/rabbitmq.service';
import { XrayConsumerService } from './services/xray-consumer.service';
import { SignalsModule } from '../signals/signals.module';

@Module({
  imports: [SignalsModule],
  providers: [RabbitMQService, XrayConsumerService],
  exports: [RabbitMQService],
})
export class RabbitMQModule {}
