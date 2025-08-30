// API Gateway - Main entry point for all microservices
// This file structure shows how the backend would be organized

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { createProxyMiddleware } from 'http-proxy-middleware';
import { authenticateToken } from './middleware/auth';
import { rateLimiter } from './middleware/rateLimit';
import { errorHandler } from './middleware/errorHandler';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(helmet());
app.use(cors());
app.use(morgan('combined'));
app.use(express.json({ limit: '10mb' }));
app.use(rateLimiter);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Authentication routes (public)
app.use('/api/auth', createProxyMiddleware({
  target: process.env.USER_SERVICE_URL || 'http://localhost:3002',
  changeOrigin: true,
  pathRewrite: { '^/api/auth': '/auth' }
}));

// Protected routes - require authentication
app.use('/api/users', authenticateToken, createProxyMiddleware({
  target: process.env.USER_SERVICE_URL || 'http://localhost:3002',
  changeOrigin: true,
  pathRewrite: { '^/api/users': '/users' }
}));

app.use('/api/transactions', authenticateToken, createProxyMiddleware({
  target: process.env.TRANSACTION_SERVICE_URL || 'http://localhost:3003',
  changeOrigin: true,
  pathRewrite: { '^/api/transactions': '/transactions' }
}));

app.use('/api/categories', authenticateToken, createProxyMiddleware({
  target: process.env.TRANSACTION_SERVICE_URL || 'http://localhost:3003',
  changeOrigin: true,
  pathRewrite: { '^/api/categories': '/categories' }
}));

app.use('/api/budgets', authenticateToken, createProxyMiddleware({
  target: process.env.TRANSACTION_SERVICE_URL || 'http://localhost:3003',
  changeOrigin: true,
  pathRewrite: { '^/api/budgets': '/budgets' }
}));

app.use('/api/analytics', authenticateToken, createProxyMiddleware({
  target: process.env.AI_ANALYTICS_SERVICE_URL || 'http://localhost:8002',
  changeOrigin: true,
  pathRewrite: { '^/api/analytics': '/analytics' }
}));

app.use('/api/insights', authenticateToken, createProxyMiddleware({
  target: process.env.AI_ANALYTICS_SERVICE_URL || 'http://localhost:8002',
  changeOrigin: true,
  pathRewrite: { '^/api/insights': '/insights' }
}));

app.use('/api/notifications', authenticateToken, createProxyMiddleware({
  target: process.env.NOTIFICATION_SERVICE_URL || 'http://localhost:3004',
  changeOrigin: true,
  pathRewrite: { '^/api/notifications': '/notifications' }
}));

app.use('/api/files', authenticateToken, createProxyMiddleware({
  target: process.env.FILE_PROCESSOR_SERVICE_URL || 'http://localhost:8003',
  changeOrigin: true,
  pathRewrite: { '^/api/files': '/files' }
}));

// WebSocket proxy for real-time notifications
app.use('/ws', createProxyMiddleware({
  target: process.env.NOTIFICATION_SERVICE_URL || 'http://localhost:3004',
  changeOrigin: true,
  ws: true
}));

// Error handling
app.use(errorHandler);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

app.listen(PORT, () => {
  console.log(`API Gateway running on port ${PORT}`);
});

export default app;

/**
 * Service URLs Configuration:
 * 
 * USER_SERVICE_URL=http://user-service:3002
 * TRANSACTION_SERVICE_URL=http://transaction-service:3003
 * NOTIFICATION_SERVICE_URL=http://notification-service:3004
 * AI_ANALYTICS_SERVICE_URL=http://ai-analytics-service:8002
 * FILE_PROCESSOR_SERVICE_URL=http://file-processor-service:8003
 * 
 * In Kubernetes, these would resolve to service names
 * In Docker Compose, these would be container names
 * In local development, these would be localhost with different ports
 */