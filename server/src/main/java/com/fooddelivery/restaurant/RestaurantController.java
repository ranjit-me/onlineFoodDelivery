package com.fooddelivery.restaurant;

import com.fooddelivery.common.response.ApiResponse;
import com.fooddelivery.restaurant.dto.RestaurantRequest;
import com.fooddelivery.restaurant.dto.RestaurantResponse;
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
@RequestMapping("/api/restaurants")
public class RestaurantController {

    @Autowired
    private RestaurantService restaurantService;

    @Autowired
    private UserRepository userRepository;
    
    private Long getCurrentUserId() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email).orElseThrow().getId();
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<RestaurantResponse>>> getAllRestaurants() {
        return ResponseEntity.ok(ApiResponse.<List<RestaurantResponse>>builder()
                .success(true)
                .message("Restaurants retrieved successfully")
                .data(restaurantService.getAllActiveRestaurants())
                .build());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<RestaurantResponse>> getRestaurantById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.<RestaurantResponse>builder()
                .success(true)
                .message("Restaurant retrieved successfully")
                .data(restaurantService.getRestaurantById(id))
                .build());
    }

    @PostMapping
    @PreAuthorize("hasRole('ROLE_RESTAURANT_OWNER') or hasRole('ROLE_ADMIN')")
    public ResponseEntity<ApiResponse<RestaurantResponse>> createRestaurant(@Valid @RequestBody RestaurantRequest request) {
        RestaurantResponse response = restaurantService.createRestaurant(request, getCurrentUserId());
        return new ResponseEntity<>(ApiResponse.<RestaurantResponse>builder()
                .success(true)
                .message("Restaurant created successfully")
                .data(response)
                .build(), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ROLE_RESTAURANT_OWNER') or hasRole('ROLE_ADMIN')")
    public ResponseEntity<ApiResponse<RestaurantResponse>> updateRestaurant(@PathVariable Long id, @Valid @RequestBody RestaurantRequest request) {
        RestaurantResponse response = restaurantService.updateRestaurant(id, request, getCurrentUserId());
        return ResponseEntity.ok(ApiResponse.<RestaurantResponse>builder()
                .success(true)
                .message("Restaurant updated successfully")
                .data(response)
                .build());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ROLE_RESTAURANT_OWNER') or hasRole('ROLE_ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteRestaurant(@PathVariable Long id) {
        restaurantService.deleteRestaurant(id, getCurrentUserId());
        return ResponseEntity.ok(ApiResponse.<Void>builder()
                .success(true)
                .message("Restaurant deleted successfully")
                .build());
    }
}
