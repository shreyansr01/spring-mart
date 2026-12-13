import React from "react";
import { FiAlertCircle, FiRefreshCw, FiShoppingBag } from "react-icons/fi";
import styles from "../../styles/components/UIStates.module.scss";

export function EmptyState({
    title = "Nothing here",
    description = "No matching items.",
    action,
    secondaryAction,
    icon: Icon = FiShoppingBag,
    fullWidth = false,
}) {
    return (
        <div className={`${styles.uiState} ${fullWidth ? styles.fullWidth : ""}`}>
            <div className={styles.iconWrapper}>
                <Icon className={styles.icon} />
            </div>
            <h3 className={styles.title}>{title}</h3>
            {description && <p className={styles.description}>{description}</p>}
            {(action || secondaryAction) && (
                <div className={styles.actions}>
                    {action && (
                        <button type="button" className={styles.actionButton} onClick={action.onClick}>
                            {action.label}
                        </button>
                    )}
                    {secondaryAction && (
                        <button type="button" className={styles.secondaryButton} onClick={secondaryAction.onClick}>
                            {secondaryAction.label}
                        </button>
                    )}
                </div>
            )}
        </div>
    );
}

export function ErrorState({
    title = "Couldn’t load this view",
    description = "Check your connection and try again.",
    onRetry,
    fullWidth = false,
}) {
    return (
        <div className={`${styles.uiState} ${fullWidth ? styles.fullWidth : ""}`}>
            <div className={styles.iconWrapper}>
                <FiAlertCircle className={styles.icon} />
            </div>
            <h3 className={styles.title}>{title}</h3>
            {description && <p className={styles.description}>{description}</p>}
            {onRetry && (
                <button type="button" className={styles.actionButton} onClick={onRetry}>
                    <FiRefreshCw className={styles.buttonIcon} />
                    Try again
                </button>
            )}
        </div>
    );
}
