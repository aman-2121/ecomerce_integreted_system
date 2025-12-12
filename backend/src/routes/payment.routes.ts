// backend/src/routes/payment.routes.ts
import { Router } from 'express';
import {
  initiatePayment,
  paymentCallback,
  getPaymentStatus
} from '../controllers/payment.controller';
import { authMiddleware } from '../middleware/auth';

const router = Router();

router.post('/initiate', authMiddleware, initiatePayment);
router.post('/callback', paymentCallback);
router.post('/chapa-webhook', paymentCallback); // Chapa webhook endpoint
router.get('/status/:orderId', authMiddleware, getPaymentStatus);

export default router;
