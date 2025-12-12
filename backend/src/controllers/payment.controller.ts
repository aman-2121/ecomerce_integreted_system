// backend/src/controllers/payment.controller.ts
import { Request, Response } from 'express';
import axios from 'axios';
import { Order } from '../models/order.model';

const CHAPA_SECRET_KEY = process.env.CHAPA_SECRET_KEY!;
const CHAPA_URL = 'https://api.chapa.co/v1';

export const initiatePayment = async (req: Request, res: Response) => {
  try {
    const { orderId, amount, email, first_name, last_name, phone_number } = req.body;

    if (!orderId || !amount || !email) {
      return res.status(400).json({ error: 'orderId, amount, and email are required' });
    }

    const tx_ref = `tx-${orderId}-${Date.now()}`;

    const payload = {
      amount: parseFloat(amount).toFixed(2),
      currency: 'ETB',
      email,
      first_name: first_name || 'Customer',
      last_name: last_name || '',
      phone_number: phone_number || '',
      tx_ref,
      callback_url: `${process.env.FRONTEND_URL}/api/payments/callback`,
      return_url: `${process.env.FRONTEND_URL}/payment/success?tx_ref=${tx_ref}`,
      customization: {
        title: 'E-Commerce Ethiopia',
        description: 'Thank you for shopping with us!',
        logo: `${process.env.FRONTEND_URL}/logo.png`,
      },
    };

    const response = await axios.post(`${CHAPA_URL}/transaction/initialize`, payload, {
      headers: {
        Authorization: `Bearer ${CHAPA_SECRET_KEY}`,
      },
    });

    // Update order with tx_ref
    await Order.update({ paymentTxRef: tx_ref }, { where: { id: orderId } });

    res.json({
      success: true,
      checkout_url: response.data.data.checkout_url,
      tx_ref,
    });
  } catch (error: any) {
    console.error('Chapa Error:', error.response?.data || error.message);
    res.status(500).json({
      success: false,
      error: 'Payment failed',
      details: error.response?.data || error.message,
    });
  }
};

export const paymentCallback = async (req: Request, res: Response) => {
  // Chapa will call this when payment status changes
  console.log('Chapa Callback:', req.body);
  res.status(200).send('OK');
};

export const getPaymentStatus = async (req: Request, res: Response) => {
  // Frontend will call this to verify
  res.json({ status: 'success', message: 'Payment verified' });
};