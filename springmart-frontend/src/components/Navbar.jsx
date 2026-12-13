// src/components/Navbar.jsx
import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import SearchBar from "../shared/components/SearchBar";
import styles from "../styles/components/Navbar.module.scss";

function Navbar({ searchQuery = "", onSearch, onClearSearch, onResetApp }) {
    const location = useLocation();
    const [isOpen, setIsOpen] = useState(false);
    const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);

    const toggleMenu = () => {
        setIsOpen(!isOpen);
    };

    const closeMenu = () => {
        if (isMobile) {
            setIsOpen(false);
        }
    };

    useEffect(() => {
        const handleResize = () => {
            const mobile = window.innerWidth <= 768;
            setIsMobile(mobile);
            if (!mobile) {
                setIsOpen(false);
            }
        };

        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, []);

    useEffect(() => {
        document.body.style.overflow = isOpen ? "hidden" : "";
        return () => {
            document.body.style.overflow = "";
        };
    }, [isOpen]);

    useEffect(() => {
        setIsOpen(false);
    }, [location.pathname]);

    useEffect(() => {
        if (!isOpen) {
            return undefined;
        }

        function handleKeyDown(event) {
            if (event.key === "Escape") {
                setIsOpen(false);
            }
        }

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [isOpen]);

    const handleLogoClick = (e) => {
        e.preventDefault();
        closeMenu();
        onResetApp?.();
    };

    const handleHomeClick = (e) => {
        closeMenu();
        if (onResetApp) {
            onResetApp();
            e.preventDefault();
        }
    };

    return (
        <>
            <nav className={styles.navbar}>
                <div className={styles.navbarContent}>
                    <div className={styles.navbarLeft}>
                        <Link to="/" className={styles.logo} onClick={handleLogoClick}>
                            <svg
                                viewBox="0 0 24 24"
                                width="22"
                                height="22"
                                stroke="currentColor"
                                strokeWidth="1.85"
                                fill="none"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                className={styles.logoSvg}
                                aria-hidden="true"
                            >
                                <path d="M5.25 8.75h13.5l-.85 9.8a2.25 2.25 0 0 1-2.24 2.05H8.34a2.25 2.25 0 0 1-2.24-2.05l-.85-9.8Z" />
                                <path d="M8.75 8.75V6.6a3.25 3.25 0 0 1 6.5 0v2.15" />
                                <path d="M9 13.75h6" />
                            </svg>
                            <span className={styles.brand}>SpringMart</span>
                        </Link>
                    </div>

                    <div className={styles.navbarRight}>
                        <div className={styles.desktopNav}>
                            <Link
                                to="/"
                                className={location.pathname === "/" ? styles.active : ""}
                                onClick={handleHomeClick}
                            >
                                Home
                            </Link>
                            <Link
                                to="/products"
                                className={location.pathname === "/products" ? styles.active : ""}
                            >
                                Products
                            </Link>
                            <Link
                                to="/add"
                                className={location.pathname === "/add" ? styles.active : ""}
                            >
                                Add Product
                            </Link>
                        </div>

                        {!isMobile && (
                            <div className={styles.searchContainer}>
                                <SearchBar
                                    searchQuery={searchQuery}
                                    onSearch={onSearch}
                                    onClear={onClearSearch}
                                />
                            </div>
                        )}

                        <button
                            className={`${styles.hamburger} ${isOpen ? styles.isActive : ""}`}
                            onClick={toggleMenu}
                            aria-label="Toggle menu"
                            aria-expanded={isOpen}
                        >
                            <span className={styles.hamburgerBox}>
                                <span className={styles.hamburgerInner}></span>
                            </span>
                        </button>
                    </div>
                </div>
            </nav>

            {isMobile && (
                <>
                    {isOpen && (
                        <div
                            className={styles.mobileBackdrop}
                            onClick={closeMenu}
                            aria-hidden="true"
                        />
                    )}
                    <div className={`${styles.mobileMenu} ${isOpen ? styles.show : ""}`}>
                        <div className={styles.mobileSearch}>
                            <SearchBar
                                searchQuery={searchQuery}
                                onSearch={(query) => {
                                    onSearch(query);
                                    closeMenu();
                                }}
                                onClear={onClearSearch}
                            />
                        </div>
                        <div className={styles.mobileLinks}>
                            <Link
                                to="/"
                                className={location.pathname === "/" ? styles.active : ""}
                                onClick={handleHomeClick}
                            >
                                Home
                            </Link>
                            <Link
                                to="/products"
                                className={location.pathname === "/products" ? styles.active : ""}
                                onClick={closeMenu}
                            >
                                Products
                            </Link>
                            <Link
                                to="/add"
                                className={location.pathname === "/add" ? styles.active : ""}
                                onClick={closeMenu}
                            >
                                Add Product
                            </Link>
                        </div>
                    </div>
                </>
            )}
        </>
    );
}

export default Navbar;
