import React, { useRef, useState, useEffect, useCallback } from "react";

const SpecialRiceCarousel = ({ addToCart }) => {
  const carouselRef = useRef(null);
  const containerRef = useRef(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [addedToCart, setAddedToCart] = useState({});
  const [cardWidth, setCardWidth] = useState(320);
  const [visibleCards, setVisibleCards] = useState(1);
  const [specialRice, setSpecialRice] = useState([]);
  const [touchStart, setTouchStart] = useState(0);
  const [touchEnd, setTouchEnd] = useState(0);

  useEffect(() => {
    fetch("/api/rice")
      .then((res) => res.json())
      .then((data) => setSpecialRice(data.specialRice));
  }, []);

  const calculateResponsiveValues = useCallback(() => {
    if (!containerRef.current) return;
    const containerWidth = containerRef.current.offsetWidth;

    if (containerWidth >= 1280) {
      setVisibleCards(3);
      setCardWidth((containerWidth - 96) / 3);
    } else if (containerWidth >= 1024) {
      setVisibleCards(3);
      setCardWidth((containerWidth - 80) / 3);
    } else if (containerWidth >= 768) {
      setVisibleCards(2);
      setCardWidth((containerWidth - 48) / 2);
    } else {
      setVisibleCards(1);
      setCardWidth(containerWidth - 32);
    }
  }, []);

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

  useEffect(() => {
    if (visibleCards >= specialRice.length) return;
    const interval = setInterval(() => {
      if (carouselRef.current) {
        const maxIndex = specialRice.length - visibleCards;
        const nextIndex = currentIndex >= maxIndex ? 0 : currentIndex + 1;
        scrollToIndex(nextIndex);
      }
    }, 3000);
    return () => clearInterval(interval);
  }, [currentIndex, specialRice.length, visibleCards]);

  const scrollLeft = () => {
    if (carouselRef.current) {
      const prevIndex =
        currentIndex === 0
          ? specialRice.length - visibleCards
          : currentIndex - 1;
      scrollToIndex(prevIndex);
    }
  };

  const scrollRight = () => {
    if (carouselRef.current) {
      const maxIndex = specialRice.length - visibleCards;
      const nextIndex = currentIndex >= maxIndex ? 0 : currentIndex + 1;
      scrollToIndex(nextIndex);
    }
  };

  const scrollToIndex = (index) => {
    if (carouselRef.current) {
      const scrollTo = index * (cardWidth + 24);
      carouselRef.current.scrollTo({ left: scrollTo, behavior: "smooth" });
      setCurrentIndex(index);
    }
  };

  const handleAddToCart = (rice) => {
    addToCart(rice);
    setAddedToCart((prev) => ({ ...prev, [rice.id]: true }));
    setTimeout(() => {
      setAddedToCart((prev) => ({ ...prev, [rice.id]: false }));
    }, 2000);
  };

  const handleTouchStart = (e) => setTouchStart(e.targetTouches[0].clientX);
  const handleTouchMove = (e) => setTouchEnd(e.targetTouches[0].clientX);
  const handleTouchEnd = () => {
    if (touchStart - touchEnd > 50) scrollRight();
    else if (touchEnd - touchStart > 50) scrollLeft();
  };

  if (!specialRice.length)
    return <p className="text-center py-20 text-lg">Loading Basmati rice...</p>;

  return (
    <section
      id="special"
      className="py-8 md:py-12 lg:py-16 bg-gradient-to-br from-amber-50 via-amber-100 to-amber-200 relative overflow-hidden"
    >
      <div
        className="bg-image"
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: "url('/rice.png')",
          backgroundSize: "85%",
          backgroundPosition: "100% 100%",
          backgroundRepeat: "no-repeat",
          mixBlendMode: "multiply",
        }}
      ></div>

      <div ref={containerRef} className="relative max-w-7xl mx-auto px-2">
        <div className="text-center mb-8 md:mb-12 lg:mb-16">
          <div className="inline-flex items-center bg-gradient-to-r from-amber-500 to-amber-600 text-white px-4 py-2 rounded-full text-xs font-bold mb-4 shadow border border-amber-400/30">
            <span className="w-1.5 h-1.5 bg-amber-200 rounded-full mr-2 animate-pulse"></span>
            Exquisite Basmati
            <span className="w-1.5 h-1.5 bg-amber-200 rounded-full ml-2 animate-pulse"></span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-amber-900 mb-2">
            Adhikary Enterprise, Royal Taste
          </h2>
          <p className="text-base text-amber-800/80 max-w-2xl mx-auto">
            Savor the aroma, texture, and flavor of India's finest Basmati
            rice—crafted for culinary perfection and unforgettable meals.
          </p>
        </div>

        <div
          className="relative"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          <button
            onClick={scrollLeft}
            className="absolute left-0 -ml-4 md:-ml-6 top-1/2 transform -translate-y-1/2 z-20 bg-gradient-to-r from-amber-500 to-amber-600 text-white rounded-full w-10 h-10 md:w-12 md:h-12 flex items-center justify-center shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110 active:scale-95 border-2 border-amber-300/50"
            aria-label="Previous items"
          >
            <svg
              className="h-5 w-5 md:h-6 md:w-6"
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
            className="absolute right-0 -mr-4 md:-mr-6 top-1/2 transform -translate-y-1/2 z-20 bg-gradient-to-r from-amber-500 to-amber-600 text-white rounded-full w-10 h-10 md:w-12 md:h-12 flex items-center justify-center shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110 active:scale-95 border-2 border-amber-300/50"
            aria-label="Next items"
          >
            <svg
              className="h-5 w-5 md:h-6 md:w-6"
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

          <div
            ref={carouselRef}
            className="flex overflow-x-hidden snap-x snap-mandatory pb-6 pt-2 gap-4"
            style={{ scrollBehavior: "smooth" }}
          >
            {specialRice.map((rice) => (
              <div
                key={rice.id}
                className="flex-shrink-0 snap-start transition-all duration-300 hover:scale-[1.02] hover:-translate-y-1"
                style={{ width: `${cardWidth}px` }}
              >
                <div className="relative bg-white/95 backdrop-blur-sm rounded-2xl overflow-hidden border border-amber-100/50 hover:border-amber-200/70 transition-all duration-300 h-full flex flex-col shadow-lg hover:shadow-xl">
                  <div className="relative h-44 md:h-52 bg-gradient-to-br from-amber-100/60 to-amber-200/40 overflow-hidden">
                    <img
                      src={rice.image}
                      alt={rice.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-amber-900/20 via-transparent to-amber-50/10"></div>

                    <div className="absolute top-3 left-3 flex flex-col space-y-1.5">
                      <span className="bg-gradient-to-r from-amber-500 to-amber-600 text-white px-3 py-1 rounded-full text-xs font-bold shadow border border-amber-300/50">
                        ⭐ {rice.badge}
                      </span>
                      <span className="bg-white/95 text-amber-700 px-3 py-1 rounded-full text-xs font-semibold shadow border border-amber-100">
                        {rice.category}
                      </span>
                    </div>

                    <div className="absolute top-3 right-3 bg-gradient-to-br from-amber-500 to-amber-600 text-white rounded-full w-10 h-10 flex items-center justify-center shadow border border-amber-300/50">
                      <span className="font-bold text-xs">{rice.rating}</span>
                    </div>

                    <div className="absolute bottom-3 left-3 bg-white/90 text-amber-700 px-2 py-1 rounded-full text-xs font-semibold shadow">
                      {rice.weight}
                    </div>
                  </div>

                  <div className="p-4 flex-1 flex flex-col bg-gradient-to-b from-white to-amber-50/30">
                    <h3 className="text-lg font-bold text-amber-900 mb-2 line-clamp-1">
                      {rice.name}
                    </h3>
                    <p className="text-sm text-amber-800/80 mb-3 line-clamp-2 flex-1">
                      {rice.description}
                    </p>

                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {rice.features.map((feature, idx) => (
                        <span
                          key={idx}
                          className="bg-amber-100 text-amber-700 text-xs px-2 py-1 rounded-full font-medium border border-amber-200/60"
                        >
                          {feature}
                        </span>
                      ))}
                    </div>

                    <div className="flex justify-between items-center mb-4">
                      <div className="flex items-baseline">
                        <span className="text-xl font-bold text-amber-600">
                          {rice.price}
                        </span>
                        <span className="text-sm text-amber-500/80 line-through ml-3">
                          {rice.originalPrice}
                        </span>
                      </div>

                      <div className="text-amber-700 bg-amber-100/50 px-2 py-1 rounded-full text-xs font-semibold">
                        Save{" "}
                        {rice.originalPrice.replace("₹", "") -
                          rice.price.replace("₹", "")}
                      </div>
                    </div>

                    <button
                      onClick={() => handleAddToCart(rice)}
                      className={`w-full text-white py-3 rounded-lg font-bold transition-all duration-300 hover:scale-105 active:scale-95 shadow border ${
                        addedToCart[rice.id]
                          ? "bg-gradient-to-r from-green-500 to-green-600 border-green-300/50"
                          : "bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 border-amber-300/50"
                      }`}
                    >
                      {addedToCart[rice.id] ? "✅ Added!" : "🛒 Add to Cart"}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {visibleCards < specialRice.length && (
            <div className="flex justify-center mt-6 space-x-2">
              {Array.from({
                length: specialRice.length - visibleCards + 1,
              }).map((_, index) => (
                <button
                  key={index}
                  className={`w-2 h-2 rounded-full transition-all duration-300 ${
                    index === currentIndex
                      ? "bg-amber-600 scale-125 shadow ring-1 ring-amber-300"
                      : "bg-amber-300 hover:bg-amber-400"
                  }`}
                  onClick={() => scrollToIndex(index)}
                  aria-label={`Go to slide ${index + 1}`}
                />
              ))}
            </div>
          )}
        </div>

        <div className="text-center mt-8">
          <button className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white px-6 py-3 rounded-full font-semibold shadow hover:shadow-lg transition-all duration-300 hover:scale-105 border border-amber-300/50">
            View All Varieties →
          </button>
        </div>
      </div>

      <style jsx>{`
        .line-clamp-1 {
          display: -webkit-box;
          -webkit-line-clamp: 1;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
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

export default SpecialRiceCarousel;
