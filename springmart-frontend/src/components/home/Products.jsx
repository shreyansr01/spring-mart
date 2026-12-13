import React from "react";
import CatalogEmptyState from "../../features/products/components/CatalogEmptyState";
import CategoryFilters from "../../features/products/components/CategoryFilters";
import ProductCard from "../../features/products/components/ProductCard";
import SkeletonCard from "../../features/products/components/SkeletonCard";
import { useCategoryFilter } from "../../features/products/hooks/useCategoryFilter";
import LoadingMessage from "../../shared/components/LoadingMessage";
import SearchStatusBar from "../../shared/components/SearchStatusBar";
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
        <SearchStatusBar
          searchQuery={searchQuery}
          selectedCategory={selectedCategory}
          filteredCount={filteredProducts.length}
          totalCount={products.length}
          onResetCategory={() => setSelectedCategory("All")}
          onClearSearch={onClearSearch}
        />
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
                  message={searchQuery ? `Searching "${searchQuery}"...` : "Starting the server..."}
                  subtitle={searchQuery ? "" : "It pauses when unused, so the first load can take a minute. Products will appear automatically."}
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
            title="Couldn’t load the catalog"
            description="The server may still be waking up, or your connection dropped."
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
