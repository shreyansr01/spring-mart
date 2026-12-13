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

    function processImageFile(file, inputElement = null) {
        if (!file) {
            return;
        }

        if (file.size > MAX_IMAGE_BYTES) {
            showErrorToast("Image must be under 5 MB.");
            clearSelectedImage(inputElement);
            return;
        }

        if (!file.type.startsWith("image/")) {
            showErrorToast("Upload a JPG, PNG, or WebP image.");
            clearSelectedImage(inputElement);
            return;
        }

        const img = new Image();
        const objectUrl = URL.createObjectURL(file);

        img.onload = () => {
            if (img.width > MAX_IMAGE_WIDTH || img.height > MAX_IMAGE_HEIGHT) {
                showErrorToast("Keep images within 1920×1080 px.");
                setErrors((currentErrors) => ({
                    ...currentErrors,
                    image: "Keep images within 1920×1080 px.",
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
            showErrorToast("Couldn’t read that image. Try another file.");
            clearSelectedImage(inputElement);
            URL.revokeObjectURL(objectUrl);
        };

        img.src = objectUrl;
    }

    function handleImageChange(event) {
        processImageFile(event.target.files?.[0], event.target);
    }

    function handleImageDrop(file) {
        processImageFile(file);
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
        handleImageDrop,
        resetForm,
        scheduleRedirect,
    };
}
