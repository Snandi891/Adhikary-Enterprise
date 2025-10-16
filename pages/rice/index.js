import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Head from "next/head";

const GoldenGrainsPremium = () => {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState("featured");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [priceRange, setPriceRange] = useState([0, 5000]);
  const [isLoading, setIsLoading] = useState(true);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeFilter, setActiveFilter] = useState(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const sectionRefs = useRef([]);
  const [animateCards, setAnimateCards] = useState(false);

  const [currentProduct, setCurrentProduct] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    details: "",
    quantity: 1,
  });

  // State for fetched rice data
  const [premiumRiceProducts, setPremiumRiceProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  const modalRef = useRef();
  const searchInputRef = useRef();

  // Trigger animation when filters change
  useEffect(() => {
    setAnimateCards(false);
    const timer = setTimeout(() => {
      setAnimateCards(true);
    }, 50);
    return () => clearTimeout(timer);
  }, [selectedCategory, sortBy, priceRange, searchTerm]);

  // Indian price formatter
  const formatIndianPrice = (price) => {
    if (typeof price !== "number") return "₹0";

    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(price);
  };

  // Fetch rice data from API
  useEffect(() => {
    const fetchRiceData = async () => {
      try {
        setIsLoading(true);
        console.log("Fetching rice data...");

        const response = await fetch("/api/rice");

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        console.log("Received data:", data);

        if (data && data.allRice) {
          console.log("Setting rice products:", data.allRice.length);
          setPremiumRiceProducts(data.allRice);

          // Generate categories dynamically from the fetched data
          const generatedCategories = generateCategories(data.allRice);
          setCategories(generatedCategories);
        } else {
          console.error("Invalid data structure - missing allRice:", data);
          // Fallback to empty arrays
          setPremiumRiceProducts([]);
          setCategories([]);
        }
      } catch (error) {
        console.error("Error fetching rice data:", error);
        // Fallback to empty arrays on error
        setPremiumRiceProducts([]);
        setCategories([]);
      } finally {
        setIsLoading(false);
        // Trigger initial animation
        setTimeout(() => setAnimateCards(true), 100);
      }
    };

    fetchRiceData();
  }, []);

  // Function to generate categories from rice data
  const generateCategories = (riceProducts) => {
    if (!riceProducts || !Array.isArray(riceProducts)) {
      return [
        {
          id: "all",
          name: "All Collections",
          count: 0,
          icon: "🌾",
          description: "Complete range",
          gradient: "from-amber-500 to-yellow-500",
          bgGradient: "from-amber-50 to-yellow-50",
          borderColor: "border-amber-200",
        },
      ];
    }

    // Count products by category
    const categoryCounts = {};
    riceProducts.forEach((product) => {
      if (product.category) {
        const category = product.category.toLowerCase();
        categoryCounts[category] = (categoryCounts[category] || 0) + 1;
      }
    });

    // Define category configurations
    const categoryConfigs = {
      basmati: {
        name: "Basmati",
        icon: "👑",
        description: "Aromatic long grain",
        gradient: "from-purple-500 to-pink-500",
        bgGradient: "from-purple-50 to-pink-50",
        borderColor: "border-purple-200",
      },
      banskati: {
        name: "Banskati",
        icon: "🌸",
        description: "Fragrant Bengali rice",
        gradient: "from-green-500 to-emerald-500",
        bgGradient: "from-green-50 to-emerald-50",
        borderColor: "border-green-200",
      },
      miniket: {
        name: "Miniket",
        icon: "✨",
        description: "Premium slender grain",
        gradient: "from-blue-500 to-cyan-500",
        bgGradient: "from-blue-50 to-cyan-50",
        borderColor: "border-blue-200",
      },
      atap: {
        name: "Atap",
        icon: "🌰",
        description: "Whole grain goodness",
        gradient: "from-amber-600 to-orange-500",
        bgGradient: "from-amber-50 to-orange-50",
        borderColor: "border-amber-200",
      },
      kati: {
        name: "Kati Rice",
        icon: "💎",
        description: "Rare varieties",
        gradient: "from-purple-600 to-indigo-500",
        bgGradient: "from-purple-50 to-indigo-50",
        borderColor: "border-purple-200",
      },
      ratna: {
        name: "Ratna Rice",
        icon: "⭐",
        description: "Premium quality",
        gradient: "from-amber-500 to-yellow-500",
        bgGradient: "from-amber-50 to-yellow-50",
        borderColor: "border-amber-200",
      },
      gobindobhog: {
        name: "Gobindobhog Rice",
        icon: "🕌",
        description: "Traditional aromatic",
        gradient: "from-yellow-500 to-amber-500",
        bgGradient: "from-yellow-50 to-amber-50",
        borderColor: "border-yellow-200",
      },
    };

    // Start with "All" category
    const generatedCategories = [
      {
        id: "all",
        name: "All Collections",
        count: riceProducts.length,
        icon: "🌾",
        description: "Complete range",
        gradient: "from-amber-500 to-yellow-500",
        bgGradient: "from-amber-50 to-yellow-50",
        borderColor: "border-amber-200",
      },
    ];

    // Add other categories
    Object.entries(categoryConfigs).forEach(([categoryId, config]) => {
      generatedCategories.push({
        id: categoryId,
        name: config.name,
        count: categoryCounts[categoryId] || 0,
        icon: config.icon,
        description: config.description,
        gradient: config.gradient,
        bgGradient: config.bgGradient,
        borderColor: config.borderColor,
      });
    });

    return generatedCategories;
  };

  const handleBuyNow = (product) => {
    setCurrentProduct(product);
  };

  const closeModal = () => {
    setCurrentProduct(null);
    setFormData({
      name: "",
      email: "",
      phone: "",
      address: "",
      details: "",
      quantity: 1,
    });
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (modalRef.current && !modalRef.current.contains(e.target)) {
        closeModal();
      }
    };
    if (currentProduct) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [currentProduct]);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!currentProduct) return alert("No product selected.");

    const { name, email, phone, address, details, quantity } = formData;

    if (!name.trim() || !phone.trim() || !quantity) {
      alert("Please fill all required fields: Name, Phone, Quantity.");
      return;
    }

    const totalPrice = currentProduct.price * quantity;

    const formattedPrice = formatIndianPrice(currentProduct.price);
    const formattedTotal = formatIndianPrice(totalPrice);

    // Professional message with symbols
    const message = `
🌾 GOLDEN GRAINS PREMIUM ORDER
══════════════════════════════
🛒 PRODUCT DETAILS:
   • ${currentProduct.name}
   💰 Price: ${formattedPrice}
   📦 Quantity: ${quantity}
   💵 Total: ${formattedTotal}
   📝 Description: ${currentProduct.description || "Premium Quality Rice"}

👤 CUSTOMER INFORMATION:
   • Name: ${name}
   • Email: ${email || "Not provided"}
   • Phone: ${phone}
   • Address: ${address || "To be confirmed"}
   • Special Instructions: ${details || "None"}

✨ Thank you for choosing Golden Grains!
   We'll contact you shortly to confirm your order.
══════════════════════════════
    `;

    const whatsappNumber = "918918960117";
    const encodedMessage = encodeURIComponent(message);
    const whatsappURL = `https://wa.me/${whatsappNumber}?text=${encodedMessage}`;

    window.open(whatsappURL, "_blank", "noopener,noreferrer");

    setTimeout(() => {
      closeModal();
    }, 500);
  };

  useEffect(() => {
    const handleScroll = () => {
      const progress =
        (window.scrollY /
          (document.documentElement.scrollHeight - window.innerHeight)) *
        100;
      setScrollProgress(progress);
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener("scroll", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const filteredProducts = premiumRiceProducts
    .filter(
      (product) =>
        selectedCategory === "all" || product.category === selectedCategory
    )
    .filter(
      (product) =>
        product.price >= priceRange[0] && product.price <= priceRange[1]
    )
    .filter((product) => {
      if (!searchTerm) return true;
      const term = searchTerm.toLowerCase();
      return (
        product.name.toLowerCase().includes(term) ||
        (product.description &&
          product.description.toLowerCase().includes(term)) ||
        (product.tags &&
          product.tags.some((tag) => tag.toLowerCase().includes(term))) ||
        (product.origin && product.origin.toLowerCase().includes(term))
      );
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "price-low":
          return a.price - b.price;
        case "price-high":
          return b.price - a.price;
        case "rating":
          return (b.rating || 0) - (a.rating || 0);
        case "popular":
          return (b.reviews || 0) - (a.reviews || 0);
        case "featured":
          return (
            (b.featured ? 1 : 0) - (a.featured ? 1 : 0) ||
            (b.bestseller ? 1 : 0) - (a.bestseller ? 1 : 0)
          );
        default:
          return (a.name || "").localeCompare(b.name || "");
      }
    });

  const renderStars = (rating) => {
    const safeRating = rating || 0;
    return Array.from({ length: 5 }).map((_, index) => (
      <span
        key={index}
        className={`text-xs transition-all duration-300 ${
          index < Math.floor(safeRating)
            ? "text-amber-400 drop-shadow-sm"
            : "text-amber-200"
        }`}
      >
        ★
      </span>
    ));
  };

  const clearSearch = () => {
    setSearchTerm("");
    if (searchInputRef.current) {
      searchInputRef.current.focus();
    }
  };

  const PremiumLoadingScreen = () => (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-yellow-50 to-orange-50 flex items-center justify-center">
      <div className="text-center space-y-6">
        <div className="relative">
          <div className="w-20 h-20 bg-gradient-to-r from-amber-400 to-yellow-400 rounded-2xl animate-pulse mx-auto mb-4 shadow-lg flex items-center justify-center">
            <span className="text-2xl">🌾</span>
          </div>
          <div className="absolute inset-0 border-3 border-amber-300 border-t-transparent rounded-2xl animate-spin"></div>
        </div>
        <div className="space-y-3">
          <div className="w-64 h-5 bg-amber-200 rounded-lg animate-pulse mx-auto"></div>
          <div className="w-48 h-3 bg-amber-200 rounded animate-pulse mx-auto"></div>
        </div>
        <p className="text-amber-600 text-sm font-medium animate-pulse">
          Loading Premium Collection...
        </p>
      </div>
    </div>
  );

  const QuickViewModal = ({ product, onClose }) => {
    if (!product) return null;

    return (
      <div className="fixed inset-0 bg-black/90 flex items-center justify-center p-4 z-50 backdrop-blur-xl">
        <div
          className="bg-gradient-to-br from-amber-50 to-yellow-50 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto border border-amber-200/30 shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="grid lg:grid-cols-2 gap-6 p-6">
            {/* Product Image Gallery */}
            <div className="space-y-4">
              <div className="relative h-96 w-full rounded-xl overflow-hidden border border-amber-200/30 shadow-lg group bg-amber-50/10">
                <Image
                  src={product.image || "/default-rice-image.jpg"}
                  alt={product.name}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover transition-transform duration-700 ease-in-out group-hover:scale-105"
                  priority
                />

                {/* Premium Badges */}
                <div className="absolute top-4 left-4 flex flex-col space-y-2">
                  {product.discount > 0 && (
                    <div className="bg-gradient-to-r from-amber-500 to-yellow-500 text-white px-3 py-1.5 rounded-full text-xs font-bold shadow-lg backdrop-blur-sm">
                      -{product.discount}%
                    </div>
                  )}
                  {product.bestseller && (
                    <div className="bg-gradient-to-r from-yellow-400 to-amber-500 text-white px-2.5 py-1.5 rounded-full text-xs font-bold backdrop-blur-sm">
                      BESTSELLER
                    </div>
                  )}
                  {product.featured && (
                    <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-2.5 py-1.5 rounded-full text-xs font-bold backdrop-blur-sm">
                      FEATURED
                    </div>
                  )}
                </div>
              </div>

              {/* Additional Info */}
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="bg-white/80 backdrop-blur-sm rounded-lg p-3 border border-amber-200/30">
                  <div className="text-amber-600 text-xs font-semibold">
                    Origin
                  </div>
                  <div className="text-amber-900 font-semibold text-sm">
                    {product.origin || "India"}
                  </div>
                </div>
                <div className="bg-white/80 backdrop-blur-sm rounded-lg p-3 border border-amber-200/30">
                  <div className="text-amber-600 text-xs font-semibold">
                    Cook Time
                  </div>
                  <div className="text-amber-900 font-semibold text-sm">
                    {product.cookingTime || "15-20 mins"}
                  </div>
                </div>
                <div className="bg-white/80 backdrop-blur-sm rounded-lg p-3 border border-amber-200/30">
                  <div className="text-amber-600 text-xs font-semibold">
                    Shelf Life
                  </div>
                  <div className="text-amber-900 font-semibold text-sm">
                    {product.shelfLife || "12 months"}
                  </div>
                </div>
              </div>
            </div>

            {/* Product Details */}
            <div className="space-y-6">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-3">
                    <span className="text-xs font-semibold text-amber-600 bg-amber-100 px-2 py-1 rounded-full">
                      {(product.category || "uncategorized").toUpperCase()}
                    </span>
                    <div className="flex items-center">
                      {renderStars(product.rating)}
                      <span className="text-xs text-amber-700 ml-1 font-medium">
                        {product.rating || 0} • {product.reviews || 0} reviews
                      </span>
                    </div>
                  </div>
                  <h2 className="text-2xl font-bold text-amber-900 mb-3 leading-tight">
                    {product.name}
                  </h2>
                  <p className="text-amber-700 text-sm leading-relaxed">
                    {product.description || "No description available."}
                  </p>
                </div>
                <button
                  onClick={onClose}
                  className="text-amber-600 hover:text-amber-800 text-lg bg-amber-100 hover:bg-amber-200 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 hover:rotate-90 ml-3 backdrop-blur-sm"
                >
                  ✕
                </button>
              </div>

              {/* Pricing */}
              <div className="flex items-center space-x-4 p-4 bg-white/80 backdrop-blur-sm rounded-xl border border-amber-200/30">
                <div className="flex-1">
                  <div className="flex items-center space-x-2">
                    <span className="text-3xl font-bold text-amber-700">
                      {formatIndianPrice(product.price)}
                    </span>
                    {product.originalPrice > product.price && (
                      <span className="text-lg text-amber-500 line-through">
                        {formatIndianPrice(product.originalPrice)}
                      </span>
                    )}
                  </div>
                  {product.originalPrice > product.price && (
                    <div className="text-sm text-amber-600 mt-1 font-medium">
                      Save{" "}
                      {formatIndianPrice(product.originalPrice - product.price)}
                      ({product.discount}% off)
                    </div>
                  )}
                </div>
                <div className="text-right">
                  <div className="text-xs text-amber-600 font-semibold">
                    Weight
                  </div>
                  <div className="text-lg font-bold text-amber-900">
                    {product.weight || "1 kg"}
                  </div>
                </div>
              </div>

              {/* Specifications */}
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="bg-white/80 backdrop-blur-sm rounded-xl p-4 border border-amber-200/30">
                  <div className="text-amber-600 font-semibold text-sm mb-3">
                    Grain Characteristics
                  </div>
                  <div className="space-y-2 text-amber-800 text-xs">
                    <div className="flex justify-between">
                      <span>Type:</span>
                      <span className="font-semibold">
                        {product.grainType || "Long Grain"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Aroma:</span>
                      <span className="font-semibold">
                        {product.aroma || "Aromatic"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Texture:</span>
                      <span className="font-semibold">
                        {product.texture || "Fluffy"}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="bg-white/80 backdrop-blur-sm rounded-xl p-4 border border-amber-200/30">
                  <div className="text-amber-600 font-semibold text-sm mb-3">
                    Nutrition (per 100g)
                  </div>
                  <div className="space-y-2 text-amber-800 text-xs">
                    <div className="flex justify-between">
                      <span>Carbohydrates:</span>
                      <span className="font-semibold">
                        {product.nutritionalInfo?.carbs || "78g"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Protein:</span>
                      <span className="font-semibold">
                        {product.nutritionalInfo?.protein || "7g"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Fiber:</span>
                      <span className="font-semibold">
                        {product.nutritionalInfo?.fiber || "1g"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Tags */}
              <div>
                <div className="text-amber-600 font-semibold text-sm mb-3">
                  Product Features
                </div>
                <div className="flex flex-wrap gap-2">
                  {(product.tags || ["Premium", "Natural", "Healthy"]).map(
                    (tag, index) => (
                      <span
                        key={index}
                        className="bg-gradient-to-r from-amber-200 to-yellow-200 text-amber-800 px-3 py-1.5 rounded-full text-xs font-medium border border-amber-300/30 backdrop-blur-sm"
                      >
                        {tag}
                      </span>
                    )
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex space-x-4 pt-4">
                <button className="flex-1 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-white py-3 px-6 rounded-xl font-semibold text-sm transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl flex items-center justify-center space-x-2">
                  <span className="text-sm">🛒</span>
                  <span>Add to Cart</span>
                </button>
                <button
                  onClick={() => handleBuyNow(product)}
                  className="flex-1 border border-amber-500 text-amber-700 hover:bg-amber-50 py-3 px-6 rounded-xl font-semibold text-sm transition-all duration-300 hover:border-amber-600 flex items-center justify-center space-x-2 backdrop-blur-sm"
                >
                  <span className="text-sm">⚡</span>
                  <span>Buy Now</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  if (isLoading) {
    return <PremiumLoadingScreen />;
  }

  return (
    <>
      <Head>
        <title>Golden Grains Premium | World-Class Rice Collection</title>
        <meta
          name="description"
          content="Experience the world's finest rice varieties. Premium quality, exceptional taste, delivered to your doorstep."
        />
        <style>{`
          @keyframes fadeInUp {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
          }
          @keyframes slideInLeft {
            from { opacity: 0; transform: translateX(-30px); }
            to { opacity: 1; transform: translateX(0); }
          }
          @keyframes slideInRight {
            from { opacity: 0; transform: translateX(30px); }
            to { opacity: 1; transform: translateX(0); }
          }
          @keyframes scaleIn {
            from { opacity: 0; transform: scale(0.95); }
            to { opacity: 1; transform: scale(1); }
          }
          @keyframes float {
            0%, 100% { transform: translateY(0px); }
            50% { transform: translateY(-5px); }
          }
          @keyframes shimmer {
            0% { transform: translateX(-100%); }
            100% { transform: translateX(100%); }
          }
          @keyframes cardStagger {
            0% { 
              opacity: 0; 
              transform: translateY(30px) scale(0.95); 
            }
            60% { 
              opacity: 0.8; 
              transform: translateY(-5px) scale(1.02); 
            }
            100% { 
              opacity: 1; 
              transform: translateY(0) scale(1); 
            }
          }
          .animate-fadeInUp { animation: fadeInUp 0.5s ease-out; }
          .animate-slideInLeft { animation: slideInLeft 0.5s ease-out; }
          .animate-slideInRight { animation: slideInRight 0.5s ease-out; }
          .animate-scaleIn { animation: scaleIn 0.4s ease-out; }
          .animate-float { animation: float 3s ease-in-out infinite; }
          .animate-shimmer {
            animation: shimmer 2s infinite;
          }
          .animate-card-stagger {
            animation: cardStagger 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards;
          }
          .hover-lift { 
            transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); 
          }
          .hover-lift:hover { 
            transform: translateY(-4px); 
            box-shadow: 0 20px 40px rgba(245, 158, 11, 0.15);
          }
          .glass-effect { 
            backdrop-filter: blur(8px); 
            background: rgba(255, 255, 255, 0.1); 
          }
          .premium-gradient { 
            background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 50%, #d97706 100%); 
          }
          .text-gradient { 
            background: linear-gradient(135deg, #d97706 0%, #f59e0b 100%); 
            -webkit-background-clip: text; 
            -webkit-text-fill-color: transparent; 
          }
          
          /* Enhanced animations for background images */
          @keyframes slideFadeRight {
            0% {
              opacity: 0;
              transform: translateY(40px);
            }
            60% {
              opacity: 0.6;
              transform: translateY(10px);
            }
            100% {
              opacity: 0.9;
              transform: translateY(0);
            }
          }

          @keyframes slideFadeLeft {
            0% {
              opacity: 0;
              transform: translate(-40px, 30px);
            }
            60% {
              opacity: 0.4;
              transform: translate(-10px, 10px);
            }
            100% {
              opacity: 0.8;
              transform: translate(0, 0);
            }
          }

          .animate-slideFadeRight {
            animation: slideFadeRight 2s ease-out forwards;
          }

          .animate-slideFadeLeft {
            animation: slideFadeLeft 2s ease-out forwards;
          }

          /* Custom scrollbar */
          .custom-scrollbar::-webkit-scrollbar {
            width: 6px;
          }
          .custom-scrollbar::-webkit-scrollbar-track {
            background: rgba(254, 243, 199, 0.3);
            border-radius: 8px;
          }
          .custom-scrollbar::-webkit-scrollbar-thumb {
            background: linear-gradient(to bottom, #f59e0b, #f97316);
            border-radius: 8px;
          }
          .custom-scrollbar::-webkit-scrollbar-thumb:hover {
            background: linear-gradient(to bottom, #d97706, #ea580c);
          }

          /* Gradient text animation */
          @keyframes gradientShift {
            0% { background-position: 0% 50%; }
            50% { background-position: 100% 50%; }
            100% { background-position: 0% 50%; }
          }
          .animate-gradient {
            background: linear-gradient(-45deg, #d97706, #f59e0b, #fbbf24, #f59e0b);
            background-size: 400% 400%;
            animation: gradientShift 3s ease infinite;
          }
        `}</style>
      </Head>

      {/* Enhanced Progress Bar */}
      <div className="fixed top-0 left-0 w-full h-1 bg-amber-100 z-50">
        <div
          className="h-full bg-gradient-to-r from-amber-500 via-yellow-500 to-orange-500 transition-all duration-300 relative overflow-hidden"
          style={{ width: `${scrollProgress}%` }}
        >
          <div className="absolute inset-0 animate-shimmer bg-gradient-to-r from-transparent via-white/30 to-transparent"></div>
        </div>
      </div>

      {/* Enhanced Premium Header */}
      <header
        className={`bg-white/95 backdrop-blur-xl border-b border-amber-200/30 sticky top-0 z-40 transition-all duration-500 ${
          isScrolled ? "py-3 shadow-xl" : "py-4 shadow-sm"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <div className="flex items-center space-x-3">
              <div className="bg-gradient-to-r from-amber-500 to-yellow-500 p-2 rounded-xl shadow-lg animate-float relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12 transform -translate-x-full animate-shimmer"></div>
                <span className="text-lg text-white relative z-10">🌾</span>
              </div>
              <div>
                <h1 className="text-xl font-bold  bg-gradient-to-r from-amber-700 to-amber-900 bg-clip-text text-transparent">
                  Golden Grains
                </h1>
                <p className="text-amber-600 text-xs font-medium">
                  Premium Rice Collections
                </p>
              </div>
            </div>

            {/* Mobile Menu Button */}
            <button
              className="lg:hidden p-2 text-amber-600 hover:text-amber-800 transition-all duration-300"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              <span className="text-xl">{isMenuOpen ? "✕" : "☰"}</span>
            </button>

            {/* Navigation */}
            <nav
              className={`hidden lg:flex items-center space-x-8 ${
                isMenuOpen
                  ? "flex absolute top-16 left-0 right-0 bg-white/95 backdrop-blur-xl py-4 px-6 shadow-xl border-b border-amber-200/30 flex-col space-y-4"
                  : ""
              }`}
            >
              {["Collections", "About", "Quality", "Recipes", "Contact"].map(
                (item) => (
                  <a
                    key={item}
                    className="text-amber-700 hover:text-amber-900 font-medium transition-all duration-300 hover:scale-105 text-sm relative group"
                  >
                    {item}
                    <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-amber-500 to-yellow-500 transition-all duration-300 group-hover:w-full"></span>
                  </a>
                )
              )}
            </nav>

            {/* Actions */}
            <div className="hidden lg:flex items-center space-x-4">
              <button className="p-2 text-amber-600 hover:text-amber-800 transition-all duration-300 hover:scale-110 group relative">
                <span className="text-base group-hover:scale-110 transition-transform">
                  🔍
                </span>
              </button>
              <button className="p-2 text-amber-600 hover:text-amber-800 transition-all duration-300 hover:scale-110 group relative">
                <span className="text-base group-hover:scale-110 transition-transform">
                  ❤️
                </span>
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                  3
                </span>
              </button>
              <button className="p-2 text-amber-600 hover:text-amber-800 transition-all duration-300 hover:scale-110 group relative">
                <span className="text-base group-hover:scale-110 transition-transform">
                  🛒
                </span>
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-amber-500 text-white text-xs rounded-full flex items-center justify-center">
                  2
                </span>
              </button>
              <button className="bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-white px-6 py-2.5 rounded-xl font-semibold hover:shadow-lg transition-all duration-300 transform hover:scale-105 shadow-md text-sm relative overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12 transform -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                <span className="relative">Contact Expert</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-yellow-50 to-orange-50">
        {/* Enhanced Hero Section */}
        <section className="relative py-16 overflow-hidden">
          {/* Background images */}
          {/* RIGHT IMAGE */}
          <div
            className="absolute inset-0 bg-[url('/rice4.png')] bg-no-repeat bg-contain opacity-0 animate-slideFadeRight"
            style={{
              backgroundPosition: "right -5% bottom -70%",
              backgroundSize: "40%",
              mixBlendMode: "multiply",
            }}
          ></div>

          {/* LEFT IMAGE */}
          <div className="absolute inset-0 pointer-events-none">
            <img
              src="/rice3.png"
              alt="background shape"
              className="absolute -left-16 top-0 opacity-0 animate-slideFadeLeft"
              style={{
                width: "45%",
                height: "auto",
                objectFit: "contain",
                mixBlendMode: "multiply",
              }}
            />
          </div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 relative">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              {/* Content */}
              <div className="space-y-8 animate-slideInLeft text-center lg:text-left">
                <div>
                  <div className="inline-flex items-center space-x-2 bg-amber-100 text-amber-700 px-4 py-2 rounded-xl text-xs font-semibold mb-6 backdrop-blur-sm border border-amber-200/30">
                    <span>⭐</span>
                    <span>World's Finest Rice Collection</span>
                  </div>

                  <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-amber-900 leading-tight">
                    Experience <span className="text-gradient">Premium</span>{" "}
                    Quality Grains
                  </h1>

                  <p className="text-base sm:text-lg text-amber-700 leading-relaxed mt-6 max-w-2xl mx-auto lg:mx-0">
                    Discover our curated collection of the world's most
                    exceptional rice varieties. Each grain tells a story of
                    tradition, quality, and culinary excellence.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                  <button className="bg-gradient-to-r from-amber-500 to-yellow-500 text-white px-6 py-3 rounded-lg font-semibold text-sm hover:shadow-lg transition-all duration-300 transform hover:scale-105 shadow-md">
                    Explore Collection
                  </button>
                  <button className="border border-amber-500 text-amber-700 px-6 py-3 rounded-lg font-semibold text-sm hover:bg-amber-50 transition-all duration-300 backdrop-blur-sm">
                    Learn About Quality
                  </button>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-4 sm:gap-6 pt-8">
                  {[
                    {
                      number: `${premiumRiceProducts.length}+`,
                      label: "Premium Varieties",
                    },
                    { number: "25+", label: "Countries" },
                    { number: "10K+", label: "Satisfied Clients" },
                  ].map((stat, index) => (
                    <div key={index} className="text-center">
                      <div className="text-lg sm:text-xl font-bold text-amber-700">
                        {stat.number}
                      </div>
                      <div className="text-amber-600 text-xs sm:text-sm font-medium">
                        {stat.label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Product Grid */}
              <div className="relative animate-slideInRight">
                <div className=" rounded-2xl p-6 shadow-lg transform  hover:rotate-0 transition-transform duration-500">
                  <div className="rounded-xl p-6 shadow-lg transform  border border-white/20">
                    <div className="grid grid-cols-2 gap-4">
                      {premiumRiceProducts.slice(0, 4).map((product, index) => (
                        <div
                          key={product.id || index}
                          className="backdrop-blur-lg bg-transparent rounded-lg p-4 text-center border border-amber-200/30 hover-lift transition duration-300"
                        >
                          <div className="w-12 h-12 bg-gradient-to-r from-amber-400 to-yellow-400 rounded-lg mx-auto mb-2 flex items-center justify-center shadow-md">
                            <span className="text-lg">🌾</span>
                          </div>
                          <div className="text-amber-900 font-semibold text-sm">
                            {product.name ? product.name.split(" ")[0] : "Rice"}
                          </div>
                          <div className="text-amber-600 text-xs">
                            {product.category || "Premium"}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Enhanced Products Section */}
        <section className="py-1 lg:py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            {/* Enhanced Filters */}
            {/* Compact Enhanced Filters */}
            <div className="bg-white/90 backdrop-blur-xl rounded-2xl shadow-lg p-6 mb-12 border border-amber-100/40 animate-fadeInUp relative overflow-hidden">
              {/* Subtle background pattern */}
              <div className="absolute inset-0 bg-gradient-to-br from-amber-50/20 to-orange-50/10 pointer-events-none" />

              <div className="relative z-10">
                <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center space-y-6 lg:space-y-0">
                  {/* Compact Categories */}
                  <div className="w-full lg:w-auto">
                    <div className="flex items-center mb-3">
                      <div className="w-1 h-4 bg-gradient-to-b from-amber-500 to-orange-500 rounded-full mr-2" />
                      <h3 className="text-sm font-semibold text-gray-900">
                        Categories
                      </h3>
                      <div className="ml-2 px-2 py-0.5 bg-amber-100 rounded-full">
                        <span className="text-xs font-medium text-amber-800">
                          {categories.length}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 justify-center lg:justify-start">
                      {categories.map((category) => (
                        <button
                          key={category.id}
                          onClick={() => setSelectedCategory(category.id)}
                          className={`group relative px-3 py-2 rounded-lg font-medium transition-all duration-300 flex items-center space-x-2 min-w-[100px] overflow-hidden ${
                            selectedCategory === category.id
                              ? `bg-gradient-to-r ${category.gradient} text-white shadow-lg transform scale-105 ring-1 ring-white/30`
                              : `bg-white/80 text-gray-700 hover:shadow-md border border-gray-200/60 hover:border-amber-300/40 backdrop-blur-sm hover:transform hover:scale-105`
                          }`}
                        >
                          {/* Hover effect background */}
                          <div
                            className={`absolute inset-0 transition-opacity duration-300 ${
                              selectedCategory === category.id
                                ? "bg-white/10"
                                : "bg-gradient-to-br from-amber-50/40 to-orange-50/20 opacity-0 group-hover:opacity-100"
                            }`}
                          />

                          <span
                            className={`text-base transition-all duration-300 relative z-10 ${
                              selectedCategory === category.id
                                ? "transform scale-110"
                                : "group-hover:scale-110 group-hover:text-amber-600"
                            }`}
                          >
                            {category.icon}
                          </span>

                          <div className="text-left relative z-10">
                            <div
                              className={`font-semibold text-xs transition-colors ${
                                selectedCategory === category.id
                                  ? "text-white"
                                  : "text-gray-900 group-hover:text-gray-800"
                              }`}
                            >
                              {category.name}
                            </div>
                            <div
                              className={`text-[10px] transition-colors ${
                                selectedCategory === category.id
                                  ? "text-white/90"
                                  : "text-gray-500 group-hover:text-gray-600"
                              }`}
                            >
                              {category.count}
                            </div>
                          </div>

                          {/* Selection indicator */}
                          {selectedCategory === category.id && (
                            <div className="absolute top-1 right-1 w-1.5 h-1.5 bg-white rounded-full animate-pulse" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Compact Search and Sort */}
                  <div className="w-full lg:w-auto">
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center space-y-3 sm:space-y-0 sm:space-x-3">
                      {/* Compact Search Input */}
                      <div className="relative group">
                        <div className="absolute inset-0 bg-gradient-to-r from-amber-400/5 to-orange-400/3 rounded-xl blur-sm group-hover:blur transition-all duration-300 opacity-0 group-hover:opacity-100" />
                        <div className="relative flex items-center">
                          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <div className="w-4 h-4 bg-gradient-to-r from-amber-500 to-orange-500 rounded-full flex items-center justify-center">
                              <span className="text-white text-[10px]">🔍</span>
                            </div>
                          </div>
                          <input
                            ref={searchInputRef}
                            type="text"
                            placeholder="Search rice..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-9 pr-8 py-2 border border-gray-200/60 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-400 bg-white/80 backdrop-blur-sm shadow-xs text-sm w-full sm:w-48 lg:w-56 transition-all duration-300 focus:shadow-md font-medium placeholder-gray-400"
                          />
                          {searchTerm && (
                            <button
                              onClick={clearSearch}
                              className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-amber-600 transition-all duration-200 hover:scale-110"
                            >
                              <div className="w-4 h-4 bg-gray-100 rounded-full flex items-center justify-center hover:bg-amber-100 transition-colors">
                                <span className="text-xs font-bold">×</span>
                              </div>
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Compact Sort Dropdown */}
                      <div className="relative group">
                        <div className="absolute inset-0 bg-gradient-to-r from-amber-400/5 to-orange-400/3 rounded-xl blur-sm group-hover:blur transition-all duration-300 opacity-0 group-hover:opacity-100" />
                        <div className="relative">
                          <select
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                            className="border border-gray-200/60 rounded-xl px-3 py-2 text-gray-700 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-400 bg-white/80 backdrop-blur-sm shadow-xs text-sm font-medium appearance-none pr-8 w-full sm:w-40 transition-all duration-300 focus:shadow-md"
                          >
                            <option value="featured">⭐ Featured</option>
                            <option value="popular">🔥 Popular</option>
                            <option value="rating">🌟 Top Rated</option>
                            <option value="price-low">💰 Price: Low</option>
                            <option value="price-high">💎 Price: High</option>
                          </select>
                          <div className="absolute inset-y-0 right-0 pr-2 flex items-center pointer-events-none">
                            <div className="w-4 h-4 bg-gradient-to-br from-amber-500 to-orange-500 rounded flex items-center justify-center shadow-xs">
                              <span className="text-white text-[10px] transform rotate-90">
                                ◀
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Compact Search Results Info */}
                {searchTerm && (
                  <div className="mt-4 flex flex-col xs:flex-row items-center justify-between bg-gradient-to-r from-amber-50/60 to-orange-50/40 backdrop-blur-sm rounded-lg p-3 border border-amber-200/30 shadow-sm">
                    <div className="flex items-center space-x-2 mb-2 xs:mb-0">
                      <div className="w-6 h-6 bg-gradient-to-br from-amber-500 to-orange-500 rounded-lg flex items-center justify-center shadow-xs">
                        <span className="text-white text-xs">📊</span>
                      </div>
                      <div>
                        <div className="text-xs text-gray-700 font-medium">
                          <span className="font-semibold text-amber-700">
                            {filteredProducts.length}
                          </span>{" "}
                          results for "
                          <span className="font-medium text-gray-800">
                            {searchTerm}
                          </span>
                          "
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={clearSearch}
                      className="group flex items-center space-x-1 px-3 py-1.5 bg-white/80 border border-gray-300/60 hover:border-amber-300 rounded-lg text-gray-600 hover:text-amber-600 transition-all duration-200 hover:shadow-xs text-xs font-medium backdrop-blur-sm"
                    >
                      <span>Clear</span>
                      <span className="w-3 h-3 bg-gray-100 group-hover:bg-amber-100 rounded-full flex items-center justify-center  text-[10px] font-bold group-hover:scale-110 transition-transform">
                        ×
                      </span>
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Enhanced Products Grid with Staggered Animation */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
              {filteredProducts.map((product, index) => (
                <div
                  onClick={() => setSelectedProduct(product)}
                  key={product.id || index}
                  className={`
                bg-white/95 backdrop-blur-md rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden group border border-amber-100/40 hover:border-amber-300/60
                ${
                  animateCards
                    ? "animate-card-stagger"
                    : "opacity-0 transform translate-y-4 scale-95"
                }
              `}
                  style={{
                    animationDelay: animateCards ? `${index * 80}ms` : "0ms",
                  }}
                >
                  {/* Premium Badge - Compact */}
                  {product.featured && (
                    <div className="absolute top-2 right-2 z-20">
                      <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-2 py-1 rounded-lg text-[12px] font-bold shadow-md backdrop-blur-sm flex items-center space-x-1">
                        <span className="text-[8px]"></span>
                        <span>PRIMIUM</span>
                      </div>
                    </div>
                  )}

                  {/* Product Image - Reduced Height */}
                  <div className="relative w-full h-64 overflow-hidden rounded-t-2xl bg-gradient-to-br from-gray-100 to-gray-200">
                    <Image
                      src={product.image || "/default-rice-image.jpg"}
                      alt={product.name}
                      fill
                      className="object-cover transition-all duration-700 group-hover:scale-105"
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                    />

                    {/* Professional Gradient Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                    {/* Elegant Badges */}
                    <div className="absolute top-2 left-2 flex flex-col space-y-1">
                      {product.discount > 0 && (
                        <div className="bg-gradient-to-br from-green-600 to-emerald-500 text-white px-2 py-1 rounded-lg text-[12px] font-bold shadow-md">
                          -{product.discount}% OFF
                        </div>
                      )}
                    </div>

                    {/* Professional Quick View */}
                    <button
                      onClick={() => setSelectedProduct(product)}
                      className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-white/95 backdrop-blur-md text-gray-800 px-5 py-2.5 rounded-xl font-semibold opacity-0 group-hover:opacity-100 transition-all duration-500 translate-y-4 group-hover:translate-y-0 shadow-lg hover:shadow-xl hover:bg-white text-sm border border-gray-300/50 hover:border-amber-400"
                    >
                      <span className="flex items-center space-x-2">
                        <span className="text-amber-600">👁️</span>
                        <span>Quick View</span>
                      </span>
                    </button>

                    {/* Stock Status Indicator */}
                    {!product.inStock && (
                      <div className="absolute inset-0 bg-black/50 backdrop-blur-[1px] flex items-center justify-center">
                        <div className="bg-white/95 px-4 py-2 rounded-lg border border-gray-300">
                          <span className="text-gray-700 font-semibold text-sm">
                            Out of Stock
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Compact Product Info */}
                  <div className="p-4">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-semibold text-gray-600 bg-gray-100 px-3 py-1.5 rounded-full border border-gray-200 tracking-wide">
                        {(product.category || "PREMIUM RICE").toUpperCase()}
                      </span>
                      <div className="flex items-center bg-amber-50 px-2 py-1 rounded-lg border border-amber-200">
                        {renderStars(product.rating)}
                        <span className="text-xs text-amber-700 ml-1.5 font-semibold">
                          ({product.rating || 0})
                        </span>
                      </div>
                    </div>

                    <h3 className="text-sm font-bold text-amber-900 mb-2 line-clamp-1 group-hover:text-amber-800 transition-colors">
                      {product.name}
                    </h3>

                    <p className="text-amber-700 text-xs mb-3 line-clamp-2 leading-relaxed">
                      {product.description ||
                        "Premium quality rice with exceptional taste and texture."}
                    </p>

                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-2">
                        <span className="text-lg font-bold text-amber-700">
                          {formatIndianPrice(product.price)}
                        </span>
                        {product.originalPrice > product.price && (
                          <span className="text-sm text-amber-500 line-through font-semibold">
                            {formatIndianPrice(product.originalPrice)}
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-amber-600 bg-amber-50 px-2 py-1 rounded-md font-bold border border-amber-200">
                        {product.weight || "1 KG"}
                      </span>
                    </div>

                    <button
                      disabled={!product.inStock}
                      onClick={() => handleBuyNow(product)}
                      className={`w-full py-2.5 px-4 rounded-lg font-bold text-sm transition-all duration-300 relative overflow-hidden group ${
                        product.inStock
                          ? "bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-white shadow-md hover:shadow-lg transform hover:scale-[1.02]"
                          : "bg-gray-200 text-gray-500 cursor-not-allowed"
                      }`}
                    >
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12 transform -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
                      <span className="relative flex items-center justify-center space-x-1">
                        <span className="text-xs">
                          {product.inStock ? "⚡" : "⏸️"}
                        </span>
                        <span className="text-xs">
                          {product.inStock ? "BUY NOW" : "OUT OF STOCK"}
                        </span>
                      </span>
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Enhanced Empty State */}
            {filteredProducts.length === 0 && (
              <div className="text-center py-20">
                <div className="text-amber-300 text-8xl mb-6 animate-float">
                  🌾
                </div>
                <h3 className="text-3xl font-bold text-amber-800 mb-4">
                  {searchTerm
                    ? "No premium products found"
                    : "Collection updating"}
                </h3>
                <p className="text-amber-600 max-w-md mx-auto text-lg leading-relaxed font-medium mb-8">
                  {searchTerm
                    ? `We couldn't find any premium rice matching "${searchTerm}". Try adjusting your search terms or explore our categories.`
                    : "We're curating new premium rice varieties for you. Check back soon for exceptional additions to our collection!"}
                </p>
                {searchTerm && (
                  <button
                    onClick={clearSearch}
                    className="bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-white px-8 py-4 rounded-xl font-bold text-base hover:shadow-xl transition-all duration-300 transform hover:scale-105 shadow-lg"
                  >
                    Clear Search & Show All
                  </button>
                )}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Quick View Modal */}
      <QuickViewModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />

      {/* Enhanced Premium Modal */}
      {currentProduct && (
        <div className="fixed inset-0 bg-gradient-to-br from-amber-400/20 via-orange-300/15 to-yellow-200/25 backdrop-blur-xl flex justify-center items-center z-50 p-4 overflow-hidden">
          {/* Animated background particles */}
          <div className="absolute inset-0 overflow-hidden">
            {[...Array(8)].map((_, i) => (
              <div
                key={i}
                className="absolute w-3 h-3 bg-amber-400/20 rounded-full animate-float"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                  animationDelay: `${Math.random() * 3}s`,
                  animationDuration: `${4 + Math.random() * 4}s`,
                }}
              ></div>
            ))}
          </div>

          <div className="animate-float-slow">
            <div
              ref={modalRef}
              className="bg-white/95 backdrop-blur-xl rounded-2xl p-6 w-full max-w-md text-gray-800 shadow-2xl relative overflow-hidden max-h-[85vh] transform transition-all duration-300 scale-95 hover:scale-100 border border-amber-200/30"
              style={{
                background:
                  "linear-gradient(135deg, rgba(255,255,255,0.98) 0%, rgba(254,243,199,0.08) 100%)",
                boxShadow:
                  "0 25px 50px -12px rgba(245, 158, 11, 0.35), 0 0 25px rgba(245, 158, 11, 0.1)",
              }}
            >
              {/* Premium close button */}
              <button
                className="absolute top-4 right-4 w-8 h-8 bg-gradient-to-br from-amber-400 to-orange-500 text-white rounded-full flex items-center justify-center hover:scale-110 hover:shadow-lg transition-all duration-300 shadow-md group z-20 text-sm"
                onClick={closeModal}
              >
                ✕
              </button>

              {/* Premium badge */}
              <div className="absolute top-4 left-1/2 transform -translate-x-1/2">
                <div className="bg-gradient-to-r from-amber-500 to-orange-500 text-white px-4 py-2 rounded-full text-sm font-bold shadow-xl animate-pulse flex items-center gap-2">
                  <span className="text-sm">⭐</span>
                  PREMIUM ORDER
                </div>
              </div>

              <style jsx>{`
                .animate-float-slow {
                  animation: float 6s ease-in-out infinite;
                }
              `}</style>

              {/* Scrollable content container */}
              <div className="custom-scrollbar overflow-y-auto max-h-[70vh] pr-3 mt-8 pt-4 -mr-3">
                {/* Product Preview */}
                <div className="text-center mb-6 relative">
                  {/* Floating product image container */}
                  <div className="relative inline-block mb-4">
                    <div className="absolute inset-0 bg-gradient-to-r from-amber-400 to-yellow-400 rounded-2xl blur-lg opacity-30 animate-pulse"></div>
                    <img
                      src={currentProduct.image || "/default-rice-image.jpg"}
                      alt={currentProduct.name}
                      className="relative w-24 h-24 object-cover rounded-2xl mx-auto mb-3 shadow-xl border-2 border-white transform hover:scale-110 transition-transform duration-300 z-10"
                    />
                  </div>

                  <h3 className="text-xl font-bold bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent mb-3 px-2">
                    {currentProduct.name}
                  </h3>

                  <div className="flex items-center justify-center gap-4 mb-3">
                    <p className="text-gray-800 font-bold text-lg">
                      {formatIndianPrice(currentProduct.price)}
                    </p>
                    <div className="w-px h-4 bg-amber-300"></div>
                    <p className="text-amber-600 font-extrabold text-lg">
                      Total:{" "}
                      {formatIndianPrice(
                        currentProduct.price * formData.quantity
                      )}
                    </p>
                  </div>

                  <p className="text-gray-600 text-sm leading-relaxed px-2 line-clamp-2 font-medium">
                    {currentProduct.description ||
                      "Premium quality rice with exceptional taste and texture. Perfect for gourmet cooking experiences."}
                  </p>
                </div>

                {/* Order Form */}
                <form onSubmit={handleSubmit} className="space-y-5">
                  {/* Enhanced Quantity Selector */}
                  <div className="bg-gradient-to-r from-amber-50 to-yellow-50 rounded-xl p-4 border border-amber-200/30 shadow-sm">
                    <label className="text-sm font-bold text-amber-700 mb-3 text-center flex items-center justify-center gap-2">
                      <span className="text-base">📦</span>
                      SELECT QUANTITY
                    </label>
                    <div className="flex items-center justify-center space-x-4">
                      <button
                        type="button"
                        onClick={() =>
                          setFormData((prev) => ({
                            ...prev,
                            quantity: prev.quantity > 1 ? prev.quantity - 1 : 1,
                          }))
                        }
                        className="w-10 h-10 bg-gradient-to-br from-amber-400 to-orange-500 text-white rounded-xl flex items-center justify-center hover:scale-110 hover:shadow-lg transition-all duration-300 shadow-md font-bold text-lg"
                      >
                        −
                      </button>

                      <div className="relative">
                        <div className="w-12 h-12 bg-white border-2 border-amber-300 rounded-xl flex items-center justify-center shadow-inner">
                          <span className="text-xl font-extrabold text-amber-700">
                            {formData.quantity}
                          </span>
                        </div>
                        <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-6 h-1 bg-amber-400 rounded-full"></div>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setFormData((prev) => ({
                            ...prev,
                            quantity: prev.quantity + 1,
                          }))
                        }
                        className="w-10 h-10 bg-gradient-to-br from-amber-400 to-orange-500 text-white rounded-xl flex items-center justify-center hover:scale-110 hover:shadow-lg transition-all duration-300 shadow-md font-bold text-lg"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* Enhanced Form Fields */}
                  <div className="space-y-4">
                    {[
                      {
                        type: "text",
                        placeholder: "Your Full Name",
                        field: "name",
                        icon: "👤",
                        required: true,
                      },
                      {
                        type: "email",
                        placeholder: "Email Address",
                        field: "email",
                        icon: "📧",
                        required: false,
                      },
                      {
                        type: "tel",
                        placeholder: "Phone Number",
                        field: "phone",
                        icon: "📱",
                        required: true,
                      },
                      {
                        type: "text",
                        placeholder: "Delivery Address",
                        field: "address",
                        icon: "🏠",
                        required: true,
                      },
                    ].map(({ type, placeholder, field, icon, required }) => (
                      <div key={field} className="relative group">
                        <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 text-sm z-10">
                          {icon}
                        </div>
                        <input
                          type={type}
                          placeholder={placeholder}
                          required={required}
                          className="w-full p-4 pl-12 rounded-xl border-2 border-amber-200/50 bg-white/80 focus:bg-white focus:border-amber-400 focus:ring-2 focus:ring-amber-100 outline-none transition-all duration-300 placeholder-gray-400 group-hover:border-amber-300 shadow-sm text-base font-medium"
                          value={formData[field]}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              [field]: e.target.value,
                            })
                          }
                        />
                        <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-amber-400/0 to-yellow-400/0 group-hover:from-amber-400/5 group-hover:to-yellow-400/5 transition-all duration-300 pointer-events-none"></div>
                      </div>
                    ))}

                    {/* Enhanced Textarea */}
                    <div className="relative group">
                      <div className="absolute left-4 top-4 text-gray-400 text-sm z-10">
                        💫
                      </div>
                      <textarea
                        placeholder="Order Details (Special instructions, delivery notes, etc.)"
                        rows={3}
                        className="w-full p-4 pl-12 rounded-xl border-2 border-amber-200/50 bg-white/80 focus:bg-white focus:border-amber-400 focus:ring-2 focus:ring-amber-100 outline-none transition-all duration-300 placeholder-gray-400 group-hover:border-amber-300 shadow-sm resize-none text-base font-medium"
                        value={formData.details}
                        onChange={(e) =>
                          setFormData({ ...formData, details: e.target.value })
                        }
                      ></textarea>
                      <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-amber-400/0 to-yellow-400/0 group-hover:from-amber-400/5 group-hover:to-yellow-400/5 transition-all duration-300 pointer-events-none"></div>
                    </div>
                  </div>

                  {/* Premium CTA Button */}
                  <button
                    type="submit"
                    className="w-full py-4 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 group relative overflow-hidden text-base"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12 transform translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>
                    <span className="relative flex items-center justify-center gap-2 text-base">
                      <span className="text-sm">🚀</span>
                      Send Order via WhatsApp
                      <span className="group-hover:translate-x-1 transition-transform duration-300 text-sm">
                        →
                      </span>
                    </span>
                  </button>
                </form>

                {/* Security badge */}
                <div className="text-center mt-4 pt-4 border-t border-amber-200/30">
                  <p className="text-xs text-gray-500 flex items-center justify-center gap-2 font-medium">
                    <span className="text-sm">🔒</span>
                    Secure • Fast • Premium Service
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Enhanced Premium Footer */}
      <footer className="bg-gradient-to-br from-amber-900 via-amber-800 to-amber-900 text-amber-100 relative overflow-hidden">
        {/* Footer background pattern */}
        <div className="absolute inset-0 opacity-5">
          <div
            className="absolute inset-0"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='100' height='100' viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M50 50 L60 40 L70 50 L60 60 Z' fill='%23f59e0b'/%3E%3C/svg%3E")`,
              backgroundSize: "100px 100px",
            }}
          ></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 relative z-10">
          <div className="grid lg:grid-cols-4 gap-10">
            {/* Enhanced Brand */}
            <div className="space-y-6">
              <div className="flex items-center space-x-4">
                <div className="bg-gradient-to-r from-amber-500 to-yellow-500 p-3 rounded-2xl shadow-xl">
                  <span className="text-2xl">🌾</span>
                </div>
                <div>
                  <div className="text-2xl font-bold text-white">
                    Golden Grains
                  </div>
                  <div className="text-amber-200 text-sm font-medium">
                    Premium Rice Collections
                  </div>
                </div>
              </div>
              <p className="text-amber-200 leading-relaxed text-base font-medium">
                World's finest rice varieties, curated for exceptional culinary
                experiences. Premium quality guaranteed.
              </p>
              <div className="flex space-x-4">
                {["facebook", "instagram", "twitter", "whatsapp"].map(
                  (social) => (
                    <div
                      key={social}
                      className="w-10 h-10 bg-amber-700 hover:bg-amber-600 rounded-xl flex items-center justify-center cursor-pointer transition-all duration-300 hover:scale-110 hover:shadow-lg"
                    >
                      <span className="text-amber-100 text-lg">
                        {social === "facebook"
                          ? "📘"
                          : social === "instagram"
                          ? "📷"
                          : social === "twitter"
                          ? "🐦"
                          : "💬"}
                      </span>
                    </div>
                  )
                )}
              </div>
            </div>

            {/* Enhanced Links */}
            {[
              {
                title: "Products",
                links: [
                  "Basmati Collection",
                  "Premium Varieties",
                  "Specialty Rice",
                  "Seasonal Offers",
                ],
              },
              {
                title: "Company",
                links: [
                  "About Us",
                  "Our Story",
                  "Quality Standards",
                  "Sustainability",
                ],
              },
              {
                title: "Support",
                links: ["Contact Us", "Shipping Info", "Returns", "FAQ"],
              },
            ].map((section, index) => (
              <div key={index} className="space-y-6">
                <div className="text-white font-bold text-lg border-l-4 border-amber-500 pl-3">
                  {section.title}
                </div>
                <div className="space-y-3 text-amber-200 text-base">
                  {section.links.map((link) => (
                    <div
                      key={link}
                      className="hover:text-white cursor-pointer transition-all duration-300 hover:translate-x-2 font-medium group flex items-center"
                    >
                      <span className="w-2 h-2 bg-amber-500 rounded-full mr-3 opacity-0 group-hover:opacity-100 transition-opacity"></span>
                      {link}
                    </div>
                  ))}
                </div>
              </div>
            ))}

            {/* Enhanced Contact */}
            <div className="space-y-6">
              <div className="text-white font-bold text-lg border-l-4 border-amber-500 pl-3">
                Contact Info
              </div>
              <div className="space-y-4 text-amber-200 text-base">
                <div className="flex items-center space-x-3 group">
                  <div className="w-10 h-10 bg-amber-700 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                    <span className="text-sm">📞</span>
                  </div>
                  <div>
                    <div className="font-semibold group-hover:text-white">
                      +91 89189 60117
                    </div>
                    <div className="text-sm text-amber-300">
                      Mon-Sun, 9AM-9PM
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-3 group">
                  <div className="w-10 h-10 bg-amber-700 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                    <span className="text-sm">✉️</span>
                  </div>
                  <div>
                    <div className="font-semibold group-hover:text-white">
                      hello@goldengrains.com
                    </div>
                    <div className="text-sm text-amber-300">Quick response</div>
                  </div>
                </div>
                <div className="flex items-center space-x-3 group">
                  <div className="w-10 h-10 bg-amber-700 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                    <span className="text-sm">📍</span>
                  </div>
                  <div>
                    <div className="font-semibold group-hover:text-white">
                      India
                    </div>
                    <div className="text-sm text-amber-300">
                      Worldwide shipping
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-amber-700 mt-12 pt-8 text-center text-amber-300 text-base">
            <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
              <div>© 2024 Golden Grains Premium. All rights reserved.</div>
              <div className="flex space-x-6 text-sm">
                <span className="hover:text-amber-200 cursor-pointer transition-colors">
                  Privacy Policy
                </span>
                <span className="hover:text-amber-200 cursor-pointer transition-colors">
                  Terms of Service
                </span>
                <span className="hover:text-amber-200 cursor-pointer transition-colors">
                  Cookie Policy
                </span>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
};

export default GoldenGrainsPremium;
