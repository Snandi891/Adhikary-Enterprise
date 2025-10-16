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
  const sectionRefs = useRef([]);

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

  // Indian price formatter
  const formatIndianPrice = (price) => {
    if (typeof price !== "number") return "₹0";

    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(price);
  };

  // Format price without currency symbol for calculations
  const formatPriceNumber = (price) => {
    if (typeof price !== "number") return "0";

    return new Intl.NumberFormat("en-IN").format(price);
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
      },
      banskati: {
        name: "Banskati",
        icon: "🌸",
        description: "Fragrant Bengali rice",
        gradient: "from-green-500 to-emerald-500",
      },
      miniket: {
        name: "Miniket",
        icon: "🌸",
        description: "Fragrant Bengali",
        gradient: "from-green-500 to-emerald-500",
      },
      atap: {
        name: "Atap",
        icon: "🌰",
        description: "Whole grain",
        gradient: "from-amber-600 to-orange-500",
      },
      kati: {
        name: "Kati Rice",
        icon: "💎",
        description: "Rare varieties",
        gradient: "from-purple-600 to-indigo-500",
      },
      ratna: {
        name: "Ratna Rice",
        icon: "💎",
        description: "Premium quality",
        gradient: "from-purple-600 to-indigo-500",
      },
      gobindobhog: {
        name: "Gobindobhog Rice",
        icon: "💎",
        description: "Premium quality",
        gradient: "from-purple-600 to-indigo-500",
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

    // ✅ Professional message with symbols
    const message = `
[ORDER] New Rice Order Request
--------------------------------
[Product] ${currentProduct.name}
Price: ${formattedPrice}
Qty: ${quantity}
Total: ${formattedTotal}
Description: ${currentProduct.description || "N/A"}

Customer: ${name}
Email: ${email || "N/A"}
Phone: ${phone}
Address: ${address || "N/A"}
Notes: ${details || "N/A"}

--- Thank you for your order ---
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
              <div className="relative h-122 w-full rounded-xl overflow-hidden border border-amber-200/30 shadow-lg group bg-amber-50/10">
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
                </div>
              </div>

              {/* Additional Info */}
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="bg-white/80 backdrop-blur-sm rounded-lg p-3 border border-amber-200/30">
                  <div className="text-amber-600 text-xs font-semibold">
                    Origin
                  </div>
                  <div className="text-amber-900 font-semibold text-sm">
                    {product.origin || "N/A"}
                  </div>
                </div>
                <div className="bg-white/80 backdrop-blur-sm rounded-lg p-3 border border-amber-200/30">
                  <div className="text-amber-600 text-xs font-semibold">
                    Cook Time
                  </div>
                  <div className="text-amber-900 font-semibold text-sm">
                    {product.cookingTime || "N/A"}
                  </div>
                </div>
                <div className="bg-white/80 backdrop-blur-sm rounded-lg p-3 border border-amber-200/30">
                  <div className="text-amber-600 text-xs font-semibold">
                    Shelf Life
                  </div>
                  <div className="text-amber-900 font-semibold text-sm">
                    {product.shelfLife || "N/A"}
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
                    {product.weight || "N/A"}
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
                        {product.grainType || "N/A"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Aroma:</span>
                      <span className="font-semibold">
                        {product.aroma || "N/A"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Texture:</span>
                      <span className="font-semibold">
                        {product.texture || "N/A"}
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
                        {product.nutritionalInfo?.carbs || "N/A"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Protein:</span>
                      <span className="font-semibold">
                        {product.nutritionalInfo?.protein || "N/A"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Fiber:</span>
                      <span className="font-semibold">
                        {product.nutritionalInfo?.fiber || "N/A"}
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
                  {(product.tags || []).map((tag, index) => (
                    <span
                      key={index}
                      className="bg-gradient-to-r from-amber-200 to-yellow-200 text-amber-800 px-3 py-1.5 rounded-full text-xs font-medium border border-amber-300/30 backdrop-blur-sm"
                    >
                      {tag}
                    </span>
                  ))}
                  {(!product.tags || product.tags.length === 0) && (
                    <span className="text-amber-500 text-xs">
                      No tags available
                    </span>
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
          .animate-fadeInUp { animation: fadeInUp 0.5s ease-out; }
          .animate-slideInLeft { animation: slideInLeft 0.5s ease-out; }
          .animate-slideInRight { animation: slideInRight 0.5s ease-out; }
          .animate-scaleIn { animation: scaleIn 0.4s ease-out; }
          .animate-float { animation: float 3s ease-in-out infinite; }
          .hover-lift { transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); }
          .hover-lift:hover { transform: translateY(-4px); }
          .glass-effect { backdrop-filter: blur(8px); background: rgba(255, 255, 255, 0.1); }
          .premium-gradient { background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 50%, #d97706 100%); }
          .text-gradient { background: linear-gradient(135deg, #d97706 0%, #f59e0b 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
        `}</style>
      </Head>

      {/* Progress Bar */}
      <div className="fixed top-0 left-0 w-full h-0.5 bg-amber-200 z-50">
        <div
          className="h-full bg-gradient-to-r from-amber-500 to-yellow-500 transition-all duration-300"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      {/* Premium Header */}
      <header
        className={`bg-white/95 backdrop-blur-lg border-b border-amber-200/30 sticky top-0 z-40 transition-all duration-300 ${
          isScrolled ? "py-3 shadow-md" : "py-4 shadow-sm"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <div className="flex items-center space-x-3">
              <div className="bg-gradient-to-r from-amber-500 to-yellow-500 p-2 rounded-xl shadow-lg animate-float">
                <span className="text-lg text-white">🌾</span>
              </div>
              <div>
                <h1 className="text-xl font-bold text-amber-900">
                  Golden Grains
                </h1>
                <p className="text-amber-600 text-xs">
                  Premium Rice Collections
                </p>
              </div>
            </div>

            {/* Navigation */}
            <nav className="hidden lg:flex items-center space-x-6">
              {["Collections", "About", "Quality", "Recipes", "Contact"].map(
                (item) => (
                  <a
                    key={item}
                    className="text-amber-700 hover:text-amber-900 font-medium transition-colors duration-300 hover:scale-105 text-sm"
                  >
                    {item}
                  </a>
                )
              )}
            </nav>

            {/* Actions */}
            <div className="flex items-center space-x-3">
              <button className="p-2 text-amber-600 hover:text-amber-800 transition-all duration-300 hover:scale-110">
                <span className="text-base">🔍</span>
              </button>
              <button className="p-2 text-amber-600 hover:text-amber-800 transition-all duration-300 hover:scale-110">
                <span className="text-base">❤️</span>
              </button>
              <button className="p-2 text-amber-600 hover:text-amber-800 transition-all duration-300 hover:scale-110">
                <span className="text-base">🛒</span>
              </button>
              <button className="bg-gradient-to-r from-amber-500 to-yellow-500 text-white px-4 py-2 rounded-lg font-semibold hover:shadow-lg transition-all duration-300 transform hover:scale-105 shadow-md text-sm">
                Contact Expert
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-yellow-50 to-orange-50">
        {/* Hero Section */}
        <section className="relative py-16 overflow-hidden">
          {/* Background images */}
          <div
            className="absolute inset-0 bg-[url('/rice4.png')] bg-no-repeat bg-contain opacity-90"
            style={{
              backgroundPosition: "right -5% bottom -70%",
              backgroundSize: "40%",
              mixBlendMode: "multiply",
            }}
          ></div>

          <div className="absolute inset-0 pointer-events-none">
            <img
              src="/rice3.png"
              alt="background shape"
              className="absolute -left-16 top-0 opacity-90"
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

        {/* Products Section */}
        <section className="py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            {/* Section Header */}
            <div className="text-center mb-12 animate-fadeInUp">
              <h2 className="text-3xl font-bold text-amber-900 mb-4">
                Premium Rice Collection
              </h2>
              <p className="text-lg text-amber-700 max-w-3xl mx-auto leading-relaxed">
                Carefully selected from the world's finest rice-growing regions.
                Each variety offers unique characteristics and exceptional
                quality.
              </p>
            </div>

            {/* Filters */}
            <div className="bg-white/80 backdrop-blur-lg rounded-xl shadow-lg p-6 mb-8 border border-amber-200/30 animate-fadeInUp">
              <div className="flex flex-col lg:flex-row justify-between items-center space-y-4 lg:space-y-0">
                {/* Categories */}
                <div className="flex flex-wrap gap-2">
                  {categories.map((category) => (
                    <button
                      key={category.id}
                      onClick={() => setSelectedCategory(category.id)}
                      className={`px-4 py-2 rounded-lg font-medium transition-all duration-300 flex items-center space-x-2 text-sm ${
                        selectedCategory === category.id
                          ? `bg-gradient-to-r ${category.gradient} text-white shadow-md transform scale-105`
                          : "bg-amber-100 text-amber-800 hover:bg-amber-200 border border-amber-300/30 backdrop-blur-sm"
                      }`}
                    >
                      <span className="text-sm">{category.icon}</span>
                      <span>{category.name}</span>
                      <span className="bg-white bg-opacity-20 px-1.5 py-0.5 rounded-full text-xs">
                        {category.count}
                      </span>
                    </button>
                  ))}
                </div>

                {/* Search and Sort */}
                <div className="flex items-center space-x-3">
                  {/* Search Input */}
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <span className="text-amber-400 text-sm">🔍</span>
                    </div>
                    <input
                      ref={searchInputRef}
                      type="text"
                      placeholder="Search products..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 pr-8 py-2 border border-amber-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-amber-500 bg-white/80 backdrop-blur-sm shadow-sm text-sm w-48 transition-all duration-300 focus:w-56"
                    />
                    {searchTerm && (
                      <button
                        onClick={clearSearch}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-amber-400 hover:text-amber-600 transition-colors duration-200"
                      >
                        <span className="text-sm">✕</span>
                      </button>
                    )}
                  </div>

                  {/* Sort */}
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="border border-amber-300 rounded-lg px-3 py-2 text-amber-800 focus:outline-none focus:ring-1 focus:ring-amber-500 bg-white/80 backdrop-blur-sm shadow-sm text-sm font-medium"
                  >
                    <option value="featured">Featured</option>
                    <option value="popular">Most Popular</option>
                    <option value="rating">Highest Rated</option>
                    <option value="price-low">Price: Low to High</option>
                    <option value="price-high">Price: High to Low</option>
                  </select>
                </div>
              </div>

              {/* Search Results Info */}
              {searchTerm && (
                <div className="mt-4 flex items-center justify-between">
                  <div className="text-sm text-amber-700">
                    Found{" "}
                    <span className="font-semibold">
                      {filteredProducts.length}
                    </span>{" "}
                    products matching "
                    <span className="font-semibold">{searchTerm}</span>"
                  </div>
                  <button
                    onClick={clearSearch}
                    className="text-xs text-amber-600 hover:text-amber-800 bg-amber-100 hover:bg-amber-200 px-3 py-1 rounded-full transition-all duration-200 flex items-center space-x-1"
                  >
                    <span>Clear search</span>
                    <span>✕</span>
                  </button>
                </div>
              )}
            </div>

            {/* Products Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredProducts.map((product, index) => (
                <div
                  key={product.id || index}
                  className="bg-white/80 backdrop-blur-lg rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden group border border-amber-200/30 hover:border-amber-400/50 hover-lift animate-fadeInUp"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  {/* Product Image */}
                  <div className="relative w-full h-64 overflow-hidden rounded-lg">
                    <Image
                      src={product.image || "/default-rice-image.jpg"}
                      alt={product.name}
                      fill
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    {/* Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                    {/* Badges */}
                    <div className="absolute top-3 left-3 flex flex-col space-y-1.5">
                      {product.discount > 0 && (
                        <div className="bg-gradient-to-r from-amber-500 to-yellow-500 text-white px-2 py-1 rounded-full text-xs font-bold shadow-md backdrop-blur-sm">
                          -{product.discount}%
                        </div>
                      )}
                      {product.bestseller && (
                        <div className="bg-gradient-to-r from-yellow-400 to-amber-500 text-white px-2 py-1 rounded-full text-xs font-bold backdrop-blur-sm">
                          BESTSELLER
                        </div>
                      )}
                    </div>

                    {/* Quick View */}
                    <button
                      onClick={() => setSelectedProduct(product)}
                      className="absolute bottom-3 left-1/2 transform -translate-x-1/2 bg-white text-amber-700 px-4 py-2 rounded-lg font-medium opacity-0 group-hover:opacity-100 transition-all duration-500 translate-y-3 group-hover:translate-y-0 shadow-md hover:bg-amber-50 backdrop-blur-sm text-xs"
                    >
                      Quick View
                    </button>
                  </div>

                  {/* Product Info */}
                  <div className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-semibold text-amber-600 bg-amber-100 px-2 py-1 rounded-full">
                        {(product.category || "uncategorized").toUpperCase()}
                      </span>
                      <div className="flex items-center">
                        {renderStars(product.rating)}
                        <span className="text-xs text-amber-600 ml-1 font-medium">
                          ({product.rating || 0})
                        </span>
                      </div>
                    </div>

                    <h3 className="text-lg font-bold text-amber-900 mb-2 line-clamp-1">
                      {product.name}
                    </h3>

                    <p className="text-amber-700 text-sm mb-3 line-clamp-2 leading-relaxed">
                      {product.description ||
                        "Premium quality rice with exceptional taste and texture."}
                    </p>

                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-2">
                        <span className="text-xl font-bold text-amber-700">
                          {formatIndianPrice(product.price)}
                        </span>
                        {product.originalPrice > product.price && (
                          <span className="text-sm text-amber-500 line-through">
                            {formatIndianPrice(product.originalPrice)}
                          </span>
                        )}
                      </div>
                      <span className="text-sm text-amber-600 bg-amber-50 px-2 py-1 rounded-lg font-medium">
                        {product.weight || "N/A"}
                      </span>
                    </div>

                    <button
                      disabled={!product.inStock}
                      onClick={() => handleBuyNow(product)}
                      className={`w-full py-2.5 px-4 rounded-lg font-semibold text-sm transition-all duration-300 ${
                        product.inStock
                          ? "bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-white shadow-md hover:shadow-lg transform hover:scale-105"
                          : "bg-gray-300 text-gray-500 cursor-not-allowed"
                      }`}
                    >
                      {product.inStock ? "Buy Now" : "Out of Stock"}
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Empty State */}
            {filteredProducts.length === 0 && (
              <div className="text-center py-16">
                <div className="text-amber-300 text-6xl mb-4 animate-float">
                  🌾
                </div>
                <h3 className="text-2xl font-bold text-amber-800 mb-3">
                  {searchTerm ? "No products found" : "No products available"}
                </h3>
                <p className="text-amber-600 max-w-md mx-auto text-base leading-relaxed">
                  {searchTerm
                    ? `No products found matching "${searchTerm}". Try adjusting your search terms or filters.`
                    : premiumRiceProducts.length === 0
                    ? "We're currently updating our premium rice collection. Please check back soon!"
                    : "Try adjusting your filters to discover more premium rice varieties."}
                </p>
                {searchTerm && (
                  <button
                    onClick={clearSearch}
                    className="mt-4 bg-gradient-to-r from-amber-500 to-yellow-500 text-white px-6 py-2 rounded-lg font-semibold hover:shadow-lg transition-all duration-300 transform hover:scale-105 shadow-md text-sm"
                  >
                    Clear Search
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

      {/* Premium Modal */}
      {currentProduct && (
        <div className="fixed inset-0 bg-gradient-to-br from-amber-400/20 via-orange-300/15 to-yellow-200/25 backdrop-blur-lg flex justify-center items-center z-50 p-4 overflow-hidden">
          {/* Animated background particles */}
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute -top-4 -left-4 w-8 h-8 bg-amber-400/20 rounded-full blur-md animate-pulse"></div>
            <div className="absolute top-1/4 -right-2 w-6 h-6 bg-yellow-500/20 rounded-full blur-sm animate-bounce animation-delay-1000"></div>
            <div className="absolute -bottom-3 left-1/3 w-10 h-10 bg-orange-300/15 rounded-full blur-md animate-ping animation-delay-2000"></div>
          </div>

          <div className="animate-float-slow">
            <div
              ref={modalRef}
              className="bg-white/95 backdrop-blur-lg rounded-xl p-4 w-full max-w-sm text-gray-800 shadow-xl relative overflow-hidden max-h-[85vh] transform transition-all duration-300 scale-95 hover:scale-100 border border-amber-200/30"
              style={{
                background:
                  "linear-gradient(135deg, rgba(255,255,255,0.98) 0%, rgba(254,243,199,0.08) 100%)",
                boxShadow:
                  "0 20px 40px -12px rgba(245, 158, 11, 0.25), 0 0 15px rgba(245, 158, 11, 0.1)",
              }}
            >
              {/* Premium close button */}
              <button
                className="absolute top-3 right-3 w-6 h-6 bg-gradient-to-br from-amber-400 to-orange-500 text-white rounded-full flex items-center justify-center hover:scale-110 hover:shadow-md transition-all duration-300 shadow-sm group z-20 text-xs"
                onClick={closeModal}
              >
                ✕
              </button>

              {/* Premium badge - refined */}
              <div className="absolute top-2 left-1/2 transform -translate-x-1/2">
                <div className="bg-gradient-to-r from-amber-500 to-orange-500 text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg animate-pulse flex items-center gap-1">
                  <span className="text-xs">⭐</span>
                  PREMIUM ORDER
                </div>
              </div>

              <style jsx>{`
                .custom-scrollbar::-webkit-scrollbar {
                  width: 4px;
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
                @keyframes float {
                  0%,
                  100% {
                    transform: translateY(0px) scale(0.95);
                  }
                  50% {
                    transform: translateY(-3px) scale(1);
                  }
                }
                .animate-float-slow {
                  animation: float 4s ease-in-out infinite;
                }
              `}</style>

              {/* Scrollable content container */}
              <div className="custom-scrollbar overflow-y-auto max-h-[78vh] pr-2 mt-6 pt-2 -mr-2">
                {/* Product Preview */}
                <div className="text-center mb-4 relative">
                  {/* Floating product image container */}
                  <div className="relative inline-block mb-3">
                    <div className="absolute inset-0 bg-gradient-to-r from-amber-400 to-yellow-400 rounded-xl blur opacity-30 animate-pulse"></div>
                    <img
                      src={currentProduct.image || "/default-rice-image.jpg"}
                      alt={currentProduct.name}
                      className="relative w-20 h-20 object-cover rounded-xl mx-auto mb-2 shadow-lg border-2 border-white transform hover:scale-105 transition-transform duration-300 z-10"
                    />
                  </div>

                  <h3 className="text-lg font-bold bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent mb-2 px-2">
                    {currentProduct.name}
                  </h3>

                  <div className="flex items-center justify-center gap-3 mb-2">
                    <p className="text-gray-800 font-semibold text-sm">
                      {formatIndianPrice(currentProduct.price)}
                    </p>
                    <div className="w-px h-3 bg-amber-300"></div>
                    <p className="text-amber-600 font-bold text-sm">
                      Total:{" "}
                      {formatIndianPrice(
                        currentProduct.price * formData.quantity
                      )}
                    </p>
                  </div>

                  <p className="text-gray-600 text-xs leading-relaxed px-2 line-clamp-2">
                    {currentProduct.description ||
                      "Premium quality rice with exceptional taste and texture."}
                  </p>
                </div>

                {/* Order Form */}
                <form onSubmit={handleSubmit} className="space-y-4">
                  {/* Quantity Selector */}
                  <div className="bg-gradient-to-r from-amber-50 to-yellow-50 rounded-lg p-3 border border-amber-200/30">
                    <label className=" text-xs font-semibold text-amber-700 mb-2 text-center flex items-center justify-center gap-1">
                      <span className="text-xs">📦</span>
                      SELECT QUANTITY
                    </label>
                    <div className="flex items-center justify-center space-x-3">
                      <button
                        type="button"
                        onClick={() =>
                          setFormData((prev) => ({
                            ...prev,
                            quantity: prev.quantity > 1 ? prev.quantity - 1 : 1,
                          }))
                        }
                        className="w-8 h-8 bg-gradient-to-br from-amber-400 to-orange-500 text-white rounded-lg flex items-center justify-center hover:scale-110 hover:shadow-md transition-all duration-300 shadow-sm font-bold text-sm"
                      >
                        −
                      </button>

                      <div className="relative">
                        <div className="w-10 h-10 bg-white border border-amber-300 rounded-lg flex items-center justify-center shadow-inner">
                          <span className="text-lg font-bold text-amber-700">
                            {formData.quantity}
                          </span>
                        </div>
                        <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-4 h-0.5 bg-amber-400 rounded-full"></div>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setFormData((prev) => ({
                            ...prev,
                            quantity: prev.quantity + 1,
                          }))
                        }
                        className="w-8 h-8 bg-gradient-to-br from-amber-400 to-orange-500 text-white rounded-lg flex items-center justify-center hover:scale-110 hover:shadow-md transition-all duration-300 shadow-sm font-bold text-sm"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* Enhanced Form Fields */}
                  <div className="space-y-3">
                    {[
                      {
                        type: "text",
                        placeholder: "Your Full Name",
                        field: "name",
                        icon: "👤",
                      },
                      {
                        type: "email",
                        placeholder: "Email Address",
                        field: "email",
                        icon: "📧",
                      },
                      {
                        type: "tel",
                        placeholder: "Phone Number",
                        field: "phone",
                        icon: "📱",
                      },
                      {
                        type: "text",
                        placeholder: "Delivery Address",
                        field: "address",
                        icon: "🏠",
                      },
                    ].map(({ type, placeholder, field, icon }) => (
                      <div key={field} className="relative group">
                        <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-xs z-10">
                          {icon}
                        </div>
                        <input
                          type={type}
                          placeholder={placeholder}
                          required
                          className="w-full p-2.5 pl-8 rounded-lg border border-amber-200/30 bg-white/80 focus:bg-white focus:border-amber-400 focus:ring-1 focus:ring-amber-100 outline-none transition-all duration-300 placeholder-gray-400 group-hover:border-amber-300 shadow-sm text-sm"
                          value={formData[field]}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              [field]: e.target.value,
                            })
                          }
                        />
                        <div className="absolute inset-0 rounded-lg bg-gradient-to-r from-amber-400/0 to-yellow-400/0 group-hover:from-amber-400/5 group-hover:to-yellow-400/5 transition-all duration-300 pointer-events-none"></div>
                      </div>
                    ))}

                    {/* Enhanced Textarea */}
                    <div className="relative group">
                      <div className="absolute left-3 top-2.5 text-gray-400 text-xs z-10">
                        💫
                      </div>
                      <textarea
                        placeholder="Order Details (Special instructions)"
                        rows={2}
                        className="w-full p-2.5 pl-8 rounded-lg border border-amber-200/30 bg-white/80 focus:bg-white focus:border-amber-400 focus:ring-1 focus:ring-amber-100 outline-none transition-all duration-300 placeholder-gray-400 group-hover:border-amber-300 shadow-sm resize-none text-sm"
                        value={formData.details}
                        onChange={(e) =>
                          setFormData({ ...formData, details: e.target.value })
                        }
                      ></textarea>
                      <div className="absolute inset-0 rounded-lg bg-gradient-to-r from-amber-400/0 to-yellow-400/0 group-hover:from-amber-400/5 group-hover:to-yellow-400/5 transition-all duration-300 pointer-events-none"></div>
                    </div>
                  </div>

                  {/* Premium CTA Button */}
                  <button
                    type="submit"
                    className="w-full py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-semibold rounded-lg shadow-md hover:shadow-lg transform hover:scale-105 transition-all duration-300 group relative overflow-hidden text-sm"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12 transform translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
                    <span className="relative flex items-center justify-center gap-1 text-sm">
                      <span className="text-xs">🚀</span>
                      Send via WhatsApp
                      <span className="group-hover:translate-x-1 transition-transform duration-300 text-xs">
                        →
                      </span>
                    </span>
                  </button>
                </form>

                {/* Security badge */}
                <div className="text-center mt-3 pt-3 border-t border-amber-200/30">
                  <p className="text-xs text-gray-500 flex items-center justify-center gap-1">
                    <span className="text-xs">🔒</span>
                    Secure • Fast • Premium
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Premium Footer */}
      <footer className="bg-gradient-to-r from-amber-900 to-amber-800 text-amber-100">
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
                  <span>+91 89189 60117</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-xs">✉️</span>
                  <span>hello@goldengrains.com</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-xs">📍</span>
                  <span>India</span>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-amber-700 mt-8 pt-6 text-center text-amber-300 text-sm">
            <div>© 2024 Golden Grains Premium. All rights reserved.</div>
          </div>
        </div>
      </footer>
    </>
  );
};

export default GoldenGrainsPremium;
