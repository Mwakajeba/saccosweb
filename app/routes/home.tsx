import type { Route } from "./+types/home";
import { Link, useNavigate } from "react-router";
import { useState, useEffect } from "react";
import Footer from "../components/Footer";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "SmartFinance | Fast & Accessible Credit" },
    { name: "description", content: "Empowering Tanzanian individuals and businesses with credit solutions that make sense. Get the funding you need in hours, not weeks." },
  ];
}

export default function Home() {
  const navigate = useNavigate();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [displayedText, setDisplayedText] = useState("");
  const [isTyping, setIsTyping] = useState(true);
  const fullText = "Fast, Accessible Loans for Your Future.";
  
  const slides = [
    {
      image: "https://lh3.googleusercontent.com/aida-public/AB6AXuDmg_GdsXynPb_NZ00G76KnCnOxrQn35m_NPbaOAL9gcOEBaGEQPdle6brNgmqYP5TQA9MOudtPVg-7TB7Hncie6A1t1REnuWNth5ZtS_42DrQgjIttwdJqxfA5qBGUlIQlnP0RiQYJEkE9m0tpMl4vHDmYAuQUvMj5Wb3QnteP4RvJGNYE9yHOUcGjIShVapAYLnPe2zcEIRG3MdCVFvr1Q9PMRgVR0wN-NF-pZgCh6Ea5U07fBK1560_rlQe53mNixKOvVuAtYpk",
      title: fullText,
      description: "Empowering Tanzanian individuals and businesses with credit solutions that make sense. Get the funding you need in hours, not weeks."
    }
  ];

  // Typing animation effect
  useEffect(() => {
    let timeoutId: NodeJS.Timeout;
    
    if (isTyping) {
      if (displayedText.length < fullText.length) {
        timeoutId = setTimeout(() => {
          setDisplayedText(fullText.slice(0, displayedText.length + 1));
        }, 100); // Typing speed: 100ms per character
      } else {
        // Finished typing, wait 2 seconds before restarting
        timeoutId = setTimeout(() => {
          setIsTyping(false);
          setDisplayedText("");
        }, 2000);
      }
    } else {
      // Reset and start typing again
      timeoutId = setTimeout(() => {
        setIsTyping(true);
      }, 500);
    }

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [displayedText, isTyping, fullText]);

  // Start typing animation on mount
  useEffect(() => {
    setIsTyping(true);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [slides.length]);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  return (
    <div className="relative flex min-h-screen w-full flex-col group/design-root overflow-x-hidden bg-[#f5f7f8] dark:bg-[#101722] text-[#0d131c] dark:text-slate-50 transition-colors duration-300">
      <div className="layout-container flex h-full grow flex-col">
        {/* Header */}
        <header className="flex items-center justify-between whitespace-nowrap border-b border-solid border-b-[#e7ecf4] dark:border-b-slate-800 px-10 py-3 bg-white dark:bg-[#101722] sticky top-0 z-50">
          <div className="flex items-center gap-4 text-[#0d131c] dark:text-white">
            <div className="size-10 flex items-center justify-center">
              <img src="/logo2.png" alt="Logo" className="h-10" onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.style.display = 'none';
                const parent = target.parentElement;
                if (parent) {
                  parent.innerHTML = '<div class="size-10 bg-[#0d6cf2] rounded-lg flex items-center justify-center text-white"><span class="material-symbols-outlined">account_balance</span></div>';
                }
              }} />
            </div>
            <h2 className="text-lg font-bold leading-tight tracking-[-0.015em]">SmartFinance</h2>
          </div>
          <div className="flex flex-1 justify-end gap-8">
            <nav className="flex items-center gap-9">
              <Link to="/loan-application" className="text-sm font-medium leading-normal hover:text-[#0d6cf2] dark:hover:text-[#13EC5B] transition-colors">Personal Loans</Link>
              <Link to="/loan-application" className="text-sm font-medium leading-normal hover:text-[#0d6cf2] dark:hover:text-[#13EC5B] transition-colors">Business Loans</Link>
              <a className="text-sm font-medium leading-normal hover:text-[#0d6cf2] dark:hover:text-[#13EC5B] transition-colors" href="#about">About Us</a>
            </nav>
            <Link 
              to="/login" 
              className="flex min-w-[84px] cursor-pointer items-center justify-center overflow-hidden rounded-lg h-10 px-4 bg-[#0d6cf2] dark:bg-[#13EC5B] text-white text-sm font-bold leading-normal tracking-[0.015em] hover:bg-[#0d6cf2]/90 dark:hover:bg-[#13EC5B]/90 transition-all"
            >
              <span className="truncate">Login</span>
            </Link>
          </div>
        </header>

        <main className="flex flex-col items-center">
          {/* Hero Slider Section */}
          <section className="relative w-full h-[600px] overflow-hidden">
            {slides.map((slide, index) => (
              <div
                key={index}
                className={`absolute inset-0 w-full h-full bg-cover bg-center transition-opacity duration-1000 ${
                  index === currentSlide ? 'opacity-100' : 'opacity-0'
                }`}
                style={{ backgroundImage: `url("${slide.image}")` }}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/50 to-black/30"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="max-w-[1200px] w-full px-10 text-center md:text-left text-white">
                    <h1 className="text-4xl md:text-6xl font-black leading-tight tracking-[-0.033em] mb-6 max-w-2xl">
                      {displayedText}
                      <span className="animate-pulse">|</span>
                    </h1>
                    <p className="text-lg md:text-xl font-normal leading-relaxed mb-8 max-w-xl text-slate-100">
                      {slide.description}
                    </p>
                    <div className="flex flex-wrap gap-4 justify-center md:justify-start">
                      <button
                        onClick={() => navigate('/loan-application')}
                        className="flex min-w-[160px] cursor-pointer items-center justify-center overflow-hidden rounded-lg h-14 px-6 bg-[#0d6cf2] dark:bg-[#13EC5B] text-white text-base font-bold leading-normal tracking-[0.015em] hover:scale-105 transition-all shadow-lg"
                      >
                        <span className="truncate">Apply Now</span>
                      </button>
                      <button
                        onClick={() => navigate('/loan-application')}
                        className="flex min-w-[160px] cursor-pointer items-center justify-center overflow-hidden rounded-lg h-14 px-6 bg-white/10 backdrop-blur-md border border-white/20 text-white text-base font-bold leading-normal tracking-[0.015em] hover:bg-white/20 transition-all"
                      >
                        <span className="truncate">Check Eligibility</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
            
            {/* Navigation Arrows */}
            <button
              onClick={prevSlide}
              className="absolute left-6 top-1/2 -translate-y-1/2 z-10 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white backdrop-blur-sm transition-all"
              aria-label="Previous slide"
            >
              <span className="material-symbols-outlined text-4xl">chevron_left</span>
            </button>
            <button
              onClick={nextSlide}
              className="absolute right-6 top-1/2 -translate-y-1/2 z-10 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white backdrop-blur-sm transition-all"
              aria-label="Next slide"
            >
              <span className="material-symbols-outlined text-4xl">chevron_right</span>
            </button>
            
            {/* Slide Indicators */}
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-3 z-10">
              {slides.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentSlide(index)}
                  className={`w-3 h-3 rounded-full transition-all cursor-pointer ${
                    index === currentSlide ? 'bg-white w-8' : 'bg-white/40 hover:bg-white/60'
                  }`}
                  aria-label={`Go to slide ${index + 1}`}
                />
              ))}
            </div>
          </section>

          <div className="layout-content-container flex flex-col max-w-[1200px] w-full px-4 md:px-10 lg:px-20">
            {/* How it Works Section */}
            <section className="py-20">
              <div className="text-center mb-16">
                <h2 className="text-[#0d131c] dark:text-white text-[32px] font-bold leading-tight tracking-[-0.015em]">How it Works</h2>
                <p className="text-[#496c9c] dark:text-slate-400 mt-2">Three simple steps to your financial freedom</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
                <div className="flex flex-col items-center text-center group">
                  <div className="size-20 rounded-full bg-[#0d6cf2]/10 dark:bg-[#13EC5B]/10 flex items-center justify-center mb-6 group-hover:bg-[#0d6cf2]/20 dark:group-hover:bg-[#13EC5B]/20 transition-colors">
                    <span className="material-symbols-outlined text-[#0d6cf2] dark:text-[#13EC5B] text-4xl">edit_document</span>
                  </div>
                  <h3 className="text-[#0d131c] dark:text-white text-xl font-bold mb-2">Apply Online</h3>
                  <p className="text-[#496c9c] dark:text-slate-400 text-base">Fill out our 5-minute form with basic personal or business details.</p>
                </div>
                <div className="flex flex-col items-center text-center group relative">
                  <div className="size-20 rounded-full bg-[#0d6cf2]/10 dark:bg-[#13EC5B]/10 flex items-center justify-center mb-6 group-hover:bg-[#0d6cf2]/20 dark:group-hover:bg-[#13EC5B]/20 transition-colors">
                    <span className="material-symbols-outlined text-[#0d6cf2] dark:text-[#13EC5B] text-4xl">verified_user</span>
                  </div>
                  <h3 className="text-[#0d131c] dark:text-white text-xl font-bold mb-2">Get Approved</h3>
                  <p className="text-[#496c9c] dark:text-slate-400 text-base">Fast automated credit assessment tailored for the local market.</p>
                </div>
                <div className="flex flex-col items-center text-center group">
                  <div className="size-20 rounded-full bg-[#0d6cf2]/10 dark:bg-[#13EC5B]/10 flex items-center justify-center mb-6 group-hover:bg-[#0d6cf2]/20 dark:group-hover:bg-[#13EC5B]/20 transition-colors">
                    <span className="material-symbols-outlined text-[#0d6cf2] dark:text-[#13EC5B] text-4xl">account_balance_wallet</span>
                  </div>
                  <h3 className="text-[#0d131c] dark:text-white text-xl font-bold mb-2">Receive Funds</h3>
                  <p className="text-[#496c9c] dark:text-slate-400 text-base">Money sent directly to your bank account or M-Pesa/Tigo Pesa wallet.</p>
                </div>
              </div>
            </section>

            {/* Why Choose Us Section */}
            <section className="py-16 bg-white dark:bg-slate-900/50 rounded-2xl px-8 shadow-sm border border-slate-100 dark:border-slate-800">
              <div className="flex flex-col gap-10">
                <div className="flex flex-col gap-4 text-center lg:text-left">
                  <h2 className="text-[#0d131c] dark:text-white text-[32px] font-black leading-tight lg:text-4xl">
                    Why Choose Us
                  </h2>
                  <p className="text-[#496c9c] dark:text-slate-400 text-lg max-w-[720px]">
                    We provide the best lending solutions tailored specifically for the Tanzanian business environment and individual needs.
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div className="flex flex-col gap-4 rounded-xl border border-[#ced9e8] dark:border-slate-700 bg-white dark:bg-slate-800 p-6 hover:shadow-md transition-shadow">
                    <span className="material-symbols-outlined text-[#0d6cf2] dark:text-[#13EC5B] text-3xl">percent</span>
                    <div className="flex flex-col gap-1">
                      <h3 className="text-[#0d131c] dark:text-white text-lg font-bold">Low Rates</h3>
                      <p className="text-[#496c9c] dark:text-slate-400 text-sm">Competitive interest starting from just 1.5% monthly.</p>
                    </div>
                  </div>
                  <div className="flex flex-col gap-4 rounded-xl border border-[#ced9e8] dark:border-slate-700 bg-white dark:bg-slate-800 p-6 hover:shadow-md transition-shadow">
                    <span className="material-symbols-outlined text-[#0d6cf2] dark:text-[#13EC5B] text-3xl">calendar_today</span>
                    <div className="flex flex-col gap-1">
                      <h3 className="text-[#0d131c] dark:text-white text-lg font-bold">Flexible Terms</h3>
                      <p className="text-[#496c9c] dark:text-slate-400 text-sm">Repayment schedules from 3 to 24 months to fit your cycle.</p>
                    </div>
                  </div>
                  <div className="flex flex-col gap-4 rounded-xl border border-[#ced9e8] dark:border-slate-700 bg-white dark:bg-slate-800 p-6 hover:shadow-md transition-shadow">
                    <span className="material-symbols-outlined text-[#0d6cf2] dark:text-[#13EC5B] text-3xl">security</span>
                    <div className="flex flex-col gap-1">
                      <h3 className="text-[#0d131c] dark:text-white text-lg font-bold">Secure & Private</h3>
                      <p className="text-[#496c9c] dark:text-slate-400 text-sm">Your data is encrypted and handled with the highest security.</p>
                    </div>
                  </div>
                  <div className="flex flex-col gap-4 rounded-xl border border-[#ced9e8] dark:border-slate-700 bg-white dark:bg-slate-800 p-6 hover:shadow-md transition-shadow">
                    <span className="material-symbols-outlined text-[#0d6cf2] dark:text-[#13EC5B] text-3xl">phone_android</span>
                    <div className="flex flex-col gap-1">
                      <h3 className="text-[#0d131c] dark:text-white text-lg font-bold">Mobile First</h3>
                      <p className="text-[#496c9c] dark:text-slate-400 text-sm">Full integration with M-Pesa, Tigo Pesa, and Airtel Money.</p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Testimonials Section */}
            <section className="py-16" id="about">
              <div className="text-center mb-12">
                <h2 className="text-[#0d131c] dark:text-white text-[32px] font-bold leading-tight">What Our Clients Say</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-[#0d6cf2]/5 dark:bg-[#13EC5B]/5 p-8 rounded-2xl flex flex-col gap-4 border border-[#0d6cf2]/10 dark:border-[#13EC5B]/10">
                  <div className="flex gap-1 text-yellow-500">
                    <span className="material-symbols-outlined">star</span>
                    <span className="material-symbols-outlined">star</span>
                    <span className="material-symbols-outlined">star</span>
                    <span className="material-symbols-outlined">star</span>
                    <span className="material-symbols-outlined">star</span>
                  </div>
                  <p className="text-lg italic text-[#0d131c] dark:text-slate-200">"SmartFinance helped me expand my boutique in Kariakoo. The process was so simple, and the money was in my M-Pesa within 24 hours!"</p>
                  <div className="flex items-center gap-4 mt-2">
                    <div 
                      className="size-12 rounded-full bg-cover" 
                      style={{ backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuB36PK2E8-55ZIXamZaNd6perNn9iaEmpaH5pLB8M189iPKV4PiC5zjQlj7tXrFruQk4KTDlQ5zfJJiODVBYS1AXo6HG7CeBuklbP3zIJghfpyQt1GQVzPSx-J0cQkWYSoPnT7k3KsCFrwPbrJH2NLBKw0_XtN3GnR6jlbc0bkH8QMFkwvGLLx7UamGy2Aelxx7T7pLOcEoflORtk8gmSzHo0hPJ2qG0-HWC7mB12YoiJL6PdDiYGBUx6TA73qAMSd8anSES1RMyb4')" }}
                      role="img"
                      aria-label="Tanzanian female entrepreneur headshot"
                    ></div>
                    <div>
                      <p className="font-bold text-[#0d131c] dark:text-white">Amani M. Juma</p>
                      <p className="text-sm text-[#496c9c] dark:text-slate-400">Fashion Retailer, Dar es Salaam</p>
                    </div>
                  </div>
                </div>
                <div className="bg-[#0d6cf2]/5 dark:bg-[#13EC5B]/5 p-8 rounded-2xl flex flex-col gap-4 border border-[#0d6cf2]/10 dark:border-[#13EC5B]/10">
                  <div className="flex gap-1 text-yellow-500">
                    <span className="material-symbols-outlined">star</span>
                    <span className="material-symbols-outlined">star</span>
                    <span className="material-symbols-outlined">star</span>
                    <span className="material-symbols-outlined">star</span>
                    <span className="material-symbols-outlined">star</span>
                  </div>
                  <p className="text-lg italic text-[#0d131c] dark:text-slate-200">"As a tech startup, traditional banks didn't understand our needs. SmartFinance provided a flexible business loan that allowed us to scale."</p>
                  <div className="flex items-center gap-4 mt-2">
                    <div 
                      className="size-12 rounded-full bg-cover" 
                      style={{ backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuDvBrK06QsuiJ2EmhIjX7IqTFbqfpmJMRhVSIYQjeIq7smLY3SAz7w-WDCOiUJw0NgHFurUGyXMyKM2-GYqHcV4zYckXP8H2OWQK2TlS3oXEN8OMa8HS6u9ixK18-jH5kaOjjOz3tT75y5MOKIrykhhvp5OydpL2ufEXReKPDN8nDK4yKAL7bEl8CuAiXutX1HOVf_ho_7tC5_37soNbx_IxrQIvvXPg_eGkah4wri5e--REAwn1CuXSAD54EGY_B6EomvnpDv0Qn0')" }}
                      role="img"
                      aria-label="Professional Tanzanian man in office"
                    ></div>
                    <div>
                      <p className="font-bold text-[#0d131c] dark:text-white">Baraka Eliud</p>
                      <p className="text-sm text-[#496c9c] dark:text-slate-400">Tech Founder, Arusha</p>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </main>

        {/* Footer */}
        <footer className="bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 pt-16 pb-8">
          <div className="max-w-[1200px] mx-auto px-10">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-2 text-[#0d131c] dark:text-white">
                  <div className="size-10 flex items-center justify-center">
                    <img src="/logo2.png" alt="Logo" className="h-10" onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                      const parent = target.parentElement;
                      if (parent) {
                        parent.innerHTML = '<div class="size-10 bg-[#0d6cf2] dark:bg-[#13EC5B] rounded-lg flex items-center justify-center text-white"><span class="material-symbols-outlined">account_balance</span></div>';
                      }
                    }} />
                  </div>
                  <h2 className="text-lg font-bold">SmartFinance</h2>
                </div>
                <p className="text-[#496c9c] dark:text-slate-400 text-sm">The most trusted digital lending partner for individuals and small businesses across Tanzania.</p>
                <div className="flex gap-4 mt-2">
                  <a className="text-[#496c9c] dark:text-slate-400 hover:text-[#0d6cf2] dark:hover:text-[#13EC5B] transition-colors" href="#" aria-label="Twitter">
                    <span className="material-symbols-outlined">social_leaderboard</span>
                  </a>
                  <a className="text-[#496c9c] dark:text-slate-400 hover:text-[#0d6cf2] dark:hover:text-[#13EC5B] transition-colors" href="#" aria-label="Email">
                    <span className="material-symbols-outlined">alternate_email</span>
                  </a>
                </div>
              </div>
              <div className="flex flex-col gap-4">
                <h3 className="font-bold text-[#0d131c] dark:text-white">Products</h3>
                <nav className="flex flex-col gap-2">
                  <Link to="/loan-application" className="text-[#496c9c] dark:text-slate-400 hover:text-[#0d6cf2] dark:hover:text-[#13EC5B] text-sm">Personal Loans</Link>
                  <Link to="/loan-application" className="text-[#496c9c] dark:text-slate-400 hover:text-[#0d6cf2] dark:hover:text-[#13EC5B] text-sm">Business Capital</Link>
                  <Link to="/loan-application" className="text-[#496c9c] dark:text-slate-400 hover:text-[#0d6cf2] dark:hover:text-[#13EC5B] text-sm">Emergency Loans</Link>
                  <Link to="/loan-application" className="text-[#496c9c] dark:text-slate-400 hover:text-[#0d6cf2] dark:hover:text-[#13EC5B] text-sm">Asset Financing</Link>
                </nav>
              </div>
              <div className="flex flex-col gap-4">
                <h3 className="font-bold text-[#0d131c] dark:text-white">Contact Us</h3>
                <nav className="flex flex-col gap-2">
                  <div className="flex gap-2 items-center text-sm text-[#496c9c] dark:text-slate-400">
                    <span className="material-symbols-outlined text-sm">location_on</span>
                    <span>Oysterbay, Dar es Salaam, TZ</span>
                  </div>
                  <div className="flex gap-2 items-center text-sm text-[#496c9c] dark:text-slate-400">
                    <span className="material-symbols-outlined text-sm">call</span>
                    <span>+255 22 234 5678</span>
                  </div>
                  <div className="flex gap-2 items-center text-sm text-[#496c9c] dark:text-slate-400">
                    <span className="material-symbols-outlined text-sm">mail</span>
                    <span>hello@smartfinance.co.tz</span>
                  </div>
                </nav>
              </div>
              <div className="flex flex-col gap-4">
                <h3 className="font-bold text-[#0d131c] dark:text-white">Legal</h3>
                <nav className="flex flex-col gap-2">
                  <a className="text-[#496c9c] dark:text-slate-400 hover:text-[#0d6cf2] dark:hover:text-[#13EC5B] text-sm" href="#">Privacy Policy</a>
                  <a className="text-[#496c9c] dark:text-slate-400 hover:text-[#0d6cf2] dark:hover:text-[#13EC5B] text-sm" href="#">Terms of Service</a>
                  <a className="text-[#496c9c] dark:text-slate-400 hover:text-[#0d6cf2] dark:hover:text-[#13EC5B] text-sm" href="#">Consumer Protection</a>
                  <a className="text-[#496c9c] dark:text-slate-400 hover:text-[#0d6cf2] dark:hover:text-[#13EC5B] text-sm" href="#">Loan Disclosures</a>
                </nav>
              </div>
            </div>
            <div className="border-t border-slate-100 dark:border-slate-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
              <p className="text-[#496c9c] dark:text-slate-400 text-xs">© 2026 SmartFinance. Licensed by the Bank of Tanzania & TCDC.</p>
              <div className="flex gap-6">
                <img 
                  alt="Visa Logo" 
                  className="h-6 grayscale opacity-50" 
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuCSVS8MjuKFYoFQSXEZ4vDEhU3U70kfQU_vx6LDXELpI4pcyFyxglQcmC78lL9a3e0hRx_3HmtxUumX8YHOk0WbtjTCSVCOrN8W9ngZ6PEPtv2SahCOaqmtxM3JwICj8xm_d9-PMMt01ONCYMUjBVYqDOyTQ6N0u_OXHz4W5j0HIceB3b4YRIjapfy7tbkXjNTyMP3aaL62kSilse_qrkW_xthnWFtBVJf4jyXKCHP5KEHnTXD3lKIdDrB-QAeDQPq7WJodBvqYiAQ"
                />
                <img 
                  alt="Mastercard Logo" 
                  className="h-6 grayscale opacity-50" 
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuBz61yHglbajefLFXBUukN5s3YDcL_mpLqAoRfs_Zgidqsgo0cP6wY4fcE_XVMXtY7PqZMinILdyHsI_MnaCir7Hvyq6BF11QBv3sk1Nix-aJS_oAr27hHGmCY-6Dz1uCMrnIJ2bpDDGpV-Wg7wm-ChyPKCxCqWmP9WUr376AcWeFi8_IuwTiN6XOfKU0WX1ZwB0Fxqzfrt_sAFPFCA6P7xhRGVF8jHt-Zgojnj-qI-AKqghmInjEnDuCwTUvJbeew1d-mUYaCg5aI"
                />
              </div>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
