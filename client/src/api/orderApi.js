import axiosInstance from './axiosInstance';

export const placeOrder = (data) => axiosInstance.post('/orders', data);
export const getOrderById = (id) => axiosInstance.get(`/orders/${id}`);
export const getCustomerOrders = (customerId) => axiosInstance.get(`/orders/customer/${customerId}`);
export const getRestaurantOrders = (restaurantId) => axiosInstance.get(`/orders/restaurant/${restaurantId}`);
export const updateOrderStatus = (id, status) => axiosInstance.put(`/orders/${id}/status`, { status });
export const cancelOrder = (id) => axiosInstance.put(`/orders/${id}/cancel`);
