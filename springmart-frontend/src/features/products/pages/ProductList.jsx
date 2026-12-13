import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import LoadingMessage from "../../../shared/components/LoadingMessage";
import SearchStatusBar from "../../../shared/components/SearchStatusBar";
import { ErrorState } from "../../../shared/components/UIStates";
import styles from "../../../styles/components/ProductList.module.scss";
import { getProductsPage, searchProducts } from "../api";
import CatalogEmptyState from "../components/CatalogEmptyState";
import CategoryFilters from "../components/CategoryFilters";
import ProductCard from "../components/ProductCard";
import SkeletonCard from "../components/SkeletonCard";
import { useCategoryFilter } from "../hooks/useCategoryFilter";

const PAGE_SIZE = 12;
const MAX_RETRIES = 5;

function ProductList({ searchQuery = "", onClearSearch, imageVersion, refreshTrigger = 0 }) {
    const normalizedSearchQuery = useMemo(() => searchQuery.trim(), [searchQuery]);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [page, setPage] = useState(0);
    const [hasMore, setHasMore] = useState(true);
    const retryTimerRef = useRef(null);

    const {
        categories,
        selectedCategory,
        setSelectedCategory,
        filteredProducts,
    } = useCategoryFilter(products);

    useEffect(() => {
        return () => {
            if (retryTimerRef.current) {
                clearTimeout(retryTimerRef.current);
            }
        };
    }, []);

    const loadProducts = useCallback(async (pageToLoad, replace = true, retryCount = 0) => {
        setLoading(true);
        setError(null);

        try {
            if (normalizedSearchQuery) {
                const matches = await searchProducts(normalizedSearchQuery);
                setProducts(matches);
                setHasMore(false);
                setLoading(false);
                return;
            }

            const response = await getProductsPage(pageToLoad, PAGE_SIZE);
            setProducts((currentProducts) => (replace ? response.items : [...currentProducts, ...response.items]));
            setHasMore(response.hasMore);
            setLoading(false);
        } catch (requestError) {
            if ((!requestError.status || requestError.status >= 500) && retryCount < MAX_RETRIES) {
                if (retryTimerRef.current) {
                    clearTimeout(retryTimerRef.current);
                }
                retryTimerRef.current = setTimeout(() => {
                    loadProducts(pageToLoad, replace, retryCount + 1);
                }, 8000);
            } else {
                const errorMessage = requestError?.status && requestError.status < 500
                    ? requestError.message
                    : "The server may still be waking up, or your connection dropped.";
                setError(errorMessage);
                if (replace) {
                    setProducts([]);
                }
                setLoading(false);
            }
        }
    }, [normalizedSearchQuery]);

    useEffect(() => {
        setPage(0);
        loadProducts(0, true);
    }, [loadProducts, refreshTrigger]);

    useEffect(() => {
        if (page > 0 && !normalizedSearchQuery) {
            loadProducts(page, false);
        }
    }, [loadProducts, normalizedSearchQuery, page]);

    const handleReload = useCallback(() => {
        setPage(0);
        loadProducts(0, true);
    }, [loadProducts]);

    const pageTitle = normalizedSearchQuery ? "Search" : "All Products";

    if (loading && page === 0) {
        return (
            <div className={styles.productListContainer}>
                <h1 className={styles.pageTitle}>{pageTitle}</h1>
                <div className={styles.loadingContainer}>
                    <LoadingMessage
                        message={normalizedSearchQuery ? `Searching "${normalizedSearchQuery}"...` : "Starting the server..."}
                        subtitle={normalizedSearchQuery ? "" : "It pauses when unused, so the first load can take a minute. Products will appear automatically."}
                    />
                </div>
                <div className={styles.productGrid}>
                    {Array.from({ length: PAGE_SIZE }).map((_, index) => (
                        <SkeletonCard key={index} />
                    ))}
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className={styles.productListContainer}>
                <h1 className={styles.pageTitle}>{pageTitle}</h1>
                <ErrorState
                    title="Couldn’t load the catalog"
                    description={error}
                    onRetry={handleReload}
                />
            </div>
        );
    }

    return (
        <div className={styles.productListContainer}>
            <h1 className={styles.pageTitle}>{pageTitle}</h1>

            {normalizedSearchQuery && filteredProducts.length > 0 && (
                <SearchStatusBar
                    searchQuery={normalizedSearchQuery}
                    selectedCategory={selectedCategory}
                    filteredCount={filteredProducts.length}
                    totalCount={products.length}
                    onResetCategory={() => setSelectedCategory("All")}
                    onClearSearch={onClearSearch}
                />
            )}

            <CategoryFilters
                categories={categories}
                selectedCategory={selectedCategory}
                onSelectCategory={setSelectedCategory}
            />

            {filteredProducts.length === 0 ? (
                <CatalogEmptyState
                    fullWidth
                    searchQuery={normalizedSearchQuery}
                    selectedCategory={selectedCategory}
                    totalProductsCount={products.length}
                    onSelectAllCategories={() => setSelectedCategory("All")}
                    onClearSearch={onClearSearch}
                />
            ) : (
                <>
                    <div className={styles.productGrid}>
                        {filteredProducts.map((product) => (
                            <ProductCard
                                key={product.id}
                                product={product}
                                imageVersion={imageVersion}
                                onProductDelete={handleReload}
                            />
                        ))}
                    </div>
                    {!normalizedSearchQuery && hasMore && (
                        <div className={styles.loadMoreContainer}>
                            <button
                                type="button"
                                onClick={() => setPage((currentPage) => currentPage + 1)}
                                className={styles.loadMoreButton}
                                disabled={loading}
                            >
                                {loading ? "Loading..." : "Load more"}
                            </button>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}

export default ProductList;
