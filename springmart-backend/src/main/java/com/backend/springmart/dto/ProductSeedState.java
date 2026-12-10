package com.backend.springmart.dto;

/**
 * Minimal metadata checked by DataLoader on startup without loading image LOB bytes.
 */
public record ProductSeedState(
        int id,
        String name,
        Integer price,
        String imageName,
        boolean hasImageData
) {
}
