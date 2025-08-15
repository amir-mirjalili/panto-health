export const getRabbitMQConfig = () => ({
  url: process.env.RABBITMQ_URL || 'amqp://localhost:5672',
  xrayQueue: process.env.XRAY_QUEUE_NAME || 'xray_data_queue',
});
