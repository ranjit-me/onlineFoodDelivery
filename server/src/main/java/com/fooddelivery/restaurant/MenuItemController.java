package com.fooddelivery.restaurant;

import com.fooddelivery.common.response.ApiResponse;
import com.fooddelivery.restaurant.dto.MenuItemRequest;
import com.fooddelivery.restaurant.dto.MenuItemResponse;
import com.fooddelivery.user.UserRepository;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class MenuItemController {

    @Autowired
    private RestaurantService restaurantService;

    @Autowired
    private UserRepository userRepository;
    
    private Long getCurrentUserId() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email).orElseThrow().getId();
    }

    @GetMapping("/restaurants/{id}/menu")
    public ResponseEntity<ApiResponse<List<MenuItemResponse>>> getRestaurantMenu(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.<List<MenuItemResponse>>builder()
                .success(true)
                .message("Menu items retrieved successfully")
                .data(restaurantService.getRestaurantMenu(id))
                .build());
    }

    @PostMapping("/restaurants/{id}/menu")
    @PreAuthorize("hasRole('ROLE_RESTAURANT_OWNER') or hasRole('ROLE_ADMIN')")
    public ResponseEntity<ApiResponse<MenuItemResponse>> addMenuItem(@PathVariable Long id, @Valid @RequestBody MenuItemRequest request) {
        MenuItemResponse response = restaurantService.addMenuItem(id, request, getCurrentUserId());
        return new ResponseEntity<>(ApiResponse.<MenuItemResponse>builder()
                .success(true)
                .message("Menu item added successfully")
                .data(response)
                .build(), HttpStatus.CREATED);
    }

    @PutMapping("/menu-items/{itemId}")
    @PreAuthorize("hasRole('ROLE_RESTAURANT_OWNER') or hasRole('ROLE_ADMIN')")
    public ResponseEntity<ApiResponse<MenuItemResponse>> updateMenuItem(@PathVariable Long itemId, @Valid @RequestBody MenuItemRequest request) {
        MenuItemResponse response = restaurantService.updateMenuItem(itemId, request, getCurrentUserId());
        return ResponseEntity.ok(ApiResponse.<MenuItemResponse>builder()
                .success(true)
                .message("Menu item updated successfully")
                .data(response)
                .build());
    }

    @DeleteMapping("/menu-items/{itemId}")
    @PreAuthorize("hasRole('ROLE_RESTAURANT_OWNER') or hasRole('ROLE_ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteMenuItem(@PathVariable Long itemId) {
        restaurantService.deleteMenuItem(itemId, getCurrentUserId());
        return ResponseEntity.ok(ApiResponse.<Void>builder()
                .success(true)
                .message("Menu item deleted successfully")
                .build());
    }
}
