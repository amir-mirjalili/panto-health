import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getAppInfo() {
    return {
      name: 'PANTOhealth IoT Data Producer',
      version: '1.0.0',
      description: 'Producer application for simulating IoT x-ray data',
      endpoints: {
        api: '/api',
        swagger: '/api/docs',
      },
    };
  }
}
