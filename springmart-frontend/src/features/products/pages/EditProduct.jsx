import React, { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { showErrorToast, showSuccessToast } from "../../../shared/toast";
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
        scheduleRedirect,
    } = useProductForm();

    useEffect(() => {
        let isMounted = true;

        async function loadProduct() {
            setLoading(true);

            try {
                const data = await getProductById(id);

                if (!isMounted) {
                    return;
                }

                setProduct(normalizeProductForForm(data));

                if (data.imageName) {
                    setImagePreview(getProductImageUrl(id));
                }
            } catch {
                if (isMounted) {
                    showErrorToast("Could not load product. Please try again.");
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        }

        loadProduct();

        return () => {
            isMounted = false;
        };
    }, [id, setImagePreview, setLoading, setProduct]);

    async function handleSubmit(event) {
        event.preventDefault();

        const nextErrors = validateProduct(product);
        setErrors(nextErrors);

        if (Object.keys(nextErrors).length > 0) {
            showErrorToast("Please fill in all required fields.");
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
            showErrorToast(getFriendlyProductErrorMessage(error, "Could not update product. Please try again."));
        } finally {
            if (!succeeded) {
                setLoading(false);
            }
        }
    }

    return (
        <ProductForm
            title="Edit Product"
            submitLabel="Save Changes"
            loadingLabel="Saving..."
            product={product}
            imagePreview={imagePreview}
            previewLabel={image ? "New image" : imagePreview ? "Current image" : undefined}
            errors={errors}
            loading={loading}
            onChange={handleChange}
            onImageChange={handleImageChange}
            onSubmit={handleSubmit}
        />
    );
}

export default EditProduct;
