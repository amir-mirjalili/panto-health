import { Signal } from '../interfaces/signal';

export type SignalFilterType = Omit<
  Signal,
  '_id time dataLength dataVolume averageSpeed totalDistance startCoordinate endCoordinate duration rawData errorMessage time'
> & {
  minDataLength: number;
  maxDataLength?: number;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: string;
};
