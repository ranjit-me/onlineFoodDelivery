package com.fooddelivery.restaurant;

import com.fooddelivery.restaurant.dto.MenuItemRequest;
import com.fooddelivery.restaurant.dto.MenuItemResponse;
import com.fooddelivery.restaurant.dto.RestaurantRequest;
import com.fooddelivery.restaurant.dto.RestaurantResponse;

import java.util.List;

public interface RestaurantService {
    // Restaurant operations
    RestaurantResponse createRestaurant(RestaurantRequest request, Long ownerId);
    RestaurantResponse getRestaurantById(Long id);
    List<RestaurantResponse> getAllActiveRestaurants();
    RestaurantResponse updateRestaurant(Long id, RestaurantRequest request, Long ownerId);
    void deleteRestaurant(Long id, Long ownerId);

    // Menu operations
    MenuItemResponse addMenuItem(Long restaurantId, MenuItemRequest request, Long ownerId);
    MenuItemResponse updateMenuItem(Long itemId, MenuItemRequest request, Long ownerId);
    void deleteMenuItem(Long itemId, Long ownerId);
    List<MenuItemResponse> getRestaurantMenu(Long restaurantId);
}
