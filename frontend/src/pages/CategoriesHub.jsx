import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { posterAPI } from '../services/api';

const currentDate = new Date().getDate();
const isEvenDay = currentDate % 2 === 0;
const dynamicImage = isEvenDay ? "/cat_electronics_1776094101728.png" : "/ai_sports_generated.png";

const heroSlides = [
  {
    id: 1,
    title: "Best Electronic Product Online Shop in The World",
    highlight: "Best Electronic",
    remTitle: " Product Online Shop in The World",
    subtitle: "Our shop provide the perfect & best quality product",
    btnText: "Shop Now",
    bgColor: "bg-[#e2edf6]", // Match Dribbble Light blue
    titleColor: "text-[#101828]",
    hlColor: "text-[#fcb11a]", // Yellow highlight
    img: dynamicImage,
  },
  {
    id: 2,
    title: "Premium Luxury Jewellery Collections",
    highlight: "Premium Luxury",
    remTitle: " Jewellery Collections",
    subtitle: "Discover the finest elegant jewellery designs curated for you.",
    btnText: "Explore Now",
    bgColor: "bg-[#fdfaf5]",
    titleColor: "text-[#101828]",
    hlColor: "text-[#bf8b2e]",
    img: "/cat_jewellery_1776093997575.png",
  },
  {
    id: 3,
    title: "State of the Art Sports Equipment",
    highlight: "State of the Art",
    remTitle: " Sports Equipment",
    subtitle: "Push your limits with our premium selection of sports gears.",
    btnText: "View Deals",
    bgColor: "bg-[#18181b]", // Dark theme
    titleColor: "text-white",
    hlColor: "text-[#ff6a00]",
    img: "/cat_sports_1776094705288.png",
  },
  {
    id: 4,
    title: "Aesthetic Stationary & Office Needs",
    highlight: "Aesthetic",
    remTitle: " Stationary & Office Needs",
    subtitle: "Transform your workspace with elegance and premium quality.",
    btnText: "Shop Stationary",
    bgColor: "bg-[#e5e7eb]",
    titleColor: "text-[#101828]",
    hlColor: "text-[#374151]",
    img: "/cat_stationary_1776094154957.png",
  }
];

