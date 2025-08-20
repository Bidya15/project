import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { Mail, Phone, MapPin, Send, MessageCircle, Clock, Users, Twitter, Linkedin, Facebook } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const {
    toast
  } = useToast();
  const handleInputChange = e => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };
  const handleSubmit = e => {
    e.preventDefault();
    toast({
      title: "🚧 Contact Form Coming Soon!",
      description: "Message sending functionality isn't implemented yet—but don't worry! You can request it in your next prompt! 🚀"
    });
  };
  const contactInfo = [{
    icon: Mail,
    title: "Email Us",
    content: "support@matholymp.com",
    description: "Get in touch via email for any queries"
  }, {
    icon: Phone,
    title: "Call Us",
    content: "+1 (555) 123-4567",
    description: "Available Monday to Friday, 9 AM - 6 PM"
  }, {
    icon: MapPin,
    title: "Find Us",
    content: "Assam, India",
    description: "Our headquarters in the beautiful state of Assam"
  }];
  const supportOptions = [{
    icon: MessageCircle,
    title: "Live Chat",
    description: "Get instant help from our support team",
    action: "Start Chat"
  }, {
    icon: Clock,
    title: "Schedule Call",
    description: "Book a one-on-one consultation",
    action: "Book Now"
  }, {
    icon: Users,
    title: "Community Forum",
    description: "Connect with other students and mentors",
    action: "Join Forum"
  }];
  const socialLinks = [{
    icon: Twitter,
    href: "#",
    name: "Twitter"
  }, {
    icon: Linkedin,
    href: "#",
    name: "LinkedIn"
  }, {
    icon: Facebook,
    href: "#",
    name: "Facebook"
  }];
  const handleSupportAction = action => {
    toast({
      title: "🚧 Support Feature Coming Soon!",
      description: `${action} functionality isn't implemented yet—but don't worry! You can request it in your next prompt! 🚀`
    });
  };
  return (
    <div className="pt-16 min-h-screen">
      <Helmet>
        <title>Contact Us - MathOlymp</title>
        <meta name="description" content="Get in touch with MathOlymp support team. Contact us via email, phone, or live chat for any questions about our mathematical Olympiad platform." />
      </Helmet>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <motion.div
          initial={{
        opacity: 0,
        y: 20
      }} animate={{
        opacity: 1,
        y: 0
      }} className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4">Get in Touch</h1>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            Have questions about our platform? Need help with your studies? We're here to support your mathematical journey!
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-12">
          {/* Contact Form */}
          <motion.div initial={{
          opacity: 0,
          x: -50
        }} animate={{
          opacity: 1,
          x: 0
        }} transition={{
          delay: 0.2
        }} className="glass-effect rounded-2xl p-8">
            <h2 className="text-2xl font-bold mb-6">Send us a Message</h2>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium mb-2">
                    Full Name
                  </label>
                  <input type="text" id="name" name="name" value={formData.name} onChange={handleInputChange} className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="Your full name" required />
                </div>
                <div>
                  <label htmlFor="email" className="block text-sm font-medium mb-2">
                    Email Address
                  </label>
                  <input type="email" id="email" name="email" value={formData.email} onChange={handleInputChange} className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="your.email@example.com" required />
                </div>
              </div>
              
              <div>
                <label htmlFor="subject" className="block text-sm font-medium mb-2">
                  Subject
                </label>
                <input type="text" id="subject" name="subject" value={formData.subject} onChange={handleInputChange} className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="What's this about?" required />
              </div>
              
              <div>
                <label htmlFor="message" className="block text-sm font-medium mb-2">
                  Message
                </label>
                <textarea id="message" name="message" value={formData.message} onChange={handleInputChange} rows={6} className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none" placeholder="Tell us how we can help you..." required />
              </div>
              
              <Button type="submit" className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 py-3">
                <Send className="w-5 h-5 mr-2" />
                Send Message
              </Button>
            </form>
          </motion.div>

          {/* Contact Information & Socials */}
          <motion.div initial={{
          opacity: 0,
          x: 50
        }} animate={{
          opacity: 1,
          x: 0
        }} transition={{
          delay: 0.4
        }} className="space-y-8">
            {/* Contact Details */}
            <div className="glass-effect rounded-2xl p-8">
              <h2 className="text-2xl font-bold mb-6">Contact Information</h2>
              
              <div className="space-y-6">
                {contactInfo.map((info, index) => {
                const Icon = info.icon;
                return <div key={index} className="flex items-start space-x-4">
                      <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Icon className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold mb-1">{info.title}</h3>
                        <p className="text-blue-400 mb-1">{info.content}</p>
                        <p className="text-gray-400 text-sm">{info.description}</p>
                      </div>
                    </div>;
              })}
              </div>

              <div className="mt-8 pt-6 border-t border-white/10">
                <h3 className="text-lg font-semibold mb-4 text-center">Follow Us</h3>
                <div className="flex justify-center space-x-6">
                  {socialLinks.map(social => {
                  const Icon = social.icon;
                  return <a key={social.name} href={social.href} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white transition-transform duration-300 hover:scale-110">
                        <Icon className="w-6 h-6" />
                        <span className="sr-only">{social.name}</span>
                      </a>;
                })}
                </div>
              </div>

            </div>

            {/* Support Options */}
            <div className="glass-effect rounded-2xl p-8">
              <h2 className="text-2xl font-bold mb-6">Other Ways to Get Help</h2>
              
              <div className="space-y-4">
                {supportOptions.map((option, index) => {
                const Icon = option.icon;
                return <div key={index} className="flex items-center justify-between p-4 bg-white/5 rounded-lg hover:bg-white/10 transition-colors">
                      <div className="flex items-center space-x-3">
                        <Icon className="w-6 h-6 text-blue-400" />
                        <div>
                          <h3 className="font-semibold">{option.title}</h3>
                          <p className="text-gray-400 text-sm">{option.description}</p>
                        </div>
                      </div>
                      <Button size="sm" variant="outline" className="border-white/20 hover:bg-white/10" onClick={() => handleSupportAction(option.action)}>
                        {option.action}
                      </Button>
                    </div>;
              })}
              </div>
            </div>
          </motion.div>
        </div>

        

      {/* Map Section */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-12">
        <h2 className="text-2xl font-bold mb-4">Our Location</h2>
        <div className="rounded-lg overflow-hidden shadow-lg">
          <iframe
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d100000!2d91.73456621485217!3d26.14499828401357!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3743c6d000000001%3A0x3743c6d000000001!2sAssam!5e0!3m2!1sen!2sin!4v1690000000"
            width="100%"
            height="400"
            style={{ border: 0 }}
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            title="Assam Location Map"
          ></iframe>
        </div>
      </motion.div>
      </div>
    </div>
  );
};
export default Contact;