package com.backend.springmart.dto;

import com.backend.springmart.model.Product;

import java.util.Date;

/**
 * Read-only product view excluding binary image data to avoid loading LOBs on catalog queries.
 */
public record ProductResponse(
        int id,
        String name,
        Integer price,
        String description,
        String category,
        Integer quantity,
        String brand,
        Boolean inStock,
        Date releaseDate,
        String imageName,
        String imageType
) {
    public static ProductResponse from(Product product) {
        return new ProductResponse(
                product.getId(),
                product.getName(),
                product.getPrice(),
                product.getDescription(),
                product.getCategory(),
                product.getQuantity(),
                product.getBrand(),
                product.getInStock(),
                product.getReleaseDate(),
                product.getImageName(),
                product.getImageType()
        );
    }
}
