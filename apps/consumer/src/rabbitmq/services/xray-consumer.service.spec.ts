import { Test, TestingModule } from '@nestjs/testing';
import { XrayConsumerService } from './xray-consumer.service';
import { RabbitMQService } from './rabbitmq.service';
import { SignalsService } from '../../signals/signals.service';

const mockRabbitMQService = {
  consumeXrayQueue: jest.fn(),
  getQueueInfo: jest.fn(),
  getQueueName: jest.fn().mockReturnValue('test_queue'),
};

const mockSignalsService = {
  processXrayData: jest.fn(),
};

describe('XrayConsumerService', () => {
  let service: XrayConsumerService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        XrayConsumerService,
        {
          provide: RabbitMQService,
          useValue: mockRabbitMQService,
        },
        {
          provide: SignalsService,
          useValue: mockSignalsService,
        },
      ],
    }).compile();

    service = module.get<XrayConsumerService>(XrayConsumerService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getConsumerStats', () => {
    it('should return consumer statistics', async () => {
      const mockQueueInfo = {
        messageCount: 5,
        consumerCount: 1,
      };

      mockRabbitMQService.getQueueInfo.mockResolvedValue(mockQueueInfo);

      const stats = await service.getConsumerStats();

      expect(stats).toHaveProperty('queueName');
      expect(stats).toHaveProperty('messageCount');
      expect(stats).toHaveProperty('consumerCount');
      expect(stats.isConsuming).toBe(true);
    });
  });
});
