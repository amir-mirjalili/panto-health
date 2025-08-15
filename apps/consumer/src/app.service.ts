import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getAppInfo() {
    return {
      name: 'PANTOhealth IoT Data Management System',
      version: '1.0.0',
      description: 'Consumer application for processing IoT x-ray data',
      endpoints: {
        api: '/api',
        swagger: '/api/docs',
        health: '/health',
      },
    };
  }
}
