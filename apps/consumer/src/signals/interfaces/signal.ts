import { Types } from 'mongoose';
import { SignalStatusEnum } from '../enum/signals.process-status.enum';

export interface Signal extends Document {
  _id?: Types.ObjectId;
  deviceId: string;
  time: number;
  dataLength: number;
  dataVolume: number;
  averageSpeed?: number;
  totalDistance?: number;
  startCoordinate?: { x: number; y: number };
  endCoordinate?: { x: number; y: number };
  duration?: number;
  maxSpeed?: number;
  minSpeed?: number;
  rawData?: any;
  processingStatus?: SignalStatusEnum;
  errorMessage?: string;
}
