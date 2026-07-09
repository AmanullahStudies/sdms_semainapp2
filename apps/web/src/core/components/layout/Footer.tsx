"use client";

import { motion } from "framer-motion";
import Link from "next/link";

/* ================= FOOTER COMPONENT (DEMO CONTENT) ================= */
export function Footer() {
  const currentYear = new Date().getFullYear();

  // Demo socials (placeholder icons & links)
  const socials = [
    {
      name: "Instagram",
      link: "#",
      icon: "https://upload.wikimedia.org/wikipedia/commons/a/a5/Instagram_icon.png",
    },
    {
      name: "TikTok",
      link: "#",
      icon: "https://cdn-icons-png.flaticon.com/512/3116/3116491.png",
    },
    {
      name: "Facebook",
      link: "#",
      icon: "https://upload.wikimedia.org/wikipedia/commons/1/1b/Facebook_icon.svg",
    },
    {
      name: "LinkedIn",
      link: "#",
      icon: "https://upload.wikimedia.org/wikipedia/commons/c/ca/LinkedIn_logo_initials.png",
    },
    {
      name: "Twitter",
      link: "#",
      icon: "https://upload.wikimedia.org/wikipedia/commons/6/6f/Logo_of_Twitter.svg",
    },
  ];

  const legalLinks: { label: string; href: string }[] = [
    { label: "Terms & Conditions", href: "#" },
    { label: "Refund & Return Policy", href: "#" },
    { label: "Privacy Policy", href: "#" },
    { label: "Services Policy", href: "#" },
  ];

  return (
    <footer className="relative px-4 md:px-8 lg:px-24 py-12 md:py-16 bg-[#0a0a0a] border-t border-amber-500/20 text-gray-300 pb-24 md:pb-28">
      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 mb-12 md:mb-16">
          {/* Company Info - Demo */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.3 }}
            className="space-y-4 lg:col-span-1"
          >
            <h3 className="text-xl md:text-2xl font-bold bg-gradient-to-r from-amber-400 to-orange-400 bg-clip-text text-transparent">
              Demo Company Name
            </h3>
            <p className="text-gray-400 text-xs md:text-sm leading-relaxed">
              This is demo footer content. Replace with your actual company
              description. Lorem ipsum dolor sit amet, consectetur adipiscing
              elit.
            </p>
          </motion.div>

          {/* Quick Links - Demo */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.3 }}
            transition={{ delay: 0.1 }}
            className="space-y-4"
          >
            <h4 className="text-base md:text-lg font-bold text-amber-400">
              Quick Links
            </h4>
            <ul className="space-y-2 md:space-y-3 text-xs md:text-sm">
              {["About", "Services", "Portfolio", "Blog", "Contact"].map(
                (item) => (
                  <li key={item}>
                    <Link
                      href="#"
                      className="text-gray-400 hover:text-amber-400 transition-colors"
                    >
                      {item === "About" ? "About Us" : item}
                    </Link>
                  </li>
                ),
              )}
            </ul>
          </motion.div>

          {/* Services - Demo */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.3 }}
            transition={{ delay: 0.2 }}
            className="space-y-4"
          >
            <h4 className="text-base md:text-lg font-bold text-amber-600">
              Services
            </h4>
            <ul className="space-y-2 md:space-y-3 text-xs md:text-sm">
              {[
                "Demo Service 1",
                "Demo Service 2",
                "Demo Service 3",
                "Demo Service 4",
                "Demo Service 5",
              ].map((service) => (
                <li key={service}>
                  <Link
                    href="#"
                    className="text-gray-400 hover:text-amber-600 transition-colors"
                  >
                    {service}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Legal - Demo */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.3 }}
            transition={{ delay: 0.3 }}
            className="space-y-4"
          >
            <h4 className="text-base md:text-lg font-bold text-amber-400">
              Legal
            </h4>
            <ul className="space-y-2 md:space-y-3 text-xs md:text-sm">
              {legalLinks.map(({ label, href }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="text-gray-400 hover:text-amber-400 transition-colors"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Contact Info - Demo */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.3 }}
            transition={{ delay: 0.4 }}
            className="space-y-4"
          >
            <h4 className="text-base md:text-lg font-bold text-amber-400">
              Get In Touch
            </h4>
            <ul className="space-y-2 md:space-y-3 text-xs md:text-sm">
              <li>
                Demo Address Line 1 <br />
                Demo Address Line 2 <br />
                Demo City, Demo Country
              </li>
              <li>
                <a href="tel:+1234567890" className="text-gray-400 hover:text-amber-400 transition-colors">
                  +1 234 567 890
                </a>
              </li>
              <li>
                <a href="mailto:demo@example.com" className="text-gray-400 hover:text-amber-400 transition-colors block">
                  demo@example.com
                </a>
              </li>
            </ul>
          </motion.div>
        </div>

        {/* Divider */}
        <motion.div
          className="border-t border-amber-500/20"
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: false, amount: 0.5 }}
          transition={{ duration: 0.8 }}
        />

        {/* Bottom Section */}
        <div className="mt-8 md:mt-12 flex flex-col md:flex-row justify-between items-center gap-6 md:gap-8">
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: false, amount: 0.5 }}
            className="text-gray-500 text-xs md:text-sm text-center md:text-left"
          >
            © {currentYear} Demo Company. All Rights Reserved.
          </motion.p>

          {/* Social Links - all point to "#" */}
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: false, amount: 0.5 }}
            transition={{ delay: 0.2 }}
            className="flex flex-wrap gap-3 md:gap-4 items-center justify-center"
          >
            {socials.map((social) => (
              <motion.a
                key={social.name}
                href={social.link}
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ scale: 1.1, y: -3 }}
                whileTap={{ scale: 0.95 }}
                className="w-9 md:w-10 h-9 md:h-10 rounded-lg bg-gradient-to-br from-amber-500/20 to-amber-700/20 border border-amber-500/30 flex items-center justify-center hover:border-amber-500/60 transition-all"
                aria-label={social.name}
              >
                <img
                  src={social.icon}
                  alt={social.name}
                  className="w-5 md:w-6 h-5 md:h-6 object-contain"
                />
              </motion.a>
            ))}
          </motion.div>
        </div>
      </div>

      {/* Spacer for floating navbar */}
      <div className="h-20 md:h-24 lg:h-28" />
    </footer>
  );
}