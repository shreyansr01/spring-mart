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
                                width="24"
                                height="24"
                                stroke="currentColor"
                                strokeWidth="2.2"
                                fill="none"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                className={styles.logoSvg}
                            >
                                <circle cx="9" cy="20" r="1" fill="currentColor" />
                                <circle cx="18" cy="20" r="1" fill="currentColor" />
                                <path d="M3 3h2.5l2 11h12l2.5-8H6.5" />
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
