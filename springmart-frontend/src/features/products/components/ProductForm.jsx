import React, { useState, useEffect, useRef } from "react";
import { FiCheck, FiChevronDown, FiUploadCloud } from "react-icons/fi";
import LoadingMessage from "../../../shared/components/LoadingMessage";
import styles from "../../../styles/components/AddProduct.module.scss";
import { PRODUCT_CATEGORIES } from "../form-utils";

const CATEGORY_OPTIONS = ["", ...PRODUCT_CATEGORIES];

function ProductForm({
    title,
    submitLabel,
    loadingLabel,
    product,
    imagePreview,
    errors,
    loading,
    isFetching = false,
    previewLabel,
    onChange,
    onImageChange,
    onImageDrop,
    onCancel,
    onSubmit,
}) {
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [highlightedIndex, setHighlightedIndex] = useState(0);
    const [isDragging, setIsDragging] = useState(false);
    const dropdownRef = useRef(null);

    useEffect(() => {
        function handleClickOutside(event) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsDropdownOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    useEffect(() => {
        if (isDropdownOpen) {
            const currentIndex = CATEGORY_OPTIONS.indexOf(product.category);
            setHighlightedIndex(currentIndex >= 0 ? currentIndex : 0);
        }
    }, [isDropdownOpen, product.category]);

    function selectCategory(value) {
        onChange({ target: { name: "category", value } });
        setIsDropdownOpen(false);
    }

    function handleCategoryKeyDown(event) {
        if (event.key === "Escape") {
            setIsDropdownOpen(false);
            return;
        }

        if (event.key === "ArrowDown") {
            event.preventDefault();
            if (!isDropdownOpen) {
                setIsDropdownOpen(true);
            } else {
                setHighlightedIndex((prev) => (prev + 1) % CATEGORY_OPTIONS.length);
            }
            return;
        }

        if (event.key === "ArrowUp") {
            event.preventDefault();
            if (!isDropdownOpen) {
                setIsDropdownOpen(true);
            } else {
                setHighlightedIndex((prev) => (prev - 1 + CATEGORY_OPTIONS.length) % CATEGORY_OPTIONS.length);
            }
            return;
        }

        if (event.key === "Home" && isDropdownOpen) {
            event.preventDefault();
            setHighlightedIndex(0);
            return;
        }

        if (event.key === "End" && isDropdownOpen) {
            event.preventDefault();
            setHighlightedIndex(CATEGORY_OPTIONS.length - 1);
            return;
        }

        if ((event.key === "Enter" || event.key === " ") && isDropdownOpen) {
            event.preventDefault();
            selectCategory(CATEGORY_OPTIONS[highlightedIndex]);
        }
    }

    function handleDragOver(event) {
        event.preventDefault();
        if (!isDragging) {
            setIsDragging(true);
        }
    }

    function handleDragLeave(event) {
        event.preventDefault();
        if (!event.currentTarget.contains(event.relatedTarget)) {
            setIsDragging(false);
        }
    }

    function handleDrop(event) {
        event.preventDefault();
        setIsDragging(false);
        const file = event.dataTransfer?.files?.[0];
        if (file) {
            onImageDrop?.(file);
        }
    }

    if (isFetching) {
        return (
            <div className={styles.pageWrapper}>
                <h1 className={styles.pageTitle}>{title}</h1>
                <div className={styles.fetchingContainer}>
                    <LoadingMessage
                        message="Loading product..."
                        subtitle=""
                    />
                </div>
            </div>
        );
    }

    return (
        <div className={styles.pageWrapper}>
            <h1 className={styles.pageTitle}>{title}</h1>
            <div className={`${styles.addProductContainer} ${loading ? styles.loading : ""}`}>
                <form onSubmit={onSubmit} className={styles.productForm} noValidate>
                <div className={styles.formColumns}>
                    {/* Left Column: Essential Product Data */}
                    <div className={styles.columnLeft}>
                        <div className={styles.formGroup}>
                            <label htmlFor="name">Name</label>
                            <input
                                id="name"
                                name="name"
                                value={product.name}
                                onChange={onChange}
                                placeholder="Wireless Headphones"
                                required
                                className={`${styles.styledInput} ${errors.name ? styles.invalid : ""}`}
                                aria-describedby={errors.name ? "name-error" : undefined}
                            />
                            {errors.name && <span id="name-error" className={styles.validationMessage}>{errors.name}</span>}
                        </div>

                        <div className={styles.formRow}>
                            <div className={styles.formGroup}>
                                <label htmlFor="brand">Brand</label>
                                <input
                                    id="brand"
                                    name="brand"
                                    value={product.brand}
                                    onChange={onChange}
                                    placeholder="Sony"
                                    required
                                    className={`${styles.styledInput} ${errors.brand ? styles.invalid : ""}`}
                                    aria-describedby={errors.brand ? "brand-error" : undefined}
                                />
                                {errors.brand && <span id="brand-error" className={styles.validationMessage}>{errors.brand}</span>}
                            </div>

                            <div className={styles.formGroup}>
                                <label htmlFor="category">Category</label>
                                <div className={styles.customSelectWrapper} ref={dropdownRef}>
                                    <button
                                        id="category"
                                        type="button"
                                        className={`${styles.customSelectTrigger} ${isDropdownOpen ? styles.open : ""} ${!product.category ? styles.placeholder : ""} ${errors.category ? styles.invalid : ""}`}
                                        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                                        onKeyDown={handleCategoryKeyDown}
                                        aria-haspopup="listbox"
                                        aria-expanded={isDropdownOpen}
                                    >
                                        <span>{product.category || "Select category"}</span>
                                        <FiChevronDown className={styles.arrowIcon} />
                                    </button>
                                    {isDropdownOpen && (
                                        <ul className={styles.customSelectOptions} role="listbox">
                                            {CATEGORY_OPTIONS.map((category, index) => {
                                                const isSelected = product.category === category;
                                                const isHighlighted = highlightedIndex === index;
                                                return (
                                                    <li
                                                        key={category || "__empty__"}
                                                        className={`${styles.customSelectOption} ${isSelected ? styles.selected : ""} ${isHighlighted ? styles.highlighted : ""}`}
                                                        role="option"
                                                        aria-selected={isSelected}
                                                        onMouseEnter={() => setHighlightedIndex(index)}
                                                        onClick={() => selectCategory(category)}
                                                    >
                                                        {category || "Select category"}
                                                    </li>
                                                );
                                            })}
                                        </ul>
                                    )}
                                </div>
                                {errors.category && <span id="category-error" className={styles.validationMessage}>{errors.category}</span>}
                            </div>
                        </div>

                        <div className={styles.formRow}>
                            <div className={styles.formGroup}>
                                <label htmlFor="price">Price (₹)</label>
                                <input
                                    id="price"
                                    type="number"
                                    name="price"
                                    value={product.price}
                                    onChange={onChange}
                                    placeholder="0"
                                    required
                                    min="0"
                                    step="1"
                                    className={`${styles.styledInput} ${errors.price ? styles.invalid : ""}`}
                                    aria-describedby={errors.price ? "price-error" : undefined}
                                />
                                {errors.price && <span id="price-error" className={styles.validationMessage}>{errors.price}</span>}
                            </div>

                            <div className={styles.formGroup}>
                                <label htmlFor="quantity">Quantity</label>
                                <input
                                    id="quantity"
                                    type="number"
                                    name="quantity"
                                    value={product.quantity}
                                    onChange={onChange}
                                    placeholder="0"
                                    min="0"
                                    className={`${styles.styledInput} ${errors.quantity ? styles.invalid : ""}`}
                                    aria-describedby={errors.quantity ? "quantity-error" : undefined}
                                />
                                {errors.quantity && <span id="quantity-error" className={styles.validationMessage}>{errors.quantity}</span>}
                            </div>
                        </div>

                        <div className={`${styles.formGroup} ${styles.lastFormGroup}`}>
                            <div className={styles.labelWithCounter}>
                                <label className={styles.fieldLabel} htmlFor="description">Description</label>
                                <span
                                    id="description-info"
                                    className={`${styles.charCount} ${product.description.length > 500 ? styles.charCountError : ""}`}
                                >
                                    {product.description.length}/500
                                </span>
                            </div>
                            <textarea
                                id="description"
                                name="description"
                                value={product.description}
                                onChange={onChange}
                                placeholder="Specs, materials, or notes..."
                                maxLength="500"
                                className={styles.styledTextarea}
                                aria-describedby="description-info"
                            />
                        </div>
                    </div>

                    {/* Right Column: Image, Attributes & Action */}
                    <div className={styles.columnRight}>
                        <div className={styles.formGroup}>
                            <label className={styles.fieldLabel} htmlFor="image">Image</label>
                            <div className={styles.fileUploadContainer}>
                                <input
                                    id="image"
                                    type="file"
                                    accept="image/*"
                                    onChange={onImageChange}
                                    className={styles.hiddenFileInput}
                                    aria-describedby={errors.image ? "image-error" : "image-info"}
                                />
                                <label
                                    htmlFor="image"
                                    className={`${styles.uploadDropzone} ${imagePreview ? styles.hasPreview : ""} ${isDragging ? styles.dragging : ""} ${errors.image ? styles.invalid : ""}`}
                                    onDragOver={handleDragOver}
                                    onDragLeave={handleDragLeave}
                                    onDrop={handleDrop}
                                >
                                    {imagePreview ? (
                                        <>
                                            <img
                                                src={imagePreview}
                                                alt="Preview"
                                                className={styles.previewImg}
                                                onError={(event) => {
                                                    event.target.onerror = null;
                                                    event.target.src = "/no_image.jpg";
                                                }}
                                            />
                                            <span className={styles.previewHint}>
                                                {previewLabel ? `${previewLabel} • ` : ""}Click or drop to replace
                                            </span>
                                        </>
                                    ) : (
                                        <>
                                            <div className={styles.uploadIconBadge}>
                                                <FiUploadCloud className={styles.uploadIcon} />
                                            </div>
                                            <span className={styles.uploadTitle}>Drop an image, or click to browse</span>
                                            <span className={styles.uploadSpecs}>JPG, PNG, WebP • Max 5 MB, 1920×1080</span>
                                        </>
                                    )}
                                </label>
                            </div>
                            {errors.image ? (
                                <span id="image-error" className={styles.validationMessage}>{errors.image}</span>
                            ) : null}
                        </div>

                        <div className={styles.formRow}>
                            <div className={styles.formGroup}>
                                <label className={styles.fieldLabel} htmlFor="releaseDate">Release Date</label>
                                <input
                                    id="releaseDate"
                                    type="date"
                                    name="releaseDate"
                                    value={product.releaseDate}
                                    onChange={onChange}
                                    className={styles.styledInput}
                                />
                            </div>

                            <div className={styles.formGroup}>
                                <label className={styles.fieldLabel} htmlFor="inStock">Availability</label>
                                <button
                                    type="button"
                                    id="inStock"
                                    role="switch"
                                    aria-checked={Boolean(product.inStock)}
                                    className={`${styles.availabilityToggleCard} ${product.inStock ? styles.isInStock : styles.isOutOfStock}`}
                                    onClick={() => {
                                        onChange({
                                            target: {
                                                name: "inStock",
                                                type: "checkbox",
                                                checked: !product.inStock,
                                            },
                                        });
                                    }}
                                >
                                    <span className={styles.statusText}>
                                        {product.inStock ? "In stock" : "Out of stock"}
                                    </span>
                                    <div className={styles.toggleTrack}>
                                        <span className={styles.toggleThumb}></span>
                                    </div>
                                </button>
                            </div>
                        </div>

                        <div className={styles.actionSection}>
                            <div className={styles.actionButtons}>
                                {onCancel && (
                                    <button
                                        type="button"
                                        className={styles.cancelButton}
                                        onClick={onCancel}
                                        disabled={loading}
                                    >
                                        Cancel
                                    </button>
                                )}
                                <button
                                    type="submit"
                                    className={styles.styledButton}
                                    disabled={loading}
                                    aria-busy={loading}
                                >
                                    {loading ? (
                                        <span>{loadingLabel}</span>
                                    ) : (
                                        <>
                                            <FiCheck style={{ marginRight: "0.4rem" }} />
                                            {submitLabel}
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </form>
        </div>
    </div>
    );
}

export default ProductForm;