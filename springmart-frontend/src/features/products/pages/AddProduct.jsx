import React from "react";
import { useNavigate } from "react-router-dom";
import { showErrorToast, showSuccessToast } from "../../../shared/toast";
import { createProduct } from "../api";
import ProductForm from "../components/ProductForm";
import {
    buildProductFormData,
    getFriendlyProductErrorMessage,
    validateProduct,
} from "../form-utils";
import { useProductForm } from "../hooks/useProductForm";

function AddProduct({ onProductUpdate }) {
    const navigate = useNavigate();
    const {
        product,
        image,
        imagePreview,
        errors,
        setErrors,
        loading,
        setLoading,
        handleChange,
        handleImageChange,
        handleImageDrop,
        resetForm,
        scheduleRedirect,
    } = useProductForm();

    async function handleSubmit(event) {
        event.preventDefault();

        const nextErrors = validateProduct(product, {
            requireImage: !image,
        });
        setErrors(nextErrors);

        if (Object.keys(nextErrors).length > 0) {
            showErrorToast("Check the highlighted fields.");
            return;
        }

        setLoading(true);
        let succeeded = false;

        try {
            const response = await createProduct(buildProductFormData(product, image));

            if (response.status === 201) {
                succeeded = true;
                showSuccessToast("Product added");
                onProductUpdate?.();
                resetForm();
                scheduleRedirect(() => navigate("/products"), 2000);
            }
        } catch (error) {
            showErrorToast(getFriendlyProductErrorMessage(error, "Couldn’t add product. Try again."));
        } finally {
            if (!succeeded) {
                setLoading(false);
            }
        }
    }

    return (
        <ProductForm
            title="Add Product"
            submitLabel="Add Product"
            loadingLabel="Adding..."
            product={product}
            imagePreview={imagePreview}
            errors={errors}
            loading={loading}
            onChange={handleChange}
            onImageChange={handleImageChange}
            onImageDrop={handleImageDrop}
            onSubmit={handleSubmit}
        />
    );
}

export default AddProduct;
