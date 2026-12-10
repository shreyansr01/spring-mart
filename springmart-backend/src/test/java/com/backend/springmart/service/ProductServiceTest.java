package com.backend.springmart.service;

import com.backend.springmart.dto.ProductRequest;
import com.backend.springmart.dto.ProductResponse;
import com.backend.springmart.exception.ResourceNotFoundException;
import com.backend.springmart.model.Product;
import com.backend.springmart.repository.ProductRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ProductServiceTest {

    @Mock
    private ProductRepository productRepository;

    @InjectMocks
    private ProductService productService;

    @Test
    void createProduct_whenValid_shouldReturnSavedProductResponse() {
        ProductRequest request = new ProductRequest();
        request.setName("Test Product");
        request.setPrice(100);
        request.setCategory("Electronics");
        request.setBrand("Sony");

        Product saved = new Product();
        saved.setId(1);
        saved.setName("Test Product");
        saved.setPrice(100);
        saved.setCategory("Electronics");
        saved.setBrand("Sony");

        when(productRepository.save(any(Product.class))).thenReturn(saved);

        ProductResponse response = productService.createProduct(request, null);

        assertNotNull(response);
        assertEquals(1, response.id());
        assertEquals("Test Product", response.name());
        verify(productRepository, times(1)).save(any(Product.class));
    }

    @Test
    void updateProduct_whenExisting_shouldPreserveMissingFieldsAndSave() {
        Product existingProduct = new Product();
        existingProduct.setId(1);
        existingProduct.setName("Old Name");
        existingProduct.setPrice(100);
        existingProduct.setCategory("Electronics");
        existingProduct.setBrand("Sony");
        existingProduct.setImageName("old.png");

        ProductRequest updateRequest = new ProductRequest();
        updateRequest.setName("New Name");
        updateRequest.setPrice(120);
        updateRequest.setCategory("Electronics");
        updateRequest.setBrand("Sony");

        when(productRepository.findById(1)).thenReturn(Optional.of(existingProduct));
        when(productRepository.save(any(Product.class))).thenAnswer(inv -> inv.getArgument(0));

        ProductResponse updated = productService.updateProduct(1, updateRequest, null);

        assertNotNull(updated);
        assertEquals("New Name", updated.name());
        assertEquals(120, updated.price());
        assertEquals("old.png", updated.imageName());
        verify(productRepository, times(1)).findById(1);
        verify(productRepository, times(1)).save(any(Product.class));
    }

    @Test
    void updateProduct_whenMissing_shouldThrowResourceNotFound() {
        ProductRequest request = new ProductRequest();
        request.setName("Missing");
        request.setPrice(100);
        request.setCategory("Electronics");
        request.setBrand("Sony");

        when(productRepository.findById(99)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class,
                () -> productService.updateProduct(99, request, null));
        verify(productRepository, never()).save(any());
    }

    @Test
    void deleteProduct_whenMissing_shouldThrowResourceNotFound() {
        when(productRepository.existsById(99)).thenReturn(false);

        assertThrows(ResourceNotFoundException.class, () -> productService.deleteProduct(99));
        verify(productRepository, never()).deleteById(anyInt());
    }
}
