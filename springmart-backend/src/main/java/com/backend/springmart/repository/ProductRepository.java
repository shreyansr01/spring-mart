package com.backend.springmart.repository;

import com.backend.springmart.dto.ProductImageData;
import com.backend.springmart.dto.ProductResponse;
import com.backend.springmart.dto.ProductSeedState;
import com.backend.springmart.model.Product;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProductRepository extends JpaRepository<Product, Integer> {

    String PRODUCT_RESPONSE_SELECT =
            "SELECT new com.backend.springmart.dto.ProductResponse(" +
                    "p.id, p.name, p.price, p.description, p.category, " +
                    "p.quantity, p.brand, p.inStock, p.releaseDate, p.imageName, p.imageType) " +
                    "FROM Product p";

    @Query(PRODUCT_RESPONSE_SELECT)
    List<ProductResponse> findAllProjected();

    @Query(value = PRODUCT_RESPONSE_SELECT, countQuery = "SELECT COUNT(p) FROM Product p")
    Page<ProductResponse> findAllProjected(Pageable pageable);

    @Query(PRODUCT_RESPONSE_SELECT + " WHERE p.id = :id")
    Optional<ProductResponse> findProjectedById(@Param("id") int id);

    @Query(PRODUCT_RESPONSE_SELECT + " WHERE " +
            "LOWER(p.name) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(p.description) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(p.category) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(p.brand) LIKE LOWER(CONCAT('%', :keyword, '%'))")
    List<ProductResponse> searchProducts(@Param("keyword") String keyword);

    @Query("SELECT new com.backend.springmart.dto.ProductImageData(p.imageType, p.imageData) FROM Product p WHERE p.id = :id")
    Optional<ProductImageData> findImageById(@Param("id") int id);

    @Query("SELECT new com.backend.springmart.dto.ProductSeedState(" +
            "p.id, p.name, p.price, p.imageName, (p.imageData IS NOT NULL)) FROM Product p")
    List<ProductSeedState> findAllSeedStates();
}
