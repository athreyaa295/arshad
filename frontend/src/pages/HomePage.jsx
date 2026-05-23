import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import { fetchProducts, fetchCategories, setFilters } from '../redux/slices/productSlice';
import ProductCard from '../components/ProductCard';
import { SkeletonGrid } from '../components/Loader';
import { FiChevronDown, FiSearch, FiSliders } from 'react-icons/fi';

// Helper function to get dynamic sidebar options based on search term
const getSidebarOptions = (searchTerm) => {
  const term = searchTerm.toLowerCase();
  
  if (term.includes('sunglass') || term.includes('glasses')) {
    return {
      brands: ['Fastrack', 'Ray-Ban', 'VINCENT CHASE', 'VOYAGE', 'john jacobs', 'Police'],
      genders: ['Men', 'Women', 'Unisex', 'Kids'],
      extraFilters: [
         { title: 'STYLE', options: ['Wayfarer', 'Aviator', 'Rectangular', 'Round'] },
         { title: 'FACE SHAPE', options: ['Oval', 'Heart', 'Round', 'Square'] },
         { title: 'FRAME COLOR', options: ['Black', 'Brown', 'Gold', 'Silver', 'Blue'] }
      ]
    };
  }
  
  if (term.includes('shoe') || term.includes('footwear') || term.includes('sneaker')) {
    return {
      brands: ['Puma', 'Nike', 'Adidas', 'Reebok', 'HRX by Hrithik Roshan', 'DressBerry', 'Roadster'],
      genders: ['Men', 'Women', 'Boys', 'Girls'],
      extraFilters: [
        { title: 'TYPE', options: ['Casual Shoes', 'Sports Shoes', 'Formal Shoes', 'Sneakers', 'Boots'] }
      ]
    };
  }

  if (term.includes('cloth') || term.includes('shirt') || term.includes('dress') || term.includes('fashion')) {
    return {
      brands: ['H&M', 'Zara', 'Levis', 'Allen Solly', 'Biba', 'W', 'FabIndia'],
      genders: ['Men', 'Women', 'Boys', 'Girls'],
      extraFilters: [
        { title: 'SIZE', options: ['XS', 'S', 'M', 'L', 'XL', 'XXL'] },
        { title: 'OCCASION', options: ['Casual', 'Formal', 'Party', 'Ethnic'] }
      ]
    };
  }

  // Default options for generic searches
  return {
    brands: ['Top Brand', 'Premium Choice', 'Bestseller', 'Generic'],
    genders: ['Men', 'Women', 'Unisex', 'Kids'],
    extraFilters: []
  };
};

