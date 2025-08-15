import { Test, TestingModule } from '@nestjs/testing';
import { ProducerService } from './producer.service';

// Mock amqplib
jest.mock('amqplib', () => ({
  connect: jest.fn(),
}));

const mockChannel = {
  assertQueue: jest.fn(),
  sendToQueue: jest.fn(),
  checkQueue: jest.fn(),
  close: jest.fn(),
};

const mockConnection = {
  createChannel: jest.fn().mockResolvedValue(mockChannel),
  on: jest.fn(),
  close: jest.fn(),
};

describe('ProducerService', () => {
  let service: ProducerService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ProducerService],
    }).compile();

    service = module.get<ProducerService>(ProducerService);

    // Mock amqplib connection
    const amqplib = require('amqplib');
    amqplib.connect.mockResolvedValue(mockConnection);

    // Initialize the service (sets this.channel)
    await service.onModuleInit();
  });

  afterEach(() => {
    jest.clearAllMocks();
    if (service['intervalId']) {
      clearInterval(service['intervalId']);
    }
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('sendSampleData', () => {
    it('should send sample data successfully', () => {
      mockChannel.sendToQueue.mockReturnValue(true);

      const result = service.sendSampleData();

      expect(result).toBe(true);
      expect(mockChannel.sendToQueue).toHaveBeenCalled();
    });

    it('should handle send failure', () => {
      mockChannel.sendToQueue.mockReturnValue(false);

      const result = service.sendSampleData();

      expect(result).toBe(false);
    });
  });

  describe('sendRandomData', () => {
    it('should send random data successfully', () => {
      mockChannel.sendToQueue.mockReturnValue(true);

      const result = service.sendRandomData();

      expect(result).toBe(true);
      expect(mockChannel.sendToQueue).toHaveBeenCalled();
    });
  });
});
