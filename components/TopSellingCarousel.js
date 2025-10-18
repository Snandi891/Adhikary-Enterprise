import React, { useRef, useState, useEffect, useCallback } from "react";

const TopSellingCarousel = ({ addToCart }) => {
  const carouselRef = useRef(null);
  const containerRef = useRef(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [addedToCart, setAddedToCart] = useState({});
  const [cardWidth, setCardWidth] = useState(320);
  const [visibleCards, setVisibleCards] = useState(1);
  const [isHovered, setIsHovered] = useState(false);
  const [topSellingRice, setTopSellingRice] = useState([]);
  const [isMobile, setIsMobile] = useState(false);

  // Enhanced rice data with more details
  useEffect(() => {
    fetch("/api/rice")
      .then((res) => res.json())
      .then((data) => setTopSellingRice(data.topSellingRice));
  }, []);

  // Check mobile device
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Calculate responsive values
  const calculateResponsiveValues = useCallback(() => {
    if (!containerRef.current) return;

    const containerWidth = containerRef.current.offsetWidth;

    if (containerWidth >= 1280) {
      setVisibleCards(4);
      setCardWidth((containerWidth - 140) / 4);
    } else if (containerWidth >= 1024) {
      setVisibleCards(3);
      setCardWidth((containerWidth - 100) / 3);
    } else if (containerWidth >= 768) {
      setVisibleCards(2);
      setCardWidth((containerWidth - 60) / 2);
    } else {
      setVisibleCards(1);
      setCardWidth(containerWidth - 40);
    }
  }, []);

  // Handle resize and initial load
  useEffect(() => {
    calculateResponsiveValues();

    const handleResize = () => {
      calculateResponsiveValues();
      if (carouselRef.current) {
        carouselRef.current.scrollTo({ left: 0, behavior: "auto" });
        setCurrentIndex(0);
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [calculateResponsiveValues]);

  // Auto-scroll functionality with hover pause
  useEffect(() => {
    if (visibleCards >= topSellingRice.length || isHovered || isMobile) return;

    const interval = setInterval(() => {
      if (carouselRef.current) {
        const maxIndex = topSellingRice.length - visibleCards;
        const nextIndex = currentIndex >= maxIndex ? 0 : currentIndex + 1;
        scrollToIndex(nextIndex);
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [currentIndex, topSellingRice.length, visibleCards, isHovered, isMobile]);

  // Scroll functions
  const scrollLeft = () => {
    if (carouselRef.current) {
      const prevIndex =
        currentIndex === 0
          ? topSellingRice.length - visibleCards
          : currentIndex - 1;
      scrollToIndex(prevIndex);
    }
  };

  const scrollRight = () => {
    if (carouselRef.current) {
      const maxIndex = topSellingRice.length - visibleCards;
      const nextIndex = currentIndex >= maxIndex ? 0 : currentIndex + 1;
      scrollToIndex(nextIndex);
    }
  };

  // Scroll to specific index
  const scrollToIndex = (index) => {
    if (carouselRef.current) {
      const scrollTo = index * (cardWidth + 24);
      carouselRef.current.scrollTo({
        left: scrollTo,
        behavior: isMobile ? "smooth" : "smooth",
      });
      setCurrentIndex(index);
    }
  };

  // Touch swipe functionality
  const [touchStart, setTouchStart] = useState(0);
  const [touchEnd, setTouchEnd] = useState(0);

  const handleTouchStart = (e) => {
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (touchStart - touchEnd > 75) {
      scrollRight();
    } else if (touchEnd - touchStart > 75) {
      scrollLeft();
    }
  };

  // Handle add to cart
  const handleAddToCart = (rice) => {
    addToCart(rice);
    setAddedToCart((prev) => ({ ...prev, [rice.id]: true }));

    setTimeout(() => {
      setAddedToCart((prev) => ({ ...prev, [rice.id]: false }));
    }, 2000);
  };

  // Calculate savings
  const calculateSavings = (originalPrice, price) => {
    const original = parseFloat(originalPrice.replace(/[^0-9.-]+/g, ""));
    const current = parseFloat(price.replace(/[^0-9.-]+/g, ""));
    return (original - current).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
    });
  };

  // Get accent color classes
  const getAccentColor = (accent) => {
    const colors = {
      amber: {
        gradient: "from-amber-500 to-orange-500",
        light: "amber-100",
        medium: "amber-500",
        dark: "amber-600",
        text: "text-amber-600",
      },
      purple: {
        gradient: "from-purple-500 to-pink-500",
        light: "purple-100",
        medium: "purple-500",
        dark: "purple-600",
        text: "text-purple-600",
      },
      emerald: {
        gradient: "from-emerald-500 to-teal-500",
        light: "emerald-100",
        medium: "emerald-500",
        dark: "emerald-600",
        text: "text-emerald-600",
      },
      blue: {
        gradient: "from-blue-500 to-cyan-500",
        light: "blue-100",
        medium: "blue-500",
        dark: "blue-600",
        text: "text-blue-600",
      },
      rose: {
        gradient: "from-rose-500 to-orange-500",
        light: "rose-100",
        medium: "rose-500",
        dark: "rose-600",
        text: "text-rose-600",
      },
    };
    return colors[accent] || colors.amber;
  };

  if (!topSellingRice.length)
    return (
      <div className="flex justify-center items-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-amber-500"></div>
        <span className="ml-3 text-sm text-slate-600">
          Loading premium selection...
        </span>
      </div>
    );

  return (
    <section
      id="top-selling"
      className="py-12 md:py-16 relative overflow-hidden "
    >
      {/* World-Class Animated Amber Gradient Background */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Primary Animated Gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-amber-200 via-amber-100 to-amber-50 animate-gradient-shift"></div>

        {/* Animated Gradient Orbs */}
        <div className="absolute top-1/4 -left-10 w-72 h-72 bg-gradient-to-r from-amber-200 to-yellow-300 rounded-full blur-3xl opacity-40 animate-float-slow"></div>
        <div className="absolute bottom-1/4 -right-10 w-96 h-96 bg-gradient-to-r from-orange-200 to-amber-300 rounded-full blur-3xl opacity-30 animate-float-medium"></div>
        <div className="absolute top-1/2 left-1/4 w-64 h-64 bg-gradient-to-r from-yellow-200 to-amber-200 rounded-full blur-3xl opacity-50 animate-float-fast"></div>

        {/* Animated Light Beams */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-amber-100/20 to-transparent animate-sweep"></div>
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-orange-100/15 to-transparent animate-sweep-reverse"></div>

        {/* Subtle Grain Texture */}
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzMDAiIGhlaWdodD0iMzAwIj48ZmlsdGVyIGlkPSJhIiB4PSIwIiB5PSIwIj48ZmVUdXJidWxlbmNlIHR5cGU9ImZyYWN0YWxOb2lzZSIgYmFzZUZyZXF1ZW5jeT0iLjc1IiBzdGl0Y2hUaWxlcz0ic3RpdGNoIi8+PGZlQ29sb3JNYXRyaXggdHlwZT0ic2F0dXJhdGUiIHZhbHVlcz0iMCIvPjwvZmlsdGVyPjxyZWN0IHdpZHRoPSIzMDAiIGhlaWdodD0iMzAwIiBmaWx0ZXI9InVybCgjYSkiIG9wYWNpdHk9Ii4wMiIvPjwvc3ZnPg==')] opacity-20"></div>

        {/* Animated Grid Pattern */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(251,191,36,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(251,191,36,0.03)_1px,transparent_1px)] bg-[size:60px_60px] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_50%,black,transparent)]"></div>
      </div>

      {/* Enhanced Border Accents with Animation */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-amber-400/80 to-transparent animate-border-flow"></div>
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-amber-400/80 to-transparent animate-border-flow-reverse"></div>

      {/* Animated Corner Accents */}
      <div className="absolute top-4 left-4 w-2 h-2 bg-amber-400 rounded-full opacity-60 animate-pulse-slow"></div>
      <div className="absolute top-4 right-4 w-2 h-2 bg-amber-400 rounded-full opacity-60 animate-pulse-medium"></div>
      <div className="absolute bottom-4 left-4 w-2 h-2 bg-amber-400 rounded-full opacity-60 animate-pulse-fast"></div>
      <div className="absolute bottom-4 right-4 w-2 h-2 bg-amber-400 rounded-full opacity-60 animate-pulse-slow"></div>
      <div
        className="bg-image"
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: "url('/rice5.png')",
          backgroundSize: "75%",
          backgroundPosition: "-35% center", // 👈 pushes image more to the left
          backgroundRepeat: "no-repeat",
          mixBlendMode: "multiply",
        }}
      ></div>
      <div
        ref={containerRef}
        className="relative max-w-7xl mx-auto px-4 sm:px-5 lg:px-6"
        onMouseEnter={() => !isMobile && setIsHovered(true)}
        onMouseLeave={() => !isMobile && setIsHovered(false)}
      >
        {/* Premium Header */}
        <div className="text-center mb-8 md:mb-12 relative">
          <div className="inline-flex items-center space-x-1.5 mb-3 md:mb-4">
            <div className="w-4 md:w-6 h-px bg-gradient-to-r from-transparent to-amber-400 animate-width-grow"></div>
            <span className="text-amber-600 font-medium text-[10px] md:text-[11px] tracking-widest uppercase bg-amber-50 px-3 py-1.5 rounded-full border border-amber-200/50 backdrop-blur-sm">
              Premium Selection
            </span>
            <div className="w-4 md:w-6 h-px bg-gradient-to-r from-amber-400 to-transparent animate-width-grow-reverse"></div>
          </div>

          <h2 className="text-2xl md:text-3xl lg:text-4xl font-light text-slate-900 mb-2 md:mb-3 tracking-tight">
            <span className="block font-serif italic text-amber-600 animate-fade-in-up">
              Artisan
            </span>
            <span className="block font-semibold mt-0.5 md:mt-1 text-slate-800 animate-fade-in-up delay-100">
              Rice Collection
            </span>
          </h2>

          <p className="text-xs md:text-sm text-slate-600 max-w-md md:max-w-xl mx-auto leading-relaxed font-light px-4 animate-fade-in-up delay-200">
            Curated selection of world's finest rice varieties, cherished by
            gourmet chefs
          </p>

          {/* Animated Decorative Elements */}
          <div className="absolute -top-1 left-1/4 w-1.5 h-1.5 bg-amber-400 rounded-full opacity-60 animate-bounce-slow"></div>
          <div className="absolute -bottom-0.5 right-1/4 w-2 h-2 bg-amber-300 rounded-full opacity-40 animate-bounce-medium"></div>
        </div>

        {/* Luxury Carousel Container */}
        <div
          className="relative"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          {/* Enhanced Navigation Arrows - Now visible on mobile */}
          <button
            onClick={scrollLeft}
            className="absolute left-0 top-1/2 transform -translate-y-1/2 z-20 bg-white/95 backdrop-blur-md text-slate-700 rounded-full w-8 h-8 md:w-9 md:h-9 flex items-center justify-center shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-110 active:scale-95 -ml-2 md:-ml-4 border border-slate-200/80 hover:border-amber-300 group animate-fade-in-left"
            aria-label="Previous items"
          >
            <svg
              className="w-3.5 h-3.5 group-hover:scale-110 transition-transform"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
          </button>

          <button
            onClick={scrollRight}
            className="absolute right-0 top-1/2 transform -translate-y-1/2 z-20 bg-white/95 backdrop-blur-md text-slate-700 rounded-full w-8 h-8 md:w-9 md:h-9 flex items-center justify-center shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-110 active:scale-95 -mr-2 md:-mr-4 border border-slate-200/80 hover:border-amber-300 group animate-fade-in-right"
            aria-label="Next items"
          >
            <svg
              className="w-3.5 h-3.5 group-hover:scale-110 transition-transform"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5l7 7-7 7"
              />
            </svg>
          </button>

          {/* Enhanced Carousel Items */}
          <div
            ref={carouselRef}
            className="flex overflow-x-auto scrollbar-hide snap-x snap-mandatory pb-6 md:pb-8 pt-1 gap-4 md:gap-5 scroll-smooth"
            style={{
              scrollBehavior: "smooth",
              WebkitOverflowScrolling: "touch",
            }}
          >
            {topSellingRice.map((rice, index) => {
              const accent = getAccentColor(rice.accent);

              return (
                <div
                  key={rice.id}
                  className="relative group flex-shrink-0 snap-start transition-all duration-500 hover:scale-[1.02] active:scale-95 animate-fade-in-up"
                  style={{
                    width: `${cardWidth}px`,
                    animationDelay: `${index * 100}ms`,
                  }}
                >
                  {/* Enhanced Card Container */}
                  <div className="relative bg-white/95 backdrop-blur-sm rounded-xl md:rounded-2xl overflow-hidden border border-slate-200/70 hover:border-amber-200/90 transition-all duration-400 h-full flex flex-col group-hover:shadow-2xl shadow-lg">
                    {/* Premium Image Section */}
                    <div
                      className={`relative h-44 md:h-52 bg-gradient-to-br ${rice.gradient} overflow-hidden`}
                    >
                      <img
                        src={rice.image}
                        alt={rice.name}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                        loading="lazy"
                      />

                      {/* Enhanced Overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-900/40 via-transparent to-white/5"></div>

                      {/* Premium Badge */}
                      <div className="absolute top-3 left-3">
                        <div
                          className={`bg-gradient-to-r ${accent.gradient} text-white px-2 md:px-2.5 py-1 rounded-full text-[10px] md:text-[11px] font-medium shadow-lg backdrop-blur-sm border border-white/20 animate-pulse-gentle`}
                        >
                          {rice.category}
                        </div>
                      </div>

                      {/* Origin Tag */}
                      <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-sm text-slate-700 px-2 py-1 rounded-full text-[10px] font-medium border border-slate-200/50">
                        🌍 {rice.origin}
                      </div>

                      {/* Harvest Year */}
                      <div className="absolute bottom-3 left-3 bg-black/80 text-white px-2 py-1 rounded-full text-[10px] font-medium backdrop-blur-sm border border-white/10">
                        Harvest {rice.harvest}
                      </div>
                    </div>

                    {/* Enhanced Content Section */}
                    <div className="p-4 md:p-5 flex-1 flex flex-col bg-gradient-to-b from-white/95 to-slate-50/30 backdrop-blur-sm">
                      {/* Category and Rating */}
                      <div className="flex justify-between items-center mb-2">
                        <span
                          className={`${accent.text} text-[10px] font-semibold uppercase tracking-wider`}
                        >
                          {rice.category}
                        </span>
                        <div className="flex items-center space-x-0.5 bg-amber-50 px-2 py-1 rounded-full border border-amber-200/50">
                          <svg
                            className="w-2.5 h-2.5 fill-amber-500"
                            viewBox="0 0 20 20"
                          >
                            <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z" />
                          </svg>
                          <span className="text-[10px] font-bold text-amber-700">
                            {rice.rating}
                          </span>
                        </div>
                      </div>

                      {/* Product Name */}
                      <h3 className="text-base md:text-lg font-semibold text-slate-900 mb-1.5 leading-tight font-serif">
                        {rice.name}
                      </h3>

                      {/* Description */}
                      <p className="text-xs text-slate-600 mb-3 leading-relaxed flex-1 line-clamp-2">
                        {rice.description}
                      </p>

                      {/* Premium Features */}
                      <div className="flex flex-wrap gap-1 mb-3">
                        {rice.features
                          .slice(0, isMobile ? 2 : 3)
                          .map((feature, idx) => (
                            <span
                              key={idx}
                              className={`bg-${accent.light} ${accent.text} text-[10px] px-2 py-1 rounded-full font-medium border border-${accent.light}/50 backdrop-blur-sm animate-feature-pop`}
                              style={{ animationDelay: `${idx * 150 + 500}ms` }}
                            >
                              {feature}
                            </span>
                          ))}
                      </div>

                      {/* Price and Sales Info */}
                      <div className="flex justify-between items-center mb-3">
                        <div className="flex items-baseline space-x-1">
                          <span
                            className={`${accent.text} text-lg md:text-xl font-bold`}
                          >
                            {rice.price}
                          </span>
                          <span className="text-slate-400 line-through text-xs">
                            {rice.originalPrice}
                          </span>
                        </div>
                        <div
                          className={`${accent.text} bg-${accent.light} px-2 py-1 rounded-full text-[10px] font-bold border border-${accent.light}/50`}
                        >
                          Save ₹
                          {calculateSavings(rice.originalPrice, rice.price)}
                        </div>
                      </div>

                      {/* Sales Progress */}
                      <div className="mb-3">
                        <div className="flex justify-between text-[10px] text-slate-500 mb-1">
                          <span>Popularity</span>
                          <span className="font-semibold">
                            {Math.round((rice.sales / 3000) * 100)}%
                          </span>
                        </div>
                        <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                          <div
                            className={`bg-gradient-to-r ${accent.gradient} h-1.5 rounded-full transition-all duration-1000 shadow-sm animate-progress-grow`}
                            style={{
                              width: `${Math.min(
                                (rice.sales / 3000) * 100,
                                100
                              )}%`,
                            }}
                          ></div>
                        </div>
                      </div>

                      {/* Enhanced Add to Cart Button */}
                      <button
                        onClick={() => handleAddToCart(rice)}
                        className={`w-full text-white py-2.5 md:py-3 rounded-lg font-semibold transition-all duration-300 transform hover:scale-[1.02] active:scale-95 shadow-lg hover:shadow-xl border-2 ${
                          addedToCart[rice.id]
                            ? "bg-gradient-to-r from-emerald-500 to-teal-600 border-emerald-400 shadow-emerald-200"
                            : `bg-gradient-to-r ${accent.gradient} border-${accent.medium}/30 hover:shadow-${accent.medium}/20`
                        } relative overflow-hidden group animate-button-pulse`}
                      >
                        <span className="relative z-10 flex items-center justify-center text-xs md:text-sm font-semibold">
                          {addedToCart[rice.id] ? (
                            <>
                              <svg
                                className="w-3.5 h-3.5 mr-1.5"
                                fill="currentColor"
                                viewBox="0 0 20 20"
                              >
                                <path
                                  fillRule="evenodd"
                                  d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                  clipRule="evenodd"
                                />
                              </svg>
                              Added to Cart
                            </>
                          ) : (
                            <>
                              <svg
                                className="w-3.5 h-3.5 mr-1.5"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2.5}
                                  d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                                />
                              </svg>
                              Add to Cart
                            </>
                          )}
                        </span>
                        <div className="absolute inset-0 bg-white/25 transform -translate-x-full group-hover:translate-x-0 transition-transform duration-500 ease-out"></div>
                      </button>
                    </div>
                  </div>

                  {/* Enhanced Glow Effect */}
                  <div
                    className={`absolute inset-0 bg-gradient-to-r ${accent.gradient} rounded-xl md:rounded-2xl blur-xl opacity-0 group-hover:opacity-20 transition-all duration-500 -z-10 animate-glow-pulse`}
                  ></div>
                </div>
              );
            })}
          </div>

          {/* Enhanced Scroll Indicator */}
          {visibleCards < topSellingRice.length && (
            <div className="flex justify-center mt-6 md:mt-8 space-x-1.5">
              {Array.from({
                length: Math.ceil(topSellingRice.length / visibleCards),
              }).map((_, index) => (
                <button
                  key={index}
                  className={`w-6 md:w-8 h-1 rounded-full transition-all duration-300 focus:outline-none ${
                    index === currentIndex
                      ? `bg-gradient-to-r from-amber-500 to-orange-500 shadow-lg animate-indicator-pulse`
                      : "bg-slate-300 hover:bg-slate-400"
                  }`}
                  onClick={() => scrollToIndex(index)}
                  aria-label={`Go to slide ${index + 1}`}
                />
              ))}
            </div>
          )}
        </div>

        {/* Enhanced CTA */}
        <div className="text-center mt-10 md:mt-12">
          <button className="bg-gradient-to-r from-amber-500 to-orange-500 text-white px-6 md:px-8 py-3 md:py-3.5 rounded-full font-semibold shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105 active:scale-95 border border-amber-400/30 hover:border-amber-300/50 group animate-cta-bounce">
            <span className="flex items-center space-x-2 group-hover:space-x-3 transition-all text-sm md:text-base">
              <span>Explore Full Collection</span>
              <svg
                className="w-4 h-4 group-hover:translate-x-1 transition-transform"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2.5}
                  d="M17 8l4 4m0 0l-4 4m4-4H3"
                />
              </svg>
            </span>
          </button>
        </div>
      </div>

      <style jsx>{`
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        /* Enhanced smooth scrolling for mobile */
        @media (max-width: 768px) {
          .scroll-smooth {
            -webkit-overflow-scrolling: touch;
            scroll-behavior: smooth;
          }

          /* Ensure arrows are properly visible on mobile */
          button[aria-label="Previous items"],
          button[aria-label="Next items"] {
            display: flex !important;
            opacity: 1 !important;
            visibility: visible !important;
          }
        }

        /* World-Class Amber Gradient Animations */
        @keyframes gradient-shift {
          0%,
          100% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
        }

        @keyframes float-slow {
          0%,
          100% {
            transform: translateY(0px) rotate(0deg);
          }
          50% {
            transform: translateY(-20px) rotate(180deg);
          }
        }

        @keyframes float-medium {
          0%,
          100% {
            transform: translateX(0px) translateY(0px);
          }
          33% {
            transform: translateX(10px) translateY(-15px);
          }
          66% {
            transform: translateX(-5px) translateY(10px);
          }
        }

        @keyframes float-fast {
          0%,
          100% {
            transform: scale(1) rotate(0deg);
          }
          50% {
            transform: scale(1.1) rotate(90deg);
          }
        }

        @keyframes sweep {
          0% {
            transform: translateX(-100%);
          }
          100% {
            transform: translateX(100%);
          }
        }

        @keyframes sweep-reverse {
          0% {
            transform: translateY(-100%);
          }
          100% {
            transform: translateY(100%);
          }
        }

        @keyframes border-flow {
          0% {
            transform: translateX(-100%);
          }
          100% {
            transform: translateX(100%);
          }
        }

        @keyframes border-flow-reverse {
          0% {
            transform: translateX(100%);
          }
          100% {
            transform: translateX(-100%);
          }
        }

        @keyframes pulse-slow {
          0%,
          100% {
            opacity: 0.4;
            transform: scale(1);
          }
          50% {
            opacity: 0.8;
            transform: scale(1.2);
          }
        }

        @keyframes pulse-medium {
          0%,
          100% {
            opacity: 0.3;
            transform: scale(1);
          }
          50% {
            opacity: 0.6;
            transform: scale(1.1);
          }
        }

        @keyframes pulse-fast {
          0%,
          100% {
            opacity: 0.5;
            transform: scale(1);
          }
          50% {
            opacity: 0.9;
            transform: scale(1.15);
          }
        }

        @keyframes width-grow {
          0% {
            width: 0;
          }
          100% {
            width: 1.5rem;
          }
        }

        @keyframes width-grow-reverse {
          0% {
            width: 0;
          }
          100% {
            width: 1.5rem;
          }
        }

        @keyframes fade-in-up {
          0% {
            opacity: 0;
            transform: translateY(20px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes fade-in-left {
          0% {
            opacity: 0;
            transform: translateX(-20px) translateY(-50%);
          }
          100% {
            opacity: 1;
            transform: translateX(0) translateY(-50%);
          }
        }

        @keyframes fade-in-right {
          0% {
            opacity: 0;
            transform: translateX(20px) translateY(-50%);
          }
          100% {
            opacity: 1;
            transform: translateX(0) translateY(-50%);
          }
        }

        @keyframes pulse-gentle {
          0%,
          100% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.05);
          }
        }

        @keyframes feature-pop {
          0% {
            opacity: 0;
            transform: scale(0.8);
          }
          100% {
            opacity: 1;
            transform: scale(1);
          }
        }

        @keyframes progress-grow {
          0% {
            width: 0%;
          }
          100% {
            width: var(--final-width);
          }
        }

        @keyframes glow-pulse {
          0%,
          100% {
            opacity: 0;
          }
          50% {
            opacity: 0.3;
          }
        }

        @keyframes indicator-pulse {
          0%,
          100% {
            transform: scaleX(1);
          }
          50% {
            transform: scaleX(1.2);
          }
        }

        @keyframes cta-bounce {
          0%,
          20%,
          50%,
          80%,
          100% {
            transform: translateY(0);
          }
          40% {
            transform: translateY(-5px);
          }
          60% {
            transform: translateY(-3px);
          }
        }

        .animate-gradient-shift {
          background-size: 200% 200%;
          animation: gradient-shift 15s ease infinite;
        }

        .animate-float-slow {
          animation: float-slow 20s ease-in-out infinite;
        }

        .animate-float-medium {
          animation: float-medium 15s ease-in-out infinite;
        }

        .animate-float-fast {
          animation: float-fast 10s ease-in-out infinite;
        }

        .animate-sweep {
          animation: sweep 8s linear infinite;
        }

        .animate-sweep-reverse {
          animation: sweep-reverse 6s linear infinite;
        }

        .animate-border-flow {
          animation: border-flow 3s linear infinite;
        }

        .animate-border-flow-reverse {
          animation: border-flow-reverse 3s linear infinite;
        }

        .animate-pulse-slow {
          animation: pulse-slow 4s ease-in-out infinite;
        }

        .animate-pulse-medium {
          animation: pulse-medium 3s ease-in-out infinite;
        }

        .animate-pulse-fast {
          animation: pulse-fast 2s ease-in-out infinite;
        }

        .animate-width-grow {
          animation: width-grow 1s ease-out forwards;
        }

        .animate-width-grow-reverse {
          animation: width-grow-reverse 1s ease-out forwards;
        }

        .animate-fade-in-up {
          animation: fade-in-up 0.8s ease-out forwards;
        }

        .animate-fade-in-left {
          animation: fade-in-left 0.6s ease-out forwards;
        }

        .animate-fade-in-right {
          animation: fade-in-right 0.6s ease-out forwards;
        }

        .animate-pulse-gentle {
          animation: pulse-gentle 2s ease-in-out infinite;
        }

        .animate-feature-pop {
          animation: feature-pop 0.5s ease-out forwards;
          opacity: 0;
        }

        .animate-progress-grow {
          animation: progress-grow 1.5s ease-out forwards;
        }

        .animate-button-pulse {
          animation: button-pulse 3s ease-in-out infinite;
        }

        .animate-glow-pulse {
          animation: glow-pulse 4s ease-in-out infinite;
        }

        .animate-indicator-pulse {
          animation: indicator-pulse 2s ease-in-out infinite;
        }

        .animate-cta-bounce {
          animation: cta-bounce 2s infinite;
        }

        .delay-100 {
          animation-delay: 100ms;
        }

        .delay-200 {
          animation-delay: 200ms;
        }

        .bg-image {
          opacity: 0; /* start invisible */
          transform: scale(0.95); /* slightly smaller at start */
          animation: fadeInBg 2s ease-out forwards; /* 2s smooth fade-in */
        }

        @keyframes fadeInBg {
          0% {
            opacity: 0;
            transform: scale(0.95);
          }
          100% {
            opacity: 0.7; /* final opacity */
            transform: scale(1);
          }
        }
      `}</style>
    </section>
  );
};

export default TopSellingCarousel;
