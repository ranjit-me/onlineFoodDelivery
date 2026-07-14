package com.fooddelivery.restaurant.dto;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;

@Data
@Builder
public class RestaurantResponse {
    private Long id;
    private Long ownerId;
    private String name;
    private String description;
    private String address;
    private String cuisineType;
    private BigDecimal rating;
    private Boolean isActive;
}
