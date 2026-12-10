package com.backend.springmart.dto;

/**
 * Lightweight projection for streaming a product's binary image and MIME type.
 */
public record ProductImageData(String imageType, byte[] imageData) {
}
