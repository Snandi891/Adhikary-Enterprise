<section className="relative py-16 overflow-hidden">
  <div
    className="absolute inset-0 bg-[url('/rice4.png')] bg-no-repeat bg-contain opacity-90"
    style={{
      backgroundPosition: "right -15% bottom -95%", // pushes it toward bottom-right corner
      backgroundSize: "40%", // adjust size (try 30–50%)
      mixBlendMode: "multiply", // optional blending
    }}
  ></div>

  <div className="absolute inset-0 pointer-events-none">
    <img
      src="/rice3.png"
      alt="background shape"
      className="absolute -left-10 top-0 opacity-90"
      style={{
        width: "45%", // adjust size (try 30–50%)
        height: "auto",
        objectFit: "contain",
        mixBlendMode: "multiply", // optional for blending effect
      }}
    />
  </div>

  <div className="max-w-7xl mx-auto px-4 sm:px-6 relative">
    <div className="grid lg:grid-cols-2 gap-12 items-center">
      {/* Content */}
      <div className="space-y-8 animate-slideInLeft">
        <div>
          <div className="inline-flex items-center space-x-2 bg-amber-100 text-amber-700 px-4 py-2 rounded-xl text-xs font-semibold mb-6 backdrop-blur-sm border border-amber-200/30">
            <span>⭐</span>
            <span>World's Finest Rice Collection</span>
          </div>
          <h1 className="text-4xl lg:text-5xl font-bold text-amber-900 leading-tight">
            Experience <span className="text-gradient">Premium</span> Quality
            Grains
          </h1>
          <p className="text-lg text-amber-700 leading-relaxed mt-6 max-w-2xl">
            Discover our curated collection of the world's most exceptional rice
            varieties. Each grain tells a story of tradition, quality, and
            culinary excellence.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <button className="bg-gradient-to-r from-amber-500 to-yellow-500 text-white px-6 py-3 rounded-lg font-semibold text-sm hover:shadow-lg transition-all duration-300 transform hover:scale-105 shadow-md">
            Explore Collection
          </button>
          <button className="border border-amber-500 text-amber-700 px-6 py-3 rounded-lg font-semibold text-sm hover:bg-amber-50 transition-all duration-300 backdrop-blur-sm">
            Learn About Quality
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-6 pt-8">
          {[
            {
              number: `${premiumRiceProducts.length}+`,
              label: "Premium Varieties",
            },
            { number: "25+", label: "Countries" },
            { number: "10K+", label: "Satisfied Clients" },
          ].map((stat, index) => (
            <div key={index} className="text-center">
              <div className="text-xl font-bold text-amber-700">
                {stat.number}
              </div>
              <div className="text-amber-600 text-xs font-medium">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Hero Image */}
      <div className="relative animate-slideInRight">
        <div className=" rounded-2xl p-6 shadow-lg transform  hover:rotate-0 transition-transform duration-500">
          <div className="rounded-xl p-6 shadow-lg transform  border border-white/20">
            <div className="grid grid-cols-2 gap-4">
              {premiumRiceProducts.slice(0, 4).map((product, index) => (
                <div
                  key={product.id || index}
                  className=" backdrop-blur-lg rounded-lg p-4 text-center border border-amber-200/30 hover-lift transition duration-300"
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
              {premiumRiceProducts.length === 0 && (
                <>
                  {Array.from({ length: 4 }).map((_, index) => (
                    <div
                      key={index}
                      className="bg-white/40 backdrop-blur-md rounded-lg p-4 text-center border border-amber-200/30"
                    >
                      <div className="w-12 h-12 bg-gradient-to-r from-amber-400 to-yellow-400 rounded-lg mx-auto mb-2 flex items-center justify-center shadow-md">
                        <span className="text-lg">🌾</span>
                      </div>
                      <div className="text-amber-900 font-semibold text-sm">
                        Premium
                      </div>
                      <div className="text-amber-600 text-xs">Rice</div>
                    </div>
                  ))}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>;
