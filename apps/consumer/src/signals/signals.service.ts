import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateSignalDto, FilterSignalDto, UpdateSignalDto } from './dto/';
import { XrayMessage } from './interfaces/xray-message';
import { XrayDataPoint } from './interfaces/xray-data-point';
import { PaginatedResult } from './interfaces/paginated-result';
import { SignalFilterType } from './types/filter.signal.type';
import { Signal } from './interfaces/signal';

@Injectable()
export class SignalsService {
  private readonly logger = new Logger(SignalsService.name);

  constructor(
    @InjectModel('Signal') private readonly signalModel: Model<Signal>,
  ) {}

  async processXrayData(xrayMessage: XrayMessage): Promise<Signal> {
    try {
      const deviceId = Object.keys(xrayMessage)[0];
      const xrayData = xrayMessage[deviceId];

      this.logger.log(`Processing x-ray data for device: ${deviceId}`);

      const dataVolume = this.calculateDataVolume(xrayMessage);

      const dataPoints = xrayData.data.map(([time, [x, y, speed]]) => ({
        time,
        coordinates: [x, y, speed] as [number, number, number],
      }));

      const analytics = this.extractAnalytics(dataPoints);

      const signalData: CreateSignalDto = {
        deviceId,
        time: xrayData.time,
        dataLength: xrayData.data.length,
        dataVolume,
        ...analytics,
        rawData: xrayData,
        processingStatus: 'processed',
      };

      return await this.createSignal(signalData);
    } catch (error) {
      this.logger.error('Error processing x-ray data', error);

      const deviceId = Object.keys(xrayMessage)[0];
      const xrayData = xrayMessage[deviceId];

      const errorSignal: CreateSignalDto = {
        deviceId,
        time: xrayData?.time || Date.now(),
        dataLength: xrayData?.data?.length || 0,
        dataVolume: this.calculateDataVolume(xrayMessage),
        processingStatus: 'failed',
        errorMessage: error.message,
        rawData: xrayData,
      };

      return await this.createSignal(errorSignal);
    }
  }

  private extractAnalytics(dataPoints: XrayDataPoint[]) {
    if (dataPoints.length === 0) {
      return {
        averageSpeed: 0,
        totalDistance: 0,
        duration: 0,
        maxSpeed: 0,
        minSpeed: 0,
      };
    }

    const speeds = dataPoints.map((point) => point.coordinates[2]);
    const averageSpeed =
      speeds.reduce((sum, speed) => sum + speed, 0) / speeds.length;
    const maxSpeed = Math.max(...speeds);
    const minSpeed = Math.min(...speeds);

    let totalDistance = 0;
    for (let i = 1; i < dataPoints.length; i++) {
      const prev = dataPoints[i - 1];
      const curr = dataPoints[i];
      totalDistance += this.calculateDistance(
        prev.coordinates[0],
        prev.coordinates[1],
        curr.coordinates[0],
        curr.coordinates[1],
      );
    }

    const startTime = dataPoints[0].time;
    const endTime = dataPoints[dataPoints.length - 1].time;
    const duration = endTime - startTime;

    const startCoordinate = {
      x: dataPoints[0].coordinates[0],
      y: dataPoints[0].coordinates[1],
    };
    const endCoordinate = {
      x: dataPoints[dataPoints.length - 1].coordinates[0],
      y: dataPoints[dataPoints.length - 1].coordinates[1],
    };

    return {
      averageSpeed: Number(averageSpeed.toFixed(6)),
      totalDistance: Number(totalDistance.toFixed(6)),
      duration,
      maxSpeed: Number(maxSpeed.toFixed(6)),
      minSpeed: Number(minSpeed.toFixed(6)),
      startCoordinate,
      endCoordinate,
    };
  }

