import React from "react";
import { useNavigate } from "react-router-dom";
import { EmptyState } from "../../../shared/components/UIStates";

function CatalogEmptyState({
    searchQuery,
    selectedCategory,
    totalProductsCount,
    onSelectAllCategories,
    onClearSearch,
    fullWidth = false,
}) {
    const navigate = useNavigate();
    const trimmedQuery = searchQuery.trim();

    if (trimmedQuery) {
        if (totalProductsCount > 0) {
            return (
                <EmptyState
                    fullWidth={fullWidth}
                    title={`No "${trimmedQuery}" in ${selectedCategory}`}
                    description={`${totalProductsCount} ${totalProductsCount === 1 ? "match" : "matches"} in other categories.`}
                    action={{
                        label: `All categories (${totalProductsCount})`,
                        onClick: onSelectAllCategories,
                    }}
                    secondaryAction={
                        onClearSearch
                            ? { label: "Clear", onClick: onClearSearch }
                            : undefined
                    }
                />
            );
        }

        return (
            <EmptyState
                fullWidth={fullWidth}
                title={`No matches for "${trimmedQuery}"`}
                description="Try another keyword."
                action={
                    onClearSearch
                        ? { label: "Clear", onClick: onClearSearch }
                        : undefined
                }
            />
        );
    }

    return (
        <EmptyState
            fullWidth={fullWidth}
            title={selectedCategory === "All" ? "Catalog is empty" : `No ${selectedCategory} yet`}
            description={selectedCategory === "All" ? "Add a product to get started." : undefined}
            action={
                selectedCategory !== "All"
                    ? { label: "Show all", onClick: onSelectAllCategories }
                    : { label: "Add Product", onClick: () => navigate("/add") }
            }
        />
    );
}

export default CatalogEmptyState;
