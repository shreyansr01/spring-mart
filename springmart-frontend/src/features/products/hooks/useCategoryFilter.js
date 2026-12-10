import { useEffect, useMemo, useState } from "react";

export function useCategoryFilter(products, resetToken = 0) {
    const [selectedCategory, setSelectedCategory] = useState("All");

    useEffect(() => {
        setSelectedCategory("All");
    }, [resetToken]);

    const categories = useMemo(() => {
        if (!products || products.length === 0) {
            return ["All"];
        }
        const unique = Array.from(new Set(products.map((p) => p.category).filter(Boolean)));
        return ["All", ...unique];
    }, [products]);

    const filteredProducts = useMemo(() => {
        if (selectedCategory === "All") {
            return products;
        }
        return products.filter(
            (p) => p.category?.toLowerCase() === selectedCategory.toLowerCase()
        );
    }, [products, selectedCategory]);

    return {
        categories,
        selectedCategory,
        setSelectedCategory,
        filteredProducts,
    };
}
