import React from "react";
import { FiX } from "react-icons/fi";
import styles from "../../styles/components/SearchStatusBar.module.scss";

function SearchStatusBar({
    searchQuery,
    selectedCategory,
    filteredCount,
    totalCount,
    onResetCategory,
    onClearSearch,
}) {
    const trimmedQuery = searchQuery.trim();
    if (!trimmedQuery) {
        return null;
    }

    return (
        <div className={styles.searchStatusBar}>
            <div className={styles.searchStatusText}>
                <span>
                    <strong>{filteredCount}</strong> {filteredCount === 1 ? "match" : "matches"} for{" "}
                    <strong>"{trimmedQuery}"</strong>
                </span>
                {selectedCategory !== "All" && (
                    <span>
                        {" "}
                        in <strong>{selectedCategory}</strong>
                    </span>
                )}
            </div>
            <div className={styles.searchStatusActions}>
                {selectedCategory !== "All" && totalCount > filteredCount && onResetCategory && (
                    <button
                        type="button"
                        className={styles.secondaryActionBtn}
                        onClick={onResetCategory}
                    >
                        All categories ({totalCount})
                    </button>
                )}
                {onClearSearch && (
                    <button
                        type="button"
                        className={styles.clearSearchBtn}
                        onClick={onClearSearch}
                        title="Clear search"
                    >
                        Clear <FiX />
                    </button>
                )}
            </div>
        </div>
    );
}

export default SearchStatusBar;
