import React from 'react';
import { Package, Github, Mail, Shield } from 'lucide-react';
import '../styles/Footer.css';

const Footer = () => {
  const currentYear = new Date().getFullYear();
  return (
    <footer className="app-footer">
      <div className="footer-content">
        <div className="footer-brand">
          <div className="footer-logo">
            <Package size={20} />
            <span>Sachet Dashboard</span>
          </div>
          <p className="footer-tagline">Production Monitoring System</p>
        </div>
        <div className="footer-links">
          <div className="footer-link-group">
            <h4>Product</h4>
            <ul>
              <li><a href="#features">Features</a></li>
              <li><a href="#analytics">Analytics</a></li>
              <li><a href="#reports">Reports</a></li>
            </ul>
          </div>
          <div className="footer-link-group">
            <h4>Support</h4>
            <ul>
              <li><a href="#help">Help Center</a></li>
              <li><a href="#docs">Documentation</a></li>
              <li><a href="#contact">Contact Us</a></li>
            </ul>
          </div>
          <div className="footer-link-group">
            <h4>Company</h4>
            <ul>
              <li><a href="#about">About</a></li>
              <li><a href="#privacy">Privacy</a></li>
              <li><a href="#terms">Terms</a></li>
            </ul>
          </div>
        </div>
        <div className="footer-contact">
          <div className="contact-info">
            <div className="contact-item">
              <Mail size={16} />
              <span>support@sachet.com</span>
            </div>
            <div className="contact-item">
              <Shield size={16} />
              <span>v2.4.1 • Secure</span>
            </div>
          </div>
          <div className="footer-social">
            <a href="#" className="social-link" aria-label="GitHub">
              <Github size={18} />
            </a>
            <a href="#" className="social-link" aria-label="Email">
              <Mail size={18} />
            </a>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <p className="copyright">© {currentYear} Sachet Dashboard. All rights reserved.</p>
        <div className="footer-status">
          <span className="status-indicator online"></span>
          <span>System Online</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;