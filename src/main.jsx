import React, { Suspense, lazy, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowUpRight, X } from 'lucide-react';
import './styles.css';

const HeroScene = lazy(() => import('./scene/HeroScene.jsx'));

const projects = [
  {
    id: 'vectorcad',
    title: 'VectorCAD Converter',
    type: 'CAD + IA',
    year: '2026',
    description: 'Sistema CAD + IA para gerar vetores e modelos 3D a partir de imagens',
    tech: ['Visao Computacional', 'SVG', 'DXF', 'Pipeline 3D'],
    details:
      'Um sistema tecnico de conversao para transformar imagens em vetores editaveis, arquivos CAD e saidas 3D com uma interface calma e precisa.'
  },
  {
    id: 'atelier',
    title: 'Atelier Web System',
    type: 'Frontend',
    year: '2025',
    description: 'Experiencias web minimalistas para marcas digitais premium',
    tech: ['React', 'Motion', 'Design Systems'],
    details:
      'Um conjunto de paginas e superficies de produto refinadas, criadas com clareza, ritmo visual e interacao rapida.'
  },
  {
    id: 'signal',
    title: 'Signal Operations',
    type: 'Interface',
    year: '2025',
    description: 'Dashboards silenciosos para equipes analiticas e fluxos em tempo real',
    tech: ['Next.js', 'APIs', 'UI de Dados'],
    details:
      'Telas operacionais com hierarquia contida, estados de dados legiveis e pensamento de sistema por tras de cada interacao.'
  },
  {
    id: 'orbital',
    title: 'Orbital Studio Tools',
    type: 'WebGL',
    year: '2024',
    description: 'Modulos 3D interativos para produto e narrativa espacial',
    tech: ['Three.js', 'WebGL', 'UX Motion'],
    details:
      'Pequenos sistemas 3D criados para apoiar narrativa e entendimento de produto sem sobrecarregar a interface.'
  }
];

const aboutBlocks = [
  'Fernando Fernandes projeta e desenvolve interfaces web onde movimento, estrutura e engenharia aparecem de forma intencionalmente silenciosa.',
  'O trabalho combina frontends modernos, interacao 3D, sistemas assistidos por IA e ferramentas digitais que parecem precisas desde o primeiro toque.',
  'O objetivo nao e ruido. E profundidade, calma e software cuidadosamente composto.'
];

function useScrollProgress() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max <= 0 ? 0 : window.scrollY / max);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return progress;
}

function useRevealOnScroll() {
  useEffect(() => {
    const elements = Array.from(document.querySelectorAll('.reveal'));
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.18, rootMargin: '0px 0px -10% 0px' }
    );

    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);
}

function ProjectRow({ project, index, onOpen }) {
  return (
    <button
      className={`project-row reveal ${project.id === 'vectorcad' ? 'featured' : ''}`}
      style={{ '--delay': `${index * 180}ms` }}
      onClick={() => onOpen(project)}
      type="button"
    >
      <span className="project-index">{String(index + 1).padStart(2, '0')}</span>
      <span className="project-main">
        <span className="project-title">{project.title}</span>
        <span className="project-description">{project.description}</span>
      </span>
      <span className="project-meta">
        <span>{project.type}</span>
        <span>{project.year}</span>
      </span>
      <ArrowUpRight size={18} aria-hidden="true" />
    </button>
  );
}

function ProjectModal({ project, onClose }) {
  useEffect(() => {
    if (!project) return undefined;

    const onKey = (event) => {
      if (event.key === 'Escape') onClose();
    };

    document.body.classList.add('modal-open');
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.classList.remove('modal-open');
      window.removeEventListener('keydown', onKey);
    };
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div className="modal-shell" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div className="modal-card">
        <button className="modal-close" onClick={onClose} type="button" aria-label="Fechar projeto">
          <X size={18} />
        </button>
        <span className="modal-kicker">{project.type} / {project.year}</span>
        <h2 id="modal-title">{project.title}</h2>
        <p>{project.details}</p>
        <div className="tech-list">
          {project.tech.map((item) => (
            <span key={item}>{item}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

function App() {
  const [activeProject, setActiveProject] = useState(null);
  const scrollProgress = useScrollProgress();
  useRevealOnScroll();

  return (
    <>
      <div className="scroll-progress" style={{ transform: `scaleX(${scrollProgress})` }} />
      <header className="site-nav">
        <a href="#hero" className="brand">Fernando Fernandes</a>
        <nav aria-label="Navegacao principal">
          <a href="#projects">Projetos</a>
          <a href="#about">Sobre</a>
          <a href="#contact">Contato</a>
        </nav>
      </header>

      <main>
        <section className="hero-section" id="hero">
          <div className="hero-scene-wrap">
            <Suspense fallback={<div className="scene-fallback">Carregando orbita</div>}>
              <HeroScene />
            </Suspense>
          </div>
          <div className="hero-copy reveal is-visible">
            <span className="micro-label">Fernando Fernandes</span>
            <h1>Web & 3D</h1>
            <p>Desenvolvedor criativo criando sistemas digitais silenciosos, precisos e imersivos.</p>
          </div>
          <div className="hero-note reveal is-visible" style={{ '--delay': '620ms' }}>
            Estudio de tecnologia premium para interfaces, produtos com IA e experiencias espaciais na web.
          </div>
        </section>

        <section className="projects-section section-space" id="projects">
          <div className="section-heading reveal">
            <span className="micro-label">Projetos selecionados</span>
            <h2>Poucos projetos. Intencao clara.</h2>
          </div>
          <div className="project-list">
            {projects.map((project, index) => (
              <ProjectRow key={project.id} project={project} index={index} onOpen={setActiveProject} />
            ))}
          </div>
        </section>

        <section className="about-section section-space" id="about">
          <div className="section-heading reveal">
            <span className="micro-label">Sobre</span>
            <h2>Interfaces calmas para ideias avancadas.</h2>
          </div>
          <div className="about-text">
            {aboutBlocks.map((block, index) => (
              <p className="reveal breathe" style={{ '--delay': `${420 + index * 520}ms` }} key={block}>
                {block}
              </p>
            ))}
          </div>
          <div className="capability-line reveal" style={{ '--delay': '1900ms' }}>
            <span>React</span>
            <span>Next.js</span>
            <span>Three.js</span>
            <span>Sistemas com IA</span>
            <span>UI de Produto</span>
          </div>
        </section>

        <section className="contact-section section-space" id="contact">
          <div className="contact-copy reveal">
            <span className="micro-label">Contato</span>
            <h2>Vamos criar algo silencioso, preciso e memoravel.</h2>
            <a href="mailto:fernando@example.com" className="text-link">
              Iniciar conversa
              <ArrowUpRight size={17} />
            </a>
          </div>
        </section>
      </main>

      <footer className="site-footer reveal">
        <span className="footer-brand">shiftcore</span>
        <span className="footer-author">by Fernando Fernandes</span>
      </footer>

      <ProjectModal project={activeProject} onClose={() => setActiveProject(null)} />
    </>
  );
}

createRoot(document.getElementById('root')).render(<App />);
