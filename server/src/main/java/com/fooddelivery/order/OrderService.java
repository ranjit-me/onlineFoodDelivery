package com.fooddelivery.order;

import com.fooddelivery.order.dto.OrderResponse;
import com.fooddelivery.order.dto.PlaceOrderRequest;

import java.util.List;

public interface OrderService {
    OrderResponse placeOrder(PlaceOrderRequest request, Long customerId);
    OrderResponse getOrderById(Long id);
    List<OrderResponse> getOrderHistory(Long customerId);
    List<OrderResponse> getRestaurantOrders(Long restaurantId, Long ownerId);
    OrderResponse updateOrderStatus(Long id, String status, Long userId);
    OrderResponse cancelOrder(Long id, Long userId);
}
