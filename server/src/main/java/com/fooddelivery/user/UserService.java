package com.fooddelivery.user;

import com.fooddelivery.user.dto.AuthResponse;
import com.fooddelivery.user.dto.LoginRequest;
import com.fooddelivery.user.dto.RegisterRequest;
import com.fooddelivery.user.dto.UserResponse;

public interface UserService {
    AuthResponse registerUser(RegisterRequest request);
    AuthResponse loginUser(LoginRequest request);
    UserResponse getUserById(Long id);
    UserResponse getCurrentUser();
    UserResponse updateUser(Long id, RegisterRequest request);
}
