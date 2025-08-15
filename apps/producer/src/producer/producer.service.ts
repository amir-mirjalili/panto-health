import {
  Injectable,
  Logger,
  OnModuleInit,
  OnModuleDestroy,
} from '@nestjs/common';

import * as amqp from 'amqplib';

import { sampleXrayData, generateRandomXrayData } from '../data/sample-data';

@Injectable()
export class ProducerService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(ProducerService.name);
  private connection: amqp.ChannelModel;
  private channel: amqp.Channel;
  private intervalId: NodeJS.Timeout;

  private readonly rabbitmqUrl =
    process.env.RABBITMQ_URL || 'amqp://localhost:5672';
  private readonly xrayQueueName =
    process.env.XRAY_QUEUE_NAME || 'xray_data_queue';
  private readonly producerInterval = parseInt(
    process.env.PRODUCER_INTERVAL || '5000',
  );

  async onModuleInit() {
    await this.connect();
    await this.setupQueue();
    this.startProducing();
  }

  async onModuleDestroy() {
    this.stopProducing();
    await this.disconnect();
  }

  private async connect() {
    try {
      this.connection = await amqp.connect(this.rabbitmqUrl, { heartbeat: 60 });
      this.channel = await this.connection.createChannel();

      this.connection.on('error', (error) => {
        this.logger.error('RabbitMQ connection error:', error);
      });

      this.connection.on('close', () => {
        this.logger.warn(
          'RabbitMQ connection closed, attempting to reconnect...',
        );
        setTimeout(() => void this.reconnect(), 5000);
      });

      this.logger.log('Producer connected to RabbitMQ successfully');
    } catch (error) {
      this.logger.error('Failed to connect to RabbitMQ:', error);
      throw error;
    }
  }

  private async reconnect() {
    try {
      await this.connect();
      await this.setupQueue();
      this.logger.log('Producer reconnected to RabbitMQ');
    } catch (error) {
      this.logger.error('Failed to reconnect to RabbitMQ:', error);
      setTimeout(() => void this.reconnect(), 5000);
    }
  }

  private async setupQueue() {
    try {
      await this.channel.assertQueue(this.xrayQueueName, {
        durable: true,
        arguments: {
          'x-message-ttl': 300000, // 5 minutes TTL
        },
      });

      this.logger.log(
        `Producer queue '${this.xrayQueueName}' asserted successfully`,
      );
    } catch (error) {
      this.logger.error('Failed to setup producer queue:', error);
      throw error;
    }
  }

  private startProducing() {
    this.logger.log(
      `Starting to produce X-ray data every ${this.producerInterval}ms`,
    );

    // Send sample data immediately
    this.sendSampleData();

    // Set up interval for continuous production
    this.intervalId = setInterval(() => {
      void this.sendRandomData();
    }, this.producerInterval);
  }

  private stopProducing() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.logger.log('Stopped producing X-ray data');
    }
  }

  sendSampleData(): boolean {
    try {
      const success = this.publishXrayData(sampleXrayData);
      if (success) {
        this.logger.log('Sample X-ray data sent successfully');
      } else {
        this.logger.error('Failed to send sample X-ray data');
      }
      return success;
    } catch (error) {
      this.logger.error('Error sending sample data:', error);
      return false;
    }
  }

  sendRandomData(): boolean {
    try {
      const randomData = generateRandomXrayData();
      const success = this.publishXrayData(randomData);

      if (success) {
        const deviceId = Object.keys(randomData)[0];
        const dataLength = randomData[deviceId].data.length;
        this.logger.log(
          `Random X-ray data sent - Device: ${deviceId}, Data points: ${dataLength}`,
        );
      } else {
        this.logger.error('Failed to send random X-ray data');
      }
      return success;
    } catch (error) {
      this.logger.error('Error sending random data:', error);
      return false;
    }
  }

  sendCustomData(deviceId: string, dataPointCount: number = 10): boolean {
    try {
      const customData = generateRandomXrayData(deviceId);
      // Adjust data point count
      const device = Object.keys(customData)[0];
      const currentData = customData[device].data;

      if (dataPointCount > currentData.length) {
        // Add more data points
        const lastPoint = currentData[currentData.length - 1];
        let lastTime = lastPoint[0];
        let [lastLat, lastLng, lastSpeed] = lastPoint[1];

        for (let i = currentData.length; i < dataPointCount; i++) {
          lastTime += Math.random() * 2000 + 500;
          lastLat += (Math.random() - 0.5) * 0.0001;
          lastLng += (Math.random() - 0.5) * 0.0001;
          lastSpeed = Math.random() * 4.5 + 0.5;

          currentData.push([
            Math.floor(lastTime),
            [
              parseFloat(lastLat.toFixed(9)),
              parseFloat(lastLng.toFixed(9)),
              parseFloat(lastSpeed.toFixed(6)),
            ],
          ]);
        }
      } else if (dataPointCount < currentData.length) {
        // Reduce data points
        customData[device].data = currentData.slice(0, dataPointCount);
      }

      const success = this.publishXrayData(customData);
      if (success) {
        this.logger.log(
          `Custom X-ray data sent - Device: ${deviceId}, Data points: ${dataPointCount}`,
        );
      }
      return success;
    } catch (error) {
      this.logger.error('Error sending custom data:', error);
      return false;
    }
  }

  private publishXrayData(data: any): boolean {
    try {
      const message = Buffer.from(JSON.stringify(data));
      const messageId = `xray-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
      return this.channel.sendToQueue(this.xrayQueueName, message, {
        persistent: true,
        timestamp: Date.now(),
        messageId,
        headers: {
          'content-type': 'application/json',
          'producer-version': '1.0.0',
        },
      });
    } catch (error) {
      this.logger.error('Failed to publish X-ray data:', error);
      return false;
    }
  }

  async getProducerStats() {
    try {
      const queueInfo = await this.channel.checkQueue(this.xrayQueueName);
      return {
        queueName: this.xrayQueueName,
        messageCount: queueInfo.messageCount,
        consumerCount: queueInfo.consumerCount,
        isProducing: !!this.intervalId,
        interval: this.producerInterval,
      };
    } catch (error) {
      this.logger.error('Failed to get producer stats:', error);
      return {
        queueName: this.xrayQueueName,
        isProducing: false,
        error: error.message,
      };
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
      this.logger.log('Producer disconnected from RabbitMQ');
    } catch (error) {
      this.logger.error('Error disconnecting producer:', error);
    }
  }
}
