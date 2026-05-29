import { useState, useEffect } from 'react';
import { supabase } from './lib/supabase';
import './App.css';
import maintainingCert from './assets/maintening.png';
import settingupCert from './assets/settingup.cert.png';
import computernetworksCert from './assets/computernetworks.png';

interface Project {
  id?: number;
  title: string;
  description: string;
  technologies: string[];
  github_link: string;
  live_link?: string;
  created_at?: string;
}

function App() {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isExpandedSection, setIsExpandedSection] = useState(false);
  const [activeCertificate, setActiveCertificate] = useState<{
    name: string;
    issuer: string;
    year: string;
    imageUrl: string;
  } | null>(null);
  
  const [projects, setProjects] = useState<Project[]>([]);
  const [certificates, setCertificates] = useState<any[]>([]);
  const [isLoadingProjects, setIsLoadingProjects] = useState(true);
  const [isLoadingCertificates, setIsLoadingCertificates] = useState(true);
  const [supabaseStatus, setSupabaseStatus] = useState<'checking' | 'connected' | 'disconnected'>('checking');
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  });
  const [formStatus, setFormStatus] = useState<{
    submitted: boolean;
    success: boolean;
    message: string;
  } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const openCertificatePreview = (certificate: {
    name: string;
    issuer: string;
    year: string;
    imageUrl: string;
  }) => setActiveCertificate(certificate);

  const closeCertificatePreview = () => setActiveCertificate(null);

  // Test Supabase connection
  const testSupabaseConnection = async () => {
    try {
      const { error } = await supabase.from('projects').select('count', { count: 'exact', head: true });
      if (error) throw error;
      console.log('Supabase connected successfully!');
      setSupabaseStatus('connected');
      return true;
    } catch (error) {
      console.error('Supabase connection failed:', error);
      setSupabaseStatus('disconnected');
      return false;
    }
  };

  // Fetch projects from Supabase
  const fetchProjects = async () => {
    try {
      setIsLoadingProjects(true);
      
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching projects:', error);
        throw error;
      }
      
      if (data && data.length > 0) {
        console.log('Projects loaded from Supabase:', data.length);
        setProjects(data);
      } else {
        console.log('No projects found in Supabase, using fallback data');
        // Fallback to static data
        setProjects([
          {
            title: 'E-Commerce Platform',
            description: 'Full-stack React app with payment integration',
            technologies: ['React', 'Node.js', 'Stripe'],
            github_link: 'https://github.com',
          },
          {
            title: 'Task Management App',
            description: 'Real-time collaborative task board',
            technologies: ['TypeScript', 'Socket.io', 'MongoDB'],
            github_link: 'https://github.com',
          },
          {
            title: 'Weather Dashboard',
            description: 'Visual weather data with historical charts',
            technologies: ['Vue.js', 'Chart.js', 'REST API'],
            github_link: 'https://github.com',
          },
        ]);
      }
    } catch (error) {
      console.error('Error in fetchProjects:', error);
      setProjects([
        {
          title: 'E-Commerce Platform',
          description: 'Full-stack React app with payment integration',
          technologies: ['React', 'Node.js', 'Stripe'],
          github_link: 'https://github.com',
        },
        {
          title: 'Task Management App',
          description: 'Real-time collaborative task board',
          technologies: ['TypeScript', 'Socket.io', 'MongoDB'],
          github_link: 'https://github.com',
        },
        {
          title: 'Weather Dashboard',
          description: 'Visual weather data with historical charts',
          technologies: ['Vue.js', 'Chart.js', 'REST API'],
          github_link: 'https://github.com',
        },
      ]);
    } finally {
      setIsLoadingProjects(false);
    }
  };

  // Fetch certificates from Supabase
  const fetchCertificates = async () => {
    try {
      setIsLoadingCertificates(true);
      
      const { data, error } = await supabase
        .from('certificates')
        .select('*')
        .order('year', { ascending: false });

      if (error) {
        console.error('Error fetching certificates:', error);
        throw error;
      }
      
      if (data && data.length > 0) {
        console.log('Certificates loaded from Supabase:', data.length);
        setCertificates(data.map(cert => ({
          name: cert.name,
          issuer: cert.issuer,
          year: cert.year,
          imageUrl: cert.image_url,
          link: cert.link
        })));
      } else {
        console.log('No certificates found in Supabase, using fallback data');
        setCertificates([
          { 
            name: 'Maintaining Computer Systems and Networks', 
            issuer: 'Asian College', 
            year: '2026',
            imageUrl: maintainingCert,
            link: '#'
          },
          { 
            name: 'Setting Up Computer Server', 
            issuer: 'Amazon', 
            year: '2023',
            imageUrl: settingupCert,
            link: '#'
          },
          { 
            name: 'Setting up Computer Networks', 
            issuer: 'Coursera', 
            year: '2023',
            imageUrl: computernetworksCert,
            link: '#'
          },
        ]);
      }
    } catch (error) {
      console.error('Error in fetchCertificates:', error);
      setCertificates([
        { 
          name: 'Maintaining Computer Systems and Networks', 
          issuer: 'Asian College', 
          year: '2026',
          imageUrl: maintainingCert,
          link: '#'
        },
        { 
          name: 'Setting Up Computer Server', 
          issuer: 'Amazon', 
          year: '2023',
          imageUrl: settingupCert,
          link: '#'
        },
        { 
          name: 'Setting up Computer Networks', 
          issuer: 'Coursera', 
          year: '2023',
          imageUrl: computernetworksCert,
          link: '#'
        },
      ]);
    } finally {
      setIsLoadingCertificates(false);
    }
  };

  // Initialize
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
      setIsDarkMode(true);
      document.documentElement.setAttribute('data-theme', 'dark');
    }
    
    // Test connection and fetch data
    const init = async () => {
      await testSupabaseConnection();
      await fetchProjects();
      await fetchCertificates();
    };
    
    init();
  }, []);

  const handleThemeToggle = () => {
    const newDarkMode = !isDarkMode;
    setIsDarkMode(newDarkMode);
    const theme = newDarkMode ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFormStatus(null);

    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      setFormStatus({
        submitted: true,
        success: false,
        message: 'Please fill in all fields.'
      });
      setIsSubmitting(false);
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setFormStatus({
        submitted: true,
        success: false,
        message: 'Please enter a valid email address.'
      });
      setIsSubmitting(false);
      return;
    }

    try {
      const { error } = await supabase
        .from('contact_messages')
        .insert([
          {
            name: formData.name,
            email: formData.email,
            message: formData.message,
            created_at: new Date().toISOString()
          }
        ]);

      if (error) throw error;
      
      setFormStatus({
        submitted: true,
        success: true,
        message: 'Thank you for your message! I\'ll get back to you soon.'
      });
      
      setFormData({ name: '', email: '', message: '' });
    } catch (error) {
      console.error('Error submitting form:', error);
      setFormStatus({
        submitted: true,
        success: false,
        message: 'Failed to send message. Please try again later.'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const skills = [
    'React', 'TypeScript', 'Node.js', 'Python', 'GraphQL',
    'AWS', 'Docker', 'UI/UX Design', 'CI/CD', 'Testing',
  ];

  const hobbies = [
    { name: '📸 Photography', desc: 'Capturing moments and cityscapes' },
    { name: '♟️ Chess', desc: 'Strategic thinking and puzzles' },
    { name: '🎧 Music Production', desc: 'Creating lo-fi beats' },
    { name: '📚 Reading', desc: 'Sci-fi and tech blogs' },
  ];

  const educationList = [
    {
      degree: 'Diploma in Information Technology',
      school: 'Asian College',
      year: '2023 - Present',
    },
    { degree: 'Certificate in Web Development', school: 'Online Course', year: '2023' },
  ];

  return (
    <div className="app">
      {/* Supabase Status Indicator */}
      {supabaseStatus !== 'connected' && (
        <div style={{ 
          background: '#ff9800', 
          color: 'white', 
          textAlign: 'center', 
          padding: '5px',
          fontSize: '12px',
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 1000
        }}>
          ⚠️ Supabase: {supabaseStatus === 'checking' ? 'Connecting...' : 'Using offline mode (data not saved to cloud)'}
        </div>
      )}

      <header>
        <nav>
          <div className="nav-brand">
            <span className="logo">✨</span>
            <span>Portfolio</span>
          </div>
          <div className="nav-links">
            <a href="#projects">Projects</a>
            <a href="#skills">Skills</a>
            <a href="#contact">Contact</a>
            <button onClick={handleThemeToggle} className="theme-toggle">
              {isDarkMode ? '☀️' : '🌙'}
            </button>
          </div>
        </nav>
      </header>

      <section className="hero-section">
        <div className="hero-image-container">
          <div className="profile-circle">
            <img 
              src="https://lh3.googleusercontent.com/a/ACg8ocJQtbVGMkXXEjSuwbkwFS8pSf04wpWeCl6LQe3tGlfbfE7CapTD=s288-c-no" 
              alt="Glenna Fe - Profile" 
              className="profile-image"
            />
          </div>
        </div>
        <div className="hero-content">
          <h1>Glenna Fe</h1>
          <p className="tagline">Diploma in Information Technology Student</p>
          <p className="intro">
            Building smart solutions through code. Specializing in React, TypeScript, 
            and cloud-native development. Currently focused on creating accessible, 
            scalable web applications.
          </p>
          <div className="hero-buttons">
            <a href="#projects" className="primary-button">
              View Projects
            </a>
            <a href="#contact" className="secondary-button">
              Get in Touch
            </a>
          </div>
        </div>
      </section>

      <section id="projects" className="projects-section">
        <div className="section-header">
          <h2>Featured Projects</h2>
          <p>A selection of recent work</p>
        </div>
        {isLoadingProjects ? (
          <div className="loading-spinner">Loading projects...</div>
        ) : (
          <div className="projects-grid">
            {projects.map((project, index) => (
              <div key={project.id || index} className="project-card">
                <div className="project-icon">🚀</div>
                <h3>{project.title}</h3>
                <p>{project.description}</p>
                <div className="tech-tags">
                  {project.technologies.map((tech, i) => (
                    <span key={i} className="tech-tag">{tech}</span>
                  ))}
                </div>
                <a href={project.github_link} target="_blank" rel="noopener noreferrer" className="project-link">
                  View Project →
                </a>
              </div>
            ))}
          </div>
        )}
      </section>

      <section id="skills" className="skills-section">
        <div className="section-header">
          <h2>Technical Skills</h2>
          <p>Languages, frameworks & tools I work with</p>
        </div>
        <div className="skills-container">
          {skills.map((skill, index) => (
            <div key={index} className="skill-item">{skill}</div>
          ))}
        </div>
      </section>

      <section className="about-section">
        <div className="section-header">
          <h2>About Me</h2>
          <button
            className="expand-toggle"
            onClick={() => setIsExpandedSection(!isExpandedSection)}
          >
            {isExpandedSection ? 'Show Less' : 'Show More'}
          </button>
        </div>
        <div className="about-content">
          <p className="about-bio">
            I'm passionate about building digital experiences that are both functional and beautiful.
            As a 3rd year DIT student, I help businesses bring their ideas to life through clean code 
            and thoughtful design.
          </p>
          {isExpandedSection && (
            <div className="about-details">
              <div className="detail-item">📍 Location: Asian College</div>
              <div className="detail-item">💼 Current Role: 3rd Year Student</div>
              <div className="detail-item">🎓 Education: Diploma in Information Technology</div>
              <div className="detail-item">💡 Fun Fact: AI enthusiast</div>
            </div>
          )}
        </div>
        <div className="stats-container">
          <div className="stat-card">
            <span className="stat-number">3+</span>
            <span className="stat-label">Projects</span>
          </div>
          <div className="stat-card">
            <span className="stat-number">12</span>
            <span className="stat-label">Technologies</span>
          </div>
          <div className="stat-card">
            <span className="stat-number">2023</span>
            <span className="stat-label">Active Learner</span>
          </div>
        </div>
      </section>

      <section className="hobbies-section">
        <div className="section-header">
          <h2>Hobbies & Interests</h2>
          <p>What I do outside of coding</p>
        </div>
        <div className="hobbies-grid">
          {hobbies.map((hobby, index) => (
            <div key={index} className="hobby-card">
              <div className="hobby-name">{hobby.name}</div>
              <div className="hobby-desc">{hobby.desc}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="education-section">
        <div className="education-column">
          <h3>📚 Education</h3>
          <div className="education-list">
            {educationList.map((edu, index) => (
              <div key={index} className="education-item">
                <div className="edu-degree">{edu.degree}</div>
                <div className="edu-school">{edu.school}</div>
                <div className="edu-year">{edu.year}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="certificates-column">
          <h3>🏆 Certificates</h3>
          {isLoadingCertificates ? (
            <div className="loading-spinner">Loading certificates...</div>
          ) : (
            <div className="certificates-list">
              {certificates.map((cert, index) => (
                <div key={index} className="certificate-item">
                  <div className="certificate-image-container">
                    <img 
                      src={cert.imageUrl || "/api/placeholder/80/80"} 
                      alt={cert.name}
                      className="certificate-image"
                      onClick={() => openCertificatePreview(cert)}
                    />
                  </div>
                  <div className="certificate-info">
                    <div className="cert-name">{cert.name}</div>
                    <div className="cert-detail">{cert.issuer} | {cert.year}</div>
                    <button type="button" className="certificate-link" onClick={() => openCertificatePreview(cert)}>
                      View Certificate →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {activeCertificate && (
        <div className="certificate-modal" role="dialog" aria-modal="true" aria-label={`${activeCertificate.name} certificate preview`}>
          <div className="certificate-modal-backdrop" onClick={closeCertificatePreview} />
          <div className="certificate-modal-content">
            <button type="button" className="modal-close-button" onClick={closeCertificatePreview} aria-label="Close certificate preview">
              ×
            </button>
            <img
              src={activeCertificate.imageUrl}
              alt={activeCertificate.name}
              className="certificate-modal-image"
            />
            <div className="certificate-modal-copy">
              <h3>{activeCertificate.name}</h3>
              <p>{activeCertificate.issuer} · {activeCertificate.year}</p>
            </div>
          </div>
        </div>
      )}

      <section id="contact" className="contact-section">
        <div className="section-header">
          <h2>Get in Touch</h2>
          <p>Let's build something together — send me a message</p>
        </div>
        
        <div className="contact-wrapper">
          <form className="contact-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="name">Your Name *</label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="Name"
                disabled={isSubmitting}
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="email">Email Address *</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                placeholder="email@example.com"
                disabled={isSubmitting}
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="message">Your Message *</label>
              <textarea
                id="message"
                name="message"
                value={formData.message}
                onChange={handleInputChange}
                placeholder=""
                rows={5}
                disabled={isSubmitting}
              />
            </div>
            
            <button 
              type="submit" 
              className="submit-button"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Sending...' : 'Send Message ✨'}
            </button>
            
            {formStatus && formStatus.submitted && (
              <div className={`form-message ${formStatus.success ? 'success' : 'error'}`}>
                {formStatus.message}
              </div>
            )}
          </form>
          
          <div className="contact-alternatives">
            <p className="alternative-text">Or reach me directly via:</p>
            <div className="contact-links">
              <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="contact-link">
                <span className="contact-icon">🐙</span> GitHub
              </a>
              <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="contact-link">
                <span className="contact-icon">🔗</span> LinkedIn
              </a>
              <a href="mailto:hello@portfolio.dev" className="contact-link">
                <span className="contact-icon">📧</span> Email
              </a>
              <a href="#" className="contact-link">
                <span className="contact-icon">📄</span> Resume
              </a>
            </div>
          </div>
        </div>
      </section>

      <footer>
        <p>© {new Date().getFullYear()} Glenna Fe Portfolio. Built with React & Supabase.</p>
      </footer>
    </div>
  );
}

export default App;