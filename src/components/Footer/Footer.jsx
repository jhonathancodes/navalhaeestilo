// src/components/Footer/Footer.jsx
import React from 'react';
import { FaInstagram, FaWhatsapp } from 'react-icons/fa';
import styles from './Footer.module.css';
import nvLogo from '../../assets/nv.jpg';

const Footer = () => {
  return (
    <footer className={styles.footer}>
      <div className={styles.footerContent}>
        {/* Seção Principal */}
        <div className={styles.mainSection}>
          <h3 className={styles.businessName}>Andrade Barber</h3>
          <p className={styles.address}>
            Av. Estrada Itaquera, Guaianases 2766
          </p>
        </div>

        {/* Seção Redes Sociais */}
        <div className={styles.socialSection}>
          <h4 className={styles.sectionTitle}>Redes Sociais</h4>
          <div className={styles.socialLinks}>
            <a 
              href="https://www.instagram.com/andradebarber__" 
              target="_blank" 
              rel="noopener noreferrer"
              className={styles.socialLink}
            >
              <FaInstagram className={styles.socialIcon} />
              Instagram
            </a>
            <a 
              href="https://wa.me/5511988862987" 
              target="_blank" 
              rel="noopener noreferrer"
              className={styles.socialLink}
            >
              <FaWhatsapp className={styles.socialIcon} />
              WhatsApp
            </a>
          </div>
        </div>

        {/* Seção Copyright e Desenvolvedor */}
        <div className={styles.bottomSection}>
          <p className={styles.copyright}>
            &copy; {new Date().getFullYear()} Andrade Barber. Todos os direitos reservados.
          </p>
          <div className={styles.developer}>
            <span className={styles.developedBy}>Desenvolvido por</span>
            <a 
              href="https://novafront.com.br/web/" 
              target="_blank" 
              rel="noopener noreferrer"
              className={styles.developerLink}
            >
              <img 
                src={nvLogo} 
                alt="NovaFront - Desenvolvimento Web" 
                className={styles.logo}
              />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
