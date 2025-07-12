'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';

const Navigation = () => {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = [
    { href: '/', label: 'INÍCIO', description: 'Terminal Principal' },
    { href: '/services', label: 'SERVIÇOS', description: 'Soluções de Segurança' },
    { href: '/recruit', label: 'RECRUTAMENTO', description: 'Junte-se à Elite' },
  ];

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      isScrolled ? 'bg-black/90 backdrop-blur-sm border-b border-red-500/20' : 'bg-transparent'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2 md:space-x-3 group">
            <img
              src="/transparent_bg_new.png"
              alt="RedSecAlliance Logo"
              className="h-8 md:h-10 w-auto"
            />
            <div className="text-xl md:text-2xl font-bold neon-red terminal-text">
              <span className="text-white">[</span>
              <span className="glitch text-red-500">RSA</span>
              <span className="text-white">]</span>
            </div>
            <div className="hidden sm:block text-xs md:text-sm text-red-400/70 group-hover:text-red-400 transition-colors">
              RedSecAlliance
            </div>
          </Link>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center justify-end flex-1 mr-6">
            <div className="flex items-center space-x-32">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`group relative px-6 py-2 text-sm font-medium transition-all duration-300 ${
                    pathname === item.href
                      ? 'text-red-400 neon-red'
                      : 'text-red-400/70 hover:text-red-400'
                  }`}
                >
                  <span className="terminal-text">{item.label}</span>
                  <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <div className="bg-black/90 border border-red-500/30 px-2 py-1 rounded text-xs text-red-400 whitespace-nowrap">
                      {item.description}
                    </div>
                  </div>
                  {pathname === item.href && (
                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-red-400 shadow-[0_0_10px_#ff0000]" />
                  )}
                </Link>
              ))}
            </div>
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="text-red-400 hover:text-red-300 transition-colors"
            >
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={isMobileMenuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-black/95 border-t border-red-500/20">
          <div className="px-4 py-2 space-y-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`block px-3 py-2 text-sm font-medium transition-all duration-300 ${
                  pathname === item.href
                    ? 'text-red-400 neon-red bg-red-500/10'
                    : 'text-red-400/70 hover:text-red-400 hover:bg-red-500/5'
                }`}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <span className="terminal-text">{item.label}</span>
                <div className="text-xs text-red-400/50 mt-1">{item.description}</div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Terminal-style status bar */}
      <div className="bg-black/50 border-t border-red-500/20 px-4 py-1 text-xs text-red-400/60 font-mono">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <span>STATUS: CONEXÃO SEGURA ESTABELECIDA</span>
          <span className="flex items-center space-x-2">
            <span className="w-2 h-2 bg-red-400 rounded-full animate-pulse"></span>
            <span>ONLINE</span>
          </span>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;
