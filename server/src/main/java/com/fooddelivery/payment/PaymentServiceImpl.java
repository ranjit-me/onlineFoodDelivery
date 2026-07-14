package com.fooddelivery.payment;

import com.fooddelivery.common.exception.PaymentFailedException;
import com.fooddelivery.common.exception.ResourceNotFoundException;
import com.fooddelivery.common.exception.UnauthorizedActionException;
import com.fooddelivery.order.Order;
import com.fooddelivery.order.OrderRepository;
import com.fooddelivery.order.OrderStatus;
import com.fooddelivery.payment.dto.PaymentRequest;
import com.fooddelivery.payment.dto.PaymentResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
public class PaymentServiceImpl implements PaymentService {

    @Autowired
    private PaymentRepository paymentRepository;

    @Autowired
    private OrderRepository orderRepository;

    @Override
    @Transactional
    public PaymentResponse processPayment(PaymentRequest request, Long customerId) {
        Order order = orderRepository.findById(request.getOrderId())
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));

        if (!order.getCustomer().getId().equals(customerId)) {
            throw new UnauthorizedActionException("Not authorized to pay for this order");
        }

        if (order.getStatus() != OrderStatus.PLACED) {
            throw new PaymentFailedException("Order is not in PLACED state");
        }

        if (paymentRepository.findByOrderId(order.getId()).isPresent()) {
            throw new PaymentFailedException("Payment already exists for this order");
        }

        if (order.getTotalAmount().compareTo(request.getAmount()) != 0) {
            throw new PaymentFailedException("Payment amount does not match order total");
        }

        PaymentMethod method;
        try {
            method = PaymentMethod.valueOf(request.getPaymentMethod().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new PaymentFailedException("Invalid payment method: " + request.getPaymentMethod());
        }

        // Mock payment gateway validation
        boolean paymentSuccess = mockGatewayValidation(method, request);

        if (!paymentSuccess) {
            Payment failedPayment = Payment.builder()
                    .order(order)
                    .amount(request.getAmount())
                    .paymentMethod(method)
                    .status(PaymentStatus.FAILED)
                    .build();
            paymentRepository.save(failedPayment);
            throw new PaymentFailedException("Payment gateway declined the transaction");
        }

        Payment payment = Payment.builder()
                .order(order)
                .amount(request.getAmount())
                .paymentMethod(method)
                .status(PaymentStatus.SUCCESS)
                .transactionRef("TXN-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase())
                .build();

        Payment savedPayment = paymentRepository.save(payment);
        
        // Update order status
        order.setStatus(OrderStatus.CONFIRMED);
        orderRepository.save(order);

        return mapToPaymentResponse(savedPayment);
    }

    @Override
    public PaymentResponse getPaymentByOrderId(Long orderId, Long customerId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));

        if (!order.getCustomer().getId().equals(customerId)) {
            throw new UnauthorizedActionException("Not authorized to view payment for this order");
        }

        Payment payment = paymentRepository.findByOrderId(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found for order"));

        return mapToPaymentResponse(payment);
    }

    private boolean mockGatewayValidation(PaymentMethod method, PaymentRequest request) {
        if (method == PaymentMethod.COD) {
            return true;
        }
        // In a real scenario, this would call an external API
        // We'll simulate a 5% failure rate for non-COD payments
        return Math.random() > 0.05;
    }

    private PaymentResponse mapToPaymentResponse(Payment payment) {
        return PaymentResponse.builder()
                .id(payment.getId())
                .orderId(payment.getOrder().getId())
                .amount(payment.getAmount())
                .paymentMethod(payment.getPaymentMethod().name())
                .status(payment.getStatus().name())
                .transactionRef(payment.getTransactionRef())
                .createdAt(payment.getCreatedAt())
                .build();
    }
}
