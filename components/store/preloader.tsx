"use client"

import { useEffect, useState } from "react"

export function Preloader() {
  const [isVisible, setIsVisible] = useState(true)

  useEffect(() => {
    const hideTimer = setTimeout(() => {
      setIsVisible(false)
    }, 5000)

    return () => {
      clearTimeout(hideTimer)
    }
  }, [])

  if (!isVisible) return null

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-white"
      style={{
        animation: "fadeOut 0.5s ease-out forwards",
        animationDelay: "4.5s",
      }}
    >
      <div className="flex flex-col items-center gap-8">
        {/* Анимированный логотип */}
        <div className="relative">
          {/* Пульсирующий круг на фоне */}
          <div
            className="absolute inset-0 -m-4 rounded-full bg-slate-100"
            style={{
              animation: "pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
            }}
          />

          {/* Логотип E с вращением */}
          <div
            className="relative w-20 h-20 bg-slate-900 rounded-2xl flex items-center justify-center shadow-lg"
            style={{
              animation: "spin 3s linear infinite",
            }}
          >
            <span className="text-white font-bold text-4xl">E</span>
          </div>
        </div>

        <div className="flex flex-col items-center">
          <div className="flex">
            {"EKLEKTIKA".split("").map((letter, index) => (
              <span
                key={index}
                className="text-4xl font-bold text-slate-900 tracking-wider inline-block"
                style={{
                  animation: "fadeInLetter 0.5s ease-out forwards",
                  animationDelay: `${index * 0.15}s`,
                  opacity: 0,
                }}
              >
                {letter}
              </span>
            ))}
          </div>
          <span
            className="text-sm text-slate-500 tracking-widest uppercase mt-2"
            style={{
              animation: "fadeIn 1s ease-out forwards",
              animationDelay: "1.8s",
              opacity: 0,
            }}
          >
            Furniture & Design
          </span>
        </div>
      </div>

      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes fadeInLetter {
          from {
            opacity: 0;
            transform: translateY(20px) scale(0.8);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes fadeOut {
          from {
            opacity: 1;
          }
          to {
            opacity: 0;
            pointer-events: none;
          }
        }

        @keyframes spin {
          0% {
            transform: rotate(0deg);
          }
          100% {
            transform: rotate(360deg);
          }
        }

        @keyframes pulse {
          0%,
          100% {
            opacity: 0.3;
            transform: scale(1);
          }
          50% {
            opacity: 0.5;
            transform: scale(1.1);
          }
        }
      `}</style>
    </div>
  )
}
