import React, { useEffect } from "react";
import ReactDOM from "react-dom";
import { FiEdit, FiX } from "react-icons/fi";
import styles from "../../../styles/components/ProductDetailModal.module.scss";
import { toBoolean } from "../form-utils";

function formatReleaseDate(value) {
    if (!value) {
        return null;
    }

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
        return null;
    }

    return new Intl.DateTimeFormat("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
    }).format(date);
}

function ProductDetailModal({ isOpen, product, imageUrl, onClose, onEdit }) {
    useEffect(() => {
        if (!isOpen) {
            return undefined;
        }

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        function handleKeyDown(event) {
            if (event.key === "Escape") {
                onClose();
            }
        }

        window.addEventListener("keydown", handleKeyDown);
        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [isOpen, onClose]);

    if (!isOpen || !product) {
        return null;
    }

    const { name, brand, category, price, quantity, inStock: rawInStock, releaseDate, description } = product;
    const inStock = toBoolean(rawInStock);
    const formattedPrice = new Intl.NumberFormat("en-IN").format(Number(price) || 0);
    const formattedDate = formatReleaseDate(releaseDate);
    const hasQuantity = quantity !== undefined && quantity !== null && quantity !== "";

    function handleBackdropClick(event) {
        if (event.target === event.currentTarget) {
            onClose();
        }
    }

    function handleImageError(event) {
        event.target.onerror = null;
        event.target.src = "/no_image.jpg";
    }

    return ReactDOM.createPortal(
        <div className={styles.modalOverlay} onClick={handleBackdropClick}>
            <div
                className={styles.modalContent}
                role="dialog"
                aria-modal="true"
                aria-labelledby="product-detail-title"
            >
                <button
                    type="button"
                    className={styles.closeButton}
                    onClick={onClose}
                    aria-label="Close product details"
                >
                    <FiX />
                </button>

                <div className={styles.imageStage}>
                    <img
                        src={imageUrl}
                        alt={name}
                        className={styles.productImage}
                        onError={handleImageError}
                    />
                </div>

                <div className={styles.detailsPane}>
                    <div className={styles.metaInfo}>
                        <span>{brand}</span>
                        <span className={styles.separator}>/</span>
                        <span>{category}</span>
                    </div>

                    <h2 id="product-detail-title" className={styles.title}>{name}</h2>

                    <div className={styles.priceRow}>
                        <span className={styles.price}>₹{formattedPrice}</span>
                        <span className={`${styles.stockBadge} ${inStock ? styles.inStock : styles.outOfStock}`}>
                            <span className={styles.stockDot}></span>
                            {inStock ? "In stock" : "Out of stock"}
                        </span>
                    </div>

                    {description?.trim() && (
                        <p className={styles.description}>{description}</p>
                    )}

                    {(hasQuantity || formattedDate) && (
                        <dl className={styles.specList}>
                            {hasQuantity && (
                                <div className={styles.specItem}>
                                    <dt>Quantity</dt>
                                    <dd>{quantity} {Number(quantity) === 1 ? "unit" : "units"}</dd>
                                </div>
                            )}
                            {formattedDate && (
                                <div className={styles.specItem}>
                                    <dt>Release Date</dt>
                                    <dd>{formattedDate}</dd>
                                </div>
                            )}
                        </dl>
                    )}

                    <div className={styles.actions}>
                        <button
                            type="button"
                            className={styles.secondaryButton}
                            onClick={onClose}
                        >
                            Close
                        </button>
                        <button
                            type="button"
                            className={styles.primaryButton}
                            onClick={() => {
                                onClose();
                                onEdit?.();
                            }}
                        >
                            <FiEdit />
                            Edit
                        </button>
                    </div>
                </div>
            </div>
        </div>,
        document.body
    );
}

export default ProductDetailModal;
