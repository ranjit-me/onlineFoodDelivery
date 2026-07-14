package com.fooddelivery.payment;

import com.fooddelivery.payment.dto.PaymentRequest;
import com.fooddelivery.payment.dto.PaymentResponse;

public interface PaymentService {
    PaymentResponse processPayment(PaymentRequest request, Long customerId);
    PaymentResponse getPaymentByOrderId(Long orderId, Long customerId);
}
