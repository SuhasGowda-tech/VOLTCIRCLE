import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BatteryCharging,
  ChevronDown,
  ChevronUp,
  Clock,
  MapPin,
  ShieldCheck,
  Wallet,
  Zap,
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { ResilientImage } from '../components/ResilientImage';
import { voltShareRepo } from '../services/repository';
import type { ChargerListing } from '../types/voltshare';

const FAQS = [
  {
    q: 'Which electric vehicles can use VoltShare charging points?',
    a: 'VoltShare is built exclusively for electric scooters and electric motorcycles in India — including Ather, Ola, TVS iQube, Bajaj Chetak, Vida, Ultraviolette, Revolt, and Tork. Four-wheelers, cars, and commercial buses are not supported on residential VoltShare bays.',
  },
  {
    q: 'Do hosts need expensive commercial DC fast chargers?',
    a: 'No. Most two-wheeler EV riders carry their own portable charger and only need a well-earthed, MCB-protected 16A 3-pin residential socket, Type-6 connector, or Bharat AC-001 3.3kW point in a covered porch or stilt bay.',
  },
  {
    q: 'How is charging priced between riders and hosts?',
    a: 'Hosts choose transparent hourly rates (typically ₹15–₹35/hr) or per-kWh pricing (₹10–₹15/kWh) to cover domestic electricity tariffs and earn a fair community hosting margin.',
  },
  {
    q: 'Can one person be both an EV Rider and a Charger Owner?',
    a: 'Yes. During registration or inside your Profile settings, you can enable both Rider and Charger Owner roles on a single account and switch views anytime.',
  },
];

