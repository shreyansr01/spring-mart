import React from "react";
import styles from "../../../styles/components/CategoryFilters.module.scss";

function CategoryFilters({
    categories,
    selectedCategory,
    onSelectCategory,
    ariaLabel = "Filter products by category",
}) {
    if (!categories || categories.length <= 1) {
        return null;
    }

    return (
        <div className={styles.categoryFilters} role="tablist" aria-label={ariaLabel}>
            {categories.map((category) => {
                const isActive = selectedCategory.toLowerCase() === category.toLowerCase();
                return (
                    <button
                        key={category}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        className={`${styles.filterPill} ${isActive ? styles.activePill : ""}`}
                        onClick={() => onSelectCategory(category)}
                    >
                        {category}
                    </button>
                );
            })}
        </div>
    );
}

export default CategoryFilters;
