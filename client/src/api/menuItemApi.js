import axiosInstance from './axiosInstance';

export const getRestaurantMenu = (restaurantId) => axiosInstance.get(`/restaurants/${restaurantId}/menu`);
export const addMenuItem = (restaurantId, data) => axiosInstance.post(`/restaurants/${restaurantId}/menu`, data);
export const updateMenuItem = (itemId, data) => axiosInstance.put(`/menu-items/${itemId}`, data);
export const deleteMenuItem = (itemId) => axiosInstance.delete(`/menu-items/${itemId}`);
