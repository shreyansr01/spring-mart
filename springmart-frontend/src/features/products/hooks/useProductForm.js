import { useEffect, useRef, useState } from "react";
import { showErrorToast } from "../../../shared/toast";
import { createEmptyProduct, toProductFieldValue } from "../form-utils";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_IMAGE_WIDTH = 1920;
const MAX_IMAGE_HEIGHT = 1080;

function revokeBlobUrl(url) {
    if (url?.startsWith("blob:")) {
        URL.revokeObjectURL(url);
    }
}

export function useProductForm() {
    const [product, setProduct] = useState(createEmptyProduct);
    const [image, setImage] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const redirectTimerRef = useRef(null);

    useEffect(() => () => revokeBlobUrl(imagePreview), [imagePreview]);

    useEffect(() => () => {
        if (redirectTimerRef.current) {
            clearTimeout(redirectTimerRef.current);
        }
    }, []);

    function handleChange(event) {
        const { name, value, type, checked } = event.target;

        setProduct((currentProduct) => ({
            ...currentProduct,
            [name]: toProductFieldValue(name, value, type, checked),
        }));

        if (errors[name]) {
            setErrors((currentErrors) => ({
                ...currentErrors,
                [name]: undefined,
            }));
        }
    }

    function clearSelectedImage(inputElement) {
        if (inputElement) {
            inputElement.value = "";
        }
        setImage(null);
        setImagePreview((currentPreview) => {
            revokeBlobUrl(currentPreview);
            return null;
        });
    }

    function handleImageChange(event) {
        const file = event.target.files?.[0];
        const inputElement = event.target;

        if (!file) {
            return;
        }

        if (file.size > MAX_IMAGE_BYTES) {
            showErrorToast("Image must be under 5MB.");
            clearSelectedImage(inputElement);
            return;
        }

        if (!file.type.startsWith("image/")) {
            showErrorToast("Please upload an image (JPG, PNG, WebP).");
            clearSelectedImage(inputElement);
            return;
        }

        const img = new Image();
        const objectUrl = URL.createObjectURL(file);

        img.onload = () => {
            if (img.width > MAX_IMAGE_WIDTH || img.height > MAX_IMAGE_HEIGHT) {
                showErrorToast("Image must be 1920x1080 or smaller.");
                setErrors((currentErrors) => ({
                    ...currentErrors,
                    image: "Image must be 1920x1080 or smaller.",
                }));
                clearSelectedImage(inputElement);
                URL.revokeObjectURL(objectUrl);
                return;
            }

            setImage(file);
            setImagePreview((currentPreview) => {
                revokeBlobUrl(currentPreview);
                return objectUrl;
            });
            setErrors((currentErrors) => ({
                ...currentErrors,
                image: undefined,
            }));
        };

        img.onerror = () => {
            showErrorToast("Could not read image. Please try another.");
            clearSelectedImage(inputElement);
            URL.revokeObjectURL(objectUrl);
        };

        img.src = objectUrl;
    }

    function resetForm() {
        setProduct(createEmptyProduct());
        setImage(null);
        setImagePreview((currentPreview) => {
            revokeBlobUrl(currentPreview);
            return null;
        });
        setErrors({});
    }

    function scheduleRedirect(callback, delayMs) {
        if (redirectTimerRef.current) {
            clearTimeout(redirectTimerRef.current);
        }
        redirectTimerRef.current = setTimeout(callback, delayMs);
    }

    return {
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
        resetForm,
        scheduleRedirect,
    };
}
