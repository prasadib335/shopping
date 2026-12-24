package com.example.kdp.service;

import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.List;

import org.junit.jupiter.api.Test;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import com.example.kdp.repository.ProductRepo;

class ProductServiceTest {

    @Test
    void whitespaceOnlyKeywordReturnsAllProducts() {
        ProductRepo productRepo = mock(ProductRepo.class);
        when(productRepo.findAll(any(Pageable.class))).thenReturn(Page.empty());
        ProductService productService = new ProductService(productRepo);

        Page<?> result = productService.getProducts(
                0,
                10,
                List.of("productId"),
                "   ",
                List.of("asc")
        );

        assertTrue(result.isEmpty());
        verify(productRepo).findAll(any(Pageable.class));
        verify(productRepo, never())
                .findByProductNameContainingIgnoreCaseOrCompanyNameContainingIgnoreCase(
                        any(),
                        any(),
                        any(Pageable.class)
                );
    }
}