export default function HomePage() {
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();
  const { items: products, loading, filters, categories } = useSelector(s => s.products);
  const [page, setPage] = useState(1);

  // 🔑 Sync URL params → Redux filters every time URL changes
  useEffect(() => {
    const urlCategory = searchParams.get('category') || '';
    const urlSearch   = searchParams.get('search')   || '';
    dispatch(setFilters({ category: urlCategory, search: urlSearch }));
  }, [searchParams, dispatch]);

  useEffect(() => {
    dispatch(fetchProducts({ ...filters, limit: 48, page }));
    dispatch(fetchCategories());
  }, [dispatch, page, filters]);

  const currentSearchOrCat = filters.search || filters.category || 'Products';
  const dynamicSideOptions = getSidebarOptions(currentSearchOrCat);

  return (
    <div className="bg-[#f7f8fa] min-h-screen text-[#1e293b] font-sans pb-20">
      
      {/* Breadcrumb & Title Area */}
      <div className="max-w-[1500px] mx-auto px-4 sm:px-6 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-[24px] shadow-[0_4px_20px_rgba(0,0,0,0.02)]">
            <div>
               <h1 className="text-2xl font-black capitalize tracking-tight text-[#1e293b]">{currentSearchOrCat} <span className="text-[#94a3b8] text-base font-medium ml-2">{products.length} items found</span></h1>
            </div>
            
            <div className="flex items-center gap-4">
              <button className="flex items-center gap-2 bg-[#f8fafc] text-sm font-bold text-[#475569] px-5 py-2.5 rounded-full hover:bg-[#ff6a00]/10 hover:text-[#ff6a00] transition-colors border border-gray-100">
                 <FiSliders size={16} /> Filters
              </button>
              <button className="flex items-center gap-8 bg-[#f8fafc] text-sm font-bold text-[#475569] px-5 py-2.5 rounded-full hover:bg-gray-100 transition-colors border border-gray-100">
                Sort by: Featured <FiChevronDown />
              </button>
            </div>
        </div>
      </div>

      <div className="max-w-[1500px] mx-auto flex px-4 sm:px-6 gap-8">
        
        {/* Left Sidebar (Dynamic) - App Style */}
        <aside className="w-[280px] flex-shrink-0 hidden lg:block">
          
          <div className="bg-white rounded-[24px] shadow-[0_4px_20px_rgba(0,0,0,0.02)] border border-transparent p-6 mb-6">
             <h3 className="font-extrabold text-[15px] tracking-tight text-[#1e293b] mb-5">Price Range</h3>
             <div className="h-16 w-full bg-[#f8fafc] rounded-xl flex items-center justify-center border border-gray-100 mb-4 text-[#ff6a00] font-black text-xs opacity-50">
               [ visual chart area ]
             </div>
             <div className="flex justify-between items-center text-xs font-bold text-[#64748b]">
               <span className="bg-[#1e293b] text-white px-3 py-1 rounded-full">$20</span>
               <span className="bg-[#1e293b] text-white px-3 py-1 rounded-full">$1130</span>
             </div>
          </div>

          {/* Dynamic Brands Block */}
          <div className="bg-white rounded-[24px] shadow-[0_4px_20px_rgba(0,0,0,0.02)] border border-transparent p-6 mb-6">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-extrabold text-[15px] tracking-tight text-[#1e293b]">Brand</h3>
              <span className="text-[#94a3b8] text-[11px] font-bold cursor-pointer hover:text-[#ff6a00]">Reset</span>
            </div>
            
            <div className="space-y-4">
               {dynamicSideOptions.brands.map((brandName, idx) => (
                 <label key={brandName} className="flex items-center justify-between cursor-pointer group">
                    <span className="text-[13px] font-bold text-[#475569] group-hover:text-[#ff6a00] transition-colors">{brandName}</span>
                    {/* Fake Toggle Switch matching Dribbble */}
                    <div className={`w-[36px] h-[20px] rounded-full relative transition-colors ${idx % 3 !== 0 ? 'bg-[#ff6a00]' : 'bg-[#e2e8f0]'}`}>
                       <div className={`w-[16px] h-[16px] bg-white rounded-full absolute top-[2px] transition-all shadow-sm ${idx % 3 !== 0 ? 'right-[2px]' : 'left-[2px]'}`}></div>
                    </div>
                 </label>
               ))}
            </div>
             <button className="text-[#ff6a00] text-[12px] font-bold mt-5 hover:underline text-left w-full">More Brand</button>
          </div>

          {/* Dynamic Extra Filters */}
          {dynamicSideOptions.extraFilters.map((filterBlock, idx) => (
             <div key={idx} className="bg-white rounded-[24px] shadow-[0_4px_20px_rgba(0,0,0,0.02)] border border-transparent p-6 mb-6">
                <h3 className="font-extrabold text-[15px] tracking-tight text-[#1e293b] mb-5">{filterBlock.title}</h3>
                <div className="space-y-4">
                  {filterBlock.options.map((opt, i) => (
                    <label key={opt} className="flex items-center justify-between cursor-pointer group">
                       <span className="text-[13px] font-bold text-[#475569] group-hover:text-[#1e293b] transition-colors">{opt}</span>
                       <div className={`w-[36px] h-[20px] rounded-full relative transition-colors ${i === 0 ? 'bg-[#ff6a00]' : 'bg-[#e2e8f0]'}`}>
                          <div className={`w-[16px] h-[16px] bg-white rounded-full absolute top-[2px] transition-all shadow-sm ${i === 0 ? 'right-[2px]' : 'left-[2px]'}`}></div>
                       </div>
                    </label>
                  ))}
                </div>
             </div>
          ))}

           {/* Delivery Options like Dribbble */}
           <div className="bg-white rounded-[24px] shadow-[0_4px_20px_rgba(0,0,0,0.02)] border border-transparent p-6">
            <h3 className="font-extrabold text-[15px] tracking-tight text-[#1e293b] mb-4">Delivery Options</h3>
            <div className="flex bg-[#f1f5f9] p-1 rounded-full w-full">
               <button className="flex-1 bg-[#ff6a00] text-white text-[12px] font-bold py-2 rounded-full shadow-sm">Standard</button>
               <button className="flex-1 text-[#475569] text-[12px] font-bold py-2 rounded-full hover:bg-white hover:shadow-sm transition-all">Pick Up</button>
            </div>
          </div>

        </aside>

        {/* Product Grid Area */}
        <main className="flex-1 min-h-[600px]">
          {loading ? (
             <div className="opacity-60"><SkeletonGrid count={8} /></div>
          ) : products.length === 0 ? (
            <div className="py-20 flex flex-col items-center justify-center text-center bg-white rounded-[32px] h-full shadow-[0_4px_20px_rgba(0,0,0,0.02)]">
               <img src="https://placehold.co/200x200/fff/ccc?text=Oops" alt="No results" className="mb-6 rounded-full w-40 h-40 object-cover opacity-50" />
               <h3 className="text-xl font-extrabold text-[#1e293b] mb-2">We couldn't find any matches!</h3>
               <p className="text-sm font-medium text-[#94a3b8]">Please check the spelling or try searching for something else</p>
            </div>
          ) : (
             <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-4 gap-6">
               {products.map(product => (
                  <ProductCard key={product._id} product={product} />
               ))}
             </div>
          )}
        </main>
      </div>
    </div>
  );
}
