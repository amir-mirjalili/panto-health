import {
  Injectable,
  Logger,
  OnModuleInit,
  OnModuleDestroy,
} from '@nestjs/common';

import * as amqp from 'amqplib';

@Injectable()
export class RabbitMQService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RabbitMQService.name);
  private connection: amqp.Connection;
  private channel: amqp.Channel;
  private readonly rabbitmqUrl =
    process.env.RABBITMQ_URL || 'amqp://localhost:5672';
  private readonly xrayQueueName =
    process.env.XRAY_QUEUE_NAME || 'xray_data_queue';
  private ready: Promise<void>;

  async onModuleInit() {
    this.ready = (async () => {
      await this.connect();
      await this.setupQueues();
    })();

    await this.ready;
  }

  async onModuleDestroy() {
    await this.disconnect();
  }

  private async connect() {
    try {
      this.connection = await amqp.connect(this.rabbitmqUrl, {
        heartbeat: 60,
      });

      this.channel = await this.connection.createChannel();

      this.connection.on('error', (error) => {
        this.logger.error('RabbitMQ connection error:', error);
      });

      this.connection.on('close', () => {
        this.logger.warn('RabbitMQ connection closed');
        setTimeout(() => void this.reconnect(), 5000);
      });

      this.logger.log('Successfully connected to RabbitMQ');
    } catch (error) {
      this.logger.error('Failed to connect to RabbitMQ:', error);
      throw error;
    }
  }

  private async reconnect() {
    try {
      await this.connect();
      await this.setupQueues();
      this.logger.log('Reconnected to RabbitMQ');
    } catch (error) {
      this.logger.error('Failed to reconnect to RabbitMQ:', error);
      setTimeout(() => void this.reconnect(), 5000);
    }
  }

  private async setupQueues() {
    try {
      await this.channel.assertQueue(this.xrayQueueName, {
        durable: true,
        arguments: {
          'x-message-ttl': 300000,
          'x-max-retries': 3,
        },
      });

      await this.channel.prefetch(1);

      this.logger.log(`Queue '${this.xrayQueueName}' asserted successfully`);
    } catch (error) {
      this.logger.error('Failed to setup queues:', error);
      throw error;
    }
  }

  async consumeXrayQueue(
    onMessage: (message: any) => Promise<void>,
  ): Promise<void> {
    try {
      await this.ready;
      await this.channel.consume(
        this.xrayQueueName,
        (msg) => {
          void (async () => {
            if (msg) {
              try {
                const content = JSON.parse(msg.content.toString());
                this.logger.debug(
                  `Received message from ${this.xrayQueueName}`,
                );

                await onMessage(content);

                this.channel.ack(msg);
                this.logger.debug('Message processed and acknowledged');
              } catch (error) {
                this.logger.error('Error processing message:', error);

                const retryCount =
                  (msg.properties.headers?.['x-retry-count'] || 0) + 1;
                const maxRetries = 3;

                if (retryCount < maxRetries) {
                  setTimeout(() => {
                    this.channel.sendToQueue(this.xrayQueueName, msg.content, {
                      ...msg.properties,
                      headers: {
                        ...msg.properties.headers,
                        'x-retry-count': retryCount,
                      },
                    });
                    this.channel.ack(msg);
                  }, 5000 * retryCount);

                  this.logger.warn(
                    `Retrying message (attempt ${retryCount}/${maxRetries})`,
                  );
                } else {
                  this.logger.error(
                    `Max retries reached for message, discarding`,
                  );
                  this.channel.nack(msg, false, false);
                }
              }
            }
          })();
        },
        { noAck: false },
      );

      this.logger.log(`Started consuming from queue: ${this.xrayQueueName}`);
    } catch (error) {
      this.logger.error('Failed to setup consumer:', error);
      throw error;
    }
  }

  async getQueueInfo(): Promise<any> {
    try {
      return await this.channel.checkQueue(this.xrayQueueName);
    } catch (error) {
      this.logger.error('Failed to get queue info:', error);
    }
  }
  private async disconnect() {
    try {
      if (this.channel) {
        await this.channel.close();
      }
      if (this.connection) {
        await this.connection.close();
      }
      this.logger.log('Disconnected from RabbitMQ');
    } catch (error) {
      this.logger.error('Error disconnecting from RabbitMQ:', error);
    }
  }

  getQueueName(): string {
    return this.xrayQueueName;
  }
}
