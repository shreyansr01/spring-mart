import React from "react";
import { FiX } from "react-icons/fi";
import CatalogEmptyState from "../../features/products/components/CatalogEmptyState";
import CategoryFilters from "../../features/products/components/CategoryFilters";
import ProductCard from "../../features/products/components/ProductCard";
import SkeletonCard from "../../features/products/components/SkeletonCard";
import { useCategoryFilter } from "../../features/products/hooks/useCategoryFilter";
import LoadingMessage from "../../shared/components/LoadingMessage";
import { ErrorState } from "../../shared/components/UIStates";
import styles from "../../styles/components/home/Products.module.scss";

const Products = React.forwardRef(({
  products,
  searchQuery = "",
  onClearSearch,
  resetToken = 0,
  loading,
  error,
  imageVersion,
  onProductDelete,
  onRetry
}, ref) => {
  const {
    categories,
    selectedCategory,
    setSelectedCategory,
    filteredProducts,
  } = useCategoryFilter(products, resetToken);

  const hasSearchQuery = Boolean(searchQuery.trim());

  return (
    <section ref={ref} className={styles.productsSection}>
      {hasSearchQuery && !loading && !error && filteredProducts.length > 0 && (
        <div className={styles.activeSearchBar}>
          <div className={styles.activeSearchText}>
            <span>Showing results for <strong>"{searchQuery}"</strong></span>
            {selectedCategory !== "All" && (
              <span> in <strong>{selectedCategory}</strong></span>
            )}
            <span className={styles.resultCount}>
              ({filteredProducts.length} {filteredProducts.length === 1 ? "item" : "items"})
            </span>
          </div>
          <div className={styles.activeSearchActions}>
            {selectedCategory !== "All" && products.length > filteredProducts.length && (
              <button
                type="button"
                className={styles.secondaryActionBtn}
                onClick={() => setSelectedCategory("All")}
              >
                View all categories ({products.length})
              </button>
            )}
            <button
              type="button"
              className={styles.clearSearchBtn}
              onClick={onClearSearch}
              title="Clear search"
            >
              Clear search <FiX />
            </button>
          </div>
        </div>
      )}

      {hasSearchQuery && !loading && !error && (
        <CategoryFilters
          categories={categories}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          ariaLabel="Filter search results by category"
        />
      )}

      <div className={styles.productGrid}>
        {loading ? (
          <>
            <div className={styles.loadingWrapper}>
              <div className={styles.loadingContainer}>
                <LoadingMessage
                  message={searchQuery ? `Searching for "${searchQuery}"...` : "Connecting to server..."}
                  subtitle={searchQuery ? "Looking for matching products..." : "The free server sleeps when idle. Please allow 1–2 minutes—it loads automatically."}
                />
              </div>
            </div>
            {[...Array(3)].map((_, index) => (
              <SkeletonCard key={index} />
            ))}
          </>
        ) : error ? (
          <ErrorState
            fullWidth
            title="Could not load products"
            description="Could not load products. Please try again."
            onRetry={onRetry}
          />
        ) : filteredProducts.length === 0 ? (
          <CatalogEmptyState
            fullWidth
            searchQuery={searchQuery}
            selectedCategory={selectedCategory}
            totalProductsCount={products.length}
            onSelectAllCategories={() => setSelectedCategory("All")}
            onClearSearch={onClearSearch}
          />
        ) : (
          filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              imageVersion={imageVersion}
              onProductDelete={onProductDelete}
            />
          ))
        )}
      </div>
    </section>
  );
});

export default Products;
