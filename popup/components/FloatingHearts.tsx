import { motion } from 'framer-motion'

// Floating hearts component - client only to avoid hydration mismatch
const FloatingHearts = () => {
  const hearts = ['❤️', '💕', '💖', '💗', '💝']

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {[...Array(8)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute text-2xl"
          initial={{
            x: Math.random() * 300,
            y: 400,
            opacity: 0.7
          }}
          animate={{
            y: -50,
            x: Math.random() * 300,
            rotate: 360
          }}
          transition={{
            duration: 4 + Math.random() * 2,
            repeat: Infinity,
            delay: Math.random() * 4
          }}
        >
          {hearts[Math.floor(Math.random() * hearts.length)]}
        </motion.div>
      ))}
    </div>
  )
}

export default FloatingHearts