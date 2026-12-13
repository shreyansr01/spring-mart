import React, { useState } from "react";
import { FiEdit, FiTrash2 } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import styles from "../../../styles/components/ProductCard.module.scss";
import ConfirmationModal from "../../../shared/components/ConfirmationModal";
import { showErrorToast, showSuccessToast } from "../../../shared/toast";
import { deleteProduct, getProductImageUrl } from "../api";
import { toBoolean } from "../form-utils";
import ProductDetailModal from "./ProductDetailModal";

function ProductCard({ product, imageVersion, onProductDelete }) {
    const { id, name, brand, price, inStock: rawInStock, category } = product;
    const inStock = toBoolean(rawInStock);
    const navigate = useNavigate();
    const formattedPrice = new Intl.NumberFormat("en-IN").format(Number(price) || 0);

    const [showDetailModal, setShowDetailModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    const imageUrl = getProductImageUrl(id, imageVersion);

    function handleCardKeyDown(event) {
        if ((event.key === "Enter" || event.key === " ") && event.target === event.currentTarget) {
            event.preventDefault();
            setShowDetailModal(true);
        }
    }

    function handleImageError(event) {
        event.target.onerror = null;
        event.target.src = "/no_image.jpg";
    }

    async function handleConfirmDelete() {
        setIsDeleting(true);

        try {
            const status = await deleteProduct(id);

            if (status === 204) {
                showSuccessToast("Product deleted");
                onProductDelete?.();
            } else {
                showErrorToast("Couldn’t delete product");
            }
        } catch (error) {
            if (error?.status === 404) {
                showErrorToast("Product already deleted");
                onProductDelete?.();
            } else {
                showErrorToast("Couldn’t delete product. Try again.");
            }
        } finally {
            setIsDeleting(false);
            setShowDeleteModal(false);
        }
    }

    return (
        <>
            <div
                className={`${styles.productCard} ${!inStock ? styles.outOfStockCard : ""}`}
                role="button"
                tabIndex={0}
                onClick={() => setShowDetailModal(true)}
                onKeyDown={handleCardKeyDown}
                aria-label={`View details for ${name}`}
            >
                <div className={styles.imageContainer}>
                    <img
                        src={imageUrl}
                        alt={name}
                        className={styles.productImage}
                        onError={handleImageError}
                        loading="lazy"
                    />
                    <div className={styles.floatingActions}>
                        <button
                            type="button"
                            className={`${styles.actionBtn} ${styles.editBtn}`}
                            onClick={(e) => {
                                e.stopPropagation();
                                navigate(`/edit/${id}`);
                            }}
                            title="Edit product"
                            aria-label={`Edit ${name}`}
                        >
                            <FiEdit />
                        </button>
                        <button
                            type="button"
                            className={`${styles.actionBtn} ${styles.deleteBtn}`}
                            onClick={(e) => {
                                e.stopPropagation();
                                setShowDeleteModal(true);
                            }}
                            title="Delete product"
                            aria-label={`Delete ${name}`}
                        >
                            <FiTrash2 />
                        </button>
                    </div>
                </div>
                <div className={styles.productDetails}>
                    <div className={styles.metaInfo}>
                        <span className={styles.brand} title={brand}>
                            {brand}
                        </span>
                        <span className={styles.separator}>/</span>
                        <span className={styles.category} title={category}>
                            {category}
                        </span>
                    </div>
                    <h3 className={styles.productTitle} title={name}>{name}</h3>
                    <div className={styles.priceRow}>
                        <span className={styles.price} title={`₹${formattedPrice}`}>₹{formattedPrice}</span>
                        <span className={`${styles.stockBadge} ${inStock ? styles.inStock : styles.outOfStock}`}>
                            <span className={styles.stockDot}></span>
                            {inStock ? "In stock" : "Out of stock"}
                        </span>
                    </div>
                </div>
            </div>

            <ProductDetailModal
                isOpen={showDetailModal}
                product={product}
                imageUrl={imageUrl}
                onClose={() => setShowDetailModal(false)}
                onEdit={() => navigate(`/edit/${id}`)}
            />

            <ConfirmationModal
                isOpen={showDeleteModal}
                onClose={() => setShowDeleteModal(false)}
                onConfirm={handleConfirmDelete}
                title={`Delete "${name}"?`}
                message="This permanently removes it from the catalog."
                confirmText="Delete"
                cancelText="Cancel"
                loadingText="Deleting..."
                type="danger"
                loading={isDeleting}
            />
        </>
    );
}

export default ProductCard;
