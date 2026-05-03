import React, { useState, useEffect, useCallback, useMemo } from 'react';
import axios from 'axios';
import { useLocation } from 'react-router-dom';
import { Search, Filter, SlidersHorizontal, Grid, List, X, ChevronDown, ShoppingBag, Heart, Star, Camera } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import CategoryTabs from '../components/CategoryTabs';

const BrowseProducts = () => {
  const location = useLocation();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState('grid');
  const [debouncedSearch, setDebouncedSearch] = useState(new URLSearchParams(location.search).get('search') || '');
  
  const categories = ['All', 'Clothing', 'Shoes', 'Accessories'];
  
  const [filters, setFilters] = useState({
    search: new URLSearchParams(location.search).get('search') || '',
    category: '',
    brand: '',
    gender: '',
    productType: '',
    minPrice: '',
    maxPrice: '',
    sort: 'newest'
  });

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(filters.search);
    }, 500);
    return () => clearTimeout(timer);
  }, [filters.search]);

  useEffect(() => {
    const searchParam = new URLSearchParams(location.search).get('search') || '';
    if (searchParam !== filters.search) {
      setFilters(prev => ({ ...prev, search: searchParam }));
    }
  }, [location.search]);

  const fetchProducts = useCallback(async (isLoadMore = false) => {
    if (!isLoadMore) setLoading(true);
    try {
      const queryParams = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (key === 'search') {
          if (debouncedSearch) queryParams.append(key, debouncedSearch);
        } else if (value && value !== 'All') {
          queryParams.append(key, value);
        }
      });
      
      const currentPage = isLoadMore ? page + 1 : 1;
      queryParams.append('page', currentPage);
      queryParams.append('limit', 12);

      const response = await axios.get(`/api/products?${queryParams.toString()}`);
      const { products: newProducts, totalPages: pages } = response.data;
      
      if (isLoadMore) {
        setProducts(prev => [...prev, ...newProducts]);
        setPage(currentPage);
      } else {
        setProducts(newProducts);
        setPage(1);
      }
      setTotalPages(pages);
    } catch (error) {
      console.error('Error fetching products:', error);
      if (!isLoadMore) setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, filters, page]);

  useEffect(() => {
    fetchProducts();
  }, [debouncedSearch, filters.category, filters.brand, filters.gender, filters.productType, filters.minPrice, filters.maxPrice, filters.sort]);

  const handleLoadMore = () => {
    if (page < totalPages && !loading) {
      fetchProducts(true);
    }
  };

  const handleFilterChange = useCallback((e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  }, []);

  const memoizedProducts = useMemo(() => (
    products.map(product => (
      <ProductCard key={product.id || product._id} product={product} />
    ))
  ), [products]);

  const handleCategoryChange = (category) => {
    setFilters(prev => ({ ...prev, category: category === 'All' ? '' : category }));
  };

  return (
    <div className="bg-[#0B1220] min-h-screen pt-8 pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
          <div>
            <h1 className="text-3xl font-extrabold text-[#F9FAFB] tracking-tight">Our Collection</h1>
            <p className="mt-2 text-[#9CA3AF] font-medium">Explore {products.length} unique items curated for you.</p>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="relative flex-1 md:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9CA3AF]" />
              <input
                type="text"
                name="search"
                value={filters.search}
                onChange={handleFilterChange}
                placeholder="Search products..."
                className="w-full pl-10 pr-4 py-2.5 bg-[#1F2937] border border-[#3B82F6]/20 rounded-xl text-sm text-[#F9FAFB] placeholder-[#9CA3AF] focus:ring-2 focus:ring-[#3B82F6]/50 outline-none transition-all"
              />
            </div>
            <button 
              onClick={() => setShowFilters(!showFilters)}
              className={`p-2.5 rounded-xl border transition-all flex items-center gap-2 text-sm font-bold ${
                showFilters 
                ? 'bg-[#3B82F6] text-white border-[#3B82F6] shadow-lg shadow-[#3B82F6]/20' 
                : 'bg-[#111827] text-[#9CA3AF] border-[#3B82F6]/20 hover:border-[#3B82F6]'
              }`}
            >
              <SlidersHorizontal className="h-4 w-4" />
              <span className="hidden sm:inline">Filters</span>
            </button>
          </div>
        </div>

        {/* Category Tabs */}
        <CategoryTabs 
          categories={categories} 
          activeCategory={filters.category || 'All'} 
          onCategoryChange={handleCategoryChange} 
        />

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Filters (Desktop) / Dropdown (Mobile) */}
          {showFilters && (
            <aside className="w-full lg:w-64 space-y-8 animate-in fade-in slide-in-from-left duration-300">
              <div className="bg-[#111827] p-6 rounded-2xl border border-[#3B82F6]/20 shadow-soft space-y-8">
                <div>
                  <h3 className="text-xs font-bold text-[#F9FAFB] uppercase tracking-widest mb-4">Sort By</h3>
                  <select
                    name="sort"
                    value={filters.sort}
                    onChange={handleFilterChange}
                    className="w-full px-4 py-2 bg-[#1F2937] border border-[#3B82F6]/20 rounded-lg text-sm font-medium text-[#F9FAFB] outline-none focus:ring-2 focus:ring-[#3B82F6]"
                  >
                    <option value="newest">Newest First</option>
                    <option value="priceLowHigh">Price: Low to High</option>
                    <option value="priceHighLow">Price: High to Low</option>
                  </select>
                </div>

                <div>
                  <h3 className="text-xs font-bold text-[#F9FAFB] uppercase tracking-widest mb-4">Price Range</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="number"
                      name="minPrice"
                      placeholder="Min"
                      value={filters.minPrice}
                      onChange={handleFilterChange}
                      className="w-full px-3 py-2 bg-[#1F2937] border border-[#3B82F6]/20 rounded-lg text-sm text-[#F9FAFB] outline-none focus:ring-2 focus:ring-[#3B82F6]"
                    />
                    <input
                      type="number"
                      name="maxPrice"
                      placeholder="Max"
                      value={filters.maxPrice}
                      onChange={handleFilterChange}
                      className="w-full px-3 py-2 bg-[#1F2937] border border-[#3B82F6]/20 rounded-lg text-sm text-[#F9FAFB] outline-none focus:ring-2 focus:ring-[#3B82F6]"
                    />
                  </div>
                </div>
                
                <button 
                  onClick={() => setFilters({
                    search: '',
                    category: '',
                    brand: '',
                    gender: '',
                    productType: '',
                    minPrice: '',
                    maxPrice: '',
                    sort: 'newest'
                  })}
                  className="w-full py-2.5 bg-[#1F2937] text-[#F9FAFB] text-xs font-bold rounded-xl hover:bg-[#3B82F6]/20 transition-all"
                >
                  Reset All Filters
                </button>
              </div>
            </aside>
          )}

          {/* Product Grid */}
          <div className="flex-1">
            <div className="flex justify-between items-center mb-6">
              <p className="text-sm font-medium text-[#9CA3AF]">
                Showing <span className="text-[#F9FAFB] font-bold">{products.length}</span> products
              </p>
              <div className="flex bg-[#111827] p-1 rounded-lg">
                <button 
                  onClick={() => setViewMode('grid')}
                  className={`p-1.5 rounded-md transition-all ${viewMode === 'grid' ? 'bg-[#1F2937] shadow-sm text-[#3B82F6]' : 'text-[#9CA3AF] hover:text-[#F9FAFB]'}`}
                >
                  <Grid className="h-4 w-4" />
                </button>
                <button 
                  onClick={() => setViewMode('list')}
                  className={`p-1.5 rounded-md transition-all ${viewMode === 'list' ? 'bg-[#1F2937] shadow-sm text-[#3B82F6]' : 'text-[#9CA3AF] hover:text-[#F9FAFB]'}`}
                >
                  <List className="h-4 w-4" />
                </button>
              </div>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {[1, 2, 3, 4, 5, 6].map(i => (
                  <div key={i} className="animate-pulse bg-[#111827] rounded-2xl h-[400px]"></div>
                ))}
              </div>
            ) : products.length > 0 ? (
              <div className={`grid gap-8 ${viewMode === 'grid' ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'}`}>
                {products.map(product => (
                  <ProductCard key={product.id || product._id} product={product} />
                ))}
              </div>
            ) : (
              <div className="text-center py-24 bg-[#111827] rounded-[3rem] border-2 border-dashed border-[#3B82F6]/10">
                <div className="w-20 h-20 bg-[#1F2937] rounded-full flex items-center justify-center mx-auto mb-6">
                  <Search className="h-10 w-10 text-[#3B82F6]/20" />
                </div>
                <h3 className="text-xl font-bold text-[#F9FAFB] mb-2">No products found</h3>
                <p className="text-[#9CA3AF] max-w-xs mx-auto">Try adjusting your filters or search terms to find what you're looking for.</p>
                <button 
                  onClick={() => setFilters({
                    search: '',
                    category: '',
                    brand: '',
                    gender: '',
                    productType: '',
                    minPrice: '',
                    maxPrice: '',
                    sort: 'newest'
                  })}
                  className="mt-8 px-8 py-3 bg-[#3B82F6] text-white font-bold rounded-xl hover:bg-[#3B82F6]/80 transition-all shadow-lg shadow-[#3B82F6]/20"
                >
                  Clear All Filters
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BrowseProducts;