package com.backend.springmart;

import com.backend.springmart.dto.ProductImageData;
import com.backend.springmart.dto.ProductResponse;
import com.backend.springmart.repository.ProductRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
class SpringMartApplicationTests {

    @Autowired
    private ProductRepository productRepository;

    @Test
    void contextLoadsAndProjectionsWork() {
        Page<ProductResponse> page = productRepository.findAllProjected(PageRequest.of(0, 5));
        assertFalse(page.isEmpty());
        ProductResponse first = page.getContent().get(0);
        assertNotNull(first.name());

        List<ProductResponse> searched = productRepository.searchProducts(first.name());
        assertFalse(searched.isEmpty());

        ProductImageData image = productRepository.findImageById(first.id()).orElse(null);
        assertNotNull(image);
        assertNotNull(image.imageData());
        assertTrue(image.imageData().length > 0);
    }
}
