# PANTOhealth IoT Data Management System

[![Node.js](https://img.shields.io/badge/Node.js-18+-green.svg)](https://nodejs.org/)
[![NestJS](https://img.shields.io/badge/NestJS-10+-red.svg)](https://nestjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-7.0-green.svg)](https://www.mongodb.com/)
[![RabbitMQ](https://img.shields.io/badge/RabbitMQ-3.12-orange.svg)](https://www.rabbitmq.com/)
[![Docker](https://img.shields.io/badge/Docker-Ready-blue.svg)](https://www.docker.com/)

A comprehensive IoT Data Management System built with NestJS that processes x-ray data from IoT devices using RabbitMQ, stores processed information in MongoDB, and provides RESTful API endpoints for data retrieval and analysis.

## 🏗️ Architecture Overview

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   IoT Devices   │    │    Producer     │    │   RabbitMQ      │
│   (Simulated)   │───▶│   Application   │───▶│     Queue       │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                                                        │
                                                        ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│    REST API     │◀───│    Consumer     │◀───│   X-ray Data    │
│   (Swagger)     │    │   Application   │    │   Processing    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                                │                        │
                                ▼                        ▼
                       ┌─────────────────┐    ┌─────────────────┐
                       │    MongoDB      │    │   Analytics &   │
                       │   Database      │    │   Statistics    │
                       └─────────────────┘    └─────────────────┘
```

## 📋 Prerequisites

- **Node.js** 18+ 
- **Docker** & **Docker Compose**
- **MongoDB** 7.0+
- **RabbitMQ** 3.12+

## 🚀 Quick Start

### Option 1: Docker Compose (Recommended)

```bash
# Clone the repository
git clone <repository-url>
cd pantohealth-iot

# Start all services with Docker Compose
docker-compose up -d

# Check service status
docker-compose ps
```

**Services will be available at:**
- Consumer API: http://localhost:3000
- Producer API: http://localhost:3001
- Consumer Swagger: http://localhost:3000/api/docs
- Producer Swagger: http://localhost:3001/api/docs
- RabbitMQ Management: http://localhost:15672 (admin/admin123)
- MongoDB: localhost:27017

### Option 2: Manual Setup

```bash
# Start MongoDB and RabbitMQ
docker run -d --name mongodb -p 27017:27017 mongo:7.0
docker run -d --name rabbitmq -p 5672:5672 -p 15672:15672 rabbitmq:3.12-management

# Install and run Consumer
cd apps/consumer
npm install
cp .env.example .env  # Configure environment variables
npm run start:dev

# Install and run Producer (in new terminal)
cd apps/producer
npm install
cp .env.example .env  # Configure environment variables
npm run start:dev
```

## ⚙️ Configuration

### Environment Variables

**Consumer (.env)**
```env
NODE_ENV=development
PORT=3000
MONGODB_URI=mongodb://localhost:27017/pantohealth
RABBITMQ_URL=amqp://localhost:5672
XRAY_QUEUE_NAME=xray_data_queue
CORS_ORIGIN=*
```

**Producer (.env)**
```env
NODE_ENV=development
PORT=3001
RABBITMQ_URL=amqp://localhost:5672
XRAY_QUEUE_NAME=xray_data_queue
PRODUCER_INTERVAL=5000  # Interval in milliseconds
```

## 📡 API Endpoints

### Consumer API (Port 3000)

#### Signals Management
```http
GET    /api/signals              # Get all signals with filtering
POST   /api/signals              # Create signal manually
GET    /api/signals/:id          # Get signal by ID
PATCH  /api/signals/:id          # Update signal
DELETE /api/signals/:id          # Delete signal
```

#### Device Operations
```http
GET    /api/signals/device/:deviceId       # Get all signals for device
GET    /api/signals/device/:deviceId/stats # Get device statistics
```

#### Statistics
```http
GET    /api/signals/stats         # Get overall system statistics
```

#### Health Checks
```http
GET    /api/health               # Complete health check
GET    /api/health/database      # Database health check
GET    /api/health/rabbitmq      # RabbitMQ health check
```

### Producer API (Port 3001)

#### Data Production
```http
POST   /api/producer/send-sample                    # Send sample x-ray data
POST   /api/producer/send-random                    # Send random x-ray data
POST   /api/producer/send-custom/:deviceId          # Send custom data for device
GET    /api/producer/stats                          # Get producer statistics
```

## 📊 Data Format

### X-ray Data Structure
```json
{
  "66bb584d4ae73e488c30a072": {
    "data": [
      [
        762,  // time offset
        [
          51.339764,              // x-coordinate
          12.339223833333334,     // y-coordinate  
          1.2038000000000002      // speed
        ]
      ]
    ],
    "time": 1735683480000  // timestamp
  }
}
```

### Processed Signal Document
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "deviceId": "66bb584d4ae73e488c30a072",
  "time": 1735683480000,
  "dataLength": 5,
  "dataVolume": 1024,
  "averageSpeed": 2.150432,
  "totalDistance": 0.001247,
  "duration": 4002,
  "maxSpeed": 3.353496,
  "minSpeed": 1.2038,
  "startCoordinate": { "x": 51.339764, "y": 12.339223833333334 },
  "endCoordinate": { "x": 51.339808166666666, "y": 12.339164833333333 },
  "processingStatus": "processed",
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

## 🔍 Filtering & Pagination

The API supports advanced filtering and pagination:

```http
GET /api/signals?deviceId=66bb584d4ae73e488c30a072&page=1&limit=10&sortBy=time&sortOrder=desc
```

**Filter Parameters:**
- `deviceId` - Filter by device ID
- `processingStatus` - Filter by status (processed, failed, pending)
- `startTime` / `endTime` - Time range filtering
- `minDataLength` / `maxDataLength` - Data length range
- `minSpeed` / `maxSpeed` - Speed range
- `page` / `limit` - Pagination
- `sortBy` / `sortOrder` - Sorting

## 🧪 Testing

### Unit Tests
```bash
# Consumer tests
cd apps/consumer
npm run test
npm run test:cov  # With coverage

# Producer tests  
cd apps/producer
npm run test
npm run test:cov  # With coverage
```


### Test Coverage
The test suite covers:
- ✅ SignalsService data processing logic
- ✅ XrayConsumerService message validation
- ✅ ProducerService data generation

## 📈 Monitoring & Health Checks

### Health Check Endpoints
- `/api/health` - Overall system health
- `/api/health/database` - MongoDB connection status
- `/api/health/rabbitmq` - RabbitMQ connection status

### Statistics Endpoints
- `/api/signals/stats` - System-wide statistics
- `/api/signals/device/:deviceId/stats` - Device-specific stats
- `/api/producer/stats` - Producer statistics

### Docker Health Checks
Both applications include Docker health checks that verify:
- Application startup
- Database connectivity
- RabbitMQ connectivity

## 🐳 Docker Configuration

### Individual Containers
```bash
# Build consumer
docker build -t pantohealth-consumer ./apps/consumer

# Build producer  
docker build -t pantohealth-producer ./apps/producer

# Run with custom network
docker network create pantohealth-network
docker run --network pantohealth-network -p 3000:3000 pantohealth-consumer
```

## 🔧 Development

### Project Structure
```
pantohealth-iot/
├── apps/
│   ├── consumer/           # Main consumer application
│   │   ├── src/
│   │   │   ├── signals/    # Signal management module
│   │   │   ├── rabbitmq/   # RabbitMQ integration
│   │   │   ├── health/     # Health check module
│   │   │   └── config/     # Configuration files
│   │   └── test/           # Tests
│   └── producer/           # Producer application
│       ├── src/
│       │   ├── producer/   # Producer module
│       │   └── data/       # Sample data
│       └── test/           # Tests
├── docker-compose.yml      # Development setup
├── docker-compose.prod.yml # Production setup
└── README.md
```

### Code Quality
```bash
# Linting
npm run lint

# Formatting
npm run format

# Type checking
npm run build
```# pants-health
