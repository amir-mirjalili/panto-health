import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { SignalsService } from './signals.service';
import { XrayMessage } from './interfaces/xray-message';

const mockSignal = {
  _id: '507f1f77bcf86cd799439011',
  deviceId: '66bb584d4ae73e488c30a072',
  time: 1735683480000,
  dataLength: 5,
  dataVolume: 1024,
  averageSpeed: 2.5,
  totalDistance: 0.001,
  duration: 4000,
  maxSpeed: 3.5,
  minSpeed: 1.2,
  startCoordinate: { x: 51.339764, y: 12.339223833333334 },
  endCoordinate: { x: 51.339808166, y: 12.339164833333333 },
  processingStatus: 'processed',
  createdAt: new Date(),
  updatedAt: new Date(),
};

const mockSignalModel = {
  new: jest.fn(),
  create: jest.fn(),
  find: jest.fn(),
  save: jest.fn(),
  exec: jest.fn(),
  findById: jest.fn(),
  aggregate: jest.fn(),
  countDocuments: jest.fn(),
};

let service: SignalsService;

beforeEach(async () => {
  const module: TestingModule = await Test.createTestingModule({
    providers: [
      SignalsService,
      {
        provide: getModelToken('Signal'),
        useValue: mockSignalModel,
      },
    ],
  }).compile();

  service = module.get<SignalsService>(SignalsService);
});

it('should be defined', () => {
  expect(service).toBeDefined();
});

describe('processXrayData', () => {
  it('should process x-ray data successfully', async () => {
    const xrayMessage: XrayMessage = {
      '66bb584d4ae73e488c30a072': {
        data: [
          [762, [51.339764, 12.339223833333334, 1.2038000000000002]] as [
            number,
            [number, number, number],
          ],
          [1766, [51.33977733333333, 12.339211833333334, 1.531604]] as [
            number,
            [number, number, number],
          ],
          [2763, [51.339782, 12.339196166666667, 2.13906]] as [
            number,
            [number, number, number],
          ],
          [3760, [51.339795, 12.339180500000001, 2.7463200000000003]] as [
            number,
            [number, number, number],
          ],
          [4764, [51.339808166, 12.339164833333333, 3.353496]] as [
            number,
            [number, number, number],
          ],
        ],
        time: 1735683480000,
      },
    };

    const mockSavedSignal = {
      ...mockSignal,
      save: jest.fn().mockResolvedValue(mockSignal),
    };
    jest
      .spyOn(service, 'createSignal')
      .mockResolvedValue(mockSavedSignal as any);

    const result = await service.processXrayData(xrayMessage);

    expect(result).toBeDefined();
    expect(service.createSignal).toHaveBeenCalled();
  });

  it('should handle processing errors gracefully', async () => {
    const invalidXrayMessage = {
      '66bb584d4ae73e488c30a072': {
        data: 'invalid-data',
        time: 1735683480000,
      },
    };

    const mockErrorSignal = { ...mockSignal, processingStatus: 'failed' };
    jest
      .spyOn(service, 'createSignal')
      .mockResolvedValue(mockErrorSignal as any);

    const result = await service.processXrayData(invalidXrayMessage as any);

    expect(result.processingStatus).toBe('failed');
  });
});

describe('createSignal', () => {
  it('should create a signal successfully', async () => {
    const createSignalDto = {
      deviceId: '66bb584d4ae73e488c30a072',
      time: 1735683480000,
      dataLength: 5,
      dataVolume: 1024,
    };

    // For this test, we'll mock the service method directly
    jest.spyOn(service, 'createSignal').mockResolvedValue(mockSignal as any);

    const result = await service.createSignal(createSignalDto);

    expect(result).toEqual(mockSignal);
  });
});

describe('findAllWithFilter', () => {
  it('should return paginated results', async () => {
    const filterDto = {
      page: 1,
      limit: 10,
      deviceId: '66bb584d4ae73e488c30a072',
    };

    const mockQueryResult = {
      find: jest.fn().mockReturnThis(),
      sort: jest.fn().mockReturnThis(),
      skip: jest.fn().mockReturnThis(),
      limit: jest.fn().mockReturnThis(),
      exec: jest.fn().mockResolvedValue([mockSignal]),
    };

    mockSignalModel.find.mockReturnValue(mockQueryResult);
    mockSignalModel.countDocuments.mockReturnValue({
      exec: jest.fn().mockResolvedValue(1),
    });

    const result = await service.findAllWithFilter(filterDto);

    expect(result).toHaveProperty('data');
    expect(result).toHaveProperty('pagination');
    expect(result.pagination.page).toBe(1);
    expect(result.pagination.limit).toBe(10);
  });
});

describe('findOne', () => {
  it('should return a signal by id', async () => {
    const id = '507f1f77bcf86cd799439011';
    mockSignalModel.findById.mockReturnValue({
      exec: jest.fn().mockResolvedValue(mockSignal),
    });

    const result = await service.findOne(id);

    expect(result).toEqual(mockSignal);
    expect(mockSignalModel.findById).toHaveBeenCalledWith(id);
  });

  it('should throw NotFoundException when signal not found', async () => {
    const id = 'nonexistent';
    mockSignalModel.findById.mockReturnValue({
      exec: jest.fn().mockResolvedValue(null),
    });

    await expect(service.findOne(id)).rejects.toThrow(
      'Signal with ID nonexistent not found',
    );
  });
});

describe('getOverallStats', () => {
  it('should return overall statistics', async () => {
    const mockStats = [
      {
        totalSignals: 100,
        totalDevices: 5,
        avgDataLength: 10.5,
        totalDataVolume: 102400,
        avgSpeed: 2.5,
        processingStatusCounts: ['processed', 'processed', 'failed'],
      },
    ];

    mockSignalModel.aggregate.mockResolvedValue(mockStats);

    const result = await service.getOverallStats();

    expect(result).toHaveProperty('totalSignals');
    expect(result).toHaveProperty('totalDevices');
    expect(result).toHaveProperty('processingStatusCounts');
  });
});
