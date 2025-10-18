// pages/index.js
"use client";

import Head from "next/head";
import { motion } from "framer-motion";
import { useState, useRef, useEffect } from "react";
import SpecialRiceCarousel from "@/components/SpecialRiceCarousel";
import TopSellingCarousel from "@/components/TopSellingCarousel";
import Link from "next/link";

// Cart storage utilities
const CART_STORAGE_KEY = "goldenGrains_cart";
const USER_DETAILS_KEY = "goldenGrains_userDetails";

const getStoredCart = () => {
  if (typeof window === "undefined") return [];
  try {
    const stored = localStorage.getItem(CART_STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error("Error loading cart from storage:", error);
    return [];
  }
};

const getStoredUserDetails = () => {
  if (typeof window === "undefined") return null;
  try {
    const stored = localStorage.getItem(USER_DETAILS_KEY);
    return stored ? JSON.parse(stored) : null;
  } catch (error) {
    console.error("Error loading user details from storage:", error);
    return null;
  }
};

const saveCartToStorage = (cartItems) => {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
  } catch (error) {
    console.error("Error saving cart to storage:", error);
  }
};

const saveUserDetailsToStorage = (userDetails) => {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(USER_DETAILS_KEY, JSON.stringify(userDetails));
  } catch (error) {
    console.error("Error saving user details to storage:", error);
  }
};

