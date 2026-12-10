package com.backend.springmart.controller;

import com.backend.springmart.dto.ProductImageData;
import com.backend.springmart.dto.ProductRequest;
import com.backend.springmart.dto.ProductResponse;
import com.backend.springmart.service.ProductService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.net.URI;
import java.util.List;
import java.util.concurrent.TimeUnit;

@RestController
@RequestMapping("/api")
public class ProductController {
    private final ProductService service;

    public ProductController(ProductService service) {
        this.service = service;
    }

    @GetMapping("/")
    public ResponseEntity<String> hello() {
        return ResponseEntity.ok("Hello from Spring Boot!");
    }

    @GetMapping("/products")
    public ResponseEntity<Page<ProductResponse>> getProducts(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(service.getAllProducts(PageRequest.of(page, size)));
    }

    @GetMapping("/products/{id}")
    public ResponseEntity<ProductResponse> getProductById(@PathVariable int id) {
        return ResponseEntity.ok(service.getProductById(id));
    }

    @GetMapping("/products/image/{id}")
    public ResponseEntity<byte[]> getProductImage(@PathVariable int id) {
        ProductImageData image = service.getProductImage(id);
        MediaType mediaType = MediaType.APPLICATION_OCTET_STREAM;
        if (image.imageType() != null && !image.imageType().isBlank()) {
            try {
                mediaType = MediaType.parseMediaType(image.imageType());
            } catch (IllegalArgumentException ignored) {
                mediaType = MediaType.APPLICATION_OCTET_STREAM;
            }
        }
        return ResponseEntity.ok()
                .contentType(mediaType)
                .cacheControl(CacheControl.maxAge(1, TimeUnit.DAYS).cachePublic())
                .body(image.imageData());
    }

    @GetMapping("/products/search")
    public ResponseEntity<List<ProductResponse>> searchProducts(@RequestParam String keyword) {
        return ResponseEntity.ok(service.searchProducts(keyword));
    }

    @PostMapping("/products")
    public ResponseEntity<ProductResponse> addProduct(
            @Valid @RequestPart ProductRequest product,
            @RequestPart(required = false) MultipartFile imageFile) {
        ProductResponse created = service.createProduct(product, imageFile);
        return ResponseEntity.created(URI.create("/api/products/" + created.id()))
                .body(created);
    }

    @PutMapping("/products/{id}")
    public ResponseEntity<ProductResponse> updateProduct(
            @PathVariable int id,
            @Valid @RequestPart ProductRequest product,
            @RequestPart(required = false) MultipartFile imageFile) {
        return ResponseEntity.ok(service.updateProduct(id, product, imageFile));
    }

    @DeleteMapping("/products/{id}")
    public ResponseEntity<Void> deleteProduct(@PathVariable int id) {
        service.deleteProduct(id);
        return ResponseEntity.noContent().build();
    }
}
