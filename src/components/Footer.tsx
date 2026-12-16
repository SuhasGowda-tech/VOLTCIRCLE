import React from 'react';
import { Link } from 'react-router-dom';
import { VoltShareLogo } from './VoltShareLogo';

export function Footer() {
  return (
    <footer className="bg-[#0B192C] text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-slate-800">
          <div className="md:col-span-5 space-y-4">
            <Link to="/" className="inline-flex items-center gap-2.5 text-white font-display font-bold text-lg">
              <VoltShareLogo size={28} variant="inverted" />
              <span>VoltShare</span>
            </Link>
            <p className="text-sm text-slate-400 max-w-sm leading-relaxed">
              Powering Every Journey, Together. India&apos;s community-led charging network built
              exclusively for electric scooters and electric motorcycles.
            </p>
            <p className="text-xs text-slate-400">
              Local Demonstration Mode · Browser Persistent Storage · OpenStreetMap Tiles
            </p>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h4 className="text-sm font-semibold text-white">Platform</h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>
                <Link to="/chargers" className="hover:text-lime-400 transition-colors">
                  Find Chargers
                </Link>
              </li>
              <li>
                <Link to="/host" className="hover:text-lime-400 transition-colors">
                  Become a Host
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-lime-400 transition-colors">
                  Rider &amp; Host Login
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-lime-400 transition-colors">
                  Create Account
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h4 className="text-sm font-semibold text-white">Supported EVs</h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>Electric Scooters</li>
              <li>Electric Motorcycles</li>
              <li>16A 3-Pin Sockets</li>
              <li>Type-6 &amp; Bharat AC-001</li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h4 className="text-sm font-semibold text-white">Coverage Hubs</h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>Bengaluru · Indiranagar, Koramangala, HSR</li>
              <li>Pune · Kothrud, Baner</li>
              <li>Hyderabad · Madhapur</li>
              <li>Mumbai &amp; Delhi NCR</li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} VoltShare Mobility Network. Exclusively for Two-Wheeler EVs.</p>
          <p>Safety notice: Always verify host earthing and 16A MCB protection before plugging in.</p>
        </div>
      </div>
    </footer>
  );
}
