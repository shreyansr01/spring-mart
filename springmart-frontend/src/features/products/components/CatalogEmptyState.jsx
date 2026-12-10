import React from "react";
import { EmptyState } from "../../../shared/components/UIStates";

function CatalogEmptyState({
    searchQuery,
    selectedCategory,
    totalProductsCount,
    onSelectAllCategories,
    onClearSearch,
    fullWidth = false,
}) {
    const trimmedQuery = searchQuery.trim();

    if (trimmedQuery) {
        if (totalProductsCount > 0) {
            return (
                <EmptyState
                    fullWidth={fullWidth}
                    title={`No results for "${trimmedQuery}" in ${selectedCategory}`}
                    description={`Found ${totalProductsCount} match${totalProductsCount === 1 ? "" : "es"} in other categories.`}
                    action={{
                        label: `View all categories (${totalProductsCount})`,
                        onClick: onSelectAllCategories,
                    }}
                    secondaryAction={
                        onClearSearch
                            ? { label: "Clear search", onClick: onClearSearch }
                            : undefined
                    }
                />
            );
        }

        return (
            <EmptyState
                fullWidth={fullWidth}
                title="No products found"
                description={`Nothing matched "${trimmedQuery}". Try another search term.`}
                action={
                    onClearSearch
                        ? { label: "Clear search", onClick: onClearSearch }
                        : undefined
                }
            />
        );
    }

    return (
        <EmptyState
            fullWidth={fullWidth}
            title={`No products in ${selectedCategory}`}
            description="Nothing has been added to this category yet."
            action={
                selectedCategory !== "All"
                    ? { label: "Show all categories", onClick: onSelectAllCategories }
                    : undefined
            }
        />
    );
}

export default CatalogEmptyState;
