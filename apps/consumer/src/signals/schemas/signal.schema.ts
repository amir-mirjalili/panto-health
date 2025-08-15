import { Signal } from '../interfaces/signal';
import { Schema } from 'mongoose';

export const SignalSchema = new Schema<Signal>({
  deviceId: { type: String, required: true },
  time: { type: Number, required: true },
  dataLength: { type: Number, required: true },
  dataVolume: { type: Number, required: true },
  averageSpeed: Number,
  totalDistance: Number,
  startCoordinate: { x: Number, y: Number },
  endCoordinate: { x: Number, y: Number },
  duration: Number,
  maxSpeed: Number,
  minSpeed: Number,
  rawData: Schema.Types.Mixed,
  processingStatus: { type: String, enum: ['processed', 'failed', 'pending'] },
  errorMessage: String,
});

SignalSchema.index({ deviceId: 1, time: -1 });
SignalSchema.index({ createdAt: -1 });
SignalSchema.index({ processingStatus: 1 });
