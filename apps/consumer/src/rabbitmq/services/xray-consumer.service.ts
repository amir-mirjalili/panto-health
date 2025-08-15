import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { RabbitMQService } from './rabbitmq.service';
import { SignalsService } from '../../signals/signals.service';
import { XrayMessage } from '../../signals/interfaces/xray-message';

@Injectable()
export class XrayConsumerService implements OnModuleInit {
  private readonly logger = new Logger(XrayConsumerService.name);

  constructor(
    private readonly rabbitMQService: RabbitMQService,
    private readonly signalsService: SignalsService,
  ) {}

  async onModuleInit() {
    await this.startConsuming();
  }

  private async startConsuming() {
    try {
      this.logger.log('Starting X-ray data consumer...');

      await this.rabbitMQService.consumeXrayQueue(
        async (message: XrayMessage) => await this.handleXrayMessage(message),
      );

      this.logger.log('X-ray data consumer started successfully');
    } catch (error) {
      this.logger.error('Failed to start X-ray data consumer:', error);
      throw error;
    }
  }

  private async handleXrayMessage(message: XrayMessage): Promise<void> {
    const startTime = Date.now();

    try {
      this.logger.log('Processing incoming X-ray message');

      const signal = await this.signalsService.processXrayData(message);

      const processingTime = Date.now() - startTime;
      this.logger.log(
        `X-ray data processed successfully in ${processingTime}ms. Signal ID: ${signal._id?.toString()}`,
      );
    } catch (error) {
      const processingTime = Date.now() - startTime;
      this.logger.error(
        `Failed to process X-ray data after ${processingTime}ms:`,
        error,
      );
      throw error;
    }
  }

  async getConsumerStats() {
    try {
      const queueInfo = await this.rabbitMQService.getQueueInfo();
      return {
        queueName: this.rabbitMQService.getQueueName(),
        messageCount: queueInfo?.messageCount || 0,
        consumerCount: queueInfo?.consumerCount || 0,
        isConsuming: true,
      };
    } catch (error) {
      this.logger.error('Failed to get consumer stats:', error);
      return {
        queueName: this.rabbitMQService.getQueueName(),
        messageCount: 'unknown',
        consumerCount: 'unknown',
        isConsuming: false,
        error: error.message,
      };
    }
  }
}
