import axiosInstance from './axiosInstance';

export const getAllRestaurants = () => axiosInstance.get('/restaurants');
export const getRestaurantById = (id) => axiosInstance.get(`/restaurants/${id}`);
export const createRestaurant = (data) => axiosInstance.post('/restaurants', data);
export const updateRestaurant = (id, data) => axiosInstance.put(`/restaurants/${id}`, data);
export const deleteRestaurant = (id) => axiosInstance.delete(`/restaurants/${id}`);
