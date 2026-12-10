package com.backend.springmart.config;

import com.backend.springmart.dto.ProductSeedState;
import com.backend.springmart.model.Product;
import com.backend.springmart.repository.ProductRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.io.ClassPathResource;
import org.springframework.core.io.Resource;

import java.io.IOException;
import java.io.InputStream;
import java.util.Date;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Configuration
public class DataLoader {

    private record DemoProductSpec(
            String name,
            int price,
            String description,
            String category,
            int quantity,
            String brand,
            String imageName,
            String imageType,
            String resourcePath
    ) {
        Product toEntity(byte[] imageBytes) {
            return new Product(
                    0, name, price, description, category,
                    quantity, brand, true, new Date(),
                    imageName, imageType, imageBytes
            );
        }
    }

    private static final List<DemoProductSpec> DEMO_PRODUCTS = List.of(
            new DemoProductSpec("Wireless Mouse", 1199, "Ergonomic mouse with USB receiver", "Electronics", 50, "LogiTech", "mouse.webp", "image/webp", "images/mouse.webp"),
            new DemoProductSpec("Mechanical Keyboard", 7499, "RGB backlit mechanical keyboard", "Electronics", 30, "KeyChron", "keyboard.png", "image/png", "images/keyboard.png"),
            new DemoProductSpec("Gaming Headset", 4499, "Over-ear gaming headset with mic", "Electronics", 20, "Razer", "headset.webp", "image/webp", "images/headset.webp"),
            new DemoProductSpec("Leather Bag for Women", 8999, "Premium leather handbag for women", "Fashion", 15, "Fossil", "bag.png", "image/png", "images/bag.png"),
            new DemoProductSpec("Whoop Fitness Band", 24999, "Advanced fitness and health tracker band", "Health", 25, "Whoop", "whoop_band.png", "image/png", "images/whoop_band.png"),
            new DemoProductSpec("Atomic Habits Book", 499, "Bestselling self-help book by James Clear", "Books", 40, "Penguin", "book.jpg", "image/jpeg", "images/book.jpg"),
            new DemoProductSpec("CMF Buds Pro 2", 3499, "Noise-cancelling wireless earbuds", "Electronics", 35, "CMF", "cmf_buds.webp", "image/webp", "images/cmf_buds.webp"),
            new DemoProductSpec("Samsung Smart TV", 39999, "50-inch 4K Ultra HD Smart LED TV", "Electronics", 10, "Samsung", "samsung_tv.avif", "image/avif", "images/samsung_tv.avif"),
            new DemoProductSpec("Puma Running Shoes", 3499, "Lightweight running shoes for men", "Sports", 28, "Puma", "shoe.png", "image/png", "images/shoe.png")
    );

    @Bean
    CommandLineRunner loadDemoData(ProductRepository productRepository) {
        return args -> {
            List<ProductSeedState> existingStates = productRepository.findAllSeedStates();

            if (existingStates.isEmpty()) {
                List<Product> seeded = DEMO_PRODUCTS.stream()
                        .map(spec -> spec.toEntity(loadImageBytes(spec.resourcePath())))
                        .toList();
                productRepository.saveAll(seeded);
                System.out.println("✅ Database was empty. Loaded " + seeded.size() + " demo products.");
                return;
            }

            Map<String, ProductSeedState> stateByName = existingStates.stream()
                    .collect(Collectors.toMap(ProductSeedState::name, s -> s, (s1, s2) -> s1));

            boolean modified = false;
            for (DemoProductSpec spec : DEMO_PRODUCTS) {
                ProductSeedState existingState = stateByName.get(spec.name());
                if (existingState == null) {
                    productRepository.save(spec.toEntity(loadImageBytes(spec.resourcePath())));
                    modified = true;
                    System.out.println("➕ Re-seeded missing demo product: " + spec.name());
                    continue;
                }

                boolean needsImageUpdate = !spec.imageName().equals(existingState.imageName())
                        || !existingState.hasImageData();
                boolean needsPriceUpdate = existingState.price() == null || existingState.price() != spec.price();

                if (!needsImageUpdate && !needsPriceUpdate) {
                    continue;
                }

                Product existing = productRepository.findById(existingState.id()).orElse(null);
                if (existing == null) {
                    continue;
                }

                if (needsImageUpdate) {
                    byte[] imageBytes = loadImageBytes(spec.resourcePath());
                    if (imageBytes != null) {
                        existing.setImageName(spec.imageName());
                        existing.setImageType(spec.imageType());
                        existing.setImageData(imageBytes);
                    }
                }
                if (needsPriceUpdate) {
                    existing.setPrice(spec.price());
                }

                productRepository.save(existing);
                modified = true;
                System.out.println("🔄 Synchronized demo product: " + existing.getName() + " (price: " + existing.getPrice() + ")");
            }

            if (modified) {
                System.out.println("✅ Successfully synchronized demo catalog with latest seed assets.");
            }
        };
    }

    private byte[] loadImageBytes(String resourcePath) {
        Resource res = new ClassPathResource(resourcePath);
        try (InputStream is = res.getInputStream()) {
            return is.readAllBytes();
        } catch (IOException e) {
            System.err.println("CRITICAL: Seed image not found at classpath path: " + resourcePath);
            return null;
        }
    }
}