const categories = [
  { id: 1, name: 'Jewellery', url: '/home?category=Jewellery', image: '/cat_jewellery_1776093997575.png' },
  { id: 2, name: 'Electronics', url: '/home?category=Electronics', image: '/cat_electronics_custom.jpg' },
  { id: 3, name: 'Electrical', url: '/home?category=Electrical', image: '/cat_electrical_1776094124561.png' },
  { id: 4, name: 'Stationary', url: '/home?category=Stationary', image: '/cat_stationary_custom.jpg' },
  { id: 5, name: 'Toys', url: '/home?category=Toys', image: '/cat_toys_custom.jpg' },
  { id: 6, name: 'Sports', url: '/home?category=Sports', image: '/cat_sports_custom.jpg' },
  { id: 7, name: 'Sunglasses', url: '/home?category=Sunglasses', image: '/cat_sunglasses_custom.jpg' },
  { id: 8, name: 'Fancy', url: '/home?category=Fancy', image: '/fancy.jpg' },
  { id: 9, name: 'Home Appliances', url: '/home?category=Appliances', image: '/home_appliances.jpg' },
  { id: 10, name: 'Juice', url: '/home?category=Juice', image: 'https://placehold.co/400x400/d9f99d/1d1d1f?text=Juice' },
  { id: 11, name: 'Silver', url: '/home?category=Silver', image: 'https://placehold.co/400x400/cbd5e1/1d1d1f?text=Silver' },
  { id: 12, name: 'Shoes', url: '/home?category=Shoes', image: 'https://placehold.co/400x400/bae6fd/1d1d1f?text=Shoes' },
  { id: 13, name: 'Clothing', url: '/home?category=Clothing', image: 'https://placehold.co/400x400/ddd6fe/1d1d1f?text=Clothes' },
  { id: 14, name: 'Gold Rent', url: '/home?category=Gold Rent', image: 'https://placehold.co/400x400/fef08a/1d1d1f?text=Rent' },
  { id: 15, name: 'Top Centres', url: '/home?category=Top Centres', image: 'https://placehold.co/400x400/fecaca/1d1d1f?text=Centres' },
  { id: 16, name: 'Gym', url: '/home?category=Gym', image: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=400&auto=format&fit=crop' },
];

const highlights = [
  {
    id: 1,
    title: 'THE LATEST',
    heading: 'Stunning new Jewellery collection.',
    subtext: 'Shine brighter.',
    image: '/cat_jewellery_1776093997575.png',
    lightText: true,
  },
  {
    id: 2,
    title: 'MUST HAVE',
    heading: 'Pro Audio & Smart Tech.',
    subtext: 'Immersive sound.',
    image: '/cat_electronics_1776094101728.png',
    lightText: true,
  },
  {
    id: 3,
    title: 'HOME UPGRADE',
    heading: 'Electricals that inspire.',
    subtext: 'Smart living.',
    image: '/cat_electrical_1776094124561.png',
    lightText: true,
  },
  {
    id: 4,
    title: 'FITNESS',
    heading: 'Equip your inner athlete.',
    subtext: 'Push the limits.',
    image: '/cat_sports_1776094705288.png',
    lightText: true,
  }
];

const CATEGORY_COLORS = {
  sports: { bg: 'from-green-600/90 to-emerald-900/90', badge: 'bg-green-400 text-green-950' },
  electronics: { bg: 'from-blue-600/90 to-indigo-900/90', badge: 'bg-blue-400 text-blue-950' },
  sunglasses: { bg: 'from-amber-500/90 to-orange-900/90', badge: 'bg-amber-400 text-amber-950' },
  toys: { bg: 'from-pink-500/90 to-rose-900/90', badge: 'bg-pink-400 text-pink-950' },
};

export default function CategoriesHub() {
  const containerRef = useRef(null);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [dynamicSlides, setDynamicSlides] = useState(heroSlides);

  const API_BASE = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5001';

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev === dynamicSlides.length - 1 ? 0 : prev + 1));
  };
  const prevSlide = () => {
    setCurrentSlide((prev) => (prev === 0 ? dynamicSlides.length - 1 : prev - 1));
  };

  // Auto play carousel
  useEffect(() => {
    const timer = setInterval(() => {
      nextSlide();
    }, 6000);
    return () => clearInterval(timer);
  }, [dynamicSlides]); // depend on dynamicSlides length

  // Fetch today's Deployed posters
  useEffect(() => {
    posterAPI.getToday()
      .then(res => {
        const posters = res.data.posters || [];
        if (posters.length > 0) {
          // Map deployed posters into the heroSlides array
          const newSlides = [...heroSlides];
          
          posters.forEach((poster, index) => {
             // We replace up to the first 4 slides with our AI / Admin posters
             if (index < newSlides.length) {
                newSlides[index] = {
                   ...newSlides[index],
                   // Dynamically set image
                   img: `${API_BASE}${poster.imageUrl}`,
                   // We update the title based on the category
                   title: poster.category === 'sports' ? 'State of the Art Sports Equipment' :
                          poster.category === 'electronics' ? 'Latest Electronics & Gadgets' :
                          poster.category === 'sunglasses' ? 'Premium Designer Sunglasses' :
                          poster.category === 'toys' ? 'Fun & Colorful Toys Collection' : newSlides[index].title,
                   highlight: poster.generationType === 'ai' ? 'AI Generated' : 'Admin Curated',
                   remTitle: ` ${poster.category.charAt(0).toUpperCase() + poster.category.slice(1)} Collection`,
                   subtitle: `Freshly updated on Day ${res.data.date} (${res.data.dayType})`
                };
             } else {
                // If there are more than 4 posters, push them as new slides!
                newSlides.push({
                   id: index + 1,
                   title: `${poster.category.charAt(0).toUpperCase() + poster.category.slice(1)} Collection`,
                   highlight: poster.generationType === 'ai' ? 'AI Pick' : 'Admin Pick',
                   remTitle: ' of the day',
                   subtitle: `Explore our premium ${poster.category}.`,
                   btnText: `Shop ${poster.category}`,
                   bgColor: "bg-[#18181b]", // default dark
                   titleColor: "text-white",
                   hlColor: "text-[#ff6a00]",
                   img: `${API_BASE}${poster.imageUrl}`,
                });
             }
          });
          setDynamicSlides(newSlides);
        }
      })
      .catch(() => {
        // silently fail — posters are optional
      });
  }, []);

  const getImageSrc = (url) => {
    if (!url) return '';
    if (url.startsWith('http')) return url;
    return `${API_BASE}${url}`;
  };

  // Helper custom styles for hiding scrollbar
  const scrollStyle = "flex overflow-x-auto snap-x snap-mandatory pb-8 pt-4 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden";

  return (
    <div className="min-h-screen bg-[#f5f5f7] font-sans pb-24">
      
      {/* 🚀 Hero Banner Carousel Container */}
      <div className="w-full relative shadow-sm h-[400px] sm:h-[500px] md:h-[600px] overflow-hidden group">
        
        {heroSlides.map((slide, index) => (
          <div 
            key={slide.id} 
            className={`absolute inset-0 w-full h-full ${slide.bgColor} transition-opacity duration-1000 ease-in-out ${index === currentSlide ? 'opacity-100 z-10' : 'opacity-0 z-0'}`}
          >
            <div className="max-w-[1400px] mx-auto h-full px-6 md:px-12 flex flex-col md:flex-row items-center justify-between">
              
              {/* Text Left Side */}
              <div className={`w-full md:w-1/2 flex flex-col justify-center gap-6 sm:gap-8 ${index === currentSlide ? 'animate-[slideRight_1s_ease-out]' : ''}`}>
                 <h2 className={`text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold leading-[1.1] ${slide.titleColor}`}>
                    <span className={slide.hlColor}>{slide.highlight}</span>
                    {slide.remTitle}
                 </h2>
                 <p className={`text-lg sm:text-xl font-medium ${slide.titleColor} opacity-80 max-w-lg`}>
                    {slide.subtitle}
                 </p>
                 <div>
                    <button className="px-8 py-4 bg-[#101828] hover:bg-[#1f2937] text-white font-bold rounded shadow-lg transition-colors text-lg">
                      {slide.btnText}
                    </button>
                 </div>
              </div>

              {/* Image Right Side */}
              <div className={`w-full md:w-1/2 h-full flex items-center justify-center p-8 ${index === currentSlide ? 'animate-[fadeIn_2s_ease-out]' : ''}`}>
                 <div className="w-full h-full relative flex items-center justify-center">
                    {/* The generated image floating in center */}
                    <img 
                      src={slide.img} 
                      alt="Banner visual" 
                      className="max-h-[250px] sm:max-h-[350px] md:max-h-[500px] object-contain drop-shadow-2xl scale-100 hover:scale-105 transition-transform duration-700" 
                    />
                 </div>
              </div>

            </div>
          </div>
        ))}

        {/* Carousel Controls */}
        <button 
          onClick={prevSlide}
          className="absolute left-4 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-white/80 hover:bg-white flex items-center justify-center text-[#101828] shadow-md border border-gray-200 opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <FiChevronLeft size={24} />
        </button>
        <button 
          onClick={nextSlide}
          className="absolute right-4 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-white/80 hover:bg-white flex items-center justify-center text-[#101828] shadow-md border border-gray-200 opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <FiChevronRight size={24} />
        </button>

        {/* Carousel Dots */}
        <div className="absolute bottom-6 left-1/2 -translate-y-1/2 flex gap-2 z-20">
          {dynamicSlides.map((_, idx) => (
             <div 
               key={idx}
               onClick={() => setCurrentSlide(idx)}
               className={`w-3 h-3 rounded-full cursor-pointer transition-colors ${idx === currentSlide ? 'bg-[#101828]' : 'bg-gray-400/50'}`}
             ></div>
          ))}
        </div>
      </div>
      
      {/* Required Keyframes for slide effects (In tailwind you need to add to global, but we can do inline style tags for simplicity) */}
      <style>{`
        @keyframes slideRight {
           0% { opacity: 0; transform: translateX(-50px); }
           100% { opacity: 1; transform: translateX(0); }
        }
        @keyframes fadeIn {
           0% { opacity: 0; transform: scale(0.95); }
           100% { opacity: 1; transform: scale(1); }
        }
      `}</style>
      {/* 🚀 End Hero Banner */}


      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 md:px-8 mt-12">
        
        {/* Apple Style Hero Header */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col md:flex-row md:items-end justify-between pb-12"
        >
          <div className="max-w-3xl">
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-semibold text-[#1d1d1f] tracking-tight leading-tight">
              Store. <span className="text-[#86868b]">The best way to buy the products you love.</span>
            </h1>
          </div>
          <div className="mt-6 md:mt-0 md:text-right hidden sm:block">
            <div className="text-sm">
              <p className="text-[#1d1d1f] font-medium">Need shopping help?</p>
              <Link to="/home" className="text-[#0066cc] hover:underline">Ask a Specialist</Link>
            </div>
            <div className="text-sm mt-4">
              <p className="text-[#1d1d1f] font-medium">Visit an Apple Store</p>
              <Link to="/home" className="text-[#0066cc] hover:underline">Find one near you</Link>
            </div>
          </div>
        </motion.div>

        {/* Circular Category Ribbon */}
        <div className="-mx-4 sm:-mx-6 md:-mx-8 px-4 sm:px-6 md:px-8">
          <div className={scrollStyle} style={{ WebkitOverflowScrolling: 'touch' }}>
            <div className="flex gap-4 sm:gap-6 md:gap-8 px-2">
              {categories.map((cat, i) => (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.05, duration: 0.5, ease: "easeOut" }}
                  key={cat.id} 
                  className="snap-start flex flex-col items-center group flex-shrink-0"
                >
                  <Link to={cat.url} className="flex flex-col items-center outline-none">
                    <div className="w-[120px] h-[120px] rounded-full bg-white shadow-sm overflow-hidden mb-4 group-hover:shadow-md transition-shadow group-hover:scale-[1.02] duration-300 ease-out border border-[#e5e5ea]">
                      <img 
                        src={cat.image} 
                        alt={cat.name} 
                        className="w-full h-full object-cover rounded-full" 
                      />
                    </div>
                    <span className="text-sm font-semibold text-[#1d1d1f] group-hover:text-[#0066cc] transition-colors text-center w-[120px] truncate">
                      {cat.name}
                    </span>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        </div>



        {/* Large Highlight Cards ("The Latest") */}
        <div className="mt-20">
          <h2 className="text-2xl sm:text-3xl font-semibold text-[#1d1d1f] tracking-tight mb-8">
            The latest. <span className="text-[#86868b]">Take a look at what's new, right now.</span>
          </h2>
          
          <div className="-mx-4 sm:-mx-6 md:-mx-8 px-4 sm:px-6 md:px-8">
            <div className={scrollStyle} ref={containerRef}>
              <div className="flex gap-4 sm:gap-6 px-2">
                {highlights.map((item, i) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, x: 50 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, margin: "-50px" }}
                    transition={{ delay: i * 0.1, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                    className="snap-center flex-shrink-0 relative overflow-hidden bg-white shadow-[0_4px_24px_rgba(0,0,0,0.06)] hover:shadow-[0_8px_32px_rgba(0,0,0,0.1)] transition-shadow duration-500 rounded-[32px] w-[300px] h-[400px] sm:w-[400px] sm:h-[500px] cursor-pointer group"
                    onClick={() => window.location.href = '/home'}
                  >
                    <img 
                      src={item.image} 
                      alt={item.title} 
                      className="absolute inset-0 w-full h-full object-cover scale-100 group-hover:scale-105 transition-transform duration-700 ease-in-out" 
                    />
                    
                    {/* Gradient Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/10 to-transparent p-8 flex flex-col pointer-events-none">
                       <span className={`text-xs font-semibold tracking-widest ${item.lightText ? 'text-white' : 'text-[#1d1d1f]'} opacity-80 mb-2`}>
                          {item.title}
                       </span>
                       <h3 className={`text-2xl sm:text-3xl font-bold leading-tight ${item.lightText ? 'text-white' : 'text-[#1d1d1f]'}`}>
                          {item.heading}
                       </h3>
                       <p className={`mt-2 ${item.lightText ? 'text-gray-200' : 'text-[#1d1d1f]'} font-normal`}>
                          {item.subtext}
                       </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Custom Promotional Banners Segment (Gold Rent & Top Up) */}
        <div className="mt-16 sm:mt-24">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
            
            {/* Gold Rent Promo Card (Photographic) */}
            <Link to="/gold-rent" className="group relative w-full h-[250px] sm:h-[300px] rounded-[32px] overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500 cursor-pointer flex items-center">
               {/* Unsplash Jewelry/Gold Photo */}
               <img src="https://images.unsplash.com/photo-1599643478524-fb66f70a00d8?q=80&w=800&auto=format&fit=crop" alt="Gold Rent" className="absolute inset-0 w-full h-full object-cover scale-100 group-hover:scale-105 transition-transform duration-700 z-0" />
               <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent z-10 transition-opacity duration-300"></div>
               
               {/* Content */}
               <div className="relative z-20 px-8 sm:px-12 w-full flex flex-col justify-center h-full">
                 <span className="inline-block px-3 py-1 bg-[#ca8a04]/90 text-white text-xs font-bold tracking-widest rounded-full w-max mb-4 shadow-md">
                   EXCLUSIVE
                 </span>
                 <h3 className="text-3xl sm:text-4xl font-extrabold text-white mb-2 leading-tight drop-shadow-md">
                    Gold Rent
                 </h3>
                 <p className="text-gray-200 font-medium max-w-[250px] sm:max-w-xs mb-6 text-sm sm:text-base drop-shadow-md">
                    Wear luxury premium jewellery for your special occasions at a fraction of the cost.
                 </p>
                 <div className="flex items-center gap-2 font-bold text-[#fde047] group-hover:text-white transition-colors drop-shadow-md">
                    Explore collection <FiChevronRight />
                 </div>
               </div>
            </Link>

            {/* Mobile Top Up Promo Card (Photographic) */}
            <Link to="/home?category=Top Up" className="group relative w-full h-[250px] sm:h-[300px] rounded-[32px] overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500 cursor-pointer flex items-center">
               {/* Unsplash Mobile/Digital Photo */}
               <img src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=800&auto=format&fit=crop" alt="Digital Top Up" className="absolute inset-0 w-full h-full object-cover scale-100 group-hover:scale-105 transition-transform duration-700 z-0" />
               <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-blue-900/50 to-transparent z-10 transition-opacity duration-300"></div>
               
               {/* Content */}
               <div className="relative z-20 px-8 sm:px-12 w-full flex flex-col justify-center h-full">
                 <span className="inline-block px-3 py-1 bg-blue-500/90 text-white text-xs font-bold tracking-widest rounded-full w-max mb-4 shadow-md">
                   INSTANT
                 </span>
                 <h3 className="text-3xl sm:text-4xl font-extrabold text-white mb-2 leading-tight drop-shadow-md">
                    Quick Top-Up
                 </h3>
                 <p className="text-gray-200 font-medium max-w-[250px] sm:max-w-xs mb-6 text-sm sm:text-base drop-shadow-md">
                    Recharge your mobile instantly and stay connected with the digital world anywhere, anytime.
                 </p>
                 <div className="flex items-center gap-2 font-bold text-[#60a5fa] group-hover:text-white transition-colors drop-shadow-md">
                    Recharge now <FiChevronRight />
                 </div>
               </div>
            </Link>

          </div>
        </div>

        {/* The Apple Store difference style section */}

        <div className="mt-24">
          <h2 className="text-2xl sm:text-3xl font-semibold text-[#1d1d1f] tracking-tight mb-8">
            The Ikra Fancy difference. <span className="text-[#86868b]">Even more reasons to shop with us.</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="bg-white rounded-[24px] p-8 shadow-[0_2px_12px_rgba(0,0,0,0.04)]">
              <div className="text-[40px] mb-4">💳</div>
              <h3 className="text-xl font-semibold text-[#1d1d1f] mb-2">Pay over time, interest‑free.</h3>
              <p className="text-[#1d1d1f] text-sm">When you choose to check out with Apple Card Monthly Installments.</p>
            </div>
            <div className="bg-white rounded-[24px] p-8 shadow-[0_2px_12px_rgba(0,0,0,0.04)]">
              <div className="text-[40px] mb-4">🚚</div>
              <h3 className="text-xl font-semibold text-[#1d1d1f] mb-2">Enjoy two-hour delivery.</h3>
              <p className="text-[#1d1d1f] text-sm">Available in most metros, or free next-day delivery on all in-stock items.</p>
            </div>
            <div className="bg-white rounded-[24px] p-8 shadow-[0_2px_12px_rgba(0,0,0,0.04)]">
              <div className="text-[40px] mb-4">♻️</div>
              <h3 className="text-xl font-semibold text-[#1d1d1f] mb-2">Trade in your device.</h3>
              <p className="text-[#1d1d1f] text-sm">Get credit toward a new purchase or an Apple Gift Card. Easy and secure.</p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