  private calculateDistance(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number,
  ): number {
    const R = 6371; // Earth's radius in kilometers
    const dLat = this.toRad(lat2 - lat1);
    const dLon = this.toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRad(lat1)) *
        Math.cos(this.toRad(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private toRad(degrees: number): number {
    return degrees * (Math.PI / 180);
  }

  private calculateDataVolume(data: any): number {
    // Approximate size calculation
    return Buffer.byteLength(JSON.stringify(data), 'utf8');
  }

  async createSignal(createSignalDto: CreateSignalDto): Promise<Signal> {
    try {
      const signal = new this.signalModel(createSignalDto);
      const savedSignal = await signal.save();

      this.logger.log(
        `Signal created successfully: ${String(savedSignal._id)}`,
      );
      return savedSignal;
    } catch (error) {
      this.logger.error('Error creating signal', error);
      throw error;
    }
  }

  async findAllWithFilter(
    filterDto: FilterSignalDto,
  ): Promise<PaginatedResult<Signal>> {
    const {
      deviceId,
      processingStatus,
      page = 1,
      limit = 10,
      sortBy = 'time',
      sortOrder = 'desc',
    } = filterDto;

    const filter = {} as SignalFilterType;

    if (deviceId) {
      filter.deviceId = deviceId;
    }

    if (processingStatus) {
      filter.processingStatus = processingStatus;
    }

    // Calculate pagination
    const skip = (page - 1) * limit;
    const sortDirection = sortOrder === 'asc' ? 1 : -1;

    // Execute queries
    const [data, total] = await Promise.all([
      this.signalModel
        .find(filter)
        .sort({ [sortBy]: sortDirection })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.signalModel.countDocuments(filter).exec(),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
    };
  }

  async findOne(id: string): Promise<Signal> {
    const signal = await this.signalModel.findById(id).exec();
    if (!signal) {
      throw new NotFoundException(`Signal with ID ${id} not found`);
    }
    return signal;
  }

  async findByDeviceId(deviceId: string): Promise<Signal[]> {
    return this.signalModel.find({ deviceId }).sort({ time: -1 }).exec();
  }

  async update(id: string, updateSignalDto: UpdateSignalDto): Promise<Signal> {
    const signal = await this.signalModel
      .findByIdAndUpdate(id, updateSignalDto, { new: true })
      .exec();

    if (!signal) {
      throw new NotFoundException(`Signal with ID ${id} not found`);
    }

    return signal;
  }

  async remove(id: string): Promise<void> {
    const result = await this.signalModel.findByIdAndDelete(id).exec();
    if (!result) {
      throw new NotFoundException(`Signal with ID ${id} not found`);
    }
  }

  async getStatsByDevice(deviceId: string) {
    const stats = await this.signalModel.aggregate([
      { $match: { deviceId } },
      {
        $group: {
          _id: '$deviceId',
          totalSignals: { $sum: 1 },
          avgDataLength: { $avg: '$dataLength' },
          avgSpeed: { $avg: '$averageSpeed' },
          totalDistance: { $sum: '$totalDistance' },
          maxSpeed: { $max: '$maxSpeed' },
          minSpeed: { $min: '$minSpeed' },
          lastSignalTime: { $max: '$time' },
        },
      },
    ]);

    return stats[0] || null;
  }

  async getOverallStats() {
    const stats = await this.signalModel.aggregate([
      {
        $group: {
          _id: null,
          totalSignals: { $sum: 1 },
          totalDevices: { $addToSet: '$deviceId' },
          avgDataLength: { $avg: '$dataLength' },
          totalDataVolume: { $sum: '$dataVolume' },
          avgSpeed: { $avg: '$averageSpeed' },
          processingStatusCounts: {
            $push: '$processingStatus',
          },
        },
      },
      {
        $addFields: {
          totalDevices: { $size: '$totalDevices' },
        },
      },
    ]);

    if (stats.length > 0) {
      const result = stats[0];
      // Count processing statuses
      const statusCounts = result.processingStatusCounts.reduce(
        (acc, status) => {
          acc[status] = (acc[status] || 0) + 1;
          return acc;
        },
        {},
      );

      result.processingStatusCounts = statusCounts;
      return result;
    }

    return {
      totalSignals: 0,
      totalDevices: 0,
      avgDataLength: 0,
      totalDataVolume: 0,
      avgSpeed: 0,
      processingStatusCounts: {},
    };
  }
}
