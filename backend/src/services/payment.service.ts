import { Payment, Order } from '../models';

export interface PaymentResult {
  success: boolean;
  transactionId: string;
  amount: number;
  status: string;
  message?: string;
}

export class PaymentService {
  static async processPayment(orderId: number, paymentData: any): Promise<PaymentResult> {
    try {
      const order = await Order.findByPk(orderId);
      if (!order) {
        throw new Error('Order not found');
      }

      // Create payment record
      const payment = await Payment.create({
        orderId,
        amount: order.totalAmount,
        paymentMethod: paymentData.method,
        transactionId: this.generateTransactionId(),
        status: 'pending'
      });

      // Here you would integrate with actual payment gateway
      // For now, we'll simulate a successful payment
      const paymentResult: PaymentResult = {
        success: true,
        transactionId: payment.transactionId,
        amount: payment.amount,
        status: 'completed'
      };

      if (paymentResult.success) {
        await payment.update({ status: 'completed' });
        await order.update({ paymentStatus: 'paid' });
      } else {
        await payment.update({ status: 'failed' });
      }

      return paymentResult;
    } catch (error) {
      console.error('Payment processing error:', error);
      throw error;
    }
  }

  static async refundPayment(transactionId: string): Promise<PaymentResult> {
    try {
      const payment = await Payment.findOne({ where: { transactionId } });
      if (!payment) {
        throw new Error('Payment not found');
      }

      // Simulate refund process
      await payment.update({ status: 'refunded' });
      
      return {
        success: true,
        transactionId: payment.transactionId,
        amount: payment.amount,
        status: 'refunded',
        message: 'Refund processed successfully'
      };
    } catch (error) {
      console.error('Refund processing error:', error);
      throw error;
    }
  }

  private static generateTransactionId(): string {
    return `TXN_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}