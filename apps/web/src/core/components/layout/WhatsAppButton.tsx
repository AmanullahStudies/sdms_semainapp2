"use client";

import { motion } from "framer-motion";

export const WhatsAppButton = () => {
  const phoneNumber = "+1234567890"; // Replace with your WhatsApp number
  const message = encodeURIComponent(
    "Hello! I have a question about your services.",
  );

  const whatsappLink = `https://wa.me/${phoneNumber}?text=${message}`;

  return (
    <motion.a
      href={whatsappLink}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.96 }}
      className="
        fixed z-40
        right-4
        top-[78%]
        md:top-auto
        md:bottom-36
        flex items-center
      "
    >
      {/* Speech Bubble */}
      <motion.div
        initial={{ opacity: 0, x: 12 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.15 }}
        className="
          relative mr-2
          bg-black/90
          border border-white/60
          text-white
          text-[10px] md:text-xs
          px-3 py-1.5
          rounded-lg
          shadow-lg
          leading-none
          whitespace-nowrap
        "
      >
        Contact us
        {/* Bubble Tail */}
        <span
          className="
            absolute top-1/2 -right-1
            w-2 h-2
            bg-black/90
            border-r border-t border-white/60
            rotate-45
            -translate-y-1/2
          "
        />
      </motion.div>

      {/* WhatsApp Icon (natural shape, no crop) */}
      <img
        src="https://upload.wikimedia.org/wikipedia/commons/6/6b/WhatsApp.svg"
        alt="WhatsApp"
        className="
          w-14 h-14
          md:w-16 md:h-16
          object-contain
          drop-shadow-xl
        "
      />
    </motion.a>
  );
};
