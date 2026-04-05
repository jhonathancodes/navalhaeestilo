// src/pages/Home.jsx
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Button from '../components/Button/Button';
import styles from './Home.module.css';
import plbgImage from '../assets/plbg.png';
import img1 from '../assets/img1.JPG';
import img2 from '../assets/img2.JPG';
import img3 from '../assets/img3.JPG';
import img4 from '../assets/img4.JPG';
import img5 from '../assets/img5.JPG';
import img6 from '../assets/img6.JPG';

const Home = () => {
  const { currentUser, userRole, loading } = useAuth();
  const [imageLoadStates, setImageLoadStates] = useState({});

  const clientImages = [
    { src: img1, alt: "Cliente satisfeito 1" },
    { src: img2, alt: "Cliente satisfeito 2" },
    { src: img3, alt: "Cliente satisfeito 3" },
    { src: img4, alt: "Cliente satisfeito 4" },
    { src: img5, alt: "Cliente satisfeito 5" },
    { src: img6, alt: "Cliente satisfeito 6" }
  ];

  const services = [
    { name: 'Corte Disfarçado', price: 35.00 },
    { name: 'Corte + Barba', price: 45.00 },
    { name: 'Corte + Barba + Sobrancelha', price: 60.00 },
    { name: 'Corte Infantil', price: 20.00 },
  ];

  const handleImageLoad = (index) => {
    setImageLoadStates(prev => ({
      ...prev,
      [index]: true
    }));
  };

  const handleImageError = (index) => {
    console.log(`Erro ao carregar imagem ${index + 1}`);
  };

  if (loading) {
    return null;
  }

  return (
    <div className={styles.homeContainer}>
      <div className={styles.contentWrapper}>
        <div className={styles.leftSection}>
          <div className={styles.brandContainer}>
            <h1 className={styles.brandTitle}>
              NAVALHA E <br />
              <span className={styles.brandName}>ESTILO</span><br />
            </h1>
          </div>

          <div className={styles.mainContent}>
            <h2 className={styles.heroTitle}>
              É possível reinventar<br />
              o conceito de barbearia.
            </h2>

            <p className={styles.heroSubtitle}>
              Queremos que todos os nossos clientes possam sair mais<br />
              felizes do que quando entraram na Navalha e Estilo.
            </p>

            {!currentUser ? (
              <Link to="/login" className={styles.ctaLink}>
                <Button variant="primary" className={styles.ctaButton}>
                  Agende Seu Horário
                </Button>
              </Link>
            ) : (
              <div className={styles.loggedInMessage}>
                {userRole === 'client' && (
                  <div className={styles.clientActions}>
                    <p className={styles.welcomeText}>
                      Olá, {currentUser.email}!
                    </p>
                    <Link to="/client/dashboard" className={styles.dashboardLink}>
                      <Button variant="secondary" className={styles.agendamentosButton}>
                        Agendamentos
                      </Button>
                    </Link>
                  </div>
                )}
                {userRole === 'admin' && (
                  <p>Bem-vindo, Administrador! <Link to="/admin/dashboard">Acesse o painel</Link>.</p>
                )}
              </div>
            )}
          </div>

          <div className={styles.bottomSection}>
            <h3 className={styles.bottomTitle}>
              Barbearia do<br />
              seu jeito!
            </h3>
            <p className={styles.bottomSubtitle}>
              Qualidade com preço justo!
            </p>
          </div>
        </div>

        <div className={styles.rightSection}>
          <div className={styles.imageContainer}>
            <img
              src={plbgImage}
              alt="Barbeiros profissionais"
              className={styles.heroImage}
            />
            <div className={styles.redCircle}></div>
            <div className={styles.redCircleBottom}></div>
          </div>
        </div>
      </div>

      <section className={styles.clientsSection}>
        <div className={styles.clientsContainer}>
          <div className={styles.clientsHeader}>
            <h2 className={styles.clientsTitle}>Nossos Clientes</h2>
            <p className={styles.clientsSubtitle}>
              Veja o resultado do nosso trabalho
            </p>
          </div>

          <div className={styles.clientsCarousel}>
            {clientImages.map((image, index) => (
              <div key={index} className={styles.clientCard}>
                <img
                  src={image.src}
                  alt={image.alt}
                  className={styles.clientImage}
                  loading="lazy"
                  onLoad={() => handleImageLoad(index)}
                  onError={() => handleImageError(index)}
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.servicesSection}>
        <div className={styles.servicesContainer}>
          <div className={styles.servicesHeader}>
            <h2 className={styles.servicesTitle}>Nossos Serviços</h2>
            <p className={styles.servicesSubtitle}>
              Serviços de qualidade com preços justos
            </p>
          </div>

          <div className={styles.servicesTableWrapper}>
            <table className={styles.servicesTable}>
              <thead>
                <tr>
                  <th>Serviço</th>
                  <th>Preço</th>
                </tr>
              </thead>
              <tbody>
                {services.map((service, index) => (
                  <tr key={index}>
                    <td>{service.name}</td>
                    <td>R$ {service.price.toFixed(2).replace('.', ',')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className={styles.servicesFooter}>
            <p className={styles.servicesNote}>
              Todos os serviços incluem atendimento personalizado e produtos de qualidade
            </p>
            {!currentUser && (
              <Link to="/login" className={styles.ctaLink}>
                <Button variant="primary" className={styles.servicesButton}>
                  Agendar Agora
                </Button>
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Nossa Localização Section */}
      <section className={styles.locationSection}>
        <div className={styles.locationContainer}>
          <div className={styles.locationHeader}>
            <h2 className={styles.locationTitle}>Nossa Localização</h2>
          </div>

          <div className={styles.locationContent}>
            <div className={styles.locationInfo}>
              <div className={styles.locationInfoItem}>
                <span className={styles.locationInfoLabel}>📍 Endereço</span>
                <p className={styles.locationInfoText}>
                  Av. José Pinheiro Borges, S/N - Itaquera<br />
                  São Paulo - SP
                </p>
              </div>

              <div className={styles.locationInfoItem}>
                <span className={styles.locationInfoLabel}>📞 Telefone</span>
                <p className={styles.locationInfoText}>
                  <a href="tel:5511961273113" className={styles.locationPhone}>
                    (11) 96127-3113
                  </a>
                </p>
              </div>

              <div className={styles.locationInfoItem}>
                <span className={styles.locationInfoLabel}>⏰ Horário de Funcionamento</span>
                <p className={styles.locationInfoText}>
                  Segunda à Sexta: 9h às 19h<br />
                  Sábado: 9h às 17h<br />
                  Domingo: Fechado
                </p>
              </div>
            </div>

            <div className={styles.locationMapContainer}>
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3814.95313875056!2d-46.47376822440016!3d-23.5403137608198!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x94ce66da680416e9%3A0xfc288af7eb879ade!2sAv.%20Jos%C3%A9%20Pinheiro%20Borges%2C%20s%2Fn%20-%20Itaquera%2C%20S%C3%A3o%20Paulo%20-%20SP%2C%2008220-900!5e1!3m2!1spt-BR!2sbr!4v1775399500127!5m2!1spt-BR!2sbr"
                width="100%"
                height="350"
                style={{ border: 0, borderRadius: '10px' }}
                allowFullScreen=""
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Localização - Av. José Pinheiro Borges, S/N - Itaquera"
              ></iframe>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;