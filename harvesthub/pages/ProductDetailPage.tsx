



import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { products, farmers } from '../data';
import { Product } from '../types';
import { useAppContext } from '../context/AppContext';
import { generateRecipeStream } from '../services/geminiService';
import { PlusIcon, MinusIcon } from '../components/icons';
import BackToHomeButton from '../components/BackToHomeButton';

const ProductDetailPage: React.FC = () => {
  const { productId } = useParams<{ productId: string }>();
  const { addToCart, buyNow, formatPrice } = useAppContext();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | undefined>(undefined);
  const [quantity, setQuantity] = useState(1);
  const [recipe, setRecipe] = useState('');
  const [isLoadingRecipe, setIsLoadingRecipe] = useState(false);

  // State and ref for zoom functionality
  const [isZoomVisible, setIsZoomVisible] = useState(false);
  const [zoomPosition, setZoomPosition] = useState({ x: 0, y: 0 });
  const imageContainerRef = useRef<HTMLDivElement>(null);
  const ZOOM_LEVEL = 2.5;


  useEffect(() => {
    const foundProduct = products.find(p => p.id === productId);
    setProduct(foundProduct);
  }, [productId]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!imageContainerRef.current) return;
    const rect = imageContainerRef.current.getBoundingClientRect();
    // Calculate cursor position relative to the image container
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Calculate position as a percentage for background-position
    const xPercent = (x / rect.width) * 100;
    const yPercent = (y / rect.height) * 100;

    setZoomPosition({ x: xPercent, y: yPercent });
  };

  const handleGetRecipe = async () => {
    if (!product) return;
    setIsLoadingRecipe(true);
    setRecipe('');
    try {
        const stream = generateRecipeStream(product.name);
        for await (const chunk of stream) {
            setRecipe(prev => prev + chunk);
        }
    } catch (error) {
        console.error("Failed to stream recipe", error);
        setRecipe("Sorry, an error occurred while generating the recipe.");
    } finally {
        setIsLoadingRecipe(false);
    }
  };
  
  const handleBuyNow = () => {
    if (!product) return;
    buyNow(product, quantity);
    navigate('/cart');
  };


  if (!product) {
    return <div className="text-center py-20">Product not found.</div>;
  }
  
  const farmer = farmers.find(f => f.id === product.farmerId);

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <BackToHomeButton />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
        {/* Product Image with Zoom */}
        <div className="relative">
          <div
            ref={imageContainerRef}
            onMouseEnter={() => setIsZoomVisible(true)}
            onMouseLeave={() => setIsZoomVisible(false)}
            onMouseMove={handleMouseMove}
            className="rounded-3xl shadow-2xl overflow-hidden cursor-zoom-in"
          >
            <img src={product.imageUrl} alt={product.name} className="w-full h-auto object-cover block" />
          </div>

          {/* Zoomed Image Pane */}
          <div
            className={`hidden lg:block absolute top-0 left-[105%] w-full h-full bg-no-repeat pointer-events-none transition-opacity duration-300 rounded-3xl shadow-2xl border ${isZoomVisible ? 'opacity-100' : 'opacity-0'}`}
            style={{
              backgroundImage: `url(${product.imageUrl})`,
              backgroundSize: `${ZOOM_LEVEL * 100}%`,
              backgroundPosition: `${zoomPosition.x}% ${zoomPosition.y}%`,
            }}
          />
        </div>

        {/* Product Details */}
        <div className="space-y-6">
          <span className="text-primary font-semibold">{product.category}</span>
          <h1 className="text-4xl lg:text-5xl font-extrabold text-gray-800">{product.name}</h1>
          <p className="text-gray-600 text-lg">{product.description}</p>
          <p className="text-4xl font-bold text-primary">
            {formatPrice(product.price)}
            <span className="text-xl font-normal text-gray-500"> / {product.unit}</span>
          </p>

          {farmer && (
             <div className="bg-light-green p-4 rounded-2xl flex items-center space-x-4">
                <img src={farmer.avatarUrl} alt={farmer.name} className="w-16 h-16 rounded-full"/>
                <div>
                    <p className="text-sm text-gray-500">Sold by</p>
                    <p className="text-lg font-semibold text-gray-800">{farmer.farmName}</p>
                    <p className="text-gray-600">{farmer.location}</p>
                </div>
             </div>
          )}

          {/* Add to Cart Controls */}
          <div className="flex items-center gap-4 mb-4">
            <div className="flex items-center border border-gray-300 rounded-full p-2">
              <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="p-2 rounded-full hover:bg-gray-100"><MinusIcon className="w-6 h-6" /></button>
              <span className="px-6 text-xl font-semibold">{quantity}</span>
              <button onClick={() => setQuantity(quantity + 1)} className="p-2 rounded-full hover:bg-gray-100"><PlusIcon className="w-6 h-6" /></button>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row items-stretch gap-4">
            <button
              onClick={() => addToCart(product, quantity)}
              className="flex-grow bg-primary text-white font-bold text-lg px-8 py-3 rounded-full hover:bg-primary-dark transition-transform transform hover:scale-105 duration-300 shadow-lg"
            >
              Add to Cart
            </button>
             <button
              onClick={handleBuyNow}
              className="flex-grow bg-secondary text-white font-bold text-lg px-8 py-3 rounded-full hover:bg-orange-600 transition-transform transform hover:scale-105 duration-300 shadow-lg"
            >
              Buy Now
            </button>
          </div>
        </div>
      </div>

       {/* Recipe Section */}
       <div className="mt-20 pt-12 border-t">
          <h2 className="text-3xl font-bold text-center text-gray-800 mb-4">Need a Recipe Idea?</h2>
          <div className="text-center mb-8">
            <button
                onClick={handleGetRecipe}
                disabled={isLoadingRecipe}
                className="bg-secondary text-white font-bold text-lg px-8 py-3 rounded-full hover:bg-orange-600 transition-transform transform hover:scale-105 duration-300 shadow-lg disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
                {isLoadingRecipe ? 'Generating...' : `Generate a ${product.name} Recipe`}
            </button>
          </div>

          {(isLoadingRecipe || recipe) && (
              <div className="max-w-3xl mx-auto bg-white p-8 rounded-2xl shadow-lg prose lg:prose-xl">
                  {recipe ? <div dangerouslySetInnerHTML={{ __html: recipe.replace(/\n/g, '<br />') }} /> : <div className="animate-pulse space-y-4">
                    <div className="h-8 bg-gray-200 rounded w-3/4"></div>
                    <div className="h-4 bg-gray-200 rounded w-full"></div>
                    <div className="h-4 bg-gray-200 rounded w-5/6"></div>
                    <div className="h-4 bg-gray-200 rounded w-full"></div>
                  </div>}
              </div>
          )}
        </div>
    </div>
  );
};

export default ProductDetailPage;