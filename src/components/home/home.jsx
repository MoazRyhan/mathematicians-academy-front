import React, { useEffect, useRef, useState } from 'react';
import mr from '../../assets/a.png'
const OurMatrix = () => {
  const shapesContainerRef = useRef(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  });

  // تأثيرات التمرير والأنيميشن
  useEffect(() => {
    const shapesContainer = shapesContainerRef.current;
    if (!shapesContainer) return;

    // إنشاء الأشكال العائمة
    const createFloatingShapes = () => {
      while (shapesContainer.firstChild) {
        shapesContainer.removeChild(shapesContainer.firstChild);
      }
      
      const shapeTypes = ['cube', 'circle', 'triangle', 'hexagon'];
      const shapes = [];

      for (let i = 0; i < 20; i++) {
        const shape = document.createElement('div');
        const shapeType = shapeTypes[Math.floor(Math.random() * shapeTypes.length)];

        shape.classList.add('shape', 'absolute', 'opacity-10');
        shape.classList.add(shapeType);

        shape.style.left = Math.random() * 100 + '%';
        shape.style.top = Math.random() * 100 + '%';
        shape.style.animationDelay = Math.random() * 6 + 's';
        shape.style.animationDuration = (Math.random() * 4 + 4) + 's';

        shapesContainer.appendChild(shape);
        shapes.push(shape);
      }
      
      return shapes;
    };

    const shapes = createFloatingShapes();

    // تأثير البارالاكس المحسن
    let ticking = false;
    let lastScrollY = window.pageYOffset;

    const handleParallax = () => {
      const scrolled = window.pageYOffset;
      const scrollDiff = scrolled - lastScrollY;
      lastScrollY = scrolled;
      
      shapes.forEach((shape, index) => {
        const speed = 0.1 + (index * 0.02);
        const currentTransform = shape.style.transform || 'translateY(0px) rotate(0deg)';
        const currentY = parseFloat(currentTransform.match(/translateY\(([^)]+)px\)/)?.[1] || 0);
        const newY = currentY + (scrollDiff * speed);
        
        const boundedY = Math.max(-100, Math.min(100, newY));
        
        shape.style.transform = `translateY(${boundedY}px) rotate(${scrolled * 0.02}deg)`;
      });
      
      ticking = false;
    };

    const optimizedScroll = () => {
      if (!ticking) {
        requestAnimationFrame(handleParallax);
        ticking = true;
      }
    };
    
    window.addEventListener('scroll', optimizedScroll, { passive: true });

    // التمرير السلس للروابط
    const smoothScroll = () => {
      document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
          e.preventDefault();
          const target = document.querySelector(this.getAttribute('href'));
          if (target) {
            window.removeEventListener('scroll', optimizedScroll);
            
            target.scrollIntoView({
              behavior: 'smooth',
              block: 'start'
            });
            
            setTimeout(() => {
              window.addEventListener('scroll', optimizedScroll, { passive: true });
            }, 1000);
          }
        });
      });
    };
    
    smoothScroll();

    // تأثيرات الظهور عند التمرير
    const observerOptions = {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animate-visible');
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
        }
      });
    }, observerOptions);

    document.querySelectorAll('section').forEach(section => {
      section.style.opacity = '0';
      section.style.transform = 'translateY(20px)';
      section.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
      observer.observe(section);
    });

    return () => {
      window.removeEventListener('scroll', optimizedScroll);
      observer.disconnect();
    };
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prevState => ({
      ...prevState,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    alert('تم إرسال رسالتك بنجاح! سنتواصل معك قريبًا.');
    setFormData({ name: '', email: '', message: '' });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1a1c3a] via-[#2d1b69] to-[#1a1c3a] text-white overflow-x-hidden">
      {/* Floating Shapes Background */}
      <div ref={shapesContainerRef} className="floating-shapes fixed inset-0 overflow-hidden z-0 pointer-events-none"></div>

      {/* Header */}
      

      {/* Hero Section */}
      <section id="home" className="hero min-h-screen flex items-center px-[5%] relative mt-20">
        <div className="hero-content flex-1 max-w-[600px] z-10">
          <h1 className="text-5xl mb-6 text-[#00bcd4] leading-tight">Best Academic Online Learning Platform for Mathematics with Mr. Ahmed Raafat</h1>
          <p className="text-lg mb-8 opacity-90">Best Academic Learning Platform for Mathematics with Mr. Ahmed Raafat. Cutting-edge tech makes every interaction seamless and real.</p>
          <div className="geometric-decoration absolute left-[-50px] top-1/2 -translate-y-1/2 w-32 h-32 border-4 border-[#00bcd4] rounded-xl opacity-30"></div>
        </div>
        <div className="hero-image flex-1 flex justify-center items-center relative">
          <div className="placeholder w-96 h-[500px] bg-gradient-to-r from-[rgba(0,188,212,0.1)] to-[rgba(33,150,243,0.1)] border-2 border-dashed border-[#00bcd4] rounded-2xl flex items-center justify-center text-lg text-[#00bcd4]">
            <div className="text-center">
              <div className="w-100 h-64 mx-auto mb-4 rounded-full flex items-center justify-center text-6xl"><img src={mr} alt="" /></div>
              
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="about py-20 px-[5%] relative">
        <h2 className="text-5xl text-[#00bcd4] mb-12">ABOUT US</h2>
        <div className="about-content flex flex-col md:flex-row items-center gap-16">
          <div className="about-text flex-1">
            <p className="text-lg leading-loose opacity-90">Being a Mechanical Engineering Graduate. I have an Applied Background of Mathematics Over 20 Years of Experience. No student in the Online Educational System since 2016.</p>
          </div>
          <div className="about-image flex-1 flex justify-center">
            <div className="w-80 h-96 bg-gradient-to-br from-[#00bcd4] to-[#2196f3] rounded-2xl flex items-center justify-center text-lg text-white relative overflow-hidden">
              <div className="text-center">
                <div className="w-48 h-48 mx-auto mb-4 bg-white rounded-full flex items-center justify-center text-4xl">📚</div>
                <p>20+ Years Experience</p>
                <p className="text-sm mt-2">Mechanical Engineering Graduate</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Us Section */}
      <section id="why" className="why-choose py-20 px-[5%] text-center">
        <h2 className="text-5xl text-[#00bcd4] mb-12">Why Choose Us?</h2>
        <div className="features grid grid-cols-1 md:grid-cols-3 gap-12 mt-12">
          <div className="feature bg-[rgba(0,188,212,0.1)] p-8 rounded-2xl border border-[rgba(0,188,212,0.3)] transition-transform duration-300 hover:-translate-y-2.5 hover:shadow-xl hover:shadow-[rgba(0,188,212,0.2)]">
            <div className="feature-icon w-16 h-16 bg-[#00bcd4] rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">📅</div>
            <h3 className="text-[#00bcd4] mb-4">Monthly Exams</h3>
            <p>Periodic and monthly reviews and follow-up with students and parents</p>
          </div>
          <div className="feature bg-[rgba(0,188,212,0.1)] p-8 rounded-2xl border border-[rgba(0,188,212,0.3)] transition-transform duration-300 hover:-translate-y-2.5 hover:shadow-xl hover:shadow-[rgba(0,188,212,0.2)]">
            <div className="feature-icon w-16 h-16 bg-[#00bcd4] rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">⭐</div>
            <h3 className="text-[#00bcd4] mb-4">Periodic Reviews</h3>
            <p>Periodic and monthly reviews and follow-up with students and parents</p>
          </div>
          <div className="feature bg-[rgba(0,188,212,0.1)] p-8 rounded-2xl border border-[rgba(0,188,212,0.3)] transition-transform duration-300 hover:-translate-y-2.5 hover:shadow-xl hover:shadow-[rgba(0,188,212,0.2)]">
            <div className="feature-icon w-16 h-16 bg-[#00bcd4] rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">✅</div>
            <h3 className="text-[#00bcd4] mb-4">Valuable Prizes</h3>
            <p>Periodic and monthly reviews and follow-up with students and parents</p>
          </div>
        </div>
      </section>

      {/* Gallery Section */}
      <section id="gallery" className="gallery py-20 px-[5%] text-center">
        <h2 className="text-5xl text-[#00bcd4] mb-12">Our Gallery</h2>
        <div className="gallery-grid grid grid-cols-1 md:grid-cols-3 gap-8 mt-12">
          <div className="gallery-item w-full h-72 bg-gradient-to-r from-[rgba(0,188,212,0.1)] to-[rgba(33,150,243,0.1)] border-2 border-dashed border-[#00bcd4] rounded-xl flex items-center justify-center text-[#00bcd4] transition-transform duration-300 hover:scale-105 relative overflow-hidden">
            <div className="text-center">
              <div className="text-4xl mb-2">🎓</div>
              <p>Graduation Ceremony</p>
              <p className="text-sm mt-2">2023 Graduation</p>
            </div>
          </div>
          <div className="gallery-item w-full h-72 bg-gradient-to-r from-[rgba(0,188,212,0.1)] to-[rgba(33,150,243,0.1)] border-2 border-dashed border-[#00bcd4] rounded-xl flex items-center justify-center text-[#00bcd4] transition-transform duration-300 hover:scale-105 relative overflow-hidden">
            <div className="text-center">
              <div className="text-4xl mb-2">🏆</div>
              <p>Award Ceremony</p>
              <p className="text-sm mt-2">Top Students 2023</p>
            </div>
          </div>
          <div className="gallery-item w-full h-72 bg-gradient-to-r from-[rgba(0,188,212,0.1)] to-[rgba(33,150,243,0.1)] border-2 border-dashed border-[#00bcd4] rounded-xl flex items-center justify-center text-[#00bcd4] transition-transform duration-300 hover:scale-105 relative overflow-hidden">
            <div className="text-center">
              <div className="text-4xl mb-2">👨‍👩‍👧‍👦</div>
              <p>Parent Meetings</p>
              <p className="text-sm mt-2">Monthly Reviews</p>
            </div>
          </div>
        </div>
      </section>

      {/* Reviews Section */}
      <section id="reviews" className="reviews py-20 px-[5%] text-center">
        <h2 className="text-5xl text-[#00bcd4] mb-12">Our Student's Reviews</h2>
        <div className="reviews-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mt-12">
          <div className="review-item w-full h-60 bg-gradient-to-br from-[rgba(0,188,212,0.1)] to-[rgba(33,150,243,0.1)] border-2 border-dashed border-[#00bcd4] rounded-xl flex items-center justify-center text-[#00bcd4] transition-transform duration-300 hover:rotate-2 hover:scale-105 p-4">
            <div className="text-center">
              <div className="text-2xl mb-2">⭐️⭐️⭐️⭐️⭐️</div>
              <p className="text-sm">"Mr. Salama made math so easy to understand!"</p>
              <p className="text-xs mt-2">- Ahmed, Grade 10</p>
            </div>
          </div>
          <div className="review-item w-full h-60 bg-gradient-to-br from-[rgba(0,188,212,0.1)] to-[rgba(33,150,243,0.1)] border-2 border-dashed border-[#00bcd4] rounded-xl flex items-center justify-center text-[#00bcd4] transition-transform duration-300 hover:rotate-2 hover:scale-105 p-4">
            <div className="text-center">
              <div className="text-2xl mb-2">⭐️⭐️⭐️⭐️⭐️</div>
              <p className="text-sm">"My grades improved dramatically after joining."</p>
              <p className="text-xs mt-2">- Sara, Grade 12</p>
            </div>
          </div>
          <div className="review-item w-full h-60 bg-gradient-to-br from-[rgba(0,188,212,0.1)] to-[rgba(33,150,243,0.1)] border-2 border-dashed border-[#00bcd4] rounded-xl flex items-center justify-center text-[#00bcd4] transition-transform duration-300 hover:rotate-2 hover:scale-105 p-4">
            <div className="text-center">
              <div className="text-2xl mb-2">⭐️⭐️⭐️⭐️⭐️</div>
              <p className="text-sm">"The monthly exams really helped me prepare."</p>
              <p className="text-xs mt-2">- Omar, Grade 11</p>
            </div>
          </div>
          <div className="review-item w-full h-60 bg-gradient-to-br from-[rgba(0,188,212,0.1)] to-[rgba(33,150,243,0.1)] border-2 border-dashed border-[#00bcd4] rounded-xl flex items-center justify-center text-[#00bcd4] transition-transform duration-300 hover:rotate-2 hover:scale-105 p-4">
            <div className="text-center">
              <div className="text-2xl mb-2">⭐️⭐️⭐️⭐️⭐️</div>
              <p className="text-sm">"Best math teacher I've ever had!"</p>
              <p className="text-xs mt-2">- Fatima, Grade 9</p>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
     <section id="contact" className="contact py-20 px-[5%]">
  <h2 className="text-5xl text-[#00bcd4] mb-12 text-center">Contact Us</h2>
  <div className="contact-content flex flex-col md:flex-row gap-12">
    <div className="contact-info flex-1">
      <h3 className="text-2xl mb-6 text-[#00bcd4]">Get In Touch</h3>
      <div className="info-item flex items-center mb-6">
        <div className="icon w-12 h-12 bg-[#00bcd4] rounded-full flex items-center justify-center mr-4">📧</div>
        <div>
          <h4 className="text-lg">Email</h4>
          <p className="opacity-80">contact@matrixmath.com</p>
        </div>
      </div>
      <div className="info-item flex items-center mb-6">
        <div className="icon w-12 h-12 bg-[#00bcd4] rounded-full flex items-center justify-center mr-4">📱</div>
        <div>
          <h4 className="text-lg">Phone</h4>
          <p className="opacity-80">+20 100 123 4567</p>
        </div>
      </div>
      <div className="info-item flex items-center mb-6">
        <div className="icon w-12 h-12 bg-[#00bcd4] rounded-full flex items-center justify-center mr-4">📍</div>
        <div>
          <h4 className="text-lg">Address</h4>
          <p className="opacity-80">Cairo, Egypt</p>
        </div>
      </div>
      
      {/* وسائل التواصل الاجتماعي المُحدّثة */}
      <div className="social-media mt-10">
        <h3 className="text-2xl mb-6 text-[#00bcd4]">Follow Us</h3>
        <div className="social-icons flex gap-6 justify-center md:justify-start">
          {/* Facebook */}
          <a href="#" className="flex flex-col items-center gap-2 transition-transform duration-300 hover:scale-110">
            <div className="social-icon w-14 h-14 bg-gradient-to-r from-[#00bcd4] to-[#2196f3] rounded-full flex items-center justify-center text-white text-2xl hover:shadow-lg hover:shadow-[#00bcd4]/30">
              <span className="icon">📘</span>
            </div>
            <span className="text-sm opacity-80">Facebook</span>
          </a>
          {/* Instagram */}
          <a href="#" className="flex flex-col items-center gap-2 transition-transform duration-300 hover:scale-110">
            <div className="social-icon w-14 h-14 bg-gradient-to-r from-[#00bcd4] to-[#2196f3] rounded-full flex items-center justify-center text-white text-2xl hover:shadow-lg hover:shadow-[#00bcd4]/30">
              <span className="icon">📸</span>
            </div>
            <span className="text-sm opacity-80">Instagram</span>
          </a>
          {/* YouTube */}
          <a href="#" className="flex flex-col items-center gap-2 transition-transform duration-300 hover:scale-110">
            <div className="social-icon w-14 h-14 bg-gradient-to-r from-[#00bcd4] to-[#2196f3] rounded-full flex items-center justify-center text-white text-2xl hover:shadow-lg hover:shadow-[#00bcd4]/30">
              <span className="icon">▶️</span>
            </div>
            <span className="text-sm opacity-80">YouTube</span>
          </a>
          {/* Twitter (X) */}
          <a href="#" className="flex flex-col items-center gap-2 transition-transform duration-300 hover:scale-110">
            <div className="social-icon w-14 h-14 bg-gradient-to-r from-[#00bcd4] to-[#2196f3] rounded-full flex items-center justify-center text-white text-2xl hover:shadow-lg hover:shadow-[#00bcd4]/30">
              <span className="icon">🐦</span>
            </div>
            <span className="text-sm opacity-80">Twitter</span>
          </a>
        </div>
      </div>
    </div>

   
   
  </div>
</section>

      

      {/* Footer */}
      <footer className="py-8 px-[5%] text-center border-t border-[rgba(0,188,212,0.3)]">
        <div className="social-links flex justify-center gap-4 mb-4">
          <a href="#" className="social-link w-10 h-10 bg-[#00bcd4] rounded-full flex items-center justify-center text-white no-underline transition-transform duration-300 hover:scale-125 hover:rotate-360">📘</a>
          <a href="#" className="social-link w-10 h-10 bg-[#00bcd4] rounded-full flex items-center justify-center text-white no-underline transition-transform duration-300 hover:scale-125 hover:rotate-360">📺</a>
        </div>
        <p>Privacy Policy | Powered by Kemet tech  | 2025 All rights reserved.</p>
        <p className="mt-2 text-sm opacity-70">Developed by  <span className="text-[#d7c81a]">Kemet Tech</span></p>
      </footer>

      {/* إضافة أنماط مخصصة مباشرة في المكون */}
      <style jsx>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(180deg); }
        }
        
        @keyframes rotate {
          from { transform: translateY(-50%) rotate(0deg); }
          to { transform: translateY(-50%) rotate(360deg); }
        }
        
        .cube {
          width: 40px;
          height: 40px;
          border: 2px solid #00bcd4;
          transform: rotate(45deg);
        }
        
        .circle {
          width: 30px;
          height: 30px;
          border: 2px solid #00bcd4;
          border-radius: 50%;
        }
        
        .triangle {
          width: 0;
          height: 0;
          border-left: 20px solid transparent;
          border-right: 20px solid transparent;
          border-bottom: 35px solid #00bcd4;
        }
        
        .hexagon {
          width: 50px;
          height: 50px;
          background: none;
          border: 2px solid #00bcd4;
          clip-path: polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%);
        }
        
        .geometric-decoration::before {
          content: '';
          position: absolute;
          top: 20px;
          left: 20px;
          right: 20px;
          bottom: 20px;
          border: 2px solid #00bcd4;
          border-radius: 10px;
        }
        
        .about-image .placeholder::before {
          content: '';
          position: absolute;
          top: -50%;
          left: -50%;
          width: 200%;
          height: 200%;
          background: linear-gradient(45deg, transparent, rgba(255,255,255,0.1), transparent);
          animation: shine 3s infinite;
        }
        
        @keyframes shine {
          0% { transform: rotate(0deg) translate(-50%, -50%); }
          100% { transform: rotate(360deg) translate(-50%, -50%); }
        }
        
        .gallery-item::before {
          content: '';
          position: absolute;
          top: 0;
          left: -100%;
          width: 100%;
          height: 100%;
          background: linear-gradient(90deg, transparent, rgba(0,188,212,0.2), transparent);
          transition: left 0.5s;
        }
        
        .gallery-item:hover::before {
          left: 100%;
        }
        
        @media (max-width: 768px) {
          .hero {
            flex-direction: column;
            text-align: center;
            padding: 2rem 5%;
          }
          
          .hero h1 {
            font-size: 2.5rem;
          }
          
          .about-content, .contact-content {
            flex-direction: column;
          }
          
          nav ul {
            display: none;
          }
          
          .header-buttons {
            display: none;
          }
        }
      `}</style>
    </div>
  );
};

export default OurMatrix;