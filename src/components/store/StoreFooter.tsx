'use client'

import { useStore } from '@/lib/store'
import { MessageCircle, Instagram, Twitter, Facebook, Heart, Search } from 'lucide-react'

export default function StoreFooter() {
  const { settings, setCurrentView } = useStore()

  return (
    <footer className="mt-auto bg-[#1a1a1a] text-white border-t-4 border-neu-yellow">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {/* Brand */}
          <div>
            <h3 className="font-black text-lg flex items-center gap-2">
              <span className="w-8 h-8 bg-neu-yellow text-[#1a1a1a] rounded-lg flex items-center justify-center text-sm font-black">
                DS
              </span>
              {settings.siteName || 'Digital Store'}
            </h3>
            <p className="text-sm text-gray-400 mt-2 font-medium">
              Toko digital terpercaya untuk akun premium. Belanja mudah, aman, dan cepat!
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-black mb-3">🔗 Cepat</h4>
            <button
              onClick={() => { setCurrentView('cek-transaksi'); window.scrollTo(0, 0) }}
              className="flex items-center gap-2 text-sm text-gray-400 hover:text-neu-green transition-colors font-semibold"
            >
              <Search className="w-4 h-4" />
              Cek Status Transaksi
            </button>
            {settings.whatsappNumber && (
              <a
                href={`https://wa.me/${settings.whatsappNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-sm text-gray-400 hover:text-neu-green transition-colors font-semibold mt-2"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp Admin
              </a>
            )}
          </div>

          {/* Social */}
          <div>
            <h4 className="font-black mb-3">🌐 Sosial Media</h4>
            <div className="flex gap-3">
              {settings.socialInstagram && (
                <a href={`https://instagram.com/${settings.socialInstagram.replace('@', '')}`} target="_blank" rel="noopener noreferrer" className="w-10 h-10 bg-neu-pink border-2 border-white rounded-lg flex items-center justify-center hover:scale-110 transition-transform">
                  <Instagram className="w-5 h-5 text-white" />
                </a>
              )}
              {settings.socialTwitter && (
                <a href={`https://twitter.com/${settings.socialTwitter.replace('@', '')}`} target="_blank" rel="noopener noreferrer" className="w-10 h-10 bg-neu-blue border-2 border-white rounded-lg flex items-center justify-center hover:scale-110 transition-transform">
                  <Twitter className="w-5 h-5 text-white" />
                </a>
              )}
              {settings.socialFacebook && (
                <a href={`https://facebook.com/${settings.socialFacebook}`} target="_blank" rel="noopener noreferrer" className="w-10 h-10 bg-neu-purple border-2 border-white rounded-lg flex items-center justify-center hover:scale-110 transition-transform">
                  <Facebook className="w-5 h-5 text-white" />
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-6 pt-4 border-t border-gray-700 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-xs text-gray-500 font-semibold">
            © {new Date().getFullYear()} {settings.siteName || 'Digital Store'}. All rights reserved.
          </p>
          <p className="text-xs text-gray-500 font-semibold flex items-center gap-1">
            Made with <Heart className="w-3 h-3 text-neu-pink fill-neu-pink" /> Digital Store
          </p>
        </div>
      </div>
    </footer>
  )
}
