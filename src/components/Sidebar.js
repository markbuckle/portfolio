import React, { useRef, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
// Sidebar headshot is hidden for now — restore this with the markup below.
// import headshotImg from '../assets/img/headshot.jpg';
import { HashLink as Link } from 'react-router-hash-link';
import { FileDown } from 'lucide-react';
import chevronRightIcon from '../assets/icons/nav/chevron-right.svg';
import chevronLeftIcon from '../assets/icons/nav/chevron-left.svg';
import { HomeIcon, AboutIcon, ProjectsIcon, SkillsIcon, ContactIcon, BurgerIcon, MenuIcon } from './NavIcons';

const navItems = [
  { icon: <HomeIcon />, name: 'Home', to: '#home' },
  { icon: <AboutIcon />, name: 'About', to: '#about' },
  { icon: <ProjectsIcon />, name: 'Projects', to: '#projects' },
  { icon: <SkillsIcon />, name: 'Skills', to: '#skills' },
  { icon: <ContactIcon />, name: 'Contact', to: '#contact' },
];

const SidebarItem = ({ icon, name, to, isOpen, onNavigate }) => (
  <Link smooth to={to} className="sidebar-link" onClick={onNavigate}>
    <div className="sidebar-item" data-label={name}>
      <span className="sidebar-item-icon">{icon}</span>
      {isOpen && (
        <motion.span
          className="sidebar-item-label"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.15 }}
        >
          {name}
        </motion.span>
      )}
    </div>
  </Link>
);

export const Sidebar = ({ isOpen, setIsOpen }) => {
  const isMobile = () => window.matchMedia('(max-width: 768px)').matches;

  // Three states. Hidden: only the hamburger tile shows. Shown + !isOpen: the
  // icons-only rail (desktop). Shown + isOpen: the expanded panel. Phones skip
  // the rail — a strip of bare icons in the middle of a phone screen reads as
  // broken — so there the hamburger opens straight to the full menu.
  const [shown, setShown] = useState(false);

  // Rail <-> expanded tweens the width; phones have nothing to tween.
  const duration = isMobile() ? 0 : 0.3;
  const variants = {
    open: { width: 'var(--sidebar-width-open)', transition: { duration, ease: 'easeInOut' } },
    closed: { width: 'var(--sidebar-width-closed)', transition: { duration, ease: 'easeInOut' } },
  };

  // Phones: hold the menu open ~1s after a tap so the touched icon's hover
  // animation (the :active/:hover state persists on touch) is visible first.
  const closeTimer = useRef(null);
  useEffect(() => () => clearTimeout(closeTimer.current), []);
  const CLOSE_DELAY = 750;

  // Matches the menu-out animation length in App.css.
  const FADE_MS = 300;
  const [closing, setClosing] = useState(false);

  const show = () => {
    clearTimeout(closeTimer.current);
    setClosing(false);
    setIsOpen(isMobile());
    setShown(true);
  };

  // Shrink back into the hamburger first, then unmount once that's finished.
  const hide = (delay = 0) => {
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => {
      setClosing(true);
      closeTimer.current = setTimeout(() => {
        setShown(false);
        setClosing(false);
        setIsOpen(false);
      }, FADE_MS);
    }, delay);
  };

  // On phones the menu covers the page, so picking a section closes it. On
  // desktop the rail/panel stays put until the X is pressed.
  const closeOnNavigate = () => {
    if (isMobile()) hide(CLOSE_DELAY);
  };

  // Escape closes the menu back to the hamburger.
  useEffect(() => {
    if (!shown) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') hide(0); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [shown]);

  const visible = shown && !closing;

  return (
    <>
    {/* One tile, two jobs: the hamburger opens the menu, and while the menu is
        out it turns into the X that puts it away again. */}
    <button
      className={`menu-toggle${visible ? ' is-active' : ''}`}
      onClick={visible ? () => hide(0) : show}
      aria-label={visible ? 'Close navigation' : 'Open navigation'}
      aria-expanded={visible}
    >
      {visible ? <BurgerIcon /> : <MenuIcon />}
    </button>
    {shown && (
      <div className={`sidebar-backdrop${closing ? ' is-closing' : ''}`} onClick={() => hide(0)} aria-hidden="true" />
    )}
    {shown && (
    <motion.div
      className={`sidebar-container${closing ? ' is-closing' : ''}`}
      data-state={isOpen ? 'open' : 'closed'}
      initial={false}
      animate={isOpen ? 'open' : 'closed'}
      variants={variants}
    >
      <div className="sidebar">
        {/* Travelling green edge light (App.css: "Travelling edge light"). */}
        <span className="sidebar-light" aria-hidden="true">
          <span className="sidebar-light-ring" />
        </span>
        {/* Expand / collapse — pinned top. Desktop only (hidden on phones). */}
        <button
          type="button"
          className="sidebar-toggle"
          onClick={() => setIsOpen(!isOpen)}
          aria-label={isOpen ? 'Collapse navigation' : 'Expand navigation'}
          aria-expanded={isOpen}
        >
          <img
            className="toggle-chevron"
            src={isOpen ? chevronLeftIcon : chevronRightIcon}
            alt=""
            width={18}
            height={18}
          />
        </button>

        {/* Center group — nav, vertically centered */}
        <div className="sidebar-center">
          {/* Headshot — hidden for now. Uncomment along with the import at the
              top of this file; .sidebar-headshot styles are still in App.css. */}
          {/*
          <div className={`sidebar-headshot-wrapper ${isOpen ? '' : 'hidden'}`}>
            <img
              src={headshotImg}
              alt="Mark Buckle"
              className="sidebar-headshot"
            />
          </div>
          */}

          {/* Nav links */}
          <nav className="sidebar-nav">
            {navItems.map((item) => (
              <SidebarItem key={item.name} {...item} isOpen={isOpen} onNavigate={closeOnNavigate} />
            ))}
          </nav>
        </div>

        {/* Resume download — pinned bottom */}
        <div className="sidebar-download" style={{ display: 'none' }}>
          <a href="/resume.pdf" download className="sidebar-link">
            <div className="sidebar-item">
              <span className="sidebar-item-icon"><FileDown size={18} /></span>
              {isOpen && (
                <motion.span
                  className="sidebar-item-label accent-text"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.15 }}
                >
                  Resume
                </motion.span>
              )}
            </div>
          </a>
        </div>
      </div>
    </motion.div>
    )}
    </>
  );
};
