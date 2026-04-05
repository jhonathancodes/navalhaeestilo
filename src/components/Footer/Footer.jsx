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
          <h3 className={styles.businessName}>Navalha e Estilo</h3>
          <p className={styles.address}>
            Av. José Pinheiro Borges, S/N - Itaquera, São Paulo - SP, 08220-900<br />
          </p>
        </div>

        {/* Seção Redes Sociais */}
        <div className={styles.socialSection}>
          <h4 className={styles.sectionTitle}>Redes Sociais</h4>
          <div className={styles.socialLinks}>
            <a 
              href="https://www.instagram.com/anhangueraedu" 
              target="_blank" 
              rel="noopener noreferrer"
              className={styles.socialLink}
            >
              <FaInstagram className={styles.socialIcon} />
              Instagram
            </a>
            <a 
              href="https://wa.me/5511962619817" 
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
            &copy; {new Date().getFullYear()} Navalha e Estilo. Todos os direitos reservados.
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
