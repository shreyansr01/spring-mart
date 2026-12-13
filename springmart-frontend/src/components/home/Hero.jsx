import React from "react";
import styles from "../../styles/components/home/Hero.module.scss";

const Hero = () => {
  return (
    <section className={styles.hero}>
      <div className={styles.heroContent}>
        <h1 className={styles.heroTitle}>
          Everyday goods,<br />
          ready to browse.
        </h1>
        
        <p className={styles.heroSubtitle}>
          Search items, check stock, or add your own.
        </p>
      </div>
    </section>
  );
};

export default Hero;
