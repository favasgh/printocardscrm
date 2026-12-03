import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

import authRouter from './modules/auth/auth.routes.js';
import organizationRouter from './modules/organization/organization.routes.js';
import departmentRouter from './modules/departments/department.routes.js';
import employeeRouter from './modules/employees/employee.routes.js';
import roleRouter from './modules/roles/role.routes.js';
import auditRouter from './modules/audit/audit.routes.js';
import dashboardRouter from './modules/dashboard/dashboard.routes.js';
import leadRouter from './modules/leads/lead.routes.js';
import customerRouter from './modules/customers/customer.routes.js';
import followupRouter from './modules/followups/followup.routes.js';
import taskRouter from './modules/tasks/task.routes.js';
import productRouter from './modules/products/product.routes.js';
import quotationRouter from './modules/quotations/quotation.routes.js';
import orderRouter from './modules/orders/order.routes.js';
import designRouter from './modules/design/design.routes.js';
import productionRouter from './modules/production/production.routes.js';
import qcRouter from './modules/qc/qc.routes.js';
import dispatchRouter from './modules/dispatch/dispatch.routes.js';
import accountsRouter from './modules/accounts/accounts.routes.js';
import purchaseRouter from './modules/purchase/purchase.routes.js';
import campaignRouter from './modules/campaigns/campaign.routes.js';
import whatsappRouter from './modules/whatsapp/whatsapp.routes.js';
import supportRouter from './modules/support/support.routes.js';
import workflowRouter from './modules/workflows/workflow.routes.js';
import hrRouter from './modules/hr/hr.routes.js';
import reportsRouter from './modules/reports/reports.routes.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';
import { getAllowedOrigins } from './config/cors.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Trust Nginx / VPS reverse proxy headers (X-Forwarded-For, X-Forwarded-Proto)
app.set('trust proxy', 1);

// Security HTTP headers (CSP disabled here so Vite SPA assets, Google Fonts, and blob exports work when served by Express)
app.use(helmet({
  crossOriginResourcePolicy: false,
  contentSecurityPolicy: false,
}));

// CORS
app.use(cors({
  origin: getAllowedOrigins(),
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));

// Request body parsers
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// Logger
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Rate Limiter for Authentication
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // max 100 requests per 15 min
  message: { success: false, message: 'Too many login attempts. Please try again after 15 minutes.' }
});

// Static uploads directory
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'online',
    system: 'PRINTO ERP-CRM Engine',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
});

// App Module API Routes
app.use('/api/auth', authLimiter, authRouter);
app.use('/api/organization', organizationRouter);
app.use('/api/departments', departmentRouter);
app.use('/api/employees', employeeRouter);
app.use('/api/roles', roleRouter);
app.use('/api/audit', auditRouter);
app.use('/api/dashboard', dashboardRouter);
app.use('/api/leads', leadRouter);
app.use('/api/customers', customerRouter);
app.use('/api/followups', followupRouter);
app.use('/api/tasks', taskRouter);
app.use('/api/products', productRouter);
app.use('/api/quotations', quotationRouter);
app.use('/api/orders', orderRouter);
app.use('/api/design', designRouter);
app.use('/api/production', productionRouter);
app.use('/api/qc', qcRouter);
app.use('/api/dispatch', dispatchRouter);
app.use('/api/accounts', accountsRouter);
app.use('/api/purchase', purchaseRouter);
app.use('/api/campaigns', campaignRouter);
app.use('/api/whatsapp', whatsappRouter);
app.use('/api/support', supportRouter);
app.use('/api/workflows', workflowRouter);
app.use('/api/hr', hrRouter);
app.use('/api/reports', reportsRouter);

// Serve built React frontend in unified single-service deployments (e.g., Render)
const frontendDistPath = path.resolve(__dirname, '../../frontend/dist');
const serveFrontend =
  process.env.SERVE_FRONTEND === 'true' ||
  (process.env.NODE_ENV === 'production' && fs.existsSync(path.join(frontendDistPath, 'index.html')));

if (serveFrontend) {
  app.use('/api', notFound);
  app.use(express.static(frontendDistPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/uploads')) return next();
    res.sendFile(path.join(frontendDistPath, 'index.html'));
  });
}

// 404 & Centralized Error Handlers
app.use(notFound);
app.use(errorHandler);

export default app;
