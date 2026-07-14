import axiosInstance from './axiosInstance';

export const processPayment = (data) => axiosInstance.post('/payments', data);
export const getPaymentByOrderId = (orderId) => axiosInstance.get(`/payments/order/${orderId}`);
