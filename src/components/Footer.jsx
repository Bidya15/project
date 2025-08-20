import React from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Instagram, Twitter, Linkedin } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-white py-12 mt-12">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-8">
          {/* Quick Links */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Quick Links</h3>
            <ul className="space-y-2">
              <li><Link to="/" className="hover:text-blue-400 transition-colors">Home</Link></li>
              <li><Link to="/practice" className="hover:text-blue-400 transition-colors">Practice</Link></li>
              <li><Link to="/community" className="hover:text-blue-400 transition-colors">Community</Link></li>
              <li><Link to="/mentors" className="hover:text-blue-400 transition-colors">Mentors</Link></li>
              <li><Link to="/contests" className="hover:text-blue-400 transition-colors">Contests</Link></li>
              <li><Link to="/contact" className="hover:text-blue-400 transition-colors">Contact</Link></li>
            </ul>
          </div>

          {/* FAQ */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">FAQs</h3>
            <ul className="space-y-2">
              <li><Link to="/faq#how-it-works" className="hover:text-blue-400 transition-colors">How does it work?</Link></li>
              <li><Link to="/faq#pricing" className="hover:text-blue-400 transition-colors">Pricing & Plans</Link></li>
              <li><Link to="/faq#support" className="hover:text-blue-400 transition-colors">Support & Help</Link></li>
              <li><Link to="/faq#privacy" className="hover:text-blue-400 transition-colors">Privacy Policy</Link></li>
              <li><Link to="/faq#terms" className="hover:text-blue-400 transition-colors">Terms of Service</Link></li>
            </ul>
          </div>

          {/* Resources */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Resources</h3>
            <ul className="space-y-2">
              <li><Link to="/resources/videos" className="hover:text-blue-400 transition-colors">Video Tutorials</Link></li>
              <li><Link to="/resources/books" className="hover:text-blue-400 transition-colors">Recommended Books</Link></li>
              <li><Link to="/resources/past-papers" className="hover:text-blue-400 transition-colors">Past Papers</Link></li>
              <li><Link to="/resources/formulas" className="hover:text-blue-400 transition-colors">Formula Sheets</Link></li>
              <li><Link to="/resources/cheatsheets" className="hover:text-blue-400 transition-colors">Quick Reference</Link></li>
            </ul>
          </div>

          {/* Contact & Social */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Contact Us</h3>
            <div className="space-y-2">
              <p>Email: support@mathlymp.com</p>
              <p>Phone: +1 234 567 8900</p>
              <p>Address: 123 Math Street, Olympiad City</p>
            </div>
            <div className="mt-4 flex space-x-4">
              <a href="#" className="text-gray-400 hover:text-blue-400 transition-colors flex items-center justify-center p-2 rounded-full hover:bg-gray-800">
                <Facebook className="h-6 w-6" aria-label="Facebook" />
              </a>
              <a href="#" className="text-gray-400 hover:text-blue-400 transition-colors flex items-center justify-center p-2 rounded-full hover:bg-gray-800">
                <Twitter className="h-6 w-6" aria-label="Twitter" />
              </a>
              <a href="#" className="text-gray-400 hover:text-blue-400 transition-colors flex items-center justify-center p-2 rounded-full hover:bg-gray-800">
                <Instagram className="h-6 w-6" aria-label="Instagram" />
              </a>
              <a href="#" className="text-gray-400 hover:text-blue-400 transition-colors flex items-center justify-center p-2 rounded-full hover:bg-gray-800">
                <Linkedin className="h-6 w-6" aria-label="LinkedIn" />
              </a>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="border-t border-gray-800 mt-12 pt-8 text-center">
          <p className="text-gray-400">© {new Date().getFullYear()} MathOlymp. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