export function LandingPage() {
  const [featuredChargers, setFeaturedChargers] = useState<ChargerListing[]>([]);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [simSoc, setSimSoc] = useState(34);
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    topic: 'General Inquiry',
    message: '',
  });
  const [contactError, setContactError] = useState('');
  const [contactSubmitted, setContactSubmitted] = useState(false);

  useEffect(() => {
    voltShareRepo.listChargers().then((all) => {
      setFeaturedChargers(all.slice(0, 3));
    });
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSimSoc((prev) => (prev >= 96 ? 34 : prev + 1));
    }, 900);
    return () => window.clearInterval(timer);
  }, []);

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setContactError('');
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (contactForm.name.trim().length < 2) {
      setContactError('Please enter your full name.');
      return;
    }
    if (!emailRegex.test(contactForm.email.trim())) {
      setContactError('Please enter a valid email address.');
      return;
    }
    if (contactForm.message.trim().length < 10) {
      setContactError('Please include a message of at least 10 characters.');
      return;
    }

    await voltShareRepo.createInquiry({
      name: contactForm.name.trim(),
      email: contactForm.email.trim(),
      topic: contactForm.topic,
      message: contactForm.message.trim(),
    });
    setContactSubmitted(true);
    setContactForm({ name: '', email: '', topic: 'General Inquiry', message: '' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <Navbar />

      <main className="flex-1">
        {/* HERO SECTION */}
        <section className="relative bg-white border-b border-slate-200 overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
                <p className="text-sm font-medium text-[#4D7C0F]">
                  India&apos;s Electric Two-Wheeler Charging Community
                </p>
                <h1 className="font-display font-extrabold text-[#0B192C] tracking-tight leading-[1.08] text-[clamp(2.25rem,4vw,3.75rem)] text-balance">
                  Your Next Charge Is Closer Than You Think.
                </h1>
                <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                  Discover and share nearby EV charging points through a smarter, community-powered
                  network. Built exclusively for electric scooters and electric motorcycles across
                  Indian neighbourhoods.
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <Link
                    to="/chargers"
                    className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-[#0B192C] bg-lime-400 hover:bg-lime-300 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-lime-500"
                  >
                    <span>Find a Charger</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    to="/host"
                    className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-[#0B192C] bg-white border border-slate-300 hover:border-[#0B192C] hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Share Your Charger</span>
                  </Link>
                </div>

                {/* Live Two-Wheeler Charging Simulation Strip */}
                <div className="pt-4 max-w-lg">
                  <div className="border border-slate-200 rounded-xl p-4 bg-slate-50">
                    <div className="flex items-center justify-between text-xs text-slate-600 mb-2">
                      <span className="font-medium text-[#0B192C] flex items-center gap-1.5">
                        <BatteryCharging className="w-4 h-4 text-[#4D7C0F]" />
                        2-Wheeler AC Charge Preview · 16A Verified Socket
                      </span>
                      <span className="font-mono tabular-nums font-semibold text-[#0B192C]">
                        {simSoc}% SoC
                      </span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-slate-200 overflow-hidden relative">
                      <div
                        className="h-full bg-[#0B192C] rounded-full transition-all duration-500 relative overflow-hidden"
                        style={{ width: `${simSoc}%` }}
                      >
                        <div className="absolute inset-0 w-1/2 bg-gradient-to-r from-transparent via-lime-400/80 to-transparent animate-charge-flow" />
                      </div>
                    </div>
                    <div className="mt-2.5 flex items-center justify-between text-xs text-slate-500 font-mono tabular-nums">
                      <span>2.2 kW Steady Draw</span>
                      <span>+42 km range / hr</span>
                      <span>₹18 – ₹25 / hr</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6 flex">
                <div className="relative w-full rounded-2xl overflow-hidden border border-slate-200 bg-slate-900 min-h-[320px] lg:min-h-[460px]">
                  <ResilientImage
                    src="/src/assets/images/hero_electric_scooter_1797428058596.jpg"
                    alt="Electric scooter charging at a sunlit residential VoltShare home point in India"
                    className="w-full h-full object-cover"
                    fallbackTitle="Residential Two-Wheeler EV Charging"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0B192C]/90 via-[#0B192C]/45 to-transparent p-6">
                    <p className="text-xs text-lime-300 font-medium">
                      Indiranagar · 3.3 kW Covered Residential Bay
                    </p>
                    <p className="text-sm text-white mt-1">
                      Verified 16A socket ready for Ather, Ola, TVS iQube &amp; electric motorcycles.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* PLATFORM STATISTICS (Explicitly Labelled Demonstration Data) */}
            <div className="mt-12 pt-8 border-t border-slate-200">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
                <h2 className="text-sm font-semibold text-[#0B192C]">
                  Platform Snapshot
                </h2>
                <span className="text-xs text-slate-500">
                  Demonstration Data · Illustrative community metrics
                </span>
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                <div className="border border-slate-200 rounded-xl p-5 bg-slate-50/70">
                  <div className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-[#0B192C]">
                    1,240+
                  </div>
                  <div className="text-sm text-slate-600 mt-1">
                    Community 2-Wheeler Points
                  </div>
                </div>
                <div className="border border-slate-200 rounded-xl p-5 bg-slate-50/70">
                  <div className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-[#0B192C]">
                    5 Cities
                  </div>
                  <div className="text-sm text-slate-600 mt-1">
                    Bengaluru, Pune, Hyd, Mum, NCR
                  </div>
                </div>
                <div className="border border-slate-200 rounded-xl p-5 bg-slate-50/70">
                  <div className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-[#0B192C]">
                    ₹22/hr
                  </div>
                  <div className="text-sm text-slate-600 mt-1">
                    Average Neighbourhood Tariff
                  </div>
                </div>
                <div className="border border-slate-200 rounded-xl p-5 bg-slate-50/70">
                  <div className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-[#0B192C]">
                    100%
                  </div>
                  <div className="text-sm text-slate-600 mt-1">
                    Scooter &amp; Motorcycle Focused
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section id="how-it-works" className="py-16 lg:py-24 bg-slate-50 border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-12">
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0B192C] tracking-tight text-balance">
                How VoltShare Connects Riders &amp; Residential Hosts
              </h2>
              <p className="text-slate-600 mt-3 text-base leading-relaxed">
                A simple four-step workflow that turns idle residential sockets into reliable
                neighbourhood range extensions.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                {
                  step: '01. Discover Nearby',
                  title: 'Browse Live Map Pins',
                  desc: 'Filter residential chargers by city, 16A/Type-6/Bharat AC compatibility, and scooter or motorcycle support.',
                },
                {
                  step: '02. Check Compatibility',
                  title: 'Verify Wattage & Hours',
                  desc: 'Review socket rating (1.8 kW – 3.3 kW), covered bay amenities, and transparent hourly or kWh pricing.',
                },
                {
                  step: '03. Request Slot',
                  title: 'Book Time Window',
                  desc: 'Pick your arrival time and duration. The host receives your two-wheeler model details and approves quickly.',
                },
                {
                  step: '04. Plug In & Ride',
                  title: 'Charge & Settle Fairly',
                  desc: 'Park in the host bay, plug in your portable charger or use the host dock, and complete the session smoothly.',
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between"
                >
                  <div>
                    <p className="font-mono text-xs font-semibold text-[#4D7C0F] mb-3">
                      {item.step}
                    </p>
                    <h3 className="font-display text-lg font-bold text-[#0B192C] mb-2">
                      {item.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* BENEFITS FOR RIDERS & OWNERS */}
        <section className="py-16 lg:py-24 bg-white border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
            {/* Riders Row */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
              <div className="lg:col-span-6 rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 min-h-[300px]">
                <ResilientImage
                  src="/src/assets/images/rider_urban_commute_1797428060492.jpg"
                  alt="Indian commuter riding an electric scooter along a tree-lined urban avenue"
                  className="w-full h-full object-cover"
                  fallbackTitle="Confident Two-Wheeler Commuting"
                />
              </div>
              <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
                <p className="text-sm font-medium text-[#4D7C0F]">For Electric Scooter &amp; Motorcycle Riders</p>
                <h2 className="font-display text-3xl font-bold text-[#0B192C] tracking-tight text-balance">
                  End Range Anxiety Without Waiting at Public Hubs
                </h2>
                <div className="space-y-4">
                  <div className="flex items-start gap-3.5">
                    <MapPin className="w-5 h-5 text-[#0B192C] shrink-0 mt-0.5" />
                    <div>
                      <h3 className="font-semibold text-[#0B192C] text-sm">
                        Residential Lane Coverage
                      </h3>
                      <p className="text-sm text-slate-600 mt-0.5">
                        Find verified charging points inside neighbourhoods where commercial fast chargers do not exist yet.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3.5">
                    <ShieldCheck className="w-5 h-5 text-[#0B192C] shrink-0 mt-0.5" />
                    <div>
                      <h3 className="font-semibold text-[#0B192C] text-sm">
                        Guaranteed 2-Wheeler Connector Match
                      </h3>
                      <p className="text-sm text-slate-600 mt-0.5">
                        Never arrive to find a car-only Type-2 gun. Every listing confirms 16A 3-pin, Type-6, or Bharat AC-001 compatibility.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3.5">
                    <Clock className="w-5 h-5 text-[#0B192C] shrink-0 mt-0.5" />
                    <div>
                      <h3 className="font-semibold text-[#0B192C] text-sm">
                        Reserved Time Slots
                      </h3>
                      <p className="text-sm text-slate-600 mt-0.5">
                        Request a 1 to 6 hour window ahead of time and ride directly to a confirmed parking bay.
                      </p>
                    </div>
                  </div>
                </div>
                <div className="pt-2">
                  <Link
                    to="/chargers"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B192C] hover:text-[#4D7C0F] transition-colors"
                  >
                    <span>Explore Nearby Charging Points</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>

            {/* Charger Owners Row */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center space-y-6 order-2 lg:order-1">
                <p className="text-sm font-medium text-[#4D7C0F]">For Home &amp; Apartment Charger Owners</p>
                <h2 className="font-display text-3xl font-bold text-[#0B192C] tracking-tight text-balance">
                  Monetize Your Idle Parking Socket on Your Own Schedule
                </h2>
                <div className="space-y-4">
                  <div className="flex items-start gap-3.5">
                    <Wallet className="w-5 h-5 text-[#0B192C] shrink-0 mt-0.5" />
                    <div>
                      <h3 className="font-semibold text-[#0B192C] text-sm">
                        Offset Monthly Home Electricity Bills
                      </h3>
                      <p className="text-sm text-slate-600 mt-0.5">
                        Set your own ₹/hour or ₹/kWh tariff and earn supplementary income while helping local riders reach home safely.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3.5">
                    <Zap className="w-5 h-5 text-[#0B192C] shrink-0 mt-0.5" />
                    <div>
                      <h3 className="font-semibold text-[#0B192C] text-sm">
                        Full Host Approval Control
                      </h3>
                      <p className="text-sm text-slate-600 mt-0.5">
                        Every booking is a request — inspect the rider&apos;s scooter or motorcycle model and accept or decline with one click.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3.5">
                    <ShieldCheck className="w-5 h-5 text-[#0B192C] shrink-0 mt-0.5" />
                    <div>
                      <h3 className="font-semibold text-[#0B192C] text-sm">
                        Zero Car Congestion
                      </h3>
                      <p className="text-sm text-slate-600 mt-0.5">
                        Your driveway or stilt pillar hosts compact electric two-wheelers only — never heavy four-wheelers.
                      </p>
                    </div>
                  </div>
                </div>
                <div className="pt-2">
                  <Link
                    to="/host"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B192C] hover:text-[#4D7C0F] transition-colors"
                  >
                    <span>Estimate Your Host Earnings</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
              <div className="lg:col-span-6 rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 min-h-[300px] order-1 lg:order-2">
                <ResilientImage
                  src="/src/assets/images/host_home_charger_1797428058328.jpg"
                  alt="Apartment pillar equipped with a weatherproof 16A two-wheeler EV charging box"
                  className="w-full h-full object-cover"
                  fallbackTitle="Residential 16A Charging Bay"
                />
              </div>
            </div>
          </div>
        </section>

        {/* FEATURED CHARGING LOCATIONS */}
        <section className="py-16 lg:py-24 bg-slate-50 border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <h2 className="font-display text-3xl font-bold text-[#0B192C] tracking-tight">
                  Featured Charging Locations
                </h2>
                <p className="text-slate-600 mt-2 text-sm sm:text-base">
                  Community-verified residential bays across Bengaluru, Pune, and Hyderabad.
                </p>
              </div>
              <Link
                to="/chargers"
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#0B192C] hover:bg-[#142B4A] rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <span>Open Interactive Map</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {featuredChargers.map((charger) => (
                <Link
                  key={charger.id}
                  to={`/chargers?selected=${charger.id}`}
                  className="group bg-white border border-slate-200 rounded-xl overflow-hidden hover:border-[#0B192C] transition-colors flex flex-col"
                >
                  <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
                    <ResilientImage
                      src={charger.imageUrl}
                      alt={charger.title}
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                      fallbackTitle={charger.title}
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div>
                      <p className="text-xs text-slate-500">
                        {charger.area} · {charger.city} · {charger.powerKw} kW
                      </p>
                      <h3 className="font-display text-lg font-bold text-[#0B192C] mt-1 group-hover:text-[#4D7C0F] transition-colors">
                        {charger.title}
                      </h3>
                      <p className="text-sm text-slate-600 mt-2 line-clamp-2">
                        {charger.description}
                      </p>
                    </div>
                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-sm">
                      <span className="font-mono tabular-nums font-semibold text-[#0B192C]">
                        ₹{charger.pricePerHourInr}/hr
                      </span>
                      <span className="text-xs text-slate-600">
                        {charger.connectorTypes[0]} · ★ {charger.rating.toFixed(1)}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* COMMUNITY IMPACT & ABOUT */}
        <section id="about" className="py-16 lg:py-24 bg-[#0B192C] text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-7 space-y-6">
                <p className="text-sm font-medium text-lime-400">About VoltShare &amp; Community Impact</p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-balance">
                  Cleaner Neighbourhood Commutes Without Heavy Grid Upgrades
                </h2>
                <p className="text-slate-300 text-base leading-relaxed">
                  India&apos;s electric mobility transition is led by two-wheelers — daily commuters,
                  students, and urban riders on electric scooters and performance motorcycles. Instead
                  of waiting years for commercial charging stations on every street, VoltShare unlocks
                  safe residential 16A and 3.3 kW sockets already wired into our homes.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-4 border-t border-slate-800">
                  <div>
                    <div className="font-mono tabular-nums text-2xl font-bold text-lime-400">
                      68,400 km
                    </div>
                    <div className="text-xs text-slate-300 mt-1">
                      Clean 2-wheeler km enabled (Sample Estimate)
                    </div>
                  </div>
                  <div>
                    <div className="font-mono tabular-nums text-2xl font-bold text-lime-400">
                      4.8 tonnes
                    </div>
                    <div className="text-xs text-slate-300 mt-1">
                      Tailpipe CO₂ avoided vs. petrol scooters
                    </div>
                  </div>
                  <div>
                    <div className="font-mono tabular-nums text-2xl font-bold text-lime-400">
                      1.8–3.3 kW
                    </div>
                    <div className="text-xs text-slate-300 mt-1">
                      Gentle grid draw suited for home wiring
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="rounded-2xl overflow-hidden border border-slate-800 aspect-[4/3]">
                  <ResilientImage
                    src="/src/assets/images/motorcycle_charging_bay_1797428058874.jpg"
                    alt="Electric performance motorcycle parked beside a residential smart charger dock"
                    className="w-full h-full object-cover"
                    fallbackTitle="Electric Motorcycle Smart Dock"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ SECTION */}
        <section id="faq" className="py-16 lg:py-24 bg-white border-b border-slate-200">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="font-display text-3xl font-bold text-[#0B192C] tracking-tight mb-8">
              Frequently Asked Questions
            </h2>
            <div className="divide-y divide-slate-200 border-y border-slate-200">
              {FAQS.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={faq.q}>
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="w-full py-5 flex items-center justify-between gap-4 text-left cursor-pointer"
                    >
                      <span className="font-display font-semibold text-[#0B192C] text-base">
                        {faq.q}
                      </span>
                      {isOpen ? (
                        <ChevronUp className="w-5 h-5 text-slate-500 shrink-0" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-slate-500 shrink-0" />
                      )}
                    </button>
                    {isOpen && (
                      <p className="pb-5 text-sm text-slate-600 leading-relaxed pr-8">{faq.a}</p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* CONTACT SECTION */}
        <section id="contact" className="py-16 lg:py-24 bg-slate-50">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
              <div className="md:col-span-5 space-y-3">
                <h2 className="font-display text-3xl font-bold text-[#0B192C] tracking-tight">
                  Contact VoltShare
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Questions about RWA housing society approvals, 16A socket safety checks, or
                  onboarding your residential charger? Send us a note.
                </p>
                <div className="pt-4 space-y-2 text-sm text-slate-700">
                  <p>Community Support: support@voltshare.in</p>
                  <p>Bengaluru Hub: Indiranagar 12th Main</p>
                </div>
              </div>

              <div className="md:col-span-7">
                <form
                  onSubmit={handleContactSubmit}
                  className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
                >
                  {contactSubmitted && (
                    <div className="p-3.5 rounded-lg bg-lime-50 border border-lime-300 text-sm text-[#1A2E05]">
                      Thank you. Your inquiry has been saved locally and can be reviewed in the Admin Dashboard.
                    </div>
                  )}
                  {contactError && (
                    <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
                      {contactError}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="contact-name" className="block text-xs font-medium text-slate-700 mb-1.5">
                        Full Name
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        value={contactForm.name}
                        onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                        placeholder="Priya Sharma"
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-lime-500"
                      />
                    </div>
                    <div>
                      <label htmlFor="contact-email" className="block text-xs font-medium text-slate-700 mb-1.5">
                        Email Address
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        value={contactForm.email}
                        onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                        placeholder="priya@example.in"
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-lime-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="contact-topic" className="block text-xs font-medium text-slate-700 mb-1.5">
                      Topic
                    </label>
                    <select
                      id="contact-topic"
                      value={contactForm.topic}
                      onChange={(e) => setContactForm({ ...contactForm, topic: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-lime-500"
                    >
                      <option>General Inquiry</option>
                      <option>RWA / Apartment Society Setup</option>
                      <option>Rider Compatibility Question</option>
                      <option>Safety &amp; Earthing Verification</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="contact-message" className="block text-xs font-medium text-slate-700 mb-1.5">
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      rows={3}
                      value={contactForm.message}
                      onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                      placeholder="Tell us how we can help..."
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-lime-500"
                    />
                  </div>

                  <button
                    type="submit"
                    className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0B192C] hover:bg-[#142B4A] rounded-lg transition-colors cursor-pointer"
                  >
                    Send Message
                  </button>
                </form>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
