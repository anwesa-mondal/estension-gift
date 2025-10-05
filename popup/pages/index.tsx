'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import dynamic from 'next/dynamic'

// Types for Chrome extension API
interface ChromeResponse {
  success: boolean;
  message: string;
}

// Floating hearts component - client only to avoid hydration mismatch
// @ts-ignore - TypeScript module resolution issue
const FloatingHearts = dynamic(() => import('../components/FloatingHearts'), {
  ssr: false,
  loading: () => null
})

export default function Home() {
  const [message, setMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [showMessage, setShowMessage] = useState(false)

  // Show character when popup opens
  useEffect(() => {
    // Send message to background script to show character
    chrome.runtime.sendMessage({ action: "showCharacterOnAllTabs" }, () => {
      if (chrome.runtime.lastError) {
        console.log("Could not send message to background:", chrome.runtime.lastError.message);
      }
    });
  }, [])

  const getMotivationalMessage = async () => {
    setIsLoading(true)
    setShowMessage(false)

    try {
      // Send message to background script
      const response = await new Promise<ChromeResponse>((resolve, reject) => {
        chrome.runtime.sendMessage(
          { action: 'getMotivationalMessage' },
          (response: ChromeResponse) => {
            if (chrome.runtime.lastError) {
              reject(new Error(chrome.runtime.lastError.message))
            } else {
              resolve(response)
            }
          }
        )
      })

      if (response.success) {
        setMessage(response.message)
      } else {
        setMessage(response.message) // fallback message
      }

      // Trigger character kiss animation when message is fetched
      chrome.runtime.sendMessage({ action: "showCharacterOnAllTabs" }, () => {
        if (chrome.runtime.lastError) {
          console.log("Could not trigger character animation:", chrome.runtime.lastError.message);
        }
      });

      setShowMessage(true)
    } catch (error) {
      console.error('Error getting message:', error)
      setMessage("You're doing amazing, my love! I believe in you and your bright future! ❤️")
      setShowMessage(true)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="w-[348px] h-[348px] bg-gradient-to-br from-pastel-pink-50 to-pastel-pink-100 relative overflow-hidden rounded-xl shadow-sm border border-pastel-pink-200/30">
      <FloatingHearts />
      
      <div className="relative z-10 p-4 h-full flex flex-col items-center justify-center">
        {/* Header */}
        <div className="text-center mb-4">
          <h1 className="text-2xl font-bold text-pastel-pink-600 mb-2">
            From Anwesa, With Love
          </h1>
          <p className="text-sm text-pastel-pink-500">
            Your daily dose of motivation ❤️
          </p>
        </div>

        {/* Heart Button */}
        <button
          onClick={getMotivationalMessage}
          disabled={isLoading}
          className="relative mb-4 group hover:scale-105 transition-transform duration-200 ease-out"
        >
          <div className="w-20 h-20 bg-gradient-to-br from-pastel-pink-300 to-pastel-pink-400 rounded-full flex items-center justify-center shadow-sm border border-pastel-pink-200/50">
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-pastel-pink-600 border-t-transparent rounded-full animate-spin" />
            ) : (
              <span className="text-3xl">❤️</span>
            )}
          </div>
        </button>

        {/* Message Card */}
        {showMessage && (
          <div className="bg-white/90 backdrop-blur-sm rounded-lg p-4 shadow-sm border border-pastel-pink-200/50 max-w-xs animate-in fade-in slide-in-from-bottom-2 duration-300">
            <p className="text-center text-pastel-pink-700 font-medium leading-relaxed text-xs">
              {message}
            </p>
          </div>
        )}

        {/* Instructions */}
        {!showMessage && !isLoading && (
          <p className="text-center text-pastel-pink-500 text-sm opacity-70">
            Click the heart for a sweet message! 💕
          </p>
        )}
      </div>
    </div>
  )
}