export default function Home() {
  const [cartItems, setCartItems] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [bounceAnimation, setBounceAnimation] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isCheckoutSuccess, setIsCheckoutSuccess] = useState(false);
  const [userDetails, setUserDetails] = useState({
    name: "",
    location: "",
    phone: "",
  });
  const cartRef = useRef(null);
  const mobileMenuRef = useRef(null);
  const checkoutRef = useRef(null);
  const observerRef = useRef(null);

  // Initialize cart and user details from localStorage on component mount
  useEffect(() => {
    setIsClient(true);
    const savedCart = getStoredCart();
    const savedUserDetails = getStoredUserDetails();
    setCartItems(savedCart);
    if (savedUserDetails) {
      setUserDetails(savedUserDetails);
    }
  }, []);

  // Save cart to localStorage whenever cartItems change
  useEffect(() => {
    if (isClient) {
      saveCartToStorage(cartItems);
    }
  }, [cartItems, isClient]);

  // Save user details to localStorage whenever they change
  useEffect(() => {
    if (isClient && userDetails.name) {
      saveUserDetailsToStorage(userDetails);
    }
  }, [userDetails, isClient]);

  // Close cart when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (cartRef.current && !cartRef.current.contains(event.target)) {
        setIsCartOpen(false);
      }
      if (
        mobileMenuRef.current &&
        !mobileMenuRef.current.contains(event.target)
      ) {
        setIsMobileMenuOpen(false);
      }
      if (
        checkoutRef.current &&
        !checkoutRef.current.contains(event.target) &&
        isCheckoutOpen
      ) {
        setIsCheckoutOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isCheckoutOpen]);

  // Mouse move effect for parallax
  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePosition({
        x: (e.clientX / window.innerWidth) * 100,
        y: (e.clientY / window.innerHeight) * 100,
      });
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  // Scroll progress tracking
  useEffect(() => {
    const handleScroll = () => {
      const totalScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress = (window.scrollY / totalScroll) * 100;
      setScrollProgress(progress);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Intersection Observer for scroll animations
  useEffect(() => {
    observerRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("animate-in");
            const section = entry.target.getAttribute("data-section");
            if (section) setActiveSection(section);
          }
        });
      },
      { threshold: 0.15, rootMargin: "-50px" }
    );

    const animatedElements = document.querySelectorAll(".scroll-animate");
    animatedElements.forEach((el) => observerRef.current.observe(el));

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, []);

  // Prevent body scroll when mobile menu is open
  useEffect(() => {
    if (isMobileMenuOpen || isCheckoutOpen || isCheckoutSuccess) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
  }, [isMobileMenuOpen, isCheckoutOpen, isCheckoutSuccess]);

  const features = [
    {
      icon: "🚚",
      title: "Free Shipping",
      desc: "On orders over $50",
      color: "from-blue-500 to-blue-600",
    },
    {
      icon: "🌱",
      title: "100% Organic",
      desc: "Certified organic products",
      color: "from-green-500 to-green-600",
    },
    {
      icon: "💎",
      title: "Premium Quality",
      desc: "Carefully selected grains",
      color: "from-purple-500 to-purple-600",
    },
    {
      icon: "⏰",
      title: "Fast Delivery",
      desc: "Within 2-3 business days",
      color: "from-red-500 to-red-600",
    },
  ];

  const testimonials = [
    {
      id: 1,
      name: "Sarah Chen",
      role: "Professional Chef",
      content:
        "The quality of Golden Grains rice is exceptional. My customers can taste the difference!",
      rating: 5,
      image:
        "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face&q=80",
    },
    {
      id: 2,
      name: "Miguel Rodriguez",
      role: "Food Blogger",
      content:
        "As someone who cooks rice daily, I can confidently say this is the best rice I've ever used.",
      rating: 5,
      image:
        "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face&q=80",
    },
    {
      id: 3,
      name: "Aisha Patel",
      role: "Nutritionist",
      content:
        "The nutritional value and purity of these rice varieties are unmatched in the market.",
      rating: 5,
      image:
        "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face&q=80",
    },
  ];

  const recipes = [
    {
      id: 1,
      title: "Perfect Basmati Pilaf",
      time: "25 mins",
      difficulty: "Easy",
      image:
        "https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400&h=300&fit=crop&q=80",
    },
    {
      id: 2,
      title: "Black Rice Buddha Bowl",
      time: "30 mins",
      difficulty: "Medium",
      image:
        "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=300&fit=crop&q=80",
    },
    {
      id: 3,
      title: "Spanish Paella",
      time: "45 mins",
      difficulty: "Hard",
      image:
        "https://images.unsplash.com/photo-1536304993881-ff6e9eefa2a6?w=400&h=300&fit=crop&q=80",
    },
  ];

  const sustainabilityData = [
    {
      metric: "98%",
      label: "Water Saved",
      description: "Through efficient irrigation",
    },
    {
      metric: "500+",
      label: "Farmers Supported",
      description: "Across 15 countries",
    },
    {
      metric: "Zero",
      label: "Chemical Waste",
      description: "100% natural farming",
    },
    {
      metric: "100%",
      label: "Biodegradable",
      description: "Eco-friendly packaging",
    },
  ];

  const addToCart = (product) => {
    setCartItems((prevItems) => {
      const existingItem = prevItems.find((item) => item.id === product.id);
      let newItems;

      if (existingItem) {
        newItems = prevItems.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      } else {
        newItems = [...prevItems, { ...product, quantity: 1 }];
      }

      // Save to localStorage immediately
      if (isClient) {
        saveCartToStorage(newItems);
      }

      return newItems;
    });

    // Trigger bounce animation
    setBounceAnimation(true);
    setTimeout(() => setBounceAnimation(false), 600);
  };

  const removeFromCart = (productId) => {
    setCartItems((prevItems) => {
      const newItems = prevItems.filter((item) => item.id !== productId);

      // Save to localStorage immediately
      if (isClient) {
        saveCartToStorage(newItems);
      }

      return newItems;
    });
  };

  const updateQuantity = (productId, newQuantity) => {
    if (newQuantity < 1) {
      removeFromCart(productId);
      return;
    }

    setCartItems((prevItems) => {
      const newItems = prevItems.map((item) =>
        item.id === productId ? { ...item, quantity: newQuantity } : item
      );

      // Save to localStorage immediately
      if (isClient) {
        saveCartToStorage(newItems);
      }

      return newItems;
    });
  };

  const clearCart = () => {
    setCartItems([]);
    if (isClient) {
      saveCartToStorage([]);
    }
  };

  const getTotalPrice = () => {
    return cartItems
      .reduce((total, item) => {
        // Remove ₹ and commas, convert to number
        const price = parseFloat(item.price.replace(/[^0-9.-]+/g, ""));
        return total + price * item.quantity;
      }, 0)
      .toLocaleString("en-IN"); // formats as 1,350 instead of 1350
  };

  const getTotalItems = () => {
    return cartItems.reduce((total, item) => total + item.quantity, 0);
  };

  const handleCheckout = () => {
    if (cartItems.length === 0) return;

    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  const handleUserDetailsSubmit = (e) => {
    e.preventDefault();

    // Prepare WhatsApp message
    const productDetails = cartItems
      .map((item) => `${item.name} (${item.quantity} x ${item.price})`)
      .join("%0A");

    const message = `New Order from Golden Grains%0A%0A*Customer Details:*%0AName: ${
      userDetails.name
    }%0ALocation: ${userDetails.location}%0APhone: ${
      userDetails.phone
    }%0A%0A*Order Details:*%0A${productDetails}%0A%0A*Total: $${getTotalPrice()}*%0A%0APlease contact the customer to confirm the order.`;

    // Show success animation first
    setIsCheckoutOpen(false);
    setIsCheckoutSuccess(true);

    // Open WhatsApp after 2 seconds
    setTimeout(() => {
      window.open(`https://wa.me/918918960117?text=${message}`, "_blank");
    }, 2000);

    // Clear cart and hide success modal after 5 seconds
    setTimeout(() => {
      clearCart(); // This will clear both state and localStorage
      setIsCheckoutSuccess(false);
    }, 5000);
  };

  const handleUserDetailsChange = (e) => {
    const { name, value } = e.target;
    setUserDetails((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const CartItem = ({ item, compact = false }) => {
    const [removing, setRemoving] = useState(false);

    const handleRemove = () => {
      setRemoving(true);
      setTimeout(() => removeFromCart(item.id), 300);
    };

    // Conditional classes for compact mode
    const containerClasses = compact
      ? "p-2 mb-2 rounded-xl"
      : "p-4 mb-3 rounded-2xl";

    const nameClass = compact
      ? "text-xs font-semibold text-amber-900 truncate"
      : "text-sm font-semibold text-amber-900 truncate";

    const weightClass = compact
      ? "text-[10px] text-amber-600 mt-0.5"
      : "text-xs text-amber-600 mt-1";

    const priceClass = compact
      ? "text-sm font-bold text-amber-700 mt-0.5"
      : "text-lg font-bold text-amber-700 mt-1";

    const quantityBtnClass = compact ? "w-6 h-6 text-sm" : "w-8 h-8";

    return (
      <div
        className={`bg-gradient-to-r from-amber-50 to-orange-50 ${containerClasses} transition-all duration-300 transform ${
          removing
            ? "scale-95 opacity-0 -translate-x-4"
            : "scale-100 opacity-100 translate-x-0"
        } hover:shadow-lg border border-amber-100/50`}
      >
        <div
          className={`flex items-center ${compact ? "space-x-2" : "space-x-4"}`}
        >
          <div className="relative">
            <img
              src={item.image}
              alt={item.name}
              className={`${
                compact ? "w-12 h-12" : "w-16 h-16"
              } object-cover rounded-xl shadow-md`}
            />
            <div
              className={`absolute -top-1 -right-1 bg-gradient-to-r from-amber-500 to-amber-600 text-white rounded-full flex items-center justify-center text-xs font-bold shadow-lg ${
                compact ? "w-4 h-4 text-[10px]" : "w-6 h-6"
              }`}
            >
              {item.quantity}
            </div>
          </div>

          <div className="flex-1 min-w-0">
            <h4 className={nameClass}>{item.name}</h4>
            <p className={weightClass}>{item.weight}</p>
            <p className={priceClass}>{item.price}</p>
          </div>

          <div
            className={`flex items-center ${
              compact ? "space-x-1" : "space-x-2"
            }`}
          >
            <button
              onClick={() => updateQuantity(item.id, item.quantity - 1)}
              className={`rounded-full bg-gradient-to-r from-amber-200 to-amber-300 text-amber-700 flex items-center justify-center hover:from-amber-300 hover:to-amber-400 transition-all duration-200 shadow-md hover:shadow-lg transform hover:scale-110 ${quantityBtnClass}`}
            >
              <span className="font-bold">−</span>
            </button>

            <span
              className={`text-center text-amber-900 bg-white rounded-lg shadow-inner ${
                compact ? "text-xs py-0.5 w-6" : "text-sm py-1 w-8"
              }`}
            >
              {item.quantity}
            </span>

            <button
              onClick={() => updateQuantity(item.id, item.quantity + 1)}
              className={`rounded-full bg-gradient-to-r from-amber-500 to-amber-600 text-white flex items-center justify-center hover:from-amber-600 hover:to-amber-700 transition-all duration-200 shadow-md hover:shadow-lg transform hover:scale-110 ${quantityBtnClass}`}
            >
              <span className="font-bold">+</span>
            </button>

            <button
              onClick={handleRemove}
              className={`rounded-full bg-gradient-to-r from-red-100 to-red-200 text-red-600 flex items-center justify-center hover:from-red-200 hover:to-red-300 transition-all duration-200 shadow-md hover:shadow-lg transform hover:scale-110 ml-1 ${
                compact ? "w-6 h-6" : "w-8 h-8"
              }`}
            >
              <svg
                className={compact ? "w-3 h-3" : "w-4 h-4"}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>
    );
  };

  const StarRating = ({ rating }) => {
    return (
      <div className="flex space-x-1">
        {[...Array(5)].map((_, i) => (
          <svg
            key={i}
            className={`w-4 h-4 ${
              i < rating ? "text-amber-400 fill-current" : "text-gray-300"
            }`}
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-amber-50 overflow-hidden">
      <Head>
        <title>Adhikary Enterprises</title>
        <meta
          name="description"
          content="Discover our premium collection of organic and specialty rice from around the world. Free shipping on orders over $50."
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <style jsx global>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes fadeInDown {
          from {
            opacity: 0;
            transform: translateY(-30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes gradientMove {
          0%,
          100% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
        }

        @keyframes float {
          0%,
          100% {
            transform: translateY(0) rotate(0deg);
          }
          50% {
            transform: translateY(-10px) rotate(3deg);
          }
        }

        @keyframes shimmer {
          0% {
            background-position: -1000px 0;
          }
          100% {
            background-position: 1000px 0;
          }
        }

        @keyframes typewriter {
          display: inline-block;
          overflow: hidden;
          white-space: nowrap;
          border-right: 2px solid #fff; /* blinking cursor */
          animation: typing 3s steps(20, end) forwards,
            blink 0.75s step-end infinite;
          font-size: 1.25rem; /* adjust size: smaller for mobile */
        }

        @keyframes typing {
          from {
            width: 0;
          }
          to {
            width: 20ch;
          } /* match approximate text length */
        }

        @keyframes blink {
          0%,
          100% {
            border-color: transparent;
          }
          50% {
            border-color: white;
          }
        }

        @keyframes gradient-shift {
          0%,
          100% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
        }

        @keyframes slideInFromTop {
          from {
            opacity: 0;
            transform: translateY(-100%);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes pulse-glow {
          0%,
          100% {
            box-shadow: 0 0 20px rgba(245, 158, 11, 0.3);
          }
          50% {
            box-shadow: 0 0 40px rgba(245, 158, 11, 0.6);
          }
        }

        @keyframes rotate3d {
          from {
            transform: perspective(1000px) rotateY(0deg);
          }
          to {
            transform: perspective(1000px) rotateY(360deg);
          }
        }

        @keyframes wave {
          0% {
            transform: translateX(0);
          }
          50% {
            transform: translateX(-10px);
          }
          100% {
            transform: translateX(0);
          }
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: scale(0.9);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }

        @keyframes scroll {
          0% {
            transform: translateY(0);
            opacity: 1;
          }
          100% {
            transform: translateY(12px);
            opacity: 0;
          }
        }

        @keyframes grain {
          0%,
          100% {
            transform: translate(0, 0);
          }
          10% {
            transform: translate(-5%, -10%);
          }
          20% {
            transform: translate(-15%, 5%);
          }
          30% {
            transform: translate(7%, -25%);
          }
          40% {
            transform: translate(-5%, 25%);
          }
          50% {
            transform: translate(-15%, 10%);
          }
          60% {
            transform: translate(15%, 0%);
          }
          70% {
            transform: translate(0%, 15%);
          }
          80% {
            transform: translate(3%, 35%);
          }
          90% {
            transform: translate(-10%, 10%);
          }
        }

        @keyframes gradient-x {
          0%,
          100% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
        }

        @keyframes bounce-slow {
          0%,
          100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-20px);
          }
        }

        @keyframes slide-in-left {
          from {
            opacity: 0;
            transform: translateX(-50px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes slide-in-right {
          from {
            opacity: 0;
            transform: translateX(50px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        /* Animation Classes */
        .animate-in {
          animation: fadeInUp 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards;
        }

        .scroll-animate {
          opacity: 0;
          transition: all 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94);
        }

        .scroll-animate.animated {
          opacity: 1;
          transform: translateY(0);
        }

        .floating {
          animation: float 6s ease-in-out infinite;
        }

        .floating-slow {
          animation: float 8s ease-in-out infinite;
        }

        .floating-fast {
          animation: float 4s ease-in-out infinite;
        }

        .shimmer {
          background: linear-gradient(
            90deg,
            transparent,
            rgba(255, 255, 255, 0.4),
            transparent
          );
          background-size: 1000px 100%;
          animation: shimmer 2s infinite;
        }

        .typewriter {
          overflow: hidden;
          border-right: 3px solid #fbbf24;
          white-space: nowrap;
          margin: 0 auto;
          animation: typewriter 3.5s steps(40, end),
            blink 0.75s step-end infinite;
        }

        .glass-effect {
          backdrop-filter: blur(20px);
          background: rgba(255, 255, 255, 0.1);
          border: 1px solid rgba(255, 255, 255, 0.2);
        }

        .gradient-text {
          background: linear-gradient(
            135deg,
            #d97706 0%,
            #92400e 50%,
            #f59e0b 100%
          );
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          background-size: 200% 200%;
          animation: gradient-shift 3s ease infinite;
        }

        .hover-3d {
          transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
          transform-style: preserve-3d;
        }

        .hover-3d:hover {
          transform: translateY(-10px) rotateX(5deg) rotateY(5deg);
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25),
            0 0 50px rgba(245, 158, 11, 0.3);
        }

        .morph-border {
          background: linear-gradient(90deg, #f59e0b, #d97706, #f59e0b);
          background-size: 200% 100%;
          animation: gradient-shift 3s ease infinite;
        }

        .parallax-bg {
          transition: transform 0.1s ease-out;
          will-change: transform;
        }

        .mobile-menu-slide {
          animation: slideInFromTop 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94)
            forwards;
        }

        .pulse-glow {
          animation: pulse-glow 2s ease-in-out infinite;
        }

        .rotate-3d {
          animation: rotate3d 20s linear infinite;
        }

        .wave-animation {
          animation: wave 2s ease-in-out infinite;
        }

        .animate-fadeIn {
          animation: fadeIn 0.5s ease-out;
        }

        .animate-scroll {
          animation: scroll 2s infinite;
        }

        .grain-texture {
          animation: grain 8s steps(10) infinite;
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E");
        }

        .animate-gradient-x {
          background-size: 200% 200%;
          animation: gradient-x 6s ease infinite;
        }

        .animate-bounce-slow {
          animation: bounce-slow 3s ease-in-out infinite;
        }

        .animate-slide-in-left {
          animation: slide-in-left 0.8s ease-out forwards;
        }

        .animate-slide-in-right {
          animation: slide-in-right 0.8s ease-out forwards;
        }

        /* Scroll Progress */
        .scroll-progress {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 3px;
          background: linear-gradient(90deg, #f59e0b, #d97706, #f59e0b);
          transform-origin: left;
          z-index: 1000;
          background-size: 200% 100%;
          animation: gradient-x 3s ease infinite;
        }

        /* Enhanced Button Effects */
        .btn-glow {
          position: relative;
          overflow: hidden;
        }

        .btn-glow::before {
          content: "";
          position: absolute;
          top: 0;
          left: -100%;
          width: 100%;
          height: 100%;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(255, 255, 255, 0.2),
            transparent
          );
          transition: left 0.5s;
        }

        .btn-glow:hover::before {
          left: 100%;
        }

        /* Text Shadow Effects */
        .text-glow {
          text-shadow: 0 0 20px rgba(245, 158, 11, 0.5);
        }

        .text-glow-strong {
          text-shadow: 0 0 30px rgba(245, 158, 11, 0.7),
            0 0 60px rgba(245, 158, 11, 0.4);
        }

        /* Backdrop Effects */
        .backdrop-blur-lg {
          backdrop-filter: blur(20px);
        }

        .backdrop-blur-xl {
          backdrop-filter: blur(24px);
        }

        /* Mobile Optimizations */
        @media (max-width: 768px) {
          .typewriter {
            animation: none;
            border-right: none;
            white-space: normal;
            overflow: visible;
          }

          .floating {
            animation: float 8s ease-in-out infinite;
          }

          .hover-3d:hover {
            transform: translateY(-5px);
          }

          .glass-effect {
            backdrop-filter: blur(10px);
          }

          /* Reduce animation intensity on mobile for performance */
          .parallax-bg {
            transform: none !important;
          }

          .grain-texture {
            animation-duration: 12s;
          }
        }

        @media (max-width: 480px) {
          .scroll-animate {
            transition-duration: 0.6s;
          }

          .pulse-glow {
            animation-duration: 3s;
          }
        }

        /* Reduced motion support */
        @media (prefers-reduced-motion: reduce) {
          .floating,
          .wave-animation,
          .pulse-glow,
          .rotate-3d,
          .typewriter,
          .shimmer,
          .grain-texture,
          .animate-scroll,
          .animate-gradient-x,
          .animate-bounce-slow {
            animation: none;
          }

          .hover-3d:hover {
            transform: translateY(-2px);
          }

          .parallax-bg {
            transform: none !important;
          }
        }

        /* High contrast mode support */
        @media (prefers-contrast: high) {
          .glass-effect {
            background: rgba(255, 255, 255, 0.9);
            border: 2px solid white;
          }

          .gradient-text {
            background: none;
            -webkit-text-fill-color: initial;
            color: #d97706;
          }
        }

        /* Dark mode optimizations */
        @media (prefers-color-scheme: dark) {
          .glass-effect {
            background: rgba(0, 0, 0, 0.3);
            border: 1px solid rgba(255, 255, 255, 0.1);
          }
        }

        .bg-image {
          opacity: 0;
          transform: scale(0.95);
          animation: fadeInBg 2s ease-out forwards;
        }

        @keyframes fadeInBg {
          0% {
            opacity: 0;
            transform: scale(0.95);
          }
          100% {
            opacity: 0.7;
            transform: scale(1);
          }
        }

        .professional-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .professional-scrollbar::-webkit-scrollbar-track {
          background: linear-gradient(
            to bottom,
            rgba(251, 191, 36, 0.08),
            rgba(251, 191, 36, 0.04)
          );
          border-radius: 10px;
          margin: 2px 0;
        }
        .professional-scrollbar::-webkit-scrollbar-thumb {
          background: linear-gradient(to bottom, #f59e0b, #d97706, #f59e0b);
          border-radius: 10px;
          border: 1px solid rgba(255, 255, 255, 0.8);
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .professional-scrollbar::-webkit-scrollbar-thumb:hover {
          background: linear-gradient(to bottom, #d97706, #b45309, #d97706);
          transform: scale(1.05);
          box-shadow: 0 0 8px rgba(245, 158, 11, 0.4);
        }
        .professional-scrollbar-thin::-webkit-scrollbar {
          width: 4px;
        }
        .professional-scrollbar-thin::-webkit-scrollbar-track {
          background: rgba(251, 191, 36, 0.06);
          border-radius: 6px;
        }
        .professional-scrollbar-thin::-webkit-scrollbar-thumb {
          background: linear-gradient(to bottom, #fbbf24, #f59e0b);
          border-radius: 6px;
          transition: all 0.2s ease;
        }
        .professional-scrollbar-thin::-webkit-scrollbar-thumb:hover {
          background: linear-gradient(to bottom, #f59e0b, #d97706);
        }
        .animate-modalEntry {
          animation: modalEntry 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
        }
        @keyframes modalEntry {
          0% {
            opacity: 0;
            transform: scale(0.95) translateY(10px);
          }
          100% {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }
        .animate-border-glow {
          animation: borderGlow 2s ease-in-out infinite alternate;
        }
        @keyframes borderGlow {
          0% {
            opacity: 0.2;
          }
          100% {
            opacity: 0.4;
          }
        }
        .animate-float {
          animation: float 6s ease-in-out infinite;
        }
        .animate-float-slow {
          animation: float 8s ease-in-out infinite;
        }
        .animate-float-slower {
          animation: float 10s ease-in-out infinite;
        }
      `}</style>
      {/* Scroll Progress Bar */}
      <div
        className="scroll-progress"
        style={{ transform: `scaleX(${scrollProgress / 100})` }}
      ></div>
      {/* Checkout Success Modal */}
      {isCheckoutSuccess && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          {/* Background Overlay */}
          <div className="absolute inset-0 bg-black/60 backdrop-blur-md"></div>

          {/* Success Card */}
          <div className="relative bg-white rounded-3xl p-8 max-w-md w-full mx-auto shadow-2xl border border-white/40 animate-fadeIn">
            {/* Check Icon */}
            <div className="flex justify-center mb-6">
              <div className="w-24 h-24 rounded-full bg-gradient-to-r from-green-400 to-emerald-500 flex items-center justify-center shadow-lg animate-bounce">
                <svg
                  className="h-16 w-16 text-white"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={3}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
            </div>

            {/* Text */}
            <h3 className="text-2xl font-bold text-center mb-4 text-gray-800">
              🎉 Order Successful!
            </h3>
            <p className="text-gray-600 text-center mb-6 text-lg">
              Your order has been placed successfully. <br /> We'll contact you
              shortly via WhatsApp.
            </p>

            {/* WhatsApp Icon */}
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center">
                <svg
                  className="w-8 h-8 text-white"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893-.001-3.189-1.26-6.189-3.548-8.428" />
                </svg>
              </div>
            </div>

            {/* Loader */}
            <div className="flex justify-center">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-green-500"></div>
            </div>
          </div>
        </div>
      )}
      {/* Checkout Modal */}

      {isCheckoutOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 animate-modalEntry">
          {/* Premium Multi-layer Overlay */}
          <div className="absolute inset-0">
            {/* Base Overlay */}
            <div
              className="absolute inset-0 bg-gradient-to-br from-amber-900/40 via-orange-900/25 to-amber-800/35 backdrop-blur-xl"
              onClick={() => setIsCheckoutOpen(false)}
            />

            {/* Animated Amber Glow */}
            <div className="absolute inset-0 bg-gradient-to-br from-amber-400/10 via-orange-300/5 to-amber-400/15 animate-pulse-slow" />

            {/* Floating Particles */}
            <div className="absolute top-1/4 left-1/4 w-32 h-32 bg-amber-400/20 rounded-full blur-3xl animate-float-slow" />
            <div className="absolute bottom-1/3 right-1/4 w-40 h-40 bg-orange-300/15 rounded-full blur-3xl animate-float-slower" />
            <div className="absolute top-1/2 left-1/2 w-24 h-24 bg-amber-300/10 rounded-full blur-2xl animate-float" />
          </div>

          {/* Professional Modal Container */}
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 10 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 10 }}
            transition={{
              type: "spring",
              damping: 30,
              stiffness: 400,
              duration: 0.3,
            }}
            ref={checkoutRef}
            className="relative bg-gradient-to-br from-white via-amber-50/98 to-orange-50/95 rounded-3xl p-4 sm:p-6 md:p-8 max-w-md w-full mx-auto shadow-2xl shadow-amber-900/25 border border-amber-200/70 backdrop-blur-2xl max-h-[90dvh] overflow-hidden"
            style={{
              boxShadow: `
          0 0 0 1px rgba(253, 230, 138, 0.3),
          0 25px 50px -12px rgba(120, 53, 15, 0.25),
          0 8px 25px -8px rgba(120, 53, 15, 0.3),
          inset 0 1px 1px rgba(255, 255, 255, 0.8)
        `,
            }}
          >
            {/* Luxury Glass Layers */}
            <div className="absolute inset-0 bg-gradient-to-br from-amber-100/40 via-transparent to-orange-100/30 rounded-3xl pointer-events-none" />
            <div className="absolute inset-0 bg-gradient-to-br from-transparent via-white/20 to-transparent rounded-3xl pointer-events-none" />

            {/* Animated Border Glow */}
            <div className="absolute inset-0 rounded-3xl bg-gradient-to-r from-amber-400/20 via-orange-300/10 to-amber-400/20 animate-border-glow pointer-events-none" />

            {/* Professional Header */}
            <div className="relative mb-6 sm:mb-8 pb-4 sm:pb-6 border-b border-amber-200/60">
              <div className="flex justify-between items-start gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-1.5 h-6 sm:h-7 bg-gradient-to-b from-amber-500 to-amber-600 rounded-full shadow-lg flex-shrink-0"></div>
                    <h3 className="text-xl sm:text-2xl md:text-3xl font-serif font-bold bg-gradient-to-r from-amber-800 via-amber-700 to-amber-600 bg-clip-text text-transparent leading-tight">
                      Complete Your Order
                    </h3>
                  </div>
                  <p className="text-amber-600/70 text-xs sm:text-sm font-light pl-4 sm:pl-5 leading-relaxed">
                    Final step to experience our premium coffee delivery
                  </p>
                </div>
                <motion.button
                  whileHover={{ scale: 1.05, rotate: 90 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setIsCheckoutOpen(false)}
                  className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 rounded-2xl bg-gradient-to-br from-amber-100 to-amber-50 hover:from-amber-200 hover:to-amber-100 transition-all duration-300 flex items-center justify-center shadow-lg hover:shadow-xl border border-amber-200/60 flex-shrink-0"
                  style={{
                    boxShadow: `
                0 2px 8px -1px rgba(120, 53, 15, 0.15),
                0 1px 3px -1px rgba(120, 53, 15, 0.1),
                inset 0 1px 1px rgba(255, 255, 255, 0.9)
              `,
                  }}
                >
                  <svg
                    className="w-3 h-3 sm:w-4 sm:h-4 md:w-5 md:h-5 text-amber-700/80"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </motion.button>
              </div>
            </div>

            {/* Enhanced Scrollable Content */}
            <div className="relative max-h-[calc(90dvh-140px)] sm:max-h-[calc(90dvh-160px)] overflow-y-auto pr-2 professional-scrollbar">
              <form
                onSubmit={handleUserDetailsSubmit}
                className="space-y-4 sm:space-y-6"
              >
                {/* Professional Input Group */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="group"
                >
                  <label className="block text-xs sm:text-sm font-semibold text-amber-800/90 mb-2 sm:mb-3 font-sans uppercase tracking-wide">
                    Full Name *
                  </label>
                  <div className="relative">
                    <div className="absolute inset-0 bg-gradient-to-r from-amber-500/3 to-orange-500/2 rounded-2xl transform group-hover:scale-[1.02] transition-transform duration-500 pointer-events-none" />
                    <input
                      type="text"
                      name="name"
                      value={userDetails.name}
                      onChange={handleUserDetailsChange}
                      required
                      placeholder="Enter your full name"
                      className="relative w-full px-4 sm:px-5 py-3 sm:py-4 border border-amber-200/70 rounded-2xl focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-400/80 transition-all duration-500 bg-white/95 backdrop-blur-sm shadow-sm group-hover:shadow-md font-sans placeholder-amber-400/50 text-sm sm:text-base"
                      style={{
                        boxShadow: `
                    inset 0 1px 3px rgba(120, 53, 15, 0.1),
                    0 1px 1px rgba(255, 255, 255, 0.8)
                  `,
                      }}
                    />
                    <div className="absolute bottom-0 left-1/2 w-0 h-0.5 bg-gradient-to-r from-amber-500 to-orange-500 group-hover:w-full group-hover:left-0 transition-all duration-500 transform -translate-x-1/2 group-hover:translate-x-0" />
                  </div>
                </motion.div>

                {/* Professional Location Input */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="group"
                >
                  <label className="block text-xs sm:text-sm font-semibold text-amber-800/90 mb-2 sm:mb-3 font-sans uppercase tracking-wide">
                    Delivery Location *
                  </label>
                  <div className="relative">
                    <div className="absolute inset-0 bg-gradient-to-r from-amber-500/3 to-orange-500/2 rounded-2xl transform group-hover:scale-[1.02] transition-transform duration-500 pointer-events-none" />
                    <textarea
                      name="location"
                      value={userDetails.location}
                      onChange={handleUserDetailsChange}
                      required
                      rows={3}
                      placeholder="Enter your complete delivery address..."
                      className="relative w-full px-4 sm:px-5 py-3 sm:py-4 border border-amber-200/70 rounded-2xl focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-400/80 transition-all duration-500 bg-white/95 backdrop-blur-sm shadow-sm group-hover:shadow-md resize-none font-sans placeholder-amber-400/50 text-sm sm:text-base leading-relaxed"
                      style={{
                        boxShadow: `
                    inset 0 1px 3px rgba(120, 53, 15, 0.1),
                    0 1px 1px rgba(255, 255, 255, 0.8)
                  `,
                      }}
                    />
                    <div className="absolute bottom-0 left-1/2 w-0 h-0.5 bg-gradient-to-r from-amber-500 to-orange-500 group-hover:w-full group-hover:left-0 transition-all duration-500 transform -translate-x-1/2 group-hover:translate-x-0" />
                  </div>
                </motion.div>

                {/* Professional Phone Input */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="group"
                >
                  <label className="block text-xs sm:text-sm font-semibold text-amber-800/90 mb-2 sm:mb-3 font-sans uppercase tracking-wide">
                    Phone Number *
                  </label>
                  <div className="relative">
                    <div className="absolute inset-0 bg-gradient-to-r from-amber-500/3 to-orange-500/2 rounded-2xl transform group-hover:scale-[1.02] transition-transform duration-500 pointer-events-none" />
                    <input
                      type="tel"
                      name="phone"
                      value={userDetails.phone}
                      onChange={handleUserDetailsChange}
                      required
                      placeholder="Enter your phone number"
                      className="relative w-full px-4 sm:px-5 py-3 sm:py-4 border border-amber-200/70 rounded-2xl focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-400/80 transition-all duration-500 bg-white/95 backdrop-blur-sm shadow-sm group-hover:shadow-md font-sans placeholder-amber-400/50 text-sm sm:text-base"
                      style={{
                        boxShadow: `
                    inset 0 1px 3px rgba(120, 53, 15, 0.1),
                    0 1px 1px rgba(255, 255, 255, 0.8)
                  `,
                      }}
                    />
                    <div className="absolute bottom-0 left-1/2 w-0 h-0.5 bg-gradient-to-r from-amber-500 to-orange-500 group-hover:w-full group-hover:left-0 transition-all duration-500 transform -translate-x-1/2 group-hover:translate-x-0" />
                  </div>
                </motion.div>

                {/* Professional Order Summary */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="bg-gradient-to-br from-amber-50/90 via-orange-50/80 to-amber-50/90 rounded-2xl p-4 sm:p-6 border border-amber-200/50 shadow-lg backdrop-blur-sm relative overflow-hidden"
                  style={{
                    boxShadow: `
                inset 0 1px 2px rgba(255, 255, 255, 0.8),
                0 4px 12px -2px rgba(120, 53, 15, 0.15),
                0 2px 4px -1px rgba(120, 53, 15, 0.1)
              `,
                  }}
                >
                  {/* Subtle Background Pattern */}
                  <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-bl from-amber-400/8 to-orange-300/4 rounded-full -mr-4 -mt-4"></div>

                  <div className="relative">
                    <div className="flex items-center mb-4 sm:mb-6">
                      <div className="w-1.5 h-5 sm:h-6 bg-gradient-to-b from-amber-500 to-amber-600 rounded-full shadow-md mr-3 flex-shrink-0"></div>
                      <h4 className="font-bold text-amber-900 text-base sm:text-lg md:text-xl font-sans">
                        Order Summary
                      </h4>
                    </div>

                    {/* Enhanced Cart Items */}
                    <div className="space-y-2 sm:space-y-3 mb-4 sm:mb-6 max-h-32 sm:max-h-40 overflow-y-auto professional-scrollbar-thin">
                      {cartItems.map((item, index) => (
                        <motion.div
                          key={item.id}
                          initial={{ opacity: 0, x: -5 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.5 + index * 0.1 }}
                          className="flex justify-between items-center py-2 sm:py-3 px-3 sm:px-4 rounded-xl bg-white/80 border border-amber-100/60 hover:bg-white/95 transition-all duration-300 hover:shadow-sm group"
                          style={{
                            boxShadow: `
                        inset 0 1px 2px rgba(255, 255, 255, 0.6),
                        0 1px 2px rgba(120, 53, 15, 0.05)
                      `,
                          }}
                        >
                          <div className="flex-1 min-w-0 pr-2">
                            <span className="text-xs sm:text-sm font-semibold text-amber-900 truncate block font-sans group-hover:text-amber-800 transition-colors">
                              {item.name}
                            </span>
                            <span className="text-xs text-amber-600/70 font-sans mt-0.5">
                              Qty: {item.quantity}
                            </span>
                          </div>
                          <span className="text-xs sm:text-sm font-bold text-amber-700 font-sans whitespace-nowrap bg-amber-100/40 px-2 sm:px-3 py-1 rounded-full group-hover:bg-amber-200/50 transition-colors flex-shrink-0">
                            ₹
                            {(
                              parseFloat(item.price.replace(/[^0-9.-]+/g, "")) *
                              item.quantity
                            ).toLocaleString("en-IN")}
                          </span>
                        </motion.div>
                      ))}
                    </div>

                    {/* Professional Total Section */}
                    <div className="pt-3 sm:pt-4 border-t border-amber-200/60 space-y-2 sm:space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="font-semibold text-amber-800 font-sans text-xs sm:text-sm">
                          Items:
                        </span>
                        <span className="text-amber-700 font-sans text-xs sm:text-sm">
                          {getTotalItems()} item
                          {getTotalItems() !== 1 ? "s" : ""}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="font-semibold text-amber-800 font-sans text-xs sm:text-sm">
                          Shipping:
                        </span>
                        <span className="text-green-600 font-semibold font-sans text-xs sm:text-sm flex items-center">
                          <svg
                            className="w-3 h-3 sm:w-4 sm:h-4 mr-1"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path
                              fillRule="evenodd"
                              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                              clipRule="evenodd"
                            />
                          </svg>
                          Free Delivery
                        </span>
                      </div>
                      <div className="flex justify-between items-center pt-3 sm:pt-4 border-t border-amber-200/40">
                        <span className="font-bold text-amber-900 font-sans text-base sm:text-lg">
                          Total Amount:
                        </span>
                        <span className="font-bold bg-gradient-to-r from-amber-700 to-amber-600 bg-clip-text text-transparent font-sans text-base sm:text-lg md:text-xl">
                          ₹{getTotalPrice()}
                        </span>
                      </div>
                    </div>
                  </div>
                </motion.div>

                {/* Professional CTA Button */}
                <motion.button
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 }}
                  whileHover={{ scale: 1.01, y: -1 }}
                  whileTap={{ scale: 0.99, y: 0 }}
                  type="submit"
                  className="w-full bg-gradient-to-r from-amber-500 via-amber-600 to-orange-500 text-white py-4 sm:py-5 rounded-2xl font-bold hover:from-amber-600 hover:via-amber-700 hover:to-orange-600 transition-all duration-500 transform shadow-xl hover:shadow-2xl flex items-center justify-center space-x-3 sm:space-x-4 mt-6 group relative overflow-hidden"
                  style={{
                    boxShadow: `
                0 8px 25px -8px rgba(180, 83, 9, 0.4),
                0 4px 12px -4px rgba(180, 83, 9, 0.3),
                inset 0 1px 1px rgba(255, 255, 255, 0.2)
              `,
                  }}
                >
                  {/* Enhanced Shine Effect */}
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent -skew-x-12 transform translate-x-[-150%] group-hover:translate-x-[150%] transition-transform duration-700" />

                  {/* Ripple Effect Layer */}
                  <div className="absolute inset-0 overflow-hidden rounded-2xl">
                    <div className="absolute inset-0 bg-gradient-to-r from-amber-400/30 via-orange-400/15 to-amber-400/30 transform -skew-x-12 scale-0 group-hover:scale-150 transition-transform duration-500 opacity-0 group-hover:opacity-100" />
                  </div>

                  {/* Button Content */}
                  <svg
                    className="w-5 h-5 sm:w-6 sm:h-6 transition-transform duration-300 group-hover:scale-110 z-10 flex-shrink-0"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893-.001-3.189-1.26-6.189-3.548-8.428" />
                  </svg>
                  <span className="font-semibold font-sans text-sm sm:text-base md:text-lg z-10 whitespace-nowrap">
                    Complete Order via WhatsApp
                  </span>
                </motion.button>

                {/* Professional Footer Note */}
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.7 }}
                  className="text-xs mb-7 text-amber-600/70 text-center font-light font-sans flex items-center justify-center gap-2 flex-wrap"
                >
                  <svg
                    className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                  Secure checkout • Redirected to WhatsApp for confirmation
                </motion.p>
              </form>
            </div>
          </motion.div>
        </div>
      )}
      {/* Animated Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div
          className="absolute w-72 h-72 bg-gradient-to-r from-amber-200 to-yellow-200 rounded-full blur-3xl opacity-20 floating"
          style={{
            top: `${mousePosition.y / 2}%`,
            left: `${mousePosition.x / 2}%`,
            transform: `translate(-50%, -50%)`,
          }}
        ></div>
        <div
          className="absolute w-96 h-96 bg-gradient-to-r from-orange-200 to-amber-300 rounded-full blur-3xl opacity-15 floating"
          style={{
            top: `${100 - mousePosition.y / 2}%`,
            right: `${mousePosition.x / 2}%`,
            animationDelay: "2s",
            transform: `translate(50%, -50%)`,
          }}
        ></div>
        <div
          className="absolute w-64 h-64 bg-gradient-to-r from-amber-100 to-orange-100 rounded-full blur-3xl opacity-10 floating"
          style={{
            top: `${mousePosition.y}%`,
            left: `${100 - mousePosition.x}%`,
            animationDelay: "4s",
            transform: `translate(-50%, -50%)`,
          }}
        ></div>
      </div>
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/40 backdrop-blur-xl shadow-none transition-all duration-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            {/* Logo */}
            <div className="flex items-center space-x-3">
              <div className="relative group">
                <div className="w-12 h-12 bg-gradient-to-r from-amber-500 to-amber-600 rounded-2xl flex items-center justify-center shadow-2xl transform group-hover:scale-110 transition duration-500 floating pulse-glow">
                  <span className="text-white text-xl font-bold">GG</span>
                </div>
                <div className="absolute inset-0 bg-gradient-to-r from-amber-400 to-amber-500 rounded-2xl opacity-0 group-hover:opacity-100 blur-lg transition duration-500 -z-10"></div>
              </div>
              <span className="font-serif font-bold hidden sm:block gradient-text text-2xl transition-all duration-500">
                Adhikary Enterprises
              </span>
            </div>

            {/* Desktop Menu */}
            <div className="hidden md:flex space-x-8">
              {[
                "Special",
                "Top Selling",
                "Products",
                "Story",
                "Recipes",
                "Contact",
              ].map((item) => (
                <a
                  key={item}
                  href={
                    item === "Products"
                      ? "/rice"
                      : `#${item.toLowerCase().replace(" ", "-")}`
                  }
                  className="relative font-medium transition-all duration-500 group text-black hover:text-amber-300"
                >
                  {item}
                  <span className="absolute bottom-0 left-0 h-0.5 bg-gradient-to-r from-amber-500 to-amber-600 transition-all duration-500 w-0 group-hover:w-full"></span>
                </a>
              ))}
            </div>

            {/* Right Buttons */}
            <div className="flex items-center space-x-4">
              {/* Search */}
              <button className="p-3 rounded-2xl transition-all duration-300 group hover:bg-white/10">
                <svg
                  className="w-6 h-6 transform group-hover:scale-110 transition duration-300 text-black"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              </button>

              {/* Enhanced Cart Button */}
              <div className="relative" ref={cartRef}>
                {/* Cart Button */}
                <button
                  onClick={() => setIsCartOpen(!isCartOpen)}
                  className={`relative p-3 rounded-2xl hover:bg-amber-100/50 transition-all duration-300 group hover-3d ${
                    bounceAnimation ? "animate-bounce" : ""
                  }`}
                >
                  <svg
                    className="w-6 h-6 text-amber-600 transform group-hover:scale-110 transition duration-300"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
                    />
                  </svg>
                  {getTotalItems() > 0 && (
                    <span className="absolute -top-2 -right-2 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-full w-6 h-6 text-xs flex items-center justify-center shadow-lg transform group-hover:scale-125 transition duration-300">
                      {getTotalItems()}
                    </span>
                  )}
                </button>

                {/* Desktop Cart Dropdown */}
                <div
                  className={`absolute right-0 mt-2 w-72 lg:w-80 xl:w-96 rounded-2xl shadow-2xl border border-amber-200/30 z-50 transform transition-all duration-500 bg-white overflow-hidden hidden sm:block ${
                    isCartOpen
                      ? "scale-100 opacity-100 translate-y-0 pointer-events-auto"
                      : "scale-95 opacity-0 translate-y-2 pointer-events-none"
                  }`}
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-amber-200 via-amber-100 to-amber-300 animate-gradient-x -z-10"></div>
                  <div className="p-4 relative">
                    {/* Header */}
                    <div className="flex justify-between items-center mb-4">
                      <div>
                        <h3 className="text-xl font-serif font-bold text-amber-800">
                          Shopping Cart
                        </h3>
                        <p className="text-xs text-amber-600">
                          {cartItems.length} items
                        </p>
                      </div>
                      <button
                        onClick={() => setIsCartOpen(false)}
                        className="w-8 h-8 rounded-xl bg-amber-100 hover:bg-amber-200 transition duration-300 flex items-center justify-center"
                      >
                        <svg
                          className="w-4 h-4 text-amber-700"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M6 18L18 6M6 6l12 12"
                          />
                        </svg>
                      </button>
                    </div>

                    {/* Cart Items */}
                    <div className="max-h-64 overflow-y-auto pr-1">
                      {cartItems.length === 0 ? (
                        <div className="text-center py-6">
                          <div className="w-16 h-16 bg-amber-200 rounded-2xl flex items-center justify-center mx-auto mb-3 floating">
                            <svg
                              className="w-8 h-8 text-amber-500"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
                              />
                            </svg>
                          </div>
                          <p className="text-amber-700 font-medium text-sm">
                            Your cart is empty
                          </p>
                          <p className="text-xs text-amber-600 mt-1">
                            Add some delicious rice!
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          {cartItems.map((item) => (
                            <CartItem key={item.id} item={item} compact />
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Cart Total */}
                    {cartItems.length > 0 && (
                      <div className="border-t border-amber-200/50 mt-4 pt-4">
                        <div className="flex justify-between items-center mb-4 text-sm text-amber-800">
                          <span className="font-semibold">Subtotal:</span>
                          <span className="text-lg font-bold text-amber-900">
                            ₹{getTotalPrice()}
                          </span>
                        </div>
                        <div className="flex space-x-2">
                          <button
                            onClick={handleCheckout}
                            className="flex-1 bg-gradient-to-r from-amber-500 to-amber-600 text-white py-3 rounded-lg font-semibold hover:from-amber-600 hover:to-amber-700 transition-all duration-300 transform hover:scale-105 shadow flex items-center justify-center space-x-2 relative overflow-hidden group text-sm"
                          >
                            <span>Checkout</span>
                          </button>
                          <button
                            onClick={clearCart}
                            className="px-4 py-3 border-2 border-amber-300 text-amber-800 rounded-lg hover:bg-amber-100 transition-all duration-300 transform hover:scale-105 font-semibold text-sm"
                          >
                            Clear
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Mobile Cart Dropdown */}
                {isCartOpen && (
                  <div className="fixed top-14 left-1/2 transform -translate-x-1/2 w-[calc(100%-1rem)] max-h-[70vh] rounded-2xl shadow-2xl border border-amber-200/30 z-50 overflow-hidden bg-white sm:hidden">
                    {/* Animated Background */}
                    <div className="absolute inset-0 bg-gradient-to-r from-amber-200 via-amber-100 to-amber-300 animate-gradient-x -z-10"></div>

                    <div className="p-3 relative">
                      {/* Mobile Header */}
                      <div className="flex justify-between items-center mb-3">
                        <h3 className="text-base font-bold text-amber-800">
                          Shopping Cart
                        </h3>
                        <button
                          onClick={() => setIsCartOpen(false)}
                          className="w-6 h-6 rounded-lg bg-amber-100 hover:bg-amber-200 flex items-center justify-center transition duration-300"
                        >
                          <svg
                            className="w-3.5 h-3.5 text-amber-700"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M6 18L18 6M6 6l12 12"
                            />
                          </svg>
                        </button>
                      </div>

                      {/* Mobile Cart Items */}
                      <div className="max-h-[50vh] overflow-y-auto pr-1">
                        {cartItems.length === 0 ? (
                          <div className="text-center py-3">
                            <p className="text-amber-700 font-medium text-sm">
                              Your cart is empty
                            </p>
                            <p className="text-xs text-amber-600 mt-1">
                              Add some delicious rice!
                            </p>
                          </div>
                        ) : (
                          <div className="space-y-2">
                            {cartItems.map((item) => (
                              <CartItem key={item.id} item={item} compact />
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Mobile Cart Total */}
                      {cartItems.length > 0 && (
                        <div className="border-t border-amber-200/50 mt-3 pt-3">
                          <div className="flex justify-between items-center text-sm text-amber-800 mb-2">
                            <span className="font-semibold">Subtotal:</span>
                            <span className="text-base font-bold text-amber-900">
                              ₹{getTotalPrice()}
                            </span>
                          </div>

                          <div className="flex space-x-2">
                            <button
                              onClick={handleCheckout}
                              className="flex-1 bg-gradient-to-r from-amber-500 to-amber-600 text-white py-2 rounded-lg font-semibold hover:from-amber-600 hover:to-amber-700 transition-all duration-300 flex items-center justify-center text-sm"
                            >
                              Checkout
                            </button>
                            <button
                              onClick={clearCart}
                              className="px-3 py-2 border-2 border-amber-300 text-amber-800 rounded-lg hover:bg-amber-100 transition-all duration-300 text-sm font-semibold"
                            >
                              Clear
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Mobile Menu Button */}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="md:hidden p-3 rounded-2xl transition duration-300 hover:bg-white/10"
              >
                <svg
                  className="w-6 h-6 text-black"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                </svg>
              </button>
            </div>
          </div>

          {/* Mobile Menu */}
          <div
            ref={mobileMenuRef}
            className={`md:hidden absolute top-full left-0 right-0 rounded-2xl shadow-2xl border border-amber-200/30 transform transition-all duration-500 bg-white overflow-hidden ${
              isMobileMenuOpen
                ? "translate-y-0 opacity-100 pointer-events-auto"
                : "-translate-y-2 opacity-0 pointer-events-none"
            }`}
          >
            {/* Animated Background */}
            <div className="absolute inset-0 bg-gradient-to-r from-amber-200 via-amber-100 to-amber-300 animate-gradient-x -z-10"></div>

            <div className="px-4 py-4 space-y-2 relative">
              {/* Close Button */}
              <button
                onClick={() => setIsMobileMenuOpen(false)}
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-amber-100 hover:bg-amber-200 flex items-center justify-center transition duration-300"
              >
                <svg
                  className="w-5 h-5 text-amber-700"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>

              {/* Menu Items */}
              {[
                "Special",
                "Top Selling",
                "Products",
                "Story",
                "Recipes",

                "Contact",
              ].map((item) => (
                <a
                  key={item}
                  href={
                    item === "Products"
                      ? "/rice"
                      : `#${item.toLowerCase().replace(" ", "-")}`
                  }
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`block py-2 px-3 rounded-lg transition-all duration-300 text-sm font-medium ${
                    activeSection === item.toLowerCase().replace(" ", "-")
                      ? "bg-amber-100 text-amber-700 font-semibold"
                      : "text-amber-900 hover:bg-amber-50"
                  }`}
                >
                  {item}
                </a>
              ))}
            </div>
          </div>
        </div>
      </nav>
      {/* Hero Section */}

      <section
        id="home"
        data-section="home"
        className="relative min-h-screen flex items-center justify-center overflow-hidden"
      >
        {/* Premium Multi-layer Background */}
        <div className="absolute inset-0 overflow-hidden">
          {/* Base Gradient */}
          <div className="absolute inset-0 bg-gradient-to-br from-amber-900/40 via-amber-800/50 to-amber-900/40"></div>

          {/* Enhanced Background Image */}
          <div
            className="absolute inset-0 bg-cover bg-center bg-no-repeat transform transition-transform duration-1000 ease-out scale-110"
            style={{
              backgroundImage:
                'url("https://static.vecteezy.com/system/resources/previews/046/760/069/non_2x/freshly-harvested-rice-grains-in-wooden-bowl-outdoors-in-daylight-free-photo.jpeg")',
            }}
          ></div>

          {/* Enhanced Overlay Gradients */}
          <div className="absolute inset-0 bg-gradient-to-t from-amber-700/60 via-amber-700/20 to-amber-700/60"></div>

          {/* Subtle Grain Texture */}
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/rice-paper.png')] opacity-10 mix-blend-overlay"></div>

          {/* Elegant Floating Particles */}
          <div className="absolute inset-0">
            {[...Array(15)].map((_, i) => (
              <div
                key={i}
                className="absolute text-amber-200/30 text-sm sm:text-base md:text-lg lg:text-xl"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                  animation: `float ${6 + Math.random() * 6}s ease-in-out ${
                    Math.random() * 8
                  }s infinite`,
                }}
              >
                •
              </div>
            ))}
          </div>

          {/* Subtle Light Beams */}
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute top-1/4 -left-4 sm:-left-10 w-1/3 h-1/2 bg-gradient-to-r from-amber-400/5 to-transparent transform -skew-x-12"></div>
            <div className="absolute top-1/3 -right-4 sm:-right-10 w-1/3 h-1/3 bg-gradient-to-l from-amber-300/5 to-transparent transform skew-x-12"></div>
          </div>
        </div>

        {/* Premium Content Container */}
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white z-10 w-full">
          <div className="max-w-6xl mx-auto">
            {/* Elegant Header Badge */}
            <div
              className="mb-8 sm:mb-12 md:mb-16 transition-all duration-700"
              style={{ animation: "fadeInDown 1s ease-out" }}
            >
              <div className="inline-flex items-center justify-center px-4 sm:px-6 md:px-8 py-2 sm:py-3 md:py-4 rounded-full bg-white/5 backdrop-blur-2xl border border-amber-300/20 shadow-2xl hover:bg-white/10 transition-all duration-500 group hover:border-amber-300/40">
                <div className="w-2 h-2 sm:w-3 sm:h-3 bg-amber-400 rounded-full mr-2 sm:mr-3 md:mr-4 animate-pulse group-hover:bg-amber-300"></div>
                <span className="font-medium tracking-widest text-xs sm:text-sm uppercase bg-gradient-to-r from-amber-300 via-amber-200 to-amber-300 bg-clip-text text-transparent">
                  Est. 1942 • Premium Indian Rice
                </span>
                <div className="w-2 h-2 sm:w-3 sm:h-3 bg-amber-400 rounded-full ml-2 sm:ml-3 md:ml-4 animate-pulse group-hover:bg-amber-300"></div>
              </div>
            </div>

            {/* Refined Main Heading */}
            <div
              className="mb-8 mt-18 sm:mb-10 md:mb-12"
              style={{ animation: "fadeInUp 1s ease-out 0.2s both" }}
            >
              <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl font-serif font-bold mb-4 sm:mb-6 md:mb-8 leading-tight sm:leading-none tracking-tight">
                <span className="block mb-1 sm:mb-2">
                  <span
                    className="bg-gradient-to-r from-amber-300 via-white to-amber-200 bg-clip-text text-transparent"
                    style={{
                      textShadow:
                        "0 0 20px rgba(251,191,36,0.5), 0 0 40px rgba(251,191,36,0.3)",
                    }}
                  >
                    ADHIKARY
                  </span>
                </span>
                <span className="block">
                  <span
                    className="bg-gradient-to-r from-amber-200 via-amber-100 to-amber-300 bg-clip-text text-transparent"
                    style={{
                      textShadow:
                        "0 0 15px rgba(251,191,36,0.4), 0 0 30px rgba(251,191,36,0.2)",
                    }}
                  >
                    ENTERPRISE
                  </span>
                </span>
              </h1>

              {/* Sophisticated Subheading */}
              <div className="relative inline-block mt-4 sm:mt-6 md:mt-8">
                <div className="absolute -inset-3 sm:-inset-4 md:-inset-6 bg-gradient-to-r from-amber-500/10 to-amber-400/10 blur-xl sm:blur-2xl md:blur-3xl rounded-full"></div>
                <h2 className="relative text-lg sm:text-xl md:text-2xl lg:text-3xl xl:text-4xl font-light text-amber-100 mb-6 sm:mb-8 md:mb-10 leading-snug sm:leading-tight">
                  <span className="font-serif italic text-amber-50 tracking-wide">
                    Cultivating Excellence
                  </span>
                  <span className="mx-3 sm:mx-4 md:mx-6 text-amber-300/80 text-base sm:text-lg md:text-xl lg:text-2xl">
                    •
                  </span>
                  <span className="font-light tracking-wide sm:tracking-wider">
                    Since 1942
                  </span>
                </h2>
              </div>
            </div>

            {/* Premium CTA Buttons */}
            <div
              className="flex flex-col sm:flex-row gap-4 sm:gap-6 md:gap-8 justify-center items-center mb-12 sm:mb-16 md:mb-20 px-2 sm:px-4"
              style={{ animation: "fadeInUp 1s ease-out 0.4s both" }}
            >
              {/* Primary Button */}
              <Link href="/rice" className="w-full sm:w-auto">
                <div className="group relative bg-gradient-to-r from-amber-600 to-amber-700 text-white px-6 sm:px-10 md:px-12 lg:px-14 py-3 sm:py-4 md:py-5 lg:py-6 rounded-xl sm:rounded-2xl font-bold text-base sm:text-lg md:text-xl transition-all duration-500 transform hover:scale-105 shadow-2xl hover:shadow-3xl overflow-hidden w-full">
                  {/* Animated Gradient Border */}
                  <div
                    className="absolute -inset-0.5 sm:-inset-1 bg-gradient-to-r from-amber-400 via-amber-300 to-amber-500 rounded-xl sm:rounded-2xl blur opacity-70 group-hover:opacity-100 transition duration-1000 group-hover:duration-200"
                    style={{
                      backgroundSize: "200% 200%",
                      animation: "gradientMove 3s ease infinite",
                    }}
                  ></div>

                  {/* Shimmer Effect */}
                  <div
                    className="absolute inset-0 opacity-0 group-hover:opacity-30 transition-opacity duration-700"
                    style={{
                      background:
                        "linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent)",
                      transform: "skewX(-20deg)",
                    }}
                  ></div>

                  {/* Button Content */}
                  <div className="relative z-10 flex items-center justify-center space-x-2 sm:space-x-3 md:space-x-4">
                    <span className="tracking-wide">Explore Our Legacy</span>
                    <svg
                      className="w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7 transform group-hover:translate-x-1 sm:group-hover:translate-x-2 transition-transform duration-300"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M17 8l4 4m0 0l-4 4m4-4H3"
                      />
                    </svg>
                  </div>
                </div>
              </Link>

              {/* Secondary Button */}
              <button className="group relative border border-amber-300/60 sm:border-2 text-amber-100 px-5 sm:px-8 md:px-10 lg:px-12 py-3 sm:py-4 md:py-5 lg:py-6 rounded-xl sm:rounded-2xl font-bold text-base sm:text-lg md:text-xl transition-all duration-500 transform hover:scale-105 hover:bg-amber-300/5 backdrop-blur-xl overflow-hidden w-full sm:w-auto">
                {/* Animated Background */}
                <div className="absolute inset-0 bg-gradient-to-r from-amber-300/0 via-amber-200/5 to-amber-300/0 opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>

                {/* Border Animation */}
                <div
                  className="absolute -inset-0.5 sm:-inset-1 bg-gradient-to-r from-amber-300/30 via-amber-200/50 to-amber-300/30 rounded-xl sm:rounded-2xl blur opacity-0 group-hover:opacity-100 transition duration-700"
                  style={{
                    backgroundSize: "200% 200%",
                    animation: "gradientMove 3s ease infinite",
                  }}
                ></div>

                {/* Content */}
                <div className="relative z-10 flex items-center justify-center space-x-2 sm:space-x-3">
                  <svg
                    className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 transform group-hover:scale-110 transition-transform duration-300"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z"
                      clipRule="evenodd"
                    />
                  </svg>
                  <span className="tracking-wide">Our Heritage</span>
                </div>
              </button>
            </div>

            {/* Elegant Stats Section */}
            <div
              className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8 md:gap-10 max-w-2xl sm:max-w-3xl md:max-w-4xl mx-auto px-2 sm:px-4"
              style={{ animation: "fadeInUp 1s ease-out 0.6s both" }}
            >
              {[
                {
                  number: "80+",
                  label: "Years Excellence",
                  icon: "🕰️",
                  description: "Generations of expertise",
                },
                {
                  number: "50+",
                  label: "Rice Varieties",
                  icon: "🌾",
                  description: "Premium quality grains",
                },
                {
                  number: "100%",
                  label: "Pure Quality",
                  icon: "⭐",
                  description: "Uncompromised standards",
                },
              ].map((stat, index) => (
                <div
                  key={index}
                  className="text-center group cursor-pointer transform transition-all duration-500 hover:scale-105 bg-white/5 backdrop-blur-sm rounded-2xl p-4 sm:p-6 border border-amber-300/10 hover:border-amber-300/20"
                >
                  <div className="relative inline-block mb-4 sm:mb-6">
                    {/* Animated Icon Background */}
                    <div className="absolute -inset-2 sm:-inset-3 md:-inset-4 bg-amber-500/20 rounded-xl sm:rounded-2xl blur-lg sm:blur-xl group-hover:bg-amber-500/30 transition-all duration-500"></div>

                    {/* Icon Container */}
                    <div
                      className="relative w-12 h-12 sm:w-16 sm:h-16 md:w-20 md:h-20 bg-gradient-to-br from-amber-500/30 to-amber-400/20 rounded-xl sm:rounded-2xl flex items-center justify-center group-hover:from-amber-500/40 group-hover:to-amber-400/30 transition-all duration-500 transform group-hover:scale-110 border border-amber-300/10 backdrop-blur-sm"
                      style={{
                        animation: `float ${6 + index}s ease-in-out infinite`,
                      }}
                    >
                      <span className="text-xl sm:text-2xl md:text-3xl transform group-hover:scale-110 transition-transform duration-300">
                        {stat.icon}
                      </span>
                    </div>
                  </div>

                  {/* Stat Number */}
                  <div className="text-2xl sm:text-3xl md:text-4xl font-bold bg-gradient-to-b from-amber-300 to-amber-200 bg-clip-text text-transparent mb-1 sm:mb-2 group-hover:from-amber-200 group-hover:to-amber-100 transition-all duration-300">
                    {stat.number}
                  </div>

                  {/* Stat Label */}
                  <div className="text-amber-200/90 text-sm sm:text-base font-medium tracking-wide uppercase mb-1 sm:mb-2 group-hover:text-amber-100 transition-colors duration-300">
                    {stat.label}
                  </div>

                  {/* Description */}
                  <div className="text-amber-200/60 text-xs sm:text-sm font-light max-w-xs mx-auto group-hover:text-amber-200/80 transition-colors duration-300">
                    {stat.description}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Refined Scroll Indicator */}

        {/* Ornamental Corner Elements - Hidden on mobile, visible on larger screens */}
        <div className="hidden sm:block absolute top-6 sm:top-8 md:top-10 lg:top-12 left-6 sm:left-8 md:left-10 lg:left-12 w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 border-t-2 border-l-2 border-amber-300/20 rounded-tl-2xl sm:rounded-tl-3xl group hover:border-amber-300/40 transition-all duration-500">
          <div className="absolute top-2 left-2 sm:top-3 sm:left-3 w-1 h-1 sm:w-2 sm:h-2 bg-amber-300/30 rounded-full group-hover:bg-amber-300/60"></div>
        </div>
        <div className="hidden sm:block absolute top-6 sm:top-8 md:top-10 lg:top-12 right-6 sm:right-8 md:right-10 lg:right-12 w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 border-t-2 border-r-2 border-amber-300/20 rounded-tr-2xl sm:rounded-tr-3xl group hover:border-amber-300/40 transition-all duration-500">
          <div className="absolute top-2 right-2 sm:top-3 sm:right-3 w-1 h-1 sm:w-2 sm:h-2 bg-amber-300/30 rounded-full group-hover:bg-amber-300/60"></div>
        </div>
        <div className="hidden sm:block absolute bottom-6 sm:bottom-8 md:bottom-10 lg:bottom-12 left-6 sm:left-8 md:left-10 lg:left-12 w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 border-b-2 border-l-2 border-amber-300/20 rounded-bl-2xl sm:rounded-bl-3xl group hover:border-amber-300/40 transition-all duration-500">
          <div className="absolute bottom-2 left-2 sm:bottom-3 sm:left-3 w-1 h-1 sm:w-2 sm:h-2 bg-amber-300/30 rounded-full group-hover:bg-amber-300/60"></div>
        </div>
        <div className="hidden sm:block absolute bottom-6 sm:bottom-8 md:bottom-10 lg:bottom-12 right-6 sm:right-8 md:right-10 lg:right-12 w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 border-b-2 border-r-2 border-amber-300/20 rounded-br-2xl sm:rounded-br-3xl group hover:border-amber-300/40 transition-all duration-500">
          <div className="absolute bottom-2 right-2 sm:bottom-3 sm:right-3 w-1 h-1 sm:w-2 sm:h-2 bg-amber-300/30 rounded-full group-hover:bg-amber-300/60"></div>
        </div>
      </section>

      {/* Special Rice Section */}
      <div id="special" data-section="special" className="scroll-animate">
        <SpecialRiceCarousel addToCart={addToCart} />
      </div>
      {/* Top Selling Rice Carousel */}
      <div
        id="top-selling"
        data-section="top-selling"
        className="scroll-animate"
      >
        <TopSellingCarousel addToCart={addToCart} />
      </div>
      {/* New: Recipes Section */}
      <section
        id="recipes"
        className="relative py-16 sm:py-24 bg-gradient-to-br from-orange-50 to-amber-100 overflow-hidden scroll-animate"
        data-section="recipes"
      >
        {/* 🔸 Background Image */}
        <div
          className="bg-image"
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: "url('/rice6.png')",
            backgroundSize: "85%", // reduced for balance
            backgroundPosition: "center center", // perfectly centered
            backgroundRepeat: "no-repeat",
            opacity: 0.7, // controlled directly here for better layering
            mixBlendMode: "multiply",
            zIndex: 0, // behind everything
            pointerEvents: "none", // ensures no interference
          }}
        ></div>

        {/* 🔸 Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 sm:mb-20">
            <div className="inline-flex items-center justify-center mb-6">
              <div className="h-px w-8 sm:w-16 bg-amber-300/60 mr-2 sm:mr-4"></div>
              <span className="text-amber-600/90 font-medium tracking-widest text-xs sm:text-sm uppercase bg-amber-50 px-3 sm:px-4 py-1 sm:py-2 rounded-full shadow-sm">
                Culinary Inspiration
              </span>
              <div className="h-px w-8 sm:w-16 bg-amber-300/60 ml-2 sm:ml-4"></div>
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-serif font-light text-amber-900 mb-4 sm:mb-6 tracking-tight">
              Perfect <span className="font-normal italic">Recipes</span>
            </h2>
            <p className="text-base sm:text-lg text-amber-700 max-w-2xl mx-auto px-4">
              Discover delicious recipes to make the most of your Golden Grains
              rice
            </p>
          </div>

          {/* 🔸 Recipes Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            {recipes.map((recipe, index) => (
              <div
                key={recipe.id}
                className="group bg-white/90 backdrop-blur-md rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500 border border-amber-100/50 transform hover:-translate-y-1"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="relative h-48 sm:h-56 overflow-hidden">
                  <img
                    src={recipe.image}
                    alt={recipe.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute top-4 right-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        recipe.difficulty === "Easy"
                          ? "bg-green-500 text-white"
                          : recipe.difficulty === "Medium"
                          ? "bg-amber-500 text-white"
                          : "bg-red-500 text-white"
                      }`}
                    >
                      {recipe.difficulty}
                    </span>
                  </div>
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-serif font-semibold text-amber-900 mb-2">
                    {recipe.title}
                  </h3>
                  <div className="flex items-center text-amber-600 mb-4">
                    <svg
                      className="w-4 h-4 mr-1"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    <span className="text-sm">{recipe.time}</span>
                  </div>
                  <button className="w-full bg-gradient-to-r from-amber-500 to-amber-600 text-white py-3 rounded-xl font-medium hover:from-amber-600 hover:to-amber-700 transition-all duration-300 transform hover:-translate-y-0.5">
                    View Recipe
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      {/* New: Testimonials Section */}
      {/* Refined Story Section with Transparent Local Background Image */}
      <section
        id="story"
        className="py-12 sm:py-16 relative overflow-hidden bg-gradient-to-br from-amber-50 via-amber-100 to-amber-200"
        data-section="story"
      >
        {/* ✅ Transparent background image (smaller and shifted right) */}
        <div
          className="absolute inset-0 bg-[url('/rice2.png')] bg-no-repeat bg-contain opacity-90 "
          style={{
            backgroundPosition: "80% center", // move image more to right
            mixBlendMode: "multiply",
            backgroundSize: "40%", // reduce image size (try 40–60%)
          }}
        ></div>

        {/* ✅ Soft amber overlay gradient for warmth and readability */}

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8 sm:mb-12">
            <div className="inline-flex items-center justify-center mb-4">
              <div className="h-px w-6 sm:w-12 bg-amber-300/50 mr-2 sm:mr-3"></div>
              <span className="text-amber-700/80 font-medium tracking-widest uppercase text-sm">
                Our Heritage
              </span>
              <div className="h-px w-6 sm:w-12 bg-amber-300/50 ml-2 sm:ml-3"></div>
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-serif font-light text-amber-900 mb-3 sm:mb-4 tracking-tight">
              The Art of{" "}
              <span className="font-normal italic">Perfect Rice</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-10 items-center relative">
            <div className="relative">
              <div className="relative rounded-xl sm:rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-500">
                <img
                  src="https://images.unsplash.com/photo-1562967916-eb82221dfb92?w=700&auto=format&fit=crop&q=80"
                  alt="Rice Farming"
                  className="w-full h-56 sm:h-64 lg:h-72 object-cover hover:scale-105 transition duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent"></div>
              </div>
              <div className="absolute -bottom-3 -right-3 w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-r from-amber-500 to-amber-600 rounded-lg sm:rounded-xl flex items-center justify-center text-white text-xl sm:text-2xl shadow-lg">
                🌾
              </div>
            </div>

            <div className="space-y-3 sm:space-y-4">
              <div className="bg-white/90 backdrop-blur-sm rounded-lg sm:rounded-xl p-4 sm:p-6 border border-amber-100 shadow-sm hover:shadow-md transition-all duration-300">
                <h3 className="text-lg sm:text-xl font-serif font-semibold text-amber-900 mb-2 sm:mb-3">
                  Generations of Expertise
                </h3>
                <p className="text-amber-800/90 leading-relaxed text-xs sm:text-sm">
                  For over three generations, our family has cultivated the
                  finest rice varieties, combining traditional farming methods
                  with modern sustainable practices.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                <div className="bg-gradient-to-br from-amber-500 to-amber-600 rounded-lg sm:rounded-xl p-3 sm:p-4 text-white text-center hover:scale-105 transition duration-300">
                  <div className="text-xl sm:text-2xl font-bold mb-1">1942</div>
                  <div className="text-amber-100 text-xs">
                    Family Legacy Began
                  </div>
                </div>
                <div className="bg-gradient-to-br from-amber-400 to-amber-500 rounded-lg sm:rounded-xl p-3 sm:p-4 text-white text-center hover:scale-105 transition duration-300">
                  <div className="text-xl sm:text-2xl font-bold mb-1">15+</div>
                  <div className="text-amber-100 text-xs">
                    Countries Sourced
                  </div>
                </div>
              </div>

              {/* Compact Quality Badge */}
              <div className="flex justify-center">
                <div className="inline-flex items-center bg-white/60 backdrop-blur-sm rounded-full px-4 py-2 border border-amber-200/40 shadow-sm">
                  <div className="w-1.5 h-1.5 bg-green-500 rounded-full mr-2"></div>
                  <span className="text-amber-700/70 text-xs font-light">
                    Family-Owned Since 1942
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      {/* Footer */}
      <footer
        id="contact"
        className="bg-gradient-to-r from-amber-900 to-amber-800 text-amber-100"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
          <div className="grid lg:grid-cols-4 gap-8">
            {/* Brand */}
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <div className="bg-amber-500 p-2 rounded-xl shadow-md">
                  <span className="text-xl">🌾</span>
                </div>
                <div>
                  <div className="text-xl font-bold text-white">
                    Golden Grains
                  </div>
                  <div className="text-amber-200 text-sm">
                    Premium Rice Collections
                  </div>
                </div>
              </div>
              <p className="text-amber-200 leading-relaxed text-sm">
                World's finest rice varieties, curated for exceptional culinary
                experiences.
              </p>
            </div>

            {/* Links */}
            {["Products", "Company", "Support"].map((section) => (
              <div key={section} className="space-y-4">
                <div className="text-white font-semibold text-sm">
                  {section}
                </div>
                <div className="space-y-2 text-amber-200 text-sm">
                  {["About", "Quality", "Contact"].map((link) => (
                    <div
                      key={link}
                      className="hover:text-white cursor-pointer transition-colors duration-300 hover:translate-x-1"
                    >
                      {link}
                    </div>
                  ))}
                </div>
              </div>
            ))}

            {/* Contact */}
            <div className="space-y-4">
              <div className="text-white font-semibold text-sm">Contact</div>
              <div className="space-y-2 text-amber-200 text-sm">
                <div className="flex items-center space-x-2">
                  <span className="text-xs">📞</span>
                  <span>+1 (555) 123-4567</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-xs">✉️</span>
                  <span>hello@goldengrains.com</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-xs">📍</span>
                  <span>123 Premium Street</span>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-amber-700 mt-8 pt-6 text-center text-amber-300 text-sm">
            <div>© 2024 Golden Grains Premium. All rights reserved.</div>
          </div>
        </div>
      </footer>
    </div>
  );
}
