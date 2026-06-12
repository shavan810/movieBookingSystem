// src/components/layout/Footer.jsx
import { Link } from 'react-router-dom'
import { FiTwitter, FiInstagram, FiFacebook, FiYoutube, FiMail } from 'react-icons/fi'
import { MdLocalMovies } from 'react-icons/md'

export default function Footer() {
  return (
    <footer className="bg-surface border-t border-white/5 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 bg-primary rounded-lg flex items-center justify-center">
                <MdLocalMovies className="text-white text-xl" />
              </div>
              <span className="font-display text-2xl tracking-widest">CINEBOOK</span>
            </div>
            <p className="text-sm text-muted leading-relaxed">
              Your premium destination for movie ticket booking. Experience cinema like never before.
            </p>
            <div className="flex gap-3 mt-5">
              {[
                { icon: <FiTwitter />, href: '#' },
                { icon: <FiInstagram />, href: '#' },
                { icon: <FiFacebook />, href: '#' },
                { icon: <FiYoutube />, href: '#' },
              ].map((s, i) => (
                <a key={i} href={s.href} className="w-9 h-9 bg-surface-2 rounded-lg flex items-center justify-center text-muted hover:text-primary hover:bg-primary/10 transition-all">
                  {s.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Movies */}
          <div>
            <h3 className="font-semibold text-white mb-4">Movies</h3>
            <ul className="space-y-2.5">
              {['Now Showing', 'Upcoming', 'Top Rated', 'Action', 'Comedy', 'Drama'].map(item => (
                <li key={item}>
                  <Link to="/movies" className="text-sm text-muted hover:text-white transition-colors">{item}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h3 className="font-semibold text-white mb-4">Company</h3>
            <ul className="space-y-2.5">
              {['About Us', 'Careers', 'Press', 'Blog', 'Contact Us'].map(item => (
                <li key={item}>
                  <a href="#" className="text-sm text-muted hover:text-white transition-colors">{item}</a>
                </li>
              ))}
            </ul>
          </div>

          {/* Help */}
          <div>
            <h3 className="font-semibold text-white mb-4">Help & Support</h3>
            <ul className="space-y-2.5">
              {['FAQ', 'Cancellation Policy', 'Privacy Policy', 'Terms of Service', 'Accessibility'].map(item => (
                <li key={item}>
                  <a href="#" className="text-sm text-muted hover:text-white transition-colors">{item}</a>
                </li>
              ))}
            </ul>
            <div className="mt-5 flex items-center gap-2 text-sm text-muted">
              <FiMail className="text-primary" />
              <span>support@cinebook.in</span>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/5 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-xs text-muted">© 2024 CineBook. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Visa_Inc._logo.svg/1200px-Visa_Inc._logo.svg.png" alt="Visa" className="h-5 opacity-40" />
            <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/2/2a/Mastercard-logo.svg/1280px-Mastercard-logo.svg.png" alt="Mastercard" className="h-6 opacity-40" />
            <span className="text-xs text-muted px-2 py-1 bg-surface-2 rounded">UPI</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
