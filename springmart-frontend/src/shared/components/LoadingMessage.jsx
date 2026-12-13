import React from "react";
import styles from "../../styles/components/LoadingMessage.module.scss";

function LoadingMessage({
    message = "Starting the server...",
    subtitle = "It pauses when unused, so the first load can take a minute. Products will appear automatically.",
}) {
    return (
        <div className={styles.loadingMessage}>
            <div className={styles.progressBar}>
                <div className={styles.progressFill}></div>
            </div>

            <div className={styles.loadingContent}>
                <div className={styles.textContainer}>
                    <h4 className={styles.message}>{message}</h4>
                    {subtitle && <p className={styles.timeInfo}>{subtitle}</p>}
                </div>
            </div>
        </div>
    );
}

export default LoadingMessage;