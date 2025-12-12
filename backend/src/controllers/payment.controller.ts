import { Request, Response } from 'express';
import { Order, Payment } from '../models';
import { initiateTelebirrPayment, verifyTelebirrPayment } from '../services/telebirr.service';

export const initiatePayment = async (req: Request, res: Response): Promise<void> => {
  try {
    const { orderId } = req.body;
    const userId = (req as any).user?.userId;

    // Find order
    const order = await Order.findOne({ where: { id: orderId, userId } });
    if (!order) {
      res.status(404).json({ error: 'Order not found' });
      return;
    }

    if (order.paymentStatus === 'paid') {
      res.status(400).json({ error: 'Order already paid' });
      return;
    }

    // Get user details for payment
    const user = await User.findByPk(userId);

    // Initiate Telebirr payment
    const paymentResult = await initiateTelebirrPayment({
      amount: order.totalAmount,
      orderId: order.id.toString(),
      customerPhone: user?.phone || '',
      customerEmail: (req as any).user?.email
    });

    // Create payment record
    const payment = await Payment.create({
      orderId: order.id,
      amount: order.totalAmount,
      paymentMethod: 'telebirr',
      transactionId: paymentResult.transactionId,
      status: 'pending',
      telebirrResponse: paymentResult
    });

    res.json({
      message: 'Payment initiated successfully',
      paymentUrl: paymentResult.paymentUrl,
      payment
    });
  } catch (error) {
    console.error('Initiate payment error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const paymentCallback = async (req: Request, res: Response): Promise<void> => {
  try {
    const callbackData = req.body;

    // Verify payment with Telebirr
    const verificationResult = await verifyTelebirrPayment(callbackData);

    if (verificationResult.success) {
      // Update payment status
      const payment = await Payment.findOne({
        where: { transactionId: verificationResult.transactionId }
      });

      if (payment) {
        await payment.update({ 
          status: 'completed',
          telebirrResponse: callbackData
        });

        // Update order payment status
        await Order.update(
          { paymentStatus: 'paid' },
          { where: { id: payment.orderId } }
        );
      }

      res.json({ success: true, message: 'Payment verified successfully' });
    } else {
      res.status(400).json({ success: false, error: 'Payment verification failed' });
    }
  } catch (error) {
    console.error('Payment callback error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getPaymentStatus = async (req: Request, res: Response): Promise<void> => {
  try {
    const { orderId } = req.params;

    const payment = await Payment.findOne({
      where: { orderId },
      include: [{ model: Order }]
    });

    if (!payment) {
      res.status(404).json({ error: 'Payment not found' });
      return;
    }

    res.json({ payment });
  } catch (error) {
    console.error('Get payment status error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};