import React, { useCallback, useEffect, useState } from "react";
import { FiAlertCircle } from "react-icons/fi";
import { useNavigate, useParams } from "react-router-dom";
import { EmptyState, ErrorState } from "../../../shared/components/UIStates";
import { showErrorToast, showSuccessToast } from "../../../shared/toast";
import styles from "../../../styles/components/AddProduct.module.scss";
import { getProductById, getProductImageUrl, updateProduct } from "../api";
import ProductForm from "../components/ProductForm";
import {
    buildProductFormData,
    getFriendlyProductErrorMessage,
    normalizeProductForForm,
    validateProduct,
} from "../form-utils";
import { useProductForm } from "../hooks/useProductForm";

function EditProduct({ onProductUpdate }) {
    const { id } = useParams();
    const navigate = useNavigate();
    const [isFetching, setIsFetching] = useState(true);
    const [fetchError, setFetchError] = useState(null);
    const {
        product,
        setProduct,
        image,
        imagePreview,
        setImagePreview,
        errors,
        setErrors,
        loading,
        setLoading,
        handleChange,
        handleImageChange,
        handleImageDrop,
        scheduleRedirect,
    } = useProductForm();

    const loadProduct = useCallback(async (isMountedCheck = () => true) => {
        setIsFetching(true);
        setFetchError(null);

        try {
            const data = await getProductById(id);

            if (!isMountedCheck()) {
                return;
            }

            setProduct(normalizeProductForForm(data));

            if (data.imageName) {
                setImagePreview(getProductImageUrl(id));
            }
        } catch (error) {
            if (!isMountedCheck()) {
                return;
            }

            if (error?.status === 404) {
                setFetchError({
                    notFound: true,
                    message: "It may have been deleted.",
                });
            } else {
                setFetchError({
                    notFound: false,
                    message: "The server may still be waking up, or your connection dropped.",
                });
            }
        } finally {
            if (isMountedCheck()) {
                setIsFetching(false);
            }
        }
    }, [id, setImagePreview, setProduct]);

    useEffect(() => {
        let isMounted = true;
        loadProduct(() => isMounted);

        return () => {
            isMounted = false;
        };
    }, [loadProduct]);

    async function handleSubmit(event) {
        event.preventDefault();

        const nextErrors = validateProduct(product);
        setErrors(nextErrors);

        if (Object.keys(nextErrors).length > 0) {
            showErrorToast("Check the highlighted fields.");
            return;
        }

        setLoading(true);
        let succeeded = false;

        try {
            await updateProduct(id, buildProductFormData(product, image));
            succeeded = true;
            showSuccessToast("Product updated");
            onProductUpdate?.();
            scheduleRedirect(() => navigate("/products"), 1500);
        } catch (error) {
            showErrorToast(getFriendlyProductErrorMessage(error, "Couldn’t update product. Try again."));
        } finally {
            if (!succeeded) {
                setLoading(false);
            }
        }
    }

    if (!isFetching && fetchError) {
        return (
            <div className={styles.pageWrapper}>
                <h1 className={styles.pageTitle}>Edit Product</h1>
                {fetchError.notFound ? (
                    <EmptyState
                        icon={FiAlertCircle}
                        title="Product not found"
                        description={fetchError.message}
                        action={{
                            label: "All products",
                            onClick: () => navigate("/products"),
                        }}
                    />
                ) : (
                    <ErrorState
                        title="Couldn’t load product"
                        description={fetchError.message}
                        onRetry={() => loadProduct()}
                    />
                )}
            </div>
        );
    }

    return (
        <ProductForm
            title="Edit Product"
            submitLabel="Save"
            loadingLabel="Saving..."
            product={product}
            imagePreview={imagePreview}
            previewLabel={image ? "New image" : imagePreview ? "Current image" : undefined}
            errors={errors}
            loading={loading}
            isFetching={isFetching}
            onChange={handleChange}
            onImageChange={handleImageChange}
            onImageDrop={handleImageDrop}
            onCancel={() => navigate("/products")}
            onSubmit={handleSubmit}
        />
    );
}

export default EditProduct;
