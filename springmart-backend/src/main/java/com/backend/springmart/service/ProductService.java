package com.backend.springmart.service;

import com.backend.springmart.dto.ProductImageData;
import com.backend.springmart.dto.ProductRequest;
import com.backend.springmart.dto.ProductResponse;
import com.backend.springmart.exception.ResourceNotFoundException;
import com.backend.springmart.model.Product;
import com.backend.springmart.repository.ProductRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@Service
public class ProductService {
    private final ProductRepository repo;

    public ProductService(ProductRepository repo) {
        this.repo = repo;
    }

    public List<ProductResponse> getAllProducts() {
        return repo.findAllProjected();
    }

    public Page<ProductResponse> getAllProducts(Pageable pageable) {
        return repo.findAllProjected(pageable);
    }

    public ProductResponse getProductById(int productId) {
        return repo.findProjectedById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));
    }

    public ProductImageData getProductImage(int productId) {
        return repo.findImageById(productId)
                .filter(img -> img.imageData() != null && img.imageData().length > 0)
                .orElseThrow(() -> new ResourceNotFoundException("Product image not found"));
    }

    public List<ProductResponse> searchProducts(String keyword) {
        if (keyword == null || keyword.isBlank()) {
            return getAllProducts();
        }
        return repo.searchProducts(keyword.trim());
    }

    public ProductResponse createProduct(ProductRequest request, MultipartFile imageFile) {
        Product product = new Product();
        applyRequest(product, request, false);
        applyImage(product, imageFile);
        return ProductResponse.from(repo.save(product));
    }

    public ProductResponse updateProduct(int productId, ProductRequest request, MultipartFile imageFile) {
        Product existing = repo.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));
        applyRequest(existing, request, true);
        applyImage(existing, imageFile);
        return ProductResponse.from(repo.save(existing));
    }

    public void deleteProduct(int productId) {
        if (!repo.existsById(productId)) {
            throw new ResourceNotFoundException("Product not found");
        }
        repo.deleteById(productId);
    }

    private void applyRequest(Product target, ProductRequest request, boolean preserveNulls) {
        if (!preserveNulls || request.getName() != null) {
            target.setName(request.getName());
        }
        if (!preserveNulls || request.getPrice() != null) {
            target.setPrice(request.getPrice());
        }
        if (!preserveNulls || request.getDescription() != null) {
            target.setDescription(request.getDescription());
        }
        if (!preserveNulls || request.getCategory() != null) {
            target.setCategory(request.getCategory());
        }
        if (!preserveNulls || request.getQuantity() != null) {
            target.setQuantity(request.getQuantity());
        }
        if (!preserveNulls || request.getBrand() != null) {
            target.setBrand(request.getBrand());
        }
        if (!preserveNulls || request.getInStock() != null) {
            target.setInStock(request.getInStock());
        }
        if (!preserveNulls || request.getReleaseDate() != null) {
            target.setReleaseDate(request.getReleaseDate());
        }
    }

    private void applyImage(Product target, MultipartFile imageFile) {
        if (imageFile == null || imageFile.isEmpty()) {
            return;
        }
        try {
            target.setImageName(imageFile.getOriginalFilename());
            target.setImageType(imageFile.getContentType());
            target.setImageData(imageFile.getBytes());
        } catch (IOException e) {
            throw new IllegalArgumentException("Failed to read uploaded image file", e);
        }
    }
}
