import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ShieldCheck, Zap } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { ResilientImage } from '../components/ResilientImage';
import { useAuth } from '../context/AuthContext';

export function BecomeHostPage() {
  const { user } = useAuth();
  const [hoursPerDay, setHoursPerDay] = useState(4);
  const [ratePerHour, setRatePerHour] = useState(24);
  const [daysPerMonth, setDaysPerMonth] = useState(22);

  const grossMonthlyInr = hoursPerDay * ratePerHour * daysPerMonth;
  // Approx 2 kW draw * ₹7.5 average domestic tariff per kWh
  const estimatedElecCostInr = Math.round(hoursPerDay * daysPerMonth * 2.0 * 7.5);
  const netMonthlyInr = Math.max(0, grossMonthlyInr - estimatedElecCostInr);

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <Navbar />

      <main className="flex-1">
        {/* Hero */}
        <section className="border-b border-slate-200 bg-slate-50 py-14 lg:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
              <p className="text-sm font-medium text-[#4D7C0F]">Host a Two-Wheeler Charging Bay</p>
              <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#0B192C] tracking-tight text-balance">
                Turn Your Home 16A Socket Into a Trusted Community Stop
              </h1>
              <p className="text-base text-slate-600 leading-relaxed">
                Share your spare porch, driveway, or stilt parking plug exclusively with electric
                scooter and electric motorcycle riders. Set your own hours, approve every booking,
                and offset your monthly electricity bill.
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-2">
                {user ? (
                  <Link
                    to="/dashboard"
                    className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-[#0B192C] bg-lime-400 hover:bg-lime-300 rounded-lg transition-colors whitespace-nowrap"
                  >
                    <span>Go to Host Dashboard</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                ) : (
                  <Link
                    to="/register"
                    className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-[#0B192C] bg-lime-400 hover:bg-lime-300 rounded-lg transition-colors whitespace-nowrap"
                  >
                    <span>Register as a Charger Owner</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                )}
              </div>
            </div>

            <div className="lg:col-span-6 rounded-2xl overflow-hidden border border-slate-200 min-h-[300px]">
              <ResilientImage
                src="/src/assets/images/host_home_charger_1797428058328.jpg"
                alt="Covered residential parking pillar with 16A EV two-wheeler charger"
                className="w-full h-full object-cover"
                fallbackTitle="Become a VoltShare Host"
              />
            </div>
          </div>
        </section>

        {/* Interactive Host Earnings Estimator */}
        <section className="py-16 bg-white border-b border-slate-200">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-8">
              <h2 className="font-display text-3xl font-bold text-[#0B192C] tracking-tight">
                Host Earnings Estimator
              </h2>
              <p className="text-sm text-slate-600 mt-2">
                Adjust your daily hosting hours and ₹/hour tariff to model estimated monthly net earnings after domestic electricity costs (~₹7.5/kWh).
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 border border-slate-200 rounded-2xl p-6 sm:p-8 bg-slate-50">
              <div className="lg:col-span-7 space-y-6">
                <div>
                  <div className="flex justify-between text-sm font-medium mb-2">
                    <label htmlFor="calc-hours" className="text-[#0B192C]">
                      Shared Charging Hours / Day
                    </label>
                    <span className="font-mono tabular-nums font-bold text-[#0B192C]">
                      {hoursPerDay} hrs
                    </span>
                  </div>
                  <input
                    id="calc-hours"
                    type="range"
                    min={1}
                    max={10}
                    value={hoursPerDay}
                    onChange={(e) => setHoursPerDay(Number(e.target.value))}
                    className="w-full accent-[#0B192C] cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-sm font-medium mb-2">
                    <label htmlFor="calc-rate" className="text-[#0B192C]">
                      Hourly Tariff (₹ / hr)
                    </label>
                    <span className="font-mono tabular-nums font-bold text-[#0B192C]">
                      ₹{ratePerHour}/hr
                    </span>
                  </div>
                  <input
                    id="calc-rate"
                    type="range"
                    min={15}
                    max={45}
                    value={ratePerHour}
                    onChange={(e) => setRatePerHour(Number(e.target.value))}
                    className="w-full accent-[#0B192C] cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-sm font-medium mb-2">
                    <label htmlFor="calc-days" className="text-[#0B192C]">
                      Active Hosting Days / Month
                    </label>
                    <span className="font-mono tabular-nums font-bold text-[#0B192C]">
                      {daysPerMonth} days
                    </span>
                  </div>
                  <input
                    id="calc-days"
                    type="range"
                    min={5}
                    max={30}
                    value={daysPerMonth}
                    onChange={(e) => setDaysPerMonth(Number(e.target.value))}
                    className="w-full accent-[#0B192C] cursor-pointer"
                  />
                </div>
              </div>

              <div className="lg:col-span-5 bg-[#0B192C] text-white rounded-xl p-6 flex flex-col justify-between space-y-6">
                <div>
                  <p className="text-xs text-lime-400 font-medium">Estimated Net Monthly Margin</p>
                  <div className="font-mono tabular-nums text-4xl font-bold mt-2">
                    ₹{netMonthlyInr.toLocaleString('en-IN')}
                  </div>
                  <p className="text-xs text-slate-300 mt-1">
                    Illustrative estimate · varies by local DISCOM slab
                  </p>
                </div>

                <div className="space-y-2 pt-4 border-t border-slate-800 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-300">Gross Host Revenue</span>
                    <span className="font-mono tabular-nums font-semibold">
                      ₹{grossMonthlyInr.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-300">Est. Electricity Cost</span>
                    <span className="font-mono tabular-nums text-slate-300">
                      -₹{estimatedElecCostInr.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Host Checklist */}
        <section className="py-16 bg-white">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="font-display text-2xl font-bold text-[#0B192C] mb-6">
              Host Readiness Checklist
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  icon: Zap,
                  title: '16A MCB-Protected Socket',
                  desc: 'Standard 16A 3-pin socket or Type-6/Bharat AC-001 box connected with proper earthing.',
                },
                {
                  icon: ShieldCheck,
                  title: 'Safe Two-Wheeler Parking',
                  desc: 'Space for 1–2 electric scooters or electric motorcycles clear of pedestrian pathways.',
                },
                {
                  icon: CheckCircle2,
                  title: 'Clear Operating Hours',
                  desc: 'Define daytime, evening, or full-day windows and toggle availability off anytime.',
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="border border-slate-200 rounded-xl p-6 space-y-3">
                    <Icon className="w-5 h-5 text-[#4D7C0F]" />
                    <h3 className="font-display font-bold text-[#0B192C] text-base">{item.title}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
