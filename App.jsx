import React, { useState, useRef, useEffect } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import { TransformWrapper, TransformComponent } from 'react-zoom-pan-pinch';
import emailjs from '@emailjs/browser';
import { Helmet, HelmetProvider } from 'react-helmet-async';
import { initializeApp  } from 'firebase/app';
import {db,auth} from './firebase'
import { getFirestore, collection, onSnapshot, addDoc, doc, updateDoc, deleteDoc, setDoc,writeBatch, increment } from 'firebase/firestore'; 
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'firebase/auth';
import { ShoppingCart, X, Menu, MapPin, Truck, Plus, Minus, CheckCircle, MessageCircle, Send, Store, Sparkles, Search, ArrowRight, ShieldCheck, RefreshCw, Box, Droplets, Mail, Phone, User, Users, Star, CreditCard, Heart, LogIn, UploadCloud, Trash2, Tag, Palette, List, Image as ImageIcon, Package, Eye, LayoutDashboard, AlertTriangle, DollarSign, Activity, Pencil, Settings, MessageSquare, Ticket,ZoomIn } from 'lucide-react';


const INITIAL_PRODUCTS = [
  { 
    id: 1, name: 'Vintage Denim Jacket', category: "Men's", price: 120.00, originalPrice: 150.00, stock: 15,
    image: 'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&q=80&w=800', 
    gallery: [
      'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1495105787522-5334e3ffa0ef?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&q=80&w=800'
    ],
    description: 'A timeless classic. This vintage denim jacket is crafted from premium cotton and features a relaxed fit perfect for layering. Anti-peel and crack surface guarantee.', 
    sizes: ['S', 'M', 'L', 'XL'], colors: [{name: 'Blue', hex: '#3b82f6'}, {name: 'Black', hex: '#1f2937'}],
    details: { material: '100% Premium Cotton Denim', care: 'Machine wash cold, tumble dry low', warranty: 'Full replacement for fabric defects' }
  },
  { 
    id: 2, name: 'Textured Urban Polo', category: "Men's", price: 45.00, originalPrice: 60.00, stock: 40,
    image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&q=80&w=800', 
    gallery: [
      'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1581655353564-df123a1eb820?auto=format&fit=crop&q=80&w=800'
    ],
    description: 'Your everyday essential. Made from 100% organic cotton, offering ultimate comfort and breathability.', 
    sizes: ['XS', 'S', 'M', 'L', 'XL'], colors: [{name: 'White', hex: '#ffffff'}, {name: 'Gray', hex: '#9ca3af'}],
    details: { material: '100% Organic Cotton', care: 'Hand wash cold, air dry', warranty: '30-day wear guarantee' }
  },
  { 
    id: 3, name: 'Vegan Leather Leggings', category: "Women's", price: 75.00, originalPrice: 95.00, stock: 4,
    image: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&q=80&w=800', 
    gallery: [
      'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1506629082955-511b1aa562c8?auto=format&fit=crop&q=80&w=800'
    ],
    description: 'Soft-touch synthetic leather with high-stretch recovery to provide a sleek, polished look and all-day comfort.', 
    sizes: ['28', '30', '32', '34'], colors: [{name: 'Black', hex: '#000000'}, {name: 'Navy', hex: '#1e3a8a'}],
    details: { material: 'Premium four-way stretch polyurethane', care: 'Wipe clean with damp cloth', warranty: 'Anti-peel and crack surface guarantee' }
  },
  { 
    id: 4, name: 'Riviera Collar Blouse', category: "Women's", price: 45.00, originalPrice: 60.00, stock: 30,
    image: 'https://images.unsplash.com/photo-1596755094514-f87e32f85e2c?auto=format&fit=crop&q=80&w=800', 
    gallery: [
      'https://images.unsplash.com/photo-1596755094514-f87e32f85e2c?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1618517351616-38fb9c52ce30?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1598032895397-b9472444bf93?auto=format&fit=crop&q=80&w=800'
    ],
    description: 'Lightweight linen blend with a vintage-inspired open collar perfect for warm weather and coastal vacations.', 
    sizes: ['S', 'M', 'L'], colors: [{name: 'Camel', hex: '#d97706'}, {name: 'Cream', hex: '#fef3c7'}],
    details: { material: 'Italian linen and silk blend', care: 'Dry clean for best results', warranty: 'Full replacement for fabric defects' }
  },
  { 
    id: 5, name: 'Heavyweight Knit Hoodie', category: "Men's", price: 85.00, originalPrice: 110.00, stock: 10,
    image: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&q=80&w=800', 
    gallery: [
      'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1578587018452-892bacefd3f2?auto=format&fit=crop&q=80&w=800'
    ],
    description: 'The ultimate comfort piece for lazy weekends or crisp evenings. Crafted with an ultra-soft brushed interior.', 
    sizes: ['S', 'M', 'L', 'XL'], colors: [{name: 'Cream', hex: '#fef3c7'}, {name: 'Charcoal', hex: '#374151'}],
    details: { material: 'Heavyweight 500gsm Cotton', care: 'Machine wash cold inside out', warranty: 'Lifetime stitching guarantee' }
  },
  { 
    id: 6, name: 'Minimalist Chelsea Boots', category: "Women's", price: 110.00, originalPrice: 140.00, stock: 2,
    image: 'https://images.unsplash.com/photo-1608667508764-33cf0726b13a?auto=format&fit=crop&q=80&w=800', 
    gallery: [
      'https://images.unsplash.com/photo-1608667508764-33cf0726b13a?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1638247025967-b4e38f787b76?auto=format&fit=crop&q=80&w=800'
    ],
    description: 'Step out in style. Genuine leather boots with a comfortable block heel, perfect for day-to-night wear.', 
    sizes: ['38', '39', '40', '41', '42'], colors: [{name: 'Black', hex: '#000000'}, {name: 'Brown', hex: '#78350f'}],
    details: { material: '100% Genuine Leather', care: 'Use leather conditioner monthly', warranty: '1-year sole separation guarantee' }
  },
];

const INITIAL_ORDERS = [
  { id: 'ORD-8492', date: 'Mar 21, 2026', customerName: 'John Doe', phone: '+263771234567', city: 'Harare', deliveryMethod: 'delivery', address: '123 Samora Machel Ave', collectionPoint: '', paymentMethod: 'paynow', total: 120.00, status: 'Processing', items: [{name: 'Vintage Denim Jacket', quantity: 1, price: 120.00, size: 'M', color: 'Blue'}] },
  { id: 'ORD-3721', date: 'Mar 20, 2026', customerName: 'Jane Smith', phone: '+263712345678', city: 'Bulawayo', deliveryMethod: 'collection', address: '', collectionPoint: 'Bulawayo Centre, Main Mall', paymentMethod: 'whatsapp', total: 45.00, status: 'Completed', items: [{name: 'Textured Urban Polo', quantity: 1, price: 45.00, size: 'S', color: 'White'}] }
];

const INITIAL_REVIEWS = {
  1: [
    { id: 101, author: "Sarah M.", rating: 5, date: "Mar 15, 2026", text: "Absolutely love this piece! The quality is amazing and it fits perfectly to the described size." },
    { id: 102, author: "James T.", rating: 4, date: "Mar 10, 2026", text: "Great material and very stylish. Shipping was fast too. Only giving 4 stars because the color is slightly darker than the picture." }
  ],
  5: [
    { id: 103, author: "Mike R.", rating: 5, date: "Mar 12, 2026", text: "Perfect fit. Will buy again in other colors. Extremely comfortable for winter." }
  ]
};

const INITIAL_PROMOS = [
  { code: 'WELCOME10', type: 'percentage', value: 10, active: true },
  { code: 'WINTER20', type: 'percentage', value: 20, active: true }
];
const HERO_COLLECTIONS = [
  { n: 'Arctic', img: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&q=80&w=2000' },
  { n: 'Essentials', img: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&q=80&w=2000' },
  { n: 'Knitwear', img: 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&q=80&w=2000' },
  { n: 'Denim', img: 'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&q=80&w=2000' }
];

export default function App() {
  // Global View State
  const [currentPage, setCurrentPage] = useState('home'); 
  const [isScrolled, setIsScrolled] = useState(false);
  const [currentHeroIndex, setCurrentHeroIndex] = useState(0); 
  
  // Store Settings (Now syncing with Firestore)
  const [storeSettings, setStoreSettings] = useState({
    marqueeText: "Exclusive local delivery to Harare and Bulawayo only!",
    whatsappNumber: "263771234567",
    collectionPoints: {
      Harare: ['Avondale Shopping Centre', "Sam Levy's Village, Borrowdale", 'Eastgate Mall'],
      Bulawayo: ['Bulawayo Centre, Main Mall', 'Bradfield Shopping Centre', 'ZITF Grounds']
    }
  });

  // Core Data
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [customReviews, setCustomReviews] = useState(INITIAL_REVIEWS);
  const [promoCodes, setPromoCodes] = useState([]); // Start empty, fill from Firestore

  // Auth State
  const [currentUser, setCurrentUser] = useState(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login'); 
  const [authFormData, setAuthFormData] = useState({ name: '', email: '', password: '' });
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  // Admin State
  const [adminView, setAdminView] = useState('dashboard'); 
  const [orderFilter, setOrderFilter] = useState('all'); 
  const [deliveryFilter, setDeliveryFilter] = useState('all');
  const [inventoryFilter, setInventoryFilter] = useState('All'); 
  const [selectedAdminOrder, setSelectedAdminOrder] = useState(null);
  const [editingProductId, setEditingProductId] = useState(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  
  const [newSizeInput, setNewSizeInput] = useState('');
  const [newColorName, setNewColorName] = useState('');
  const [newColorHex, setNewColorHex] = useState('#000000');
  const [newProduct, setNewProduct] = useState({
    name: '', category: "Women's", description: '', price: '', originalPrice: '', stock: '',
    sizes: [], colors: [], gallery: [],
    details: { material: '', care: '', warranty: '' }
  });
  const [newHararePoint, setNewHararePoint] = useState('');
  const [newBulawayoPoint, setNewBulawayoPoint] = useState('');
  const [newPromoCode, setNewPromoCode] = useState('');
  const [newPromoValue, setNewPromoValue] = useState('');
  
  // Cart & Checkout State
  const [cart, setCart] = useState(() => {
    try {
      const savedCart = localStorage.getItem('bellas_cart');
      return savedCart ? JSON.parse(savedCart) : [];
    } catch (error) {
      console.error("Failed to load cart from storage", error);
      return [];
    }
  });
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState(0); 
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [promoError, setPromoError] = useState('');
  const [formData, setFormData] = useState({ 
    name: '', phone: '', address: '', city: 'Harare', 
    deliveryMethod: 'delivery', collectionPoint: '', paymentMethod: 'whatsapp' 
  });

  // Client View State
  const [activeFilter, setActiveFilter] = useState('All collections');
  const [sortOption, setSortOption] = useState('newest'); 
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [wishlist, setWishlist] = useState([]);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState(null);
  const [reviewForm, setReviewForm] = useState({ text: '', rating: 5 });
  const [visibleCount, setVisibleCount] = useState(6); 
  const loadMoreRef = useRef(null); // NEW: The invisible trigger element
  // Chat State
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState([
    { sender: 'bot', text: 'Hi there! Welcome to Bella\'s Online Closet. How can I help you today?' }
  ]);
  const [chatInput, setChatInput] = useState('');
  const chatEndRef = useRef(null);

  // ==========================================
  // FIRESTORE REAL-TIME LISTENERS
  // ==========================================
  
  useEffect(() => {
    const productsRef = collection(db, 'products');
    const unsubscribe = onSnapshot(productsRef, (snapshot) => {
      const liveProducts = snapshot.docs.map(doc => ({ firebaseId: doc.id, ...doc.data() }));
      setProducts(liveProducts);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const ordersRef = collection(db, 'orders');
    const unsubscribe = onSnapshot(ordersRef, (snapshot) => {
      const liveOrders = snapshot.docs.map(doc => ({ firebaseId: doc.id, ...doc.data() }));
      setOrders(liveOrders.reverse()); 
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setCurrentUser({ name: user.displayName || user.email.split('@')[0], email: user.email, uid: user.uid });
      } else {
        setCurrentUser(null);
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const settingsRef = doc(db, 'settings', 'store');
    const unsubscribe = onSnapshot(settingsRef, (docSnap) => {
      if (docSnap.exists()) {
        setStoreSettings(docSnap.data());
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const promosRef = collection(db, 'promos');
    const unsubscribe = onSnapshot(promosRef, (snapshot) => {
      const livePromos = snapshot.docs.map(doc => ({ code: doc.id, ...doc.data() }));
      setPromoCodes(livePromos);
    });
    return () => unsubscribe();
  }, []);

  // ==========================================
  // EFFECTS
  // ==========================================
  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages, isChatOpen]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [selectedProduct, currentPage, adminView]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (currentPage !== 'home') return;
    
    const interval = setInterval(() => {
      setCurrentHeroIndex((prev) => (prev + 1) % HERO_COLLECTIONS.length);
    }, 5000); // Changes image every 5 seconds
    
    return () => clearInterval(interval);
  }, [currentPage]);

  useEffect(() => {
    try {
      localStorage.setItem('bellas_cart', JSON.stringify(cart));
    } catch (error) {
      console.error("Failed to save cart to storage", error);
    }
  }, [cart]);

  // Reset pagination when changing filters
  useEffect(() => {
    setVisibleCount(6);
  }, [activeFilter, sortOption]);

  // Infinite Scroll Observer
  useEffect(() => {
    if (currentPage !== 'home') return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          // Add a tiny delay to make the loading feel natural
          setTimeout(() => {
            setVisibleCount((prev) => prev + 6);
          }, 400); 
        }
      },
      { threshold: 0.1 } // Triggers when 10% of the target is visible
    );

    if (loadMoreRef.current) {
      observer.observe(loadMoreRef.current);
    }

    return () => observer.disconnect();
  }, [currentPage, filteredClientProducts.length]);

  // DERIVED STATE
  const isTransparentHeader = !isScrolled && !selectedProduct && !isSearchOpen && !isWishlistOpen && checkoutStep === 0 && currentPage !== 'admin' && currentPage !== 'profile';

  const validOrders = orders.filter(o => o.status !== 'Cancelled');
  const totalRevenue = validOrders.reduce((sum, o) => sum + o.total, 0);
  const pendingOrdersCount = orders.filter(o => o.status === 'Pending').length;
  const processingOrdersCount = orders.filter(o => o.status === 'Processing').length;
  const activeOrdersCount = pendingOrdersCount + processingOrdersCount;
  
  const lowStockProducts = products.filter(p => p.stock <= 5);
  const lowStockCount = lowStockProducts.length;

  const totalItemsSold = validOrders.reduce((sum, o) => sum + (o.items ? o.items.reduce((itemSum, item) => itemSum + item.quantity, 0) : 0), 0);
  const uniqueCustomers = new Set(orders.map(o => o.customerName)).size;

  const allReviewsList = [];
  products.forEach(p => {
    const targetId = p.id || p.firebaseId; 
    const pReviews = (customReviews[targetId] || []).map(r => ({ ...r, productId: targetId, productName: p.name, productImage: p.image }));
    allReviewsList.push(...pReviews);
  });
  allReviewsList.sort((a, b) => b.id - a.id);

  const globalAvgRating = allReviewsList.length > 0 ? allReviewsList.reduce((sum, r) => sum + r.rating, 0) / allReviewsList.length : 4.9; 
  const satisfactionPercentage = Math.min(100, Math.round((globalAvgRating / 5) * 100));

  const safeCart = Array.isArray(cart) ? cart : [];
  const subtotal = safeCart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const discountAmount = appliedPromo ? (subtotal * (appliedPromo.value / 100)) : 0;
  const finalCartTotal = subtotal - discountAmount;
  const cartItemCount = safeCart.reduce((sum, item) => sum + item.quantity, 0);
  const filteredClientProducts = products.filter(product => {
    if (activeFilter === 'All collections') return true;
    return product.category === activeFilter;
  }).sort((a, b) => {
    if (sortOption === 'price-low') return a.price - b.price;
    if (sortOption === 'price-high') return b.price - a.price;
    if (sortOption === 'name-a-z') return a.name.localeCompare(b.name);
    return (b.firebaseId || b.id) > (a.firebaseId || a.id) ? 1 : -1;
  });

  const searchResults = products.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    p.category.toLowerCase().includes(searchQuery.toLowerCase()) || 
    (p.description && p.description.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const isInWishlist = (productId) => wishlist.some(item => (item.id || item.firebaseId) === productId);
  const marqueeTextDisplay = `${storeSettings.marqueeText} • `.repeat(4);

  const dynamicAboutStats = [
    { title: `${1540 + totalItemsSold}+`, sub: 'Pieces worn daily', icon: <ShoppingCart size={24} />, img: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&q=80&w=600' },
    { title: `${satisfactionPercentage}%`, sub: 'Customer Satisfaction', icon: <User size={24} />, img: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&q=80&w=600' },
    { title: `${products.length}+`, sub: 'Essential Styles', icon: <Box size={24} />, img: 'https://images.unsplash.com/photo-1550614000-4b95dd2cbcc0?auto=format&fit=crop&q=80&w=600' },
    { title: `${5000 + uniqueCustomers}+`, sub: 'Community worldwide', icon: <Users size={24} />, img: 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&q=80&w=600' }
  ];

  // GLOBAL NAVIGATION HANDLERS
  const navigateTo = (page) => {
    setCurrentPage(page);
    setCheckoutStep(0);
    setSelectedProduct(null);
    setIsCartOpen(false);
    setIsSearchOpen(false);
    setIsWishlistOpen(false);
    setIsUserMenuOpen(false);
  };

  const scrollToShop = () => {
    navigateTo('home');
    setTimeout(() => {
      document.getElementById('shop-section')?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    try {
      if (authMode === 'signup') {
        await createUserWithEmailAndPassword(auth, authFormData.email, authFormData.password);
        toast("Account created successfully!");
      } else {
        await signInWithEmailAndPassword(auth, authFormData.email, authFormData.password);
      }
      setIsAuthModalOpen(false);
      setAuthFormData({ name: '', email: '', password: '' });
    } catch (error) {
      toast("Authentication Error: " + error.message);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setIsUserMenuOpen(false);
      setWishlist([]); 
      if (currentPage === 'admin' || currentPage === 'profile') navigateTo('home');
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  // ADMIN HANDLERS
  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      await setDoc(doc(db, 'settings', 'store'), storeSettings);
      toast("Store settings saved to cloud successfully!");
    } catch (err) {
      toast("Error saving settings: " + err.message);
    }
  };

  const handleAddCollectionPoint = (city, point, setInput) => {
    if(!point.trim()) return;
    setStoreSettings(prev => ({
        ...prev,
        collectionPoints: { ...prev.collectionPoints, [city]: [...prev.collectionPoints[city], point.trim()] }
    }));
    setInput('');
  };

  const handleRemoveCollectionPoint = (city, pointToRemove) => {
    setStoreSettings(prev => ({
        ...prev,
        collectionPoints: { ...prev.collectionPoints, [city]: prev.collectionPoints[city].filter(p => p !== pointToRemove) }
    }));
  };

  const handleEditProduct = (product) => {
    setNewProduct({ ...product });
    setEditingProductId(product.firebaseId || product.id);
    setAdminView('add');
  };

  const handleDeleteProduct = async (firebaseId) => {
    if (window.confirm("Are you sure you want to permanently delete this product?")) {
      try {
        const productRef = doc(db, 'products', firebaseId);
        await deleteDoc(productRef);
        toast("✅ Product successfully deleted!");
      } catch (err) {
        console.error(err);
        toast("❌ Error deleting product: " + err.message);
      }
    }
  };

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    setIsUploadingImage(true);
    
    // Paste your ImgBB API key inside these quotes:
    const IMGBB_API_KEY = import.meta.env.VITE_IMGBB_API_KEY;

    try {
      const uploadPromises = files.map(async (file) => {
        const formData = new FormData();
        formData.append('image', file);

        const response = await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`, {
          method: 'POST',
          body: formData
        });
        
        const data = await response.json();
        
        if (data.success) {
          return data.data.url; // This is the permanent public link!
        } else {
          throw new Error(data.error?.message || 'Upload failed');
        }
      });

      const uploadedUrls = await Promise.all(uploadPromises);
      setNewProduct(prev => ({ ...prev, gallery: [...prev.gallery, ...uploadedUrls] }));
    } catch (error) {
      toast("Error uploading to ImgBB: " + error.message);
    } finally {
      setIsUploadingImage(false);
    }
  };

  const removeImage = (index) => setNewProduct(prev => ({ ...prev, gallery: prev.gallery.filter((_, i) => i !== index) }));

  const handleAddSize = (e) => {
    e.preventDefault();
    if (newSizeInput.trim() && !newProduct.sizes.includes(newSizeInput.trim().toUpperCase())) {
      setNewProduct(prev => ({ ...prev, sizes: [...prev.sizes, newSizeInput.trim().toUpperCase()] }));
      setNewSizeInput('');
    }
  };

  const removeSize = (sizeToRemove) => setNewProduct(prev => ({ ...prev, sizes: prev.sizes.filter(s => s !== sizeToRemove) }));

  const handleAddColor = (e) => {
    e.preventDefault();
    if (newColorName.trim()) {
      setNewProduct(prev => ({ ...prev, colors: [...prev.colors, { name: newColorName.trim(), hex: newColorHex }] }));
      setNewColorName('');
    }
  };

  const removeColor = (colorName) => setNewProduct(prev => ({ ...prev, colors: prev.colors.filter(c => c.name !== colorName) }));

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    if (newProduct.gallery.length === 0) return toast("Please upload at least one image.");
    if (newProduct.sizes.length === 0) return toast("Please add at least one size variant.");
    if (newProduct.colors.length === 0) return toast("Please add at least one color variant.");

    const productData = {
      name: newProduct.name,
      category: newProduct.category,
      price: parseFloat(newProduct.price),
      originalPrice: parseFloat(newProduct.originalPrice) || parseFloat(newProduct.price),
      stock: parseInt(newProduct.stock, 10),
      image: newProduct.gallery[0], 
      gallery: newProduct.gallery,
      description: newProduct.description,
      sizes: newProduct.sizes,
      colors: newProduct.colors,
      details: newProduct.details
    };

    try {
      if (editingProductId) {
        const productRef = doc(db, 'products', editingProductId);
        await updateDoc(productRef, productData);
        toast("Product updated successfully!");
      } else {
        await addDoc(collection(db, 'products'), productData);
        toast("Product added successfully!");
      }
      
      setNewProduct({
        name: '', category: "Women's", description: '', price: '', originalPrice: '', stock: '',
        sizes: [], colors: [], gallery: [],
        details: { material: '', care: '', warranty: '' }
      });
      setEditingProductId(null);
      setAdminView('list');
    } catch(err) {
      toast("Error saving product: " + err.message);
    }
  };

  const updateOrderStatus = async (firebaseId, newStatus) => {
    try {
      const orderDoc = doc(db, 'orders', firebaseId);
      await updateDoc(orderDoc, { status: newStatus });
    } catch(err) {
      console.error("Error updating status", err);
    }
  };

  const handleDeleteReview = (productId, reviewId) => {
    if(window.confirm("Are you sure you want to delete this review?")) {
      setCustomReviews(prev => ({ ...prev, [productId]: prev[productId].filter(r => r.id !== reviewId) }));
    }
  };

  const handleAddPromo = async (e) => {
    e.preventDefault();
    if(!newPromoCode.trim() || !newPromoValue) return;
    const code = newPromoCode.trim().toUpperCase();
    try {
      await setDoc(doc(db, 'promos', code), {
        type: 'percentage',
        value: parseInt(newPromoValue, 10),
        active: true
      });
      setNewPromoCode('');
      setNewPromoValue('');
    } catch (err) {
      toast("Error adding promo: " + err.message);
    }
  };

  const togglePromoStatus = async (code, currentStatus) => {
    try {
      await updateDoc(doc(db, 'promos', code), { active: !currentStatus });
    } catch (err) { 
      console.error("Error toggling promo status:", err); 
    }
  };

  const handleDeletePromo = async (code) => {
    if(window.confirm("Are you sure you want to delete this promo code?")) {
      try {
        await deleteDoc(doc(db, 'promos', code));
        if (appliedPromo && appliedPromo.code === code) setAppliedPromo(null);
      } catch (err) { 
        console.error("Error deleting promo:", err); 
      }
    }
  };

  // CLIENT HANDLERS
  const toggleWishlistAction = (e, product) => {
    if (e) e.stopPropagation();
    if (!currentUser) return setIsAuthModalOpen(true);
    setWishlist(prev => {
      const targetId = product.firebaseId || product.id;
      if (prev.some(item => (item.firebaseId || item.id) === targetId)) {
        return prev.filter(item => (item.firebaseId || item.id) !== targetId);
      }
      return [...prev, product];
    });
  };

  const handleAddToCart = () => {
    if (!selectedSize || !selectedColor) {
      toast.error("Please select a size and color");
      return;
    }
    const targetId = selectedProduct.firebaseId || selectedProduct.id;
    const cartItemId = `${targetId}-${selectedSize}-${selectedColor.name}`;
    setCart((prev) => {
      const existing = prev.find((item) => item.cartItemId === cartItemId);
      if (existing) {
        return prev.map((item) => item.cartItemId === cartItemId ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { ...selectedProduct, cartItemId, selectedSize, selectedColor, quantity: 1 }];
    });
    toast.success(`${selectedProduct.name} added to cart!`); // NEW TOAST!
    setIsCartOpen(true);
  };
  const updateQuantity = (cartItemId, delta) => {
    setCart((prev) => prev.map((item) => {
      if (item.cartItemId === cartItemId) {
        const newQuantity = Math.max(0, item.quantity + delta);
        return { ...item, quantity: newQuantity };
      }
      return item;
    }).filter(item => item.quantity > 0));
  };

  const handleApplyPromo = () => {
    if(!promoInput.trim()) return;
    const promo = promoCodes.find(p => p.code === promoInput.trim().toUpperCase() && p.active);
    if (promo) {
      setAppliedPromo(promo);
      setPromoError('');
    } else {
      setPromoError('Invalid or inactive promo code');
      setAppliedPromo(null);
    }
  };

  const formatWhatsAppMessage = (orderId) => {
    let msg = `*New Order: ${orderId}* 🛍️\n\n*Customer Details:*\n`;
    msg += `Name: ${formData.name}\n`;
    msg += `Phone: ${formData.phone}\n`;
    msg += `Email: ${formData.email}\n\n`;
    
    msg += `*Order Items:*\n`;
    cart.forEach(item => {
      msg += `- ${item.quantity}x ${item.name} (${item.selectedSize}, ${item.selectedColor.name}) @ $${item.price.toFixed(2)}\n`;
    });
    
    msg += `\n*Subtotal:* $${subtotal.toFixed(2)}`;
    if (appliedPromo) msg += `\n*Discount (${appliedPromo.code}):* -$${discountAmount.toFixed(2)}`;
    msg += `\n*Final Total:* $${finalCartTotal.toFixed(2)}\n\n`;

    msg += `*Delivery Details:*\n`;
    msg += `City: ${formData.city}\n`;
    if (formData.deliveryMethod === 'delivery') {
      msg += `Method: Door Delivery\n`;
      msg += `Zone: ${formData.suburb}\n`;
      msg += `Address: ${formData.address}\n`;
    } else {
      msg += `Method: Collection\n`;
      msg += `Point: ${formData.collectionPoint}\n`;
    }
    
    msg += `\n*Payment Method:* WhatsApp (Cash/EcoCash/Innbucks)`;
    return encodeURIComponent(msg);
  };

  const handleCheckoutSubmit = async (e) => {
    e.preventDefault();
    const orderIdString = `ORD-${Math.floor(1000 + Math.random() * 9000)}`;
    const newOrder = {
      id: orderIdString,
      date: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }),
      customerName: formData.name, email: formData.email, phone: formData.phone, city: formData.city, deliveryMethod: formData.deliveryMethod,
      address: formData.deliveryMethod === 'delivery' ? `${formData.address}, ${formData.suburb}` : '', 
      collectionPoint: formData.collectionPoint, paymentMethod: formData.paymentMethod,
      total: finalCartTotal, status: 'Pending',
      items: cart.map(item => ({name: item.name, quantity: item.quantity, price: item.price, size: item.selectedSize, color: item.selectedColor.name}))
    };

    try {
      // 1. Initialize batch and save order + inventory
      const batch = writeBatch(db);
      const newOrderRef = doc(collection(db, 'orders'));
      batch.set(newOrderRef, newOrder);

      cart.forEach((item) => {
        const productRef = doc(db, 'products', item.firebaseId || item.id.toString());
        batch.update(productRef, { stock: increment(-item.quantity) });
      });

      await batch.commit();

      // 2. Format items for the email receipt
      const plainTextItems = cart.map(item => 
        `- ${item.quantity}x ${item.name} (${item.selectedSize}, ${item.selectedColor.name}) : $${(item.price * item.quantity).toFixed(2)}`
      ).join('\n');

      // 3. Send the free email via EmailJS
      emailjs.send(
        import.meta.env.VITE_EMAILJS_SERVICE_ID,
        import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
        {
          to_email: formData.email,
          customer_name: formData.name,
          order_id: orderIdString,
          delivery_method: formData.deliveryMethod === 'delivery' ? `Door Delivery (${formData.suburb})` : `Collection (${formData.collectionPoint})`,
          items_list: plainTextItems,
          total_amount: finalCartTotal.toFixed(2)
        },
        import.meta.env.VITE_EMAILJS_PUBLIC_KEY
      ).then(() => {
        console.log("Receipt sent successfully!");
      }).catch((err) => {
        console.error("Failed to send receipt:", err);
      });

      if (formData.paymentMethod === 'whatsapp') {
        const waNumber = storeSettings.whatsappNumber; 
        // Pass the generated Order ID into the formatter
        const message = formatWhatsAppMessage(orderIdString); 
        
        // Open WhatsApp
        window.open(`https://wa.me/${waNumber}?text=${message}`, '_blank');
        
        // We need to save the WA link to state just in case the pop-up is blocked!
        setFormData(prev => ({ ...prev, waLink: `https://wa.me/${waNumber}?text=${message}` }));
        
        setCheckoutStep(2); 
        setCart([]); 
        setAppliedPromo(null);
      } else if (formData.paymentMethod === 'paynow') {
        toast("Redirecting to Paynow Secure Gateway...");
        setTimeout(() => {
          setCheckoutStep(2); 
          setCart([]); 
          setAppliedPromo(null);
        }, 1500);
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to submit order.");
    }
  };

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    if (!reviewForm.text.trim() || !currentUser) return;
    const newReview = {
      id: Date.now(), author: currentUser.name, rating: reviewForm.rating,
      date: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }), text: reviewForm.text
    };
    const targetId = selectedProduct.firebaseId || selectedProduct.id;
    setCustomReviews(prev => ({ ...prev, [targetId]: [newReview, ...(prev[targetId] || [])] }));
    setReviewForm({ text: '', rating: 5 });
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    const userMsg = { sender: 'user', text: chatInput };
    setChatMessages(prev => [...prev, userMsg]);
    setChatInput('');
    setTimeout(() => {
      setChatMessages(prev => [...prev, { sender: 'bot', text: 'Thanks for reaching out! A representative will be with you shortly regarding your delivery or collection inquiry.' }]);
    }, 1000);
  };

  // ==========================================
  // RENDER COMPONENTS
  // ==========================================
  const renderNavbar = () => (
    <nav className={`px-6 h-[72px] flex justify-between items-center sticky top-0 z-40 transition-all duration-300 ${isTransparentHeader ? 'bg-transparent text-white border-transparent' : 'border-b border-gray-100/50 backdrop-blur-md bg-white/90 text-gray-900 shadow-sm'} shrink-0`}>
      <div className="flex items-center gap-4">
        {currentPage !== 'admin' && <Menu className={`sm:hidden ${isTransparentHeader ? 'text-white' : 'text-black'}`} />}
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight cursor-pointer" onClick={() => navigateTo('home')}>
          BELLA'S <span className={`font-light ${isTransparentHeader ? 'opacity-80' : 'text-gray-400'}`}>{currentPage === 'admin' ? 'ADMIN' : 'CLOSET'}</span>
        </h1>
      </div>
      
      {currentPage !== 'admin' ? (
        <>
          <div className={`hidden lg:flex gap-10 text-sm font-medium ${isTransparentHeader ? 'text-white/80' : 'text-gray-500'}`}>
            <button onClick={() => navigateTo('home')} className={`transition-colors font-bold ${currentPage === 'home' ? (isTransparentHeader ? 'text-white' : 'text-black') : (isTransparentHeader ? 'hover:text-white' : 'hover:text-black')}`}>Home</button>
            <button onClick={() => navigateTo('about')} className={`transition-colors font-bold ${currentPage === 'about' ? (isTransparentHeader ? 'text-white' : 'text-black') : (isTransparentHeader ? 'hover:text-white' : 'hover:text-black')}`}>About</button>
            <button onClick={scrollToShop} className={`hover:text-black transition-colors font-bold ${isTransparentHeader ? 'hover:text-white' : 'hover:text-black'}`}>Shop</button>
            <button onClick={() => navigateTo('contact')} className={`transition-colors font-bold ${currentPage === 'contact' ? (isTransparentHeader ? 'text-white' : 'text-black') : (isTransparentHeader ? 'hover:text-white' : 'hover:text-black')}`}>Contact</button>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            <button className={`p-2 transition-colors ${isTransparentHeader ? 'text-white hover:text-gray-200' : 'text-gray-600 hover:text-black'}`} onClick={() => setIsSearchOpen(true)}>
              <Search size={20} />
            </button>
            <button className={`p-2 transition-colors relative ${isTransparentHeader ? 'text-white hover:text-gray-200' : 'text-gray-600 hover:text-black'}`} onClick={() => setIsWishlistOpen(true)}>
              <Heart size={20} />
              {wishlist.length > 0 && <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border border-white"></span>}
            </button>

            <div className="relative">
              <button className={`p-2 transition-colors relative ${isTransparentHeader ? 'text-white hover:text-gray-200' : 'text-gray-600 hover:text-black'}`} onClick={() => currentUser ? setIsUserMenuOpen(!isUserMenuOpen) : setIsAuthModalOpen(true)}>
                <User size={20} />
                {currentUser && <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-green-500 rounded-full border border-white"></span>}
              </button>
              {isUserMenuOpen && currentUser && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden z-50 animate-fade-in text-left text-gray-900">
                  <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
                    <p className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1">Signed in as</p>
                    <p className="text-sm font-bold truncate text-black">{currentUser.name}</p>
                  </div>
                  <div className="p-2">
                    {currentUser.email === 'ctafadzwa479@gmail.com' && (
                      <>
                        <button onClick={() => navigateTo('admin')} className="w-full text-left px-3 py-2 text-sm font-bold rounded-xl bg-gray-900 text-white hover:bg-gray-800 transition flex items-center justify-between">Owner Portal <ArrowRight size={14}/></button>
                        <div className="my-1 border-b border-gray-100"></div>
                      </>
                    )}
                    <button onClick={() => { setIsUserMenuOpen(false); navigateTo('profile'); }} className="w-full text-left px-3 py-2 text-sm font-bold rounded-xl hover:bg-gray-100 transition flex items-center justify-between">My Orders <Package size={14} className="text-gray-500"/></button>
                    <button onClick={() => { setIsWishlistOpen(true); setIsUserMenuOpen(false); }} className="w-full text-left px-3 py-2 text-sm font-medium rounded-xl hover:bg-gray-100 transition">My Wishlist</button>
                  </div>
                  <div className="p-2 border-t border-gray-100"><button onClick={handleLogout} className="w-full text-left px-3 py-2 text-sm font-bold text-red-600 rounded-xl hover:bg-red-50 transition">Sign Out</button></div>
                </div>
              )}
            </div>

            <button className={`px-4 sm:px-5 py-2.5 rounded-full text-sm font-semibold flex items-center gap-2 transition shadow-sm ${isTransparentHeader ? 'bg-white text-black hover:bg-gray-100' : 'bg-black text-white hover:bg-gray-800'}`} onClick={() => setIsCartOpen(true)}>
              <ShoppingCart size={16} /> <span className="hidden sm:inline">Shop all items</span> ({cartItemCount})
            </button>
          </div>
        </>
      ) : (
        <div className="flex gap-4">
           <button onClick={() => navigateTo('home')} className="px-5 py-2.5 rounded-full text-sm font-semibold flex items-center gap-2 bg-gray-100 text-black hover:bg-gray-200 transition">
            Back to Store <ArrowRight size={16} />
          </button>
        </div>
      )}
    </nav>
  );

  const renderSearchOverlay = () => (
    <div className="fixed inset-0 z-[70] bg-white/95 backdrop-blur-md flex flex-col animate-fade-in overflow-hidden">
      <div className="px-6 py-6 sm:py-8 border-b border-gray-100 flex items-center justify-between bg-white shadow-sm shrink-0">
        <div className="flex-1 max-w-5xl mx-auto flex items-center gap-4">
          <Search size={28} className="text-gray-400 shrink-0" />
          <input autoFocus type="text" placeholder="Search for jackets, blouses, boots..." className="w-full text-xl sm:text-3xl lg:text-4xl font-bold bg-transparent outline-none placeholder-gray-300 text-black" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
        </div>
        <button onClick={() => { setIsSearchOpen(false); setSearchQuery(''); }} className="bg-gray-100 p-3 rounded-full text-gray-600 hover:bg-gray-200 hover:text-black transition ml-4 shrink-0"><X size={24} /></button>
      </div>
      <div className="flex-1 overflow-y-auto p-6 lg:p-12">
        <div className="max-w-7xl mx-auto">
          {searchQuery.trim() ? (
            searchResults.length > 0 ? (
              <div>
                <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-8">Results for "{searchQuery}"</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                  {searchResults.map(product => (
                    <div key={product.id || product.firebaseId} className="group cursor-pointer flex flex-col bg-white p-3 rounded-2xl shadow-sm hover:shadow-md transition-all border border-gray-50 relative" onClick={() => { setSelectedProduct(product); setIsSearchOpen(false); setSearchQuery(''); setActiveImageIndex(0); setSelectedSize(''); setSelectedColor(null); }}>
                      <button onClick={(e) => toggleWishlistAction(e, product)} className="absolute top-6 right-6 bg-white/90 backdrop-blur p-2 rounded-full shadow-sm z-20 hover:scale-110 transition-transform">
                        <Heart size={16} fill={isInWishlist(product.id || product.firebaseId) ? 'black' : 'none'} className={isInWishlist(product.id || product.firebaseId) ? 'text-black' : 'text-gray-400'} />
                      </button>
                      <div className="h-48 sm:h-64 w-full rounded-xl overflow-hidden mb-4 bg-[#f6f6f6]">
                        <img src={product.image} alt={product.name} className="w-full h-full object-cover object-top mix-blend-multiply group-hover:scale-105 transition-transform duration-700" />
                      </div>
                      <div className="px-2">
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">{product.category}</p>
                        <h4 className="font-bold text-gray-900 text-sm sm:text-base leading-tight pr-2 mb-1">{product.name}</h4>
                        <p className="text-gray-500 font-medium text-sm">USD ${product.price.toFixed(2)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-20 text-center animate-fade-in">
                <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mb-6"><Search size={40} className="text-gray-300" /></div>
                <h3 className="text-3xl font-bold text-gray-900 mb-3 tracking-tight">No results found</h3>
                <p className="text-gray-500 max-w-md mx-auto text-lg leading-relaxed">We couldn't find anything matching "{searchQuery}". Try exploring our collections instead.</p>
                <button onClick={() => { setIsSearchOpen(false); setSearchQuery(''); scrollToShop(); }} className="mt-8 bg-black text-white px-8 py-4 rounded-full font-bold text-sm uppercase tracking-wider hover:bg-gray-800 transition shadow-lg">Browse All Items</button>
              </div>
            )
          ) : (
            <div className="animate-fade-in">
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-6">Popular Searches</h3>
              <div className="flex flex-wrap gap-3">
                {['Denim', 'Hoodie', 'Polo', 'Boots', "Women's", "Men's"].map(term => (
                  <button key={term} onClick={() => setSearchQuery(term)} className="px-6 py-3 rounded-full bg-white shadow-sm border border-gray-100 font-bold text-sm hover:border-black hover:shadow-md transition-all">{term}</button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const renderWishlistOverlay = () => (
    <div className="fixed inset-0 z-[80] overflow-hidden">
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm transition-opacity" onClick={() => setIsWishlistOpen(false)} />
      <div className="fixed inset-y-0 right-0 max-w-full flex">
        <div className="w-screen max-w-md w-full bg-white shadow-2xl flex flex-col h-full animate-slide-in-right rounded-l-[2rem] overflow-hidden">
          <div className="px-8 py-6 border-b border-gray-100 flex items-center justify-between bg-white shrink-0">
            <h2 className="text-2xl font-bold tracking-tight">Your Wishlist <span className="text-gray-400 font-medium text-lg ml-1">({wishlist.length})</span></h2>
            <button onClick={() => setIsWishlistOpen(false)} className="bg-gray-100 p-2 rounded-full text-gray-600 hover:bg-gray-200 hover:text-black transition"><X size={20} /></button>
          </div>
          <div className="flex-1 overflow-y-auto p-8 bg-[#fcfcfc]">
            {!currentUser ? (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-6">
                <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center"><User size={40} className="text-gray-400" /></div>
                <div>
                  <h3 className="font-bold text-xl text-gray-900 mb-2">Sign in required</h3>
                  <p className="text-gray-500 font-medium">Please sign in to save and view your favorite pieces.</p>
                </div>
                <button onClick={() => { setIsWishlistOpen(false); setIsAuthModalOpen(true); }} className="bg-black text-white px-8 py-3.5 rounded-full font-bold text-sm uppercase tracking-wider hover:bg-gray-800 transition-colors shadow-lg">Sign in now</button>
              </div>
            ) : wishlist.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-gray-400 space-y-6">
                <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center"><Heart size={40} className="text-gray-300" /></div>
                <p className="font-medium text-center">Your wishlist is empty.<br/>Save your favorite items here!</p>
                <button onClick={() => { setIsWishlistOpen(false); scrollToShop(); }} className="text-black font-bold uppercase tracking-wider text-sm border-b-2 border-black pb-1 hover:text-gray-600 hover:border-gray-600 transition-colors">Explore Products</button>
              </div>
            ) : (
              <div className="space-y-6 mb-8">
                {wishlist.map((product) => (
                  <div key={product.id || product.firebaseId} className="flex gap-5 bg-white p-4 rounded-2xl shadow-sm border border-gray-50 cursor-pointer group hover:border-gray-200 transition-all" onClick={() => { setSelectedProduct(product); setIsWishlistOpen(false); }}>
                    <img src={product.image} alt={product.name} className="w-24 h-28 rounded-xl object-cover bg-[#f6f6f6] mix-blend-multiply" />
                    <div className="flex-1 flex flex-col py-1">
                      <div className="flex justify-between items-start mb-1">
                        <h4 className="font-bold text-gray-900 leading-tight pr-4 group-hover:text-gray-600 transition-colors">{product.name}</h4>
                        <button onClick={(e) => toggleWishlistAction(e, product)} className="text-gray-400 hover:text-red-500 transition-colors p-1"><Heart size={16} fill="currentColor" /></button>
                      </div>
                      <p className="text-xs text-gray-500 font-medium mb-2">{product.category}</p>
                      <p className="font-bold text-gray-900 mt-auto">${product.price.toFixed(2)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  const renderCartOverlay = () => (
    <div className="fixed inset-0 z-[80] overflow-hidden">
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm transition-opacity" onClick={() => setIsCartOpen(false)} />
      <div className="fixed inset-y-0 right-0 max-w-full flex">
        <div className="w-screen max-w-md w-full bg-white shadow-2xl flex flex-col h-full animate-slide-in-right rounded-l-[2rem] overflow-hidden">
          <div className="px-8 py-6 border-b border-gray-100 flex items-center justify-between bg-white shrink-0">
            <h2 className="text-2xl font-bold tracking-tight">{checkoutStep === 1 ? 'Checkout' : 'Your Cart'} <span className="text-gray-400 font-medium text-lg ml-1">({cartItemCount})</span></h2>
            <button onClick={() => { setIsCartOpen(false); setCheckoutStep(0); }} className="bg-gray-100 p-2 rounded-full text-gray-600 hover:bg-gray-200 hover:text-black transition"><X size={20} /></button>
          </div>
          <div className="flex-1 overflow-y-auto p-8 bg-[#fcfcfc]">
            {cart.length === 0 && checkoutStep === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-gray-400 space-y-6">
                <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center"><ShoppingCart size={40} /></div>
                <p className="font-medium">Your cart is empty.</p>
                <button onClick={() => { setIsCartOpen(false); scrollToShop(); }} className="text-black font-bold uppercase tracking-wider text-sm border-b-2 border-black pb-1 hover:text-gray-600 hover:border-gray-600 transition-colors">Start Shopping</button>
              </div>
            ) : (
              <>
                <div className="space-y-6 mb-8">
                  {cart.map((item) => (
                    <div key={item.cartItemId} className="flex gap-5 bg-white p-4 rounded-2xl shadow-sm border border-gray-50">
                      <img src={item.image} alt={item.name} className="w-24 h-28 rounded-xl object-cover bg-[#f6f6f6] mix-blend-multiply" />
                      <div className="flex-1 flex flex-col py-1">
                        <div className="flex justify-between items-start mb-1">
                          <h4 className="font-bold text-gray-900 leading-tight pr-4">{item.name}</h4>
                        </div>
                        <p className="text-xs text-gray-500 font-medium mb-2">Size: {item.selectedSize} | Color: {item.selectedColor.name}</p>
                        <p className="font-bold text-gray-900 mb-auto">${(item.price * item.quantity).toFixed(2)}</p>
                        <div className="mt-2 flex items-center gap-4 bg-gray-50 w-fit rounded-full px-1 py-1 border border-gray-100">
                          <button onClick={() => updateQuantity(item.cartItemId, -1)} className="w-7 h-7 flex items-center justify-center rounded-full bg-white text-gray-600 hover:text-black shadow-sm"><Minus size={14} /></button>
                          <span className="text-sm font-bold w-4 text-center">{item.quantity}</span>
                          <button onClick={() => updateQuantity(item.cartItemId, 1)} className="w-7 h-7 flex items-center justify-center rounded-full bg-white text-gray-600 hover:text-black shadow-sm"><Plus size={14} /></button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                {checkoutStep === 1 && (
                  <div className="animate-fade-in">
                    <h3 className="font-bold text-xl mb-6 tracking-tight">Delivery Details</h3>
                    <form id="checkout-form" onSubmit={handleCheckoutSubmit} className="space-y-5">
                      <div>
                        <input required type="text" className="w-full bg-white border border-gray-200 rounded-xl px-5 py-3.5 text-sm focus:ring-2 focus:ring-black focus:border-transparent outline-none transition" placeholder="Full Name" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                      </div>
                      <div>
                        <input required type="tel" className="w-full bg-white border border-gray-200 rounded-xl px-5 py-3.5 text-sm focus:ring-2 focus:ring-black focus:border-transparent outline-none transition" placeholder="Phone Number (+263...)" onChange={e => setFormData({...formData, phone: e.target.value})} />
                      </div>
                      <div className="bg-gray-50 p-5 rounded-2xl border border-gray-100">
                        <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-3 flex items-center gap-2"><MapPin size={14} /> Select City</label>
                        <div className="grid grid-cols-2 gap-3">
                          <label className={`cursor-pointer border-2 rounded-xl p-3 text-center text-sm font-bold transition-all ${formData.city === 'Harare' ? 'border-black bg-black text-white shadow-md' : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'}`}>
                            <input type="radio" name="city" value="Harare" checked={formData.city === 'Harare'} onChange={(e) => setFormData({...formData, city: e.target.value, collectionPoint: ''})} className="sr-only" /> Harare
                          </label>
                          <label className={`cursor-pointer border-2 rounded-xl p-3 text-center text-sm font-bold transition-all ${formData.city === 'Bulawayo' ? 'border-black bg-black text-white shadow-md' : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'}`}>
                            <input type="radio" name="city" value="Bulawayo" checked={formData.city === 'Bulawayo'} onChange={(e) => setFormData({...formData, city: e.target.value, collectionPoint: ''})} className="sr-only" /> Bulawayo
                          </label>
                        </div>
                      </div>
                      <div className="bg-gray-50 p-5 rounded-2xl border border-gray-100">
                        <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-3">Receiving Method</label>
                        <div className="grid grid-cols-2 gap-3 mb-5">
                          <label className={`cursor-pointer border-2 rounded-xl p-3 text-center transition-all flex flex-col items-center gap-2 ${formData.deliveryMethod === 'delivery' ? 'border-black bg-white text-black shadow-sm' : 'border-gray-200 bg-white text-gray-500 hover:border-gray-300'}`}>
                            <input type="radio" name="deliveryMethod" value="delivery" checked={formData.deliveryMethod === 'delivery'} onChange={(e) => setFormData({...formData, deliveryMethod: e.target.value})} className="sr-only" />
                            <Truck size={20} className={formData.deliveryMethod === 'delivery' ? 'text-black' : 'text-gray-400'} /> <span className="text-xs font-bold">Door Delivery</span>
                          </label>
                          <label className={`cursor-pointer border-2 rounded-xl p-3 text-center transition-all flex flex-col items-center gap-2 ${formData.deliveryMethod === 'collection' ? 'border-black bg-white text-black shadow-sm' : 'border-gray-200 bg-white text-gray-500 hover:border-gray-300'}`}>
                            <input type="radio" name="deliveryMethod" value="collection" checked={formData.deliveryMethod === 'collection'} onChange={(e) => setFormData({...formData, deliveryMethod: e.target.value})} className="sr-only" />
                            <Store size={20} className={formData.deliveryMethod === 'collection' ? 'text-black' : 'text-gray-400'} /> <span className="text-xs font-bold">Collection</span>
                          </label>
                        </div>
                        {formData.deliveryMethod === 'delivery' ? (
                          <div><textarea required rows="2" className="w-full bg-white border border-gray-200 rounded-xl px-5 py-3.5 text-sm focus:ring-2 focus:ring-black focus:border-transparent outline-none resize-none transition" placeholder="Street name, house number, suburb..." value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})}></textarea></div>
                        ) : (
                          <div>
                            <select required className="w-full bg-white border border-gray-200 rounded-xl px-5 py-3.5 text-sm font-medium focus:ring-2 focus:ring-black focus:border-transparent outline-none transition appearance-none" value={formData.collectionPoint} onChange={e => setFormData({...formData, collectionPoint: e.target.value})}>
                              <option value="">-- Select Point in {formData.city} --</option>
                              {storeSettings.collectionPoints[formData.city]?.map(pt => (
                                <option key={pt} value={pt}>{pt}</option>
                              ))}
                            </select>
                          </div>
                        )}
                      </div>
                      <div className="bg-gray-50 p-5 rounded-2xl border border-gray-100 mt-5">
                        <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-3">Payment Method</label>
                        <div className="grid grid-cols-2 gap-3">
                          <label className={`cursor-pointer border-2 rounded-xl p-3 text-center transition-all flex flex-col items-center justify-center gap-2 ${formData.paymentMethod === 'whatsapp' ? 'border-[#25D366] bg-[#f0fdf4] text-[#128C7E] shadow-sm' : 'border-gray-200 bg-white text-gray-500 hover:border-gray-300'}`}>
                            <input type="radio" name="paymentMethod" value="whatsapp" checked={formData.paymentMethod === 'whatsapp'} onChange={(e) => setFormData({...formData, paymentMethod: e.target.value})} className="sr-only" />
                            <MessageCircle size={20} className={formData.paymentMethod === 'whatsapp' ? 'text-[#25D366]' : 'text-gray-400'} /> <span className="text-[11px] leading-tight font-bold">Cash / EcoCash<br/>(WhatsApp)</span>
                          </label>
                          <label className={`cursor-pointer border-2 rounded-xl p-3 text-center transition-all flex flex-col items-center justify-center gap-2 ${formData.paymentMethod === 'paynow' ? 'border-blue-600 bg-blue-50 text-blue-700 shadow-sm' : 'border-gray-200 bg-white text-gray-500 hover:border-gray-300'}`}>
                            <input type="radio" name="paymentMethod" value="paynow" checked={formData.paymentMethod === 'paynow'} onChange={(e) => setFormData({...formData, paymentMethod: e.target.value})} className="sr-only" />
                            <CreditCard size={20} className={formData.paymentMethod === 'paynow' ? 'text-blue-600' : 'text-gray-400'} /> <span className="text-[11px] leading-tight font-bold">Pay Online<br/>(Paynow)</span>
                          </label>
                        </div>
                      </div>
                    </form>
                  </div>
                )}
              </>
            )}
          </div>
          {cart.length > 0 && (
            <div className="border-t border-gray-100 p-8 bg-white z-10 shrink-0">
              {checkoutStep === 0 && (
                <div className="mb-6">
                  <div className="flex gap-2">
                    <input type="text" placeholder="Promo code" className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-black transition" value={promoInput} onChange={(e) => setPromoInput(e.target.value)} />
                    <button onClick={handleApplyPromo} className="bg-gray-900 text-white px-5 rounded-xl text-sm font-bold hover:bg-black transition">Apply</button>
                  </div>
                  {promoError && <p className="text-red-500 text-xs font-bold mt-2 ml-1">{promoError}</p>}
                  {appliedPromo && (
                    <div className="flex items-center justify-between bg-green-50 text-green-700 px-4 py-2 rounded-xl mt-2 text-xs font-bold">
                      <span>{appliedPromo.code} applied! (-{appliedPromo.value}%)</span>
                      <button onClick={() => setAppliedPromo(null)}><X size={14}/></button>
                    </div>
                  )}
                </div>
              )}
              <div className="space-y-2 mb-6">
                <div className="flex justify-between items-end">
                  <p className="text-sm font-bold text-gray-500 uppercase tracking-wider">Subtotal</p>
                  <p className={`text-xl font-bold tracking-tight ${appliedPromo ? 'text-gray-400 line-through' : 'text-gray-900 text-2xl'}`}>${subtotal.toFixed(2)}</p>
                </div>
                {appliedPromo && (
                  <div className="flex justify-between items-end text-green-600">
                    <p className="text-sm font-bold uppercase tracking-wider">Discount</p>
                    <p className="text-xl font-bold tracking-tight">-${discountAmount.toFixed(2)}</p>
                  </div>
                )}
                {appliedPromo && (
                  <div className="flex justify-between items-end pt-2 border-t border-gray-100">
                    <p className="text-sm font-bold text-gray-900 uppercase tracking-wider">Total</p>
                    <p className="text-2xl font-bold tracking-tight text-gray-900">${finalCartTotal.toFixed(2)}</p>
                  </div>
                )}
              </div>
              {checkoutStep === 0 ? (
                currentUser ? (
                  <button onClick={() => setCheckoutStep(1)} className="w-full bg-black text-white px-6 py-4 rounded-full font-bold text-sm uppercase tracking-wider hover:bg-gray-800 transition-colors shadow-lg">Proceed to Checkout</button>
                ) : (
                  <button onClick={() => { setIsCartOpen(false); setIsAuthModalOpen(true); }} className="w-full bg-black text-white px-6 py-4 rounded-full font-bold text-sm uppercase tracking-wider hover:bg-gray-800 transition-colors shadow-lg flex items-center justify-center gap-2"><User size={18} /> Sign In to Checkout</button>
                )
              ) : (
                <button form="checkout-form" type="submit" className={`w-full text-white px-6 py-4 rounded-full font-bold text-sm uppercase tracking-wider transition-colors shadow-lg flex justify-center items-center gap-2 ${formData.paymentMethod === 'whatsapp' ? 'bg-[#25D366] hover:bg-[#128C7E]' : 'bg-black hover:bg-gray-800'}`}>
                  {formData.paymentMethod === 'whatsapp' ? <><MessageCircle size={18} /> Order via WhatsApp</> : <><CreditCard size={18} /> Pay Securely Online</>}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const renderAuthModal = () => (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity" onClick={() => setIsAuthModalOpen(false)} />
      <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-md relative z-10 overflow-hidden animate-fade-in transform scale-100">
        <button onClick={() => setIsAuthModalOpen(false)} className="absolute top-6 right-6 p-2 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 hover:text-black transition"><X size={20} /></button>
        <div className="p-8 sm:p-10">
          <div className="w-12 h-12 bg-black rounded-2xl flex items-center justify-center text-white mb-6 shadow-md"><LogIn size={24} /></div>
          <h2 className="text-3xl font-bold tracking-tight text-gray-900 mb-2">{authMode === 'login' ? 'Welcome back' : 'Create an account'}</h2>
          <p className="text-gray-500 text-sm mb-8">{authMode === 'login' ? 'Sign in to access your wishlist, checkout, and leave reviews.' : 'Join Bella\'s Closet for exclusive features and faster checkout.'}</p>
          <form onSubmit={handleAuthSubmit} className="space-y-5">
            {authMode === 'signup' && (
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Full Name</label>
                <input required type="text" placeholder="Jane Doe" className="w-full bg-[#f6f6f6] border border-transparent rounded-xl px-5 py-3.5 text-sm focus:bg-white focus:ring-2 focus:ring-black outline-none transition" value={authFormData.name} onChange={(e) => setAuthFormData({...authFormData, name: e.target.value})} />
              </div>
            )}
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Email Address</label>
              <input required type="email" placeholder="jane@example.com" className="w-full bg-[#f6f6f6] border border-transparent rounded-xl px-5 py-3.5 text-sm focus:bg-white focus:ring-2 focus:ring-black outline-none transition" value={authFormData.email} onChange={(e) => setAuthFormData({...authFormData, email: e.target.value})} />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Password</label>
              <input required type="password" placeholder="••••••••" className="w-full bg-[#f6f6f6] border border-transparent rounded-xl px-5 py-3.5 text-sm focus:bg-white focus:ring-2 focus:ring-black outline-none transition" value={authFormData.password} onChange={(e) => setAuthFormData({...authFormData, password: e.target.value})} />
            </div>
            <button type="submit" className="w-full bg-black text-white px-8 py-4 rounded-xl font-bold text-sm uppercase tracking-wider hover:bg-gray-800 transition shadow-lg mt-2">{authMode === 'login' ? 'Sign In' : 'Sign Up'}</button>
          </form>
          <div className="mt-8 text-center">
            <p className="text-sm text-gray-500">
              {authMode === 'login' ? "Don't have an account?" : "Already have an account?"}
              <button onClick={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')} className="ml-2 font-bold text-black border-b-2 border-black pb-0.5 hover:text-gray-700 transition">{authMode === 'login' ? 'Sign up here' : 'Sign in here'}</button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  const renderAdminDashboard = () => (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fade-in">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-10 gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-gray-900">
            {adminView === 'orders' ? 'Order Management' : adminView === 'dashboard' ? 'Store Overview' : adminView === 'settings' ? 'Store Settings' : adminView === 'reviews' ? 'Review Moderation' : adminView === 'promos' ? 'Promo Codes' : 'Inventory Management'}
          </h2>
          <p className="text-gray-500 mt-1">
            {adminView === 'orders' ? "Track and fulfill customer orders." : adminView === 'dashboard' ? "Live metrics and analytics for your store." : adminView === 'settings' ? "Configure global store properties." : adminView === 'reviews' ? "Manage customer feedback." : adminView === 'promos' ? "Create and manage discounts." : "Manage your store's products, details, and stock."}
          </p>
        </div>
        <div className="flex gap-2 bg-gray-100 p-1.5 rounded-full overflow-x-auto w-full lg:w-auto hide-scrollbar shrink-0">
          <button onClick={() => setAdminView('dashboard')} className={`px-4 py-2.5 rounded-full text-sm font-bold transition-all whitespace-nowrap ${adminView === 'dashboard' ? 'bg-white text-black shadow-sm' : 'text-gray-500 hover:text-black'}`}><LayoutDashboard size={16} className="inline mr-1" /> Dashboard</button>
          <button onClick={() => setAdminView('list')} className={`px-4 py-2.5 rounded-full text-sm font-bold transition-all whitespace-nowrap ${adminView === 'list' || adminView === 'add' ? 'bg-white text-black shadow-sm' : 'text-gray-500 hover:text-black'}`}><List size={16} className="inline mr-1" /> Products</button>
          <button onClick={() => setAdminView('orders')} className={`px-4 py-2.5 rounded-full text-sm font-bold transition-all whitespace-nowrap ${adminView === 'orders' ? 'bg-white text-black shadow-sm' : 'text-gray-500 hover:text-black'}`}><Package size={16} className="inline mr-1" /> Orders {pendingOrdersCount > 0 && ( <span className="ml-1.5 bg-red-500 text-white text-[10px] px-1.5 py-0.5 rounded-full">{pendingOrdersCount}</span> )}</button>
          <button onClick={() => setAdminView('promos')} className={`px-4 py-2.5 rounded-full text-sm font-bold transition-all whitespace-nowrap ${adminView === 'promos' ? 'bg-white text-black shadow-sm' : 'text-gray-500 hover:text-black'}`}><Ticket size={16} className="inline mr-1" /> Promos</button>
          <button onClick={() => setAdminView('reviews')} className={`px-4 py-2.5 rounded-full text-sm font-bold transition-all whitespace-nowrap ${adminView === 'reviews' ? 'bg-white text-black shadow-sm' : 'text-gray-500 hover:text-black'}`}><MessageSquare size={16} className="inline mr-1" /> Reviews</button>
          <button onClick={() => setAdminView('settings')} className={`px-4 py-2.5 rounded-full text-sm font-bold transition-all whitespace-nowrap ${adminView === 'settings' ? 'bg-white text-black shadow-sm' : 'text-gray-500 hover:text-black'}`}><Settings size={16} className="inline mr-1" /> Settings</button>
        </div>
      </div>

      {adminView === 'dashboard' && (
        <div className="animate-fade-in space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 flex flex-col">
              <div className="flex justify-between items-start mb-4">
                <div className="w-12 h-12 bg-green-50 text-green-600 rounded-full flex items-center justify-center"><DollarSign size={24} /></div>
                <span className="text-xs font-bold text-green-600 bg-green-50 px-2 py-1 rounded-full">Live</span>
              </div>
              <h4 className="text-gray-500 font-medium text-sm">Total Revenue</h4>
              <p className="text-3xl font-black text-gray-900 mt-1">${totalRevenue.toFixed(2)}</p>
            </div>
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 flex flex-col">
              <div className="flex justify-between items-start mb-4">
                <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center"><Activity size={24} /></div>
              </div>
              <h4 className="text-gray-500 font-medium text-sm">Active Orders</h4>
              <p className="text-3xl font-black text-gray-900 mt-1">{activeOrdersCount}</p>
            </div>
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 flex flex-col">
              <div className="flex justify-between items-start mb-4">
                <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-full flex items-center justify-center"><Box size={24} /></div>
              </div>
              <h4 className="text-gray-500 font-medium text-sm">Catalog Items</h4>
              <p className="text-3xl font-black text-gray-900 mt-1">{products.length}</p>
            </div>
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 flex flex-col">
              <div className="flex justify-between items-start mb-4">
                <div className="w-12 h-12 bg-red-50 text-red-600 rounded-full flex items-center justify-center"><AlertTriangle size={24} /></div>
                {lowStockCount > 0 && <span className="text-xs font-bold text-red-600 bg-red-50 px-2 py-1 rounded-full">Action Needed</span>}
              </div>
              <h4 className="text-gray-500 font-medium text-sm">Low Stock Alerts</h4>
              <p className="text-3xl font-black text-gray-900 mt-1">{lowStockCount}</p>
            </div>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 p-8">
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-bold text-xl text-gray-900">Recent Orders</h3>
                <button onClick={() => setAdminView('orders')} className="text-sm font-bold text-gray-500 hover:text-black transition">View All</button>
              </div>
              <div className="space-y-4">
                {orders.slice(0, 5).map(order => (
                  <div key={order.firebaseId || order.id} className="flex justify-between items-center p-4 bg-gray-50 rounded-2xl border border-gray-100">
                    <div>
                      <p className="font-bold text-gray-900">{order.customerName}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{order.id} • {order.date}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-gray-900">${order.total.toFixed(2)}</p>
                      <p className={`text-[10px] font-bold uppercase tracking-wider mt-1 ${order.status === 'Pending' ? 'text-orange-500' : order.status === 'Completed' ? 'text-green-500' : order.status === 'Cancelled' ? 'text-red-500' : 'text-blue-500'}`}>{order.status}</p>
                    </div>
                  </div>
                ))}
                {orders.length === 0 && <p className="text-gray-500 text-sm text-center py-4">No recent orders.</p>}
              </div>
            </div>
            <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 p-8">
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-bold text-xl text-gray-900">Low Stock Inventory</h3>
                <button onClick={() => setAdminView('list')} className="text-sm font-bold text-gray-500 hover:text-black transition">Manage</button>
              </div>
              <div className="space-y-4">
                {lowStockProducts.map(product => (
                  <div key={product.id || product.firebaseId} className="flex justify-between items-center p-4 bg-gray-50 rounded-2xl border border-gray-100">
                    <div className="flex items-center gap-4">
                      <img src={product.image} className="w-12 h-12 rounded-xl object-cover mix-blend-multiply bg-gray-200" alt={product.name}/>
                      <div>
                        <p className="font-bold text-gray-900">{product.name}</p>
                        <p className="text-xs text-gray-500 mt-0.5">{product.category}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="bg-red-100 text-red-700 px-3 py-1 rounded-full text-xs font-bold">{product.stock} left</span>
                    </div>
                  </div>
                ))}
                {lowStockProducts.length === 0 && <p className="text-gray-500 text-sm text-center py-4">All products are sufficiently stocked.</p>}
              </div>
            </div>
          </div>
        </div>
      )}
      {adminView === 'orders' && (
        <div className="animate-fade-in space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            
            {/* Status Filter */}
            <div className="flex gap-2 overflow-x-auto pb-2 hide-scrollbar w-full sm:w-auto">
              {['all', 'Pending', 'Processing', 'Completed', 'Cancelled'].map(status => (
                <button
                  key={status}
                  onClick={() => setOrderFilter(status.toLowerCase())}
                  className={`px-5 py-2.5 rounded-full text-sm font-bold transition-all whitespace-nowrap ${
                    (orderFilter === status.toLowerCase()) || (orderFilter === 'all' && status === 'all')
                      ? 'bg-black text-white shadow-md'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {status === 'all' ? 'All Statuses' : status}
                </button>
              ))}
            </div>

            {/* Delivery Method Filter */}
            <div className="flex gap-1 bg-gray-100 p-1.5 rounded-full shrink-0 w-full sm:w-auto overflow-x-auto hide-scrollbar">
              {['all', 'delivery', 'collection'].map(method => (
                <button
                  key={method}
                  onClick={() => setDeliveryFilter(method)}
                  className={`px-4 py-2 rounded-full text-xs font-bold capitalize transition-all whitespace-nowrap ${
                    deliveryFilter === method 
                      ? 'bg-white text-black shadow-sm' 
                      : 'text-gray-500 hover:text-black'
                  }`}
                >
                  {method === 'all' ? 'All Methods' : method === 'delivery' ? 'Deliveries' : 'Collections'}
                </button>
              ))}
            </div>
            
          </div>

          <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider font-bold">
                    <th className="p-6">Order ID & Date</th>
                    <th className="p-6">Customer</th>
                    <th className="p-6">Items & Total</th>
                    <th className="p-6">Status</th>
                    <th className="p-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {orders
                    // Filter by Status
                    .filter(order => orderFilter === 'all' ? true : order.status.toLowerCase() === orderFilter)
                    // Filter by Delivery Method
                    .filter(order => deliveryFilter === 'all' ? true : order.deliveryMethod === deliveryFilter)
                    .map((order) => (
                    <tr key={order.firebaseId || order.id} className="hover:bg-gray-50/50 transition">
                      <td className="p-6">
                        <p className="font-bold text-gray-900">{order.id}</p>
                        <p className="text-xs text-gray-500 mt-1">{order.date}</p>
                      </td>
                      <td className="p-6">
                        <p className="font-bold text-gray-900">{order.customerName}</p>
                        <p className="text-xs text-gray-500 mt-1 capitalize">{order.city} • {order.deliveryMethod}</p>
                      </td>
                      <td className="p-6">
                        <p className="font-bold text-gray-900">${order.total.toFixed(2)}</p>
                        <p className="text-xs text-gray-500 mt-1">{order.items.length} items</p>
                      </td>
                      <td className="p-6">
                        <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          order.status === 'Pending' ? 'bg-orange-100 text-orange-700' :
                          order.status === 'Processing' ? 'bg-blue-100 text-blue-700' :
                          order.status === 'Completed' ? 'bg-green-100 text-green-700' :
                          'bg-red-100 text-red-700'
                        }`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="p-6 text-right">
                         <select
                            className="bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-xl px-3 py-2 outline-none font-bold cursor-pointer"
                            value={order.status}
                            onChange={(e) => updateOrderStatus(order.firebaseId, e.target.value)}
                          >
                            <option value="Pending">Pending</option>
                            <option value="Processing">Processing</option>
                            <option value="Completed">Completed</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                      </td>
                    </tr>
                  ))}
                  
                  {/* Empty State when no orders match both filters */}
                  {orders
                    .filter(order => orderFilter === 'all' ? true : order.status.toLowerCase() === orderFilter)
                    .filter(order => deliveryFilter === 'all' ? true : order.deliveryMethod === deliveryFilter)
                    .length === 0 && (
                    <tr><td colSpan="5" className="p-10 text-center text-gray-500 font-medium">No orders found matching these filters.</td></tr>
                  )}
                  
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {adminView === 'promos' && (
        <div className="animate-fade-in grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1">
            <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-gray-100 sticky top-24">
              <div className="flex items-center gap-3 mb-6 border-b border-gray-100 pb-4">
                <Ticket className="text-gray-400" />
                <h3 className="text-lg font-bold text-gray-900">Create Promo Code</h3>
              </div>
              <form onSubmit={handleAddPromo} className="space-y-5">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Code Name</label>
                  <input required type="text" placeholder="e.g., WINTER20" className="w-full bg-[#f6f6f6] border border-transparent rounded-xl px-5 py-3.5 text-sm font-medium focus:bg-white focus:ring-2 focus:ring-black outline-none transition uppercase" value={newPromoCode} onChange={e => setNewPromoCode(e.target.value)} />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Discount Percentage (%)</label>
                  <input required type="number" min="1" max="100" placeholder="20" className="w-full bg-[#f6f6f6] border border-transparent rounded-xl px-5 py-3.5 text-sm font-medium focus:bg-white focus:ring-2 focus:ring-black outline-none transition" value={newPromoValue} onChange={e => setNewPromoValue(e.target.value)} />
                </div>
                <button type="submit" className="w-full bg-black text-white px-8 py-4 rounded-xl font-bold text-sm uppercase tracking-wider hover:bg-gray-800 transition shadow-lg mt-2">Add Code</button>
              </form>
            </div>
          </div>
          <div className="lg:col-span-2">
            <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider font-bold">
                      <th className="p-6">Promo Code</th>
                      <th className="p-6">Discount</th>
                      <th className="p-6">Status</th>
                      <th className="p-6 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {promoCodes.map((promo, idx) => (
                      <tr key={idx} className="hover:bg-gray-50/50 transition">
                        <td className="p-6 font-bold text-gray-900 tracking-wider">{promo.code}</td>
                        <td className="p-6 font-bold text-gray-900">{promo.value}% OFF</td>
                        <td className="p-6">
                          <button onClick={() => togglePromoStatus(promo.code, promo.active)} className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider transition ${promo.active ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-600'}`}>
                            {promo.active ? 'Active' : 'Inactive'}
                          </button>
                        </td>
                        <td className="p-6 text-right">
                          <button onClick={() => handleDeletePromo(promo.code)} className="text-gray-400 hover:text-red-600 transition p-2 bg-gray-50 hover:bg-red-50 rounded-full" title="Delete"><Trash2 size={18}/></button>
                        </td>
                      </tr>
                    ))}
                    {promoCodes.length === 0 && (
                      <tr><td colSpan="4" className="p-10 text-center text-gray-500 font-medium">No promo codes created yet.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {adminView === 'reviews' && (
        <div className="animate-fade-in bg-white rounded-[2rem] shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider font-bold">
                  <th className="p-6">Product</th>
                  <th className="p-6">Reviewer & Date</th>
                  <th className="p-6">Rating</th>
                  <th className="p-6">Review</th>
                  <th className="p-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {allReviewsList.map(review => (
                  <tr key={review.id} className="hover:bg-gray-50/50 transition">
                    <td className="p-6">
                      <div className="flex items-center gap-3">
                        <img src={review.productImage} className="w-10 h-10 rounded-lg object-cover mix-blend-multiply bg-gray-100 shrink-0" alt="Product"/>
                        <span className="font-bold text-gray-900 text-sm line-clamp-2 max-w-[150px]">{review.productName}</span>
                      </div>
                    </td>
                    <td className="p-6">
                      <p className="font-bold text-gray-900">{review.author}</p>
                      <p className="text-xs text-gray-500 mt-1">{review.date}</p>
                    </td>
                    <td className="p-6">
                      <div className="flex text-black">
                        {[1, 2, 3, 4, 5].map(star => (
                          <Star key={star} size={12} fill={star <= review.rating ? 'currentColor' : 'none'} className={star <= review.rating ? 'text-black' : 'text-gray-300'} />
                        ))}
                      </div>
                    </td>
                    <td className="p-6">
                      <p className="text-sm text-gray-600 line-clamp-2 max-w-sm leading-relaxed">{review.text}</p>
                    </td>
                    <td className="p-6 text-right">
                      <button onClick={() => handleDeleteReview(review.productId, review.id)} className="text-gray-400 hover:text-red-600 transition p-2 bg-gray-50 hover:bg-red-50 rounded-full" title="Delete Review"><Trash2 size={18}/></button>
                    </td>
                  </tr>
                ))}
                {allReviewsList.length === 0 && (
                  <tr><td colSpan="5" className="p-10 text-center text-gray-500 font-medium">No reviews submitted yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {adminView === 'settings' && (
        <form onSubmit={handleSaveSettings} className="max-w-3xl mx-auto space-y-8 animate-fade-in">
          
          <div className="bg-red-50 rounded-[2rem] p-8 shadow-sm border border-red-100">
            <div className="flex items-center gap-3 mb-4 border-b border-red-200 pb-4">
              <AlertTriangle className="text-red-500" />
              <h3 className="text-lg font-bold text-red-900">Database Setup Tool</h3>
            </div>
            <p className="text-sm text-red-700 mb-4">Push your local demo data into the live Firebase database.</p>
            <div className="flex flex-col sm:flex-row gap-4">
              <button 
                type="button"
                onClick={async () => {
                  try {
                    const productsRef = collection(db, 'products');
                    for (const product of INITIAL_PRODUCTS) {
                      const { id, ...productData } = product; 
                      await addDoc(productsRef, productData);
                    }
                    toast("✅ Products successfully migrated!");
                  } catch (error) {
                    toast("❌ Error: " + error.message);
                  }
                }}
                className="flex-1 bg-red-600 text-white px-6 py-3 rounded-xl font-bold text-sm hover:bg-red-700 transition shadow-md"
              >
                Migrate Products
              </button>
              <button 
                type="button"
                onClick={async () => {
                  try {
                    const ordersRef = collection(db, 'orders');
                    for (const order of INITIAL_ORDERS) {
                      await addDoc(ordersRef, order); 
                    }
                    toast("✅ Orders successfully migrated!");
                  } catch (error) {
                    toast("❌ Error: " + error.message);
                  }
                }}
                className="flex-1 bg-blue-600 text-white px-6 py-3 rounded-xl font-bold text-sm hover:bg-blue-700 transition shadow-md"
              >
                Migrate Orders
              </button>
              <button 
                type="button"
                onClick={async () => {
                  try {
                    await setDoc(doc(db, 'settings', 'store'), storeSettings);
                    for (const promo of INITIAL_PROMOS) {
                      await setDoc(doc(db, 'promos', promo.code), { type: promo.type, value: promo.value, active: promo.active });
                    }
                    toast("✅ Settings and Promos successfully migrated!");
                  } catch (error) {
                    toast("❌ Error: " + error.message);
                  }
                }}
                className="flex-1 bg-purple-600 text-white px-6 py-3 rounded-xl font-bold text-sm hover:bg-purple-700 transition shadow-md"
              >
                Migrate Settings & Promos
              </button>
            </div>
          </div>

          <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-gray-100">
            <div className="flex items-center gap-3 mb-6 border-b border-gray-100 pb-4">
              <Sparkles className="text-gray-400" />
              <h3 className="text-lg font-bold text-gray-900">Announcement Banner</h3>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Scrolling Marquee Text</label>
              <input required type="text" className="w-full bg-[#f6f6f6] border border-transparent rounded-xl px-5 py-3.5 text-sm font-medium focus:bg-white focus:ring-2 focus:ring-black outline-none transition" value={storeSettings.marqueeText} onChange={e => setStoreSettings({...storeSettings, marqueeText: e.target.value})} />
              <p className="text-xs text-gray-400 mt-2">This text scrolls continuously at the top of the store for all visitors.</p>
            </div>
          </div>
          <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-gray-100">
            <div className="flex items-center gap-3 mb-6 border-b border-gray-100 pb-4">
              <Phone className="text-gray-400" />
              <h3 className="text-lg font-bold text-gray-900">Contact & Support</h3>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">WhatsApp Business Number</label>
              <div className="relative">
                <span className="absolute left-5 top-3.5 text-gray-500 font-bold">+</span>
                <input required type="tel" className="w-full bg-[#f6f6f6] border border-transparent rounded-xl pl-9 pr-5 py-3.5 text-sm font-medium focus:bg-white focus:ring-2 focus:ring-black outline-none transition" value={storeSettings.whatsappNumber} onChange={e => setStoreSettings({...storeSettings, whatsappNumber: e.target.value.replace(/[^0-9]/g, '')})} />
              </div>
              <p className="text-xs text-gray-400 mt-2">Include country code (e.g., 263 for Zimbabwe). Do not use + or spaces.</p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-gray-100">
              <div className="flex items-center gap-3 mb-6 border-b border-gray-100 pb-4">
                <MapPin className="text-gray-400" />
                <h3 className="text-lg font-bold text-gray-900">Harare Locations</h3>
              </div>
              <div className="flex gap-2 mb-4">
                <input type="text" placeholder="Add new point..." className="flex-1 bg-[#f6f6f6] rounded-xl px-4 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-black" value={newHararePoint} onChange={e => setNewHararePoint(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddCollectionPoint('Harare', newHararePoint, setNewHararePoint))} />
                <button type="button" onClick={() => handleAddCollectionPoint('Harare', newHararePoint, setNewHararePoint)} className="bg-black text-white px-4 rounded-xl font-bold hover:bg-gray-800 transition">Add</button>
              </div>
              <div className="space-y-2">
                {storeSettings.collectionPoints.Harare.map((point, idx) => (
                  <div key={idx} className="bg-gray-50 border border-gray-100 px-4 py-3 rounded-xl text-sm font-medium flex items-center justify-between">
                    <span className="truncate pr-4">{point}</span>
                    <button type="button" onClick={() => handleRemoveCollectionPoint('Harare', point)} className="text-gray-400 hover:text-red-500 transition-colors shrink-0"><X size={16}/></button>
                  </div>
                ))}
                {storeSettings.collectionPoints.Harare.length === 0 && <p className="text-sm text-gray-400 italic">No collection points defined.</p>}
              </div>
            </div>
            <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-gray-100">
              <div className="flex items-center gap-3 mb-6 border-b border-gray-100 pb-4">
                <MapPin className="text-gray-400" />
                <h3 className="text-lg font-bold text-gray-900">Bulawayo Locations</h3>
              </div>
              <div className="flex gap-2 mb-4">
                <input type="text" placeholder="Add new point..." className="flex-1 bg-[#f6f6f6] rounded-xl px-4 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-black" value={newBulawayoPoint} onChange={e => setNewBulawayoPoint(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddCollectionPoint('Bulawayo', newBulawayoPoint, setNewBulawayoPoint))} />
                <button type="button" onClick={() => handleAddCollectionPoint('Bulawayo', newBulawayoPoint, setNewBulawayoPoint)} className="bg-black text-white px-4 rounded-xl font-bold hover:bg-gray-800 transition">Add</button>
              </div>
              <div className="space-y-2">
                {storeSettings.collectionPoints.Bulawayo.map((point, idx) => (
                  <div key={idx} className="bg-gray-50 border border-gray-100 px-4 py-3 rounded-xl text-sm font-medium flex items-center justify-between">
                    <span className="truncate pr-4">{point}</span>
                    <button type="button" onClick={() => handleRemoveCollectionPoint('Bulawayo', point)} className="text-gray-400 hover:text-red-500 transition-colors shrink-0"><X size={16}/></button>
                  </div>
                ))}
                {storeSettings.collectionPoints.Bulawayo.length === 0 && <p className="text-sm text-gray-400 italic">No collection points defined.</p>}
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-4 pt-4 border-t border-gray-200">
            <button type="submit" className="px-8 py-4 rounded-full font-bold text-sm bg-black text-white hover:bg-gray-800 transition shadow-xl">Save Settings</button>
          </div>
        </form>
      )}

      {adminView === 'list' && (
        <div className="animate-fade-in">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
            <div className="flex gap-2 overflow-x-auto pb-2 hide-scrollbar w-full sm:w-auto">
              <button onClick={() => setInventoryFilter('All')} className={`px-5 py-2.5 rounded-full text-sm font-bold transition-all whitespace-nowrap ${inventoryFilter === 'All' ? 'bg-black text-white shadow-md' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>All Products ({products.length})</button>
              <button onClick={() => setInventoryFilter("Women's")} className={`px-5 py-2.5 rounded-full text-sm font-bold transition-all whitespace-nowrap ${inventoryFilter === "Women's" ? 'bg-black text-white shadow-md' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>Women's ({products.filter(p => p.category === "Women's").length})</button>
              <button onClick={() => setInventoryFilter("Men's")} className={`px-5 py-2.5 rounded-full text-sm font-bold transition-all whitespace-nowrap ${inventoryFilter === "Men's" ? 'bg-black text-white shadow-md' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>Men's ({products.filter(p => p.category === "Men's").length})</button>
            </div>
            
            <button 
              onClick={() => {
                setEditingProductId(null);
                setNewProduct({
                  name: '', category: "Women's", description: '', price: '', originalPrice: '', stock: '',
                  sizes: [], colors: [], gallery: [],
                  details: { material: '', care: '', warranty: '' }
                });
                setAdminView('add');
              }} 
              className="bg-black text-white px-5 py-2.5 rounded-full text-sm font-bold flex items-center gap-2 hover:bg-gray-800 transition shadow-sm w-full sm:w-auto justify-center"
            >
              <Plus size={16} /> Add New Product
            </button>
          </div>

          <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider font-bold">
                    <th className="p-6">Product</th>
                    <th className="p-6">Category</th>
                    <th className="p-6">Price</th>
                    <th className="p-6">Stock</th>
                    <th className="p-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {products.filter(p => inventoryFilter === 'All' || p.category === inventoryFilter).map(product => (
                    <tr key={product.firebaseId || product.id} className="hover:bg-gray-50/50 transition">
                      <td className="p-6 flex items-center gap-4">
                        <div className="w-16 h-16 rounded-xl bg-gray-100 overflow-hidden shrink-0">
                          <img src={product.image} className="w-full h-full object-cover mix-blend-multiply" alt={product.name} />
                        </div>
                        <div>
                          <p className="font-bold text-gray-900 line-clamp-1">{product.name}</p>
                          <p className="text-xs text-gray-500 line-clamp-1 max-w-[200px] mt-1">{product.description}</p>
                        </div>
                      </td>
                      <td className="p-6 font-medium text-sm text-gray-600">{product.category}</td>
                      <td className="p-6">
                        <span className="font-bold text-gray-900">${product.price.toFixed(2)}</span>
                        {product.originalPrice > product.price && <span className="ml-2 text-xs line-through text-gray-400">${product.originalPrice.toFixed(2)}</span>}
                      </td>
                      <td className="p-6">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${product.stock > 10 ? 'bg-green-100 text-green-700' : product.stock > 0 ? 'bg-orange-100 text-orange-700' : 'bg-red-100 text-red-700'}`}>
                          {product.stock} in stock
                        </span>
                      </td>
                      <td className="p-6 text-right whitespace-nowrap">
                        <button onClick={() => handleEditProduct(product)} className="text-gray-400 hover:text-black transition p-2 bg-gray-50 hover:bg-gray-100 rounded-full mr-2" title="Edit"><Pencil size={18}/></button>
                        <button onClick={() => handleDeleteProduct(product.firebaseId)} className="text-gray-400 hover:text-red-600 transition p-2 bg-gray-50 hover:bg-red-50 rounded-full" title="Delete"><Trash2 size={18}/></button>
                      </td>
                    </tr>
                  ))}
                  {products.filter(p => inventoryFilter === 'All' || p.category === inventoryFilter).length === 0 && (
                    <tr><td colSpan="5" className="p-10 text-center text-gray-500 font-medium">No products found in this category.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {adminView === 'add' && (
        <form onSubmit={handleSaveProduct} className="max-w-4xl mx-auto space-y-8 animate-fade-in">
          <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-gray-100">
            <div className="flex items-center gap-3 mb-6 border-b border-gray-100 pb-4"><Box className="text-gray-400" /><h3 className="text-lg font-bold text-gray-900">{editingProductId ? 'Edit Basic Information' : 'Basic Information'}</h3></div>
            <div className="space-y-6">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Product Title</label>
                <input required type="text" placeholder="e.g., Vintage Denim Jacket" className="w-full bg-[#f6f6f6] border border-transparent rounded-xl px-5 py-3.5 text-sm font-medium focus:bg-white focus:ring-2 focus:ring-black outline-none transition" value={newProduct.name} onChange={e => setNewProduct({...newProduct, name: e.target.value})} />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Description</label>
                <textarea required rows="4" placeholder="A timeless classic. This vintage..." className="w-full bg-[#f6f6f6] border border-transparent rounded-xl px-5 py-3.5 text-sm font-medium focus:bg-white focus:ring-2 focus:ring-black outline-none transition resize-y" value={newProduct.description} onChange={e => setNewProduct({...newProduct, description: e.target.value})} />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Category</label>
                  <select required className="w-full bg-[#f6f6f6] border border-transparent rounded-xl px-5 py-3.5 text-sm font-medium focus:bg-white focus:ring-2 focus:ring-black outline-none transition appearance-none" value={newProduct.category} onChange={e => setNewProduct({...newProduct, category: e.target.value})}>
                    <option value="Women's">Women's</option>
                    <option value="Men's">Men's</option>
                    <option value="Unisex">Unisex</option>
                    <option value="Children's">Children's</option>
                    <option value="Footwear">Footwear</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Stock Quantity</label>
                  <input required type="number" min="0" placeholder="0" className="w-full bg-[#f6f6f6] border border-transparent rounded-xl px-5 py-3.5 text-sm font-medium focus:bg-white focus:ring-2 focus:ring-black outline-none transition" value={newProduct.stock} onChange={e => setNewProduct({...newProduct, stock: e.target.value})} />
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-gray-100">
            <div className="flex items-center gap-3 mb-6 border-b border-gray-100 pb-4"><ImageIcon className="text-gray-400" /><h3 className="text-lg font-bold text-gray-900">Product Images</h3></div>
            <div className="w-full bg-[#f6f6f6] border-2 border-dashed border-gray-300 rounded-2xl p-10 flex flex-col items-center justify-center text-center mb-6 hover:bg-gray-50 hover:border-gray-400 transition-colors">
              <UploadCloud size={40} className="text-gray-400 mb-4" />
              <p className="text-sm font-bold text-gray-900 mb-1">Click to upload images</p>
              <p className="text-xs text-gray-500 mb-6">PNG, JPG or GIF</p>
              
              <label className={`bg-white border border-gray-200 text-black px-6 py-2.5 rounded-full text-sm font-bold shadow-sm transition ${isUploadingImage ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:bg-gray-50'}`}>
                {isUploadingImage ? 'Uploading to Cloud...' : 'Browse Files'}
                <input 
                  type="file" 
                  multiple 
                  accept="image/*" 
                  className="hidden" 
                  onChange={handleImageUpload} 
                  disabled={isUploadingImage}
                />
              </label>
            </div>
            {newProduct.gallery.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {newProduct.gallery.map((url, idx) => (
                  <div key={idx} className="relative group rounded-xl overflow-hidden h-32 border border-gray-100 bg-gray-50">
                    <img src={url} className="w-full h-full object-cover mix-blend-multiply" alt="Preview" />
                    <button type="button" onClick={() => removeImage(idx)} className="absolute top-2 right-2 bg-white/90 text-red-500 p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-sm hover:bg-red-500 hover:text-white"><X size={14} /></button>
                    {idx === 0 && <span className="absolute bottom-2 left-2 bg-black text-white text-[10px] font-bold px-2 py-1 rounded-md">Main</span>}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-gray-100">
            <div className="flex items-center gap-3 mb-6 border-b border-gray-100 pb-4"><CreditCard className="text-gray-400" /><h3 className="text-lg font-bold text-gray-900">Pricing</h3></div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Selling Price (USD)</label>
                <input required type="number" step="0.01" placeholder="0.00" className="w-full bg-[#f6f6f6] border border-transparent rounded-xl px-5 py-3.5 text-sm font-medium focus:bg-white focus:ring-2 focus:ring-black outline-none transition" value={newProduct.price} onChange={e => setNewProduct({...newProduct, price: e.target.value})} />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Original Price (For Discounts)</label>
                <input type="number" step="0.01" placeholder="0.00" className="w-full bg-[#f6f6f6] border border-transparent rounded-xl px-5 py-3.5 text-sm font-medium focus:bg-white focus:ring-2 focus:ring-black outline-none transition" value={newProduct.originalPrice} onChange={e => setNewProduct({...newProduct, originalPrice: e.target.value})} />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-gray-100">
              <div className="flex items-center gap-3 mb-6 border-b border-gray-100 pb-4"><Tag className="text-gray-400" /><h3 className="text-lg font-bold text-gray-900">Sizes</h3></div>
              <div className="flex gap-2 mb-4">
                <input type="text" placeholder="e.g. XL, 32" className="flex-1 bg-[#f6f6f6] rounded-xl px-4 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-black" value={newSizeInput} onChange={e => setNewSizeInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleAddSize(e)} />
                <button type="button" onClick={handleAddSize} className="bg-black text-white px-4 rounded-xl font-bold hover:bg-gray-800 transition">Add</button>
              </div>
              <div className="flex flex-wrap gap-2">
                {newProduct.sizes.map(size => (
                  <div key={size} className="bg-gray-100 text-black px-3 py-1.5 rounded-lg text-sm font-bold flex items-center gap-2">
                    {size} <button type="button" onClick={() => removeSize(size)} className="text-gray-400 hover:text-red-500"><X size={14}/></button>
                  </div>
                ))}
                {newProduct.sizes.length === 0 && <p className="text-sm text-gray-400 italic">No sizes added.</p>}
              </div>
            </div>

            <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-gray-100">
              <div className="flex items-center gap-3 mb-6 border-b border-gray-100 pb-4"><Palette className="text-gray-400" /><h3 className="text-lg font-bold text-gray-900">Colors</h3></div>
              <div className="flex gap-2 mb-4">
                <input type="color" className="w-12 h-[44px] rounded-xl border border-gray-200 cursor-pointer p-1" value={newColorHex} onChange={e => setNewColorHex(e.target.value)} />
                <input type="text" placeholder="Color Name (e.g. Navy)" className="flex-1 bg-[#f6f6f6] rounded-xl px-4 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-black" value={newColorName} onChange={e => setNewColorName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleAddColor(e)} />
                <button type="button" onClick={handleAddColor} className="bg-black text-white px-4 rounded-xl font-bold hover:bg-gray-800 transition">Add</button>
              </div>
              <div className="flex flex-wrap gap-3">
                {newProduct.colors.map(color => (
                  <div key={color.name} className="flex items-center gap-2 bg-gray-50 border border-gray-100 px-3 py-1.5 rounded-full text-sm font-bold shadow-sm">
                    <span className="w-4 h-4 rounded-full border border-gray-300" style={{backgroundColor: color.hex}}></span>
                    {color.name} <button type="button" onClick={() => removeColor(color.name)} className="text-gray-400 hover:text-red-500 ml-1"><X size={14}/></button>
                  </div>
                ))}
                {newProduct.colors.length === 0 && <p className="text-sm text-gray-400 italic">No colors added.</p>}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-gray-100">
            <div className="flex items-center gap-3 mb-6 border-b border-gray-100 pb-4"><List className="text-gray-400" /><h3 className="text-lg font-bold text-gray-900">Item Details</h3></div>
            <div className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Material</label>
                <input required type="text" placeholder="e.g. 100% Organic Cotton" className="w-full bg-[#f6f6f6] border border-transparent rounded-xl px-5 py-3.5 text-sm font-medium focus:bg-white focus:ring-2 focus:ring-black outline-none transition" value={newProduct.details.material} onChange={e => setNewProduct({...newProduct, details: {...newProduct.details, material: e.target.value}})} />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Care Instructions</label>
                <input required type="text" placeholder="e.g. Machine wash cold" className="w-full bg-[#f6f6f6] border border-transparent rounded-xl px-5 py-3.5 text-sm font-medium focus:bg-white focus:ring-2 focus:ring-black outline-none transition" value={newProduct.details.care} onChange={e => setNewProduct({...newProduct, details: {...newProduct.details, care: e.target.value}})} />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Warranty / Guarantee</label>
                <input required type="text" placeholder="e.g. 30-day wear guarantee" className="w-full bg-[#f6f6f6] border border-transparent rounded-xl px-5 py-3.5 text-sm font-medium focus:bg-white focus:ring-2 focus:ring-black outline-none transition" value={newProduct.details.warranty} onChange={e => setNewProduct({...newProduct, details: {...newProduct.details, warranty: e.target.value}})} />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-4 pt-4 border-t border-gray-200">
            <button type="button" onClick={() => { setAdminView('list'); setEditingProductId(null); }} className="px-8 py-4 rounded-full font-bold text-sm bg-gray-100 text-gray-700 hover:bg-gray-200 transition">Cancel</button>
            <button type="submit" className="px-8 py-4 rounded-full font-bold text-sm bg-black text-white hover:bg-gray-800 transition shadow-xl">
              {editingProductId ? 'Update Product' : 'Save Product to Store'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
  const renderProfilePage = () => {
    // Filter orders specific to the logged-in user
    const userOrders = orders.filter(o => o.customerName === currentUser.name || o.email === currentUser.email);

    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 animate-fade-in">
        <h2 className="text-3xl font-bold tracking-tight text-gray-900 mb-8">My Orders</h2>
        
        {userOrders.length === 0 ? (
          <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 p-12 text-center text-gray-500 flex flex-col items-center">
            <Package size={48} className="mb-4 text-gray-300" />
            <p className="font-medium text-lg mb-6">You haven't placed any orders yet.</p>
            <button onClick={() => navigateTo('home')} className="bg-black text-white px-8 py-4 rounded-full font-bold text-sm uppercase tracking-wider hover:bg-gray-800 transition shadow-lg">Start Shopping</button>
          </div>
        ) : (
          <div className="space-y-6">
            {userOrders.map(order => (
              <div key={order.firebaseId || order.id} className="bg-white rounded-[2rem] shadow-sm border border-gray-100 p-6 sm:p-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="font-bold text-gray-900 text-lg">{order.id}</h3>
                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${order.status === 'Pending' ? 'bg-orange-100 text-orange-700' : order.status === 'Completed' ? 'bg-green-100 text-green-700' : order.status === 'Cancelled' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}`}>
                      {order.status}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-gray-500 mb-4">{order.date} • {order.items.length} {order.items.length === 1 ? 'item' : 'items'}</p>
                  <div className="flex flex-wrap gap-2">
                    {order.items.map((item, idx) => (
                      <span key={idx} className="bg-gray-50 border border-gray-100 px-3 py-1.5 rounded-lg text-xs font-bold text-gray-600">
                        {item.quantity}x {item.name}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="md:text-right w-full md:w-auto pt-4 md:pt-0 border-t md:border-t-0 border-gray-100">
                  <p className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-1">Total</p>
                  <p className="text-2xl font-black text-gray-900">${order.total.toFixed(2)}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  const renderHomePage = () => (
    <div className="animate-fade-in">
     <div className="relative w-full h-[100svh] min-h-[600px] overflow-hidden bg-zinc-950 flex flex-col items-center justify-center text-center -mt-[72px] pt-[72px]">
        
        {/* Fading Background Images */}
        {HERO_COLLECTIONS.map((col, idx) => (
          <img 
            key={idx}
            src={col.img} 
            alt={col.n} 
            className={`absolute inset-0 w-full h-full object-cover mix-blend-overlay transition-opacity duration-1000 ease-in-out ${currentHeroIndex === idx ? 'opacity-50' : 'opacity-0'}`} 
          />
        ))}

        <div className="relative z-10 flex flex-col items-center px-4 pt-12 pb-32 sm:pb-40">
          <div className="bg-white/10 backdrop-blur-md border border-white/20 text-white text-xs font-medium px-4 py-1.5 rounded-full mb-8 flex items-center gap-3"><span className="bg-white text-black px-2.5 py-0.5 rounded-full text-[10px] font-bold">Soft</span> Warm Winter Layers</div>
          <h2 className="text-5xl sm:text-6xl md:text-8xl font-bold text-white tracking-tight mb-6 leading-[1.05]">Premium wear<br/>for modern living</h2>
          <p className="text-gray-300 max-w-lg mb-10 text-sm md:text-base font-light">Discover our new range of soft clothes made for your daily look and your best days with the finest fabrics.</p>
          
        </div>
        
        {/* Interactive Thumbnails */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-4 overflow-x-auto w-full max-w-5xl px-6 pb-2 hide-scrollbar z-20 justify-center">
          {HERO_COLLECTIONS.map((thumb, i) => (
            <div 
              key={i} 
              className={`flex-shrink-0 relative w-20 h-28 sm:w-24 sm:h-32 rounded-xl overflow-hidden border-2 transition-all duration-300 cursor-pointer ${currentHeroIndex === i ? 'border-white scale-110 shadow-[0_0_20px_rgba(255,255,255,0.3)] z-10' : 'border-white/10 hover:border-white/50'}`} 
              onClick={() => setCurrentHeroIndex(i)}
            >
              <img src={thumb.img} className={`w-full h-full object-cover transition-opacity duration-500 ${currentHeroIndex === i ? 'opacity-100' : 'opacity-40 hover:opacity-70'}`} alt={thumb.n} />
              <div className={`absolute bottom-2 left-0 w-full text-center text-white text-[10px] sm:text-xs font-bold tracking-wide z-10 transition-transform duration-300 ${currentHeroIndex === i ? 'translate-y-0' : 'translate-y-1'}`}>{thumb.n}</div>
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent pointer-events-none"></div>
            </div>
          ))}
        </div>
      </div>

      <div id="shop-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="flex flex-col mb-12 gap-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-6">
            <div>
              <div className="bg-black text-white text-xs font-bold px-3 py-1 rounded-full inline-flex items-center gap-1.5 mb-6"><Sparkles size={12} /> New Arrivals</div>
              <h3 className="text-4xl md:text-5xl font-bold tracking-tight leading-tight">Fresh fits in<br/>our latest drop</h3>
            </div>
            <button onClick={() => setActiveFilter('All collections')} className="bg-black text-white px-6 py-3 rounded-full text-sm font-semibold hover:bg-gray-800 transition">See all collections</button>
          </div>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pt-4 border-t border-gray-100">
            <div className="flex flex-wrap gap-2">
              {['All collections', "Women's", "Men's"].map(cat => (
                <button key={cat} onClick={() => setActiveFilter(cat)} className={`px-5 py-2 rounded-full text-sm font-bold transition-all ${activeFilter === cat ? 'bg-black text-white shadow-md' : 'bg-[#f6f6f6] text-gray-600 hover:bg-gray-200'}`}>{cat}</button>
              ))}
            </div>
            
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider hidden sm:block">Sort by</span>
              <select 
                value={sortOption} 
                onChange={(e) => setSortOption(e.target.value)}
                className="bg-[#f6f6f6] text-gray-900 text-sm font-bold px-4 py-2 rounded-full border-none outline-none focus:ring-2 focus:ring-black cursor-pointer appearance-none w-full sm:w-auto text-center sm:text-left"
              >
                <option value="newest">Newest Arrivals</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="name-a-z">Name: A to Z</option>
              </select>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredClientProducts.slice(0, visibleCount).map((product) => (
            <div key={product.firebaseId || product.id} className="bg-[#f6f6f6] rounded-[2rem] p-4 flex flex-col relative group cursor-pointer hover:bg-[#f0f0f0] transition-colors animate-fade-in" onClick={() => { setSelectedProduct(product); setActiveImageIndex(0); setSelectedSize(''); setSelectedColor(null); }}>
              <div className="absolute top-8 left-8 bg-white px-3 py-1.5 rounded-full text-[11px] font-bold flex items-center gap-1 shadow-sm z-10 text-gray-800"><Sparkles size={12} /> New</div>
              <button onClick={(e) => toggleWishlistAction(e, product)} className="absolute top-8 right-8 bg-white/90 backdrop-blur p-2.5 rounded-full shadow-sm z-20 hover:scale-110 transition-transform">
                <Heart size={16} fill={isInWishlist(product.firebaseId || product.id) ? 'black' : 'none'} className={isInWishlist(product.firebaseId || product.id) ? 'text-black' : 'text-gray-400'} />
              </button>
              <div className="h-[340px] w-full rounded-[1.5rem] overflow-hidden mb-5 bg-[#ebebeb]">
                <img src={product.image} alt={product.name} className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700 ease-out mix-blend-multiply" />
              </div>
              <div className="px-4 pb-2 relative">
                <p className="text-xs text-gray-400 font-bold tracking-wider uppercase mb-1">{product.category}</p>
                <h4 className="font-semibold text-gray-900 text-lg mb-1 pr-12">{product.name}</h4>
                <p className="text-gray-500 font-medium tracking-tight">USD ${product.price.toFixed(2)}</p>
                <button className="absolute bottom-1 right-2 bg-white shadow-sm border border-gray-100 text-black w-12 h-12 rounded-full flex items-center justify-center hover:bg-black hover:text-white transition-all group-hover:shadow-md"><ArrowRight size={20} /></button>
              </div>
            </div>
          ))}
        </div>
        {/* Infinite Scroll Trigger & Loading Indicator */}
  {visibleCount < filteredClientProducts.length && (
    <div ref={loadMoreRef} className="w-full py-12 flex flex-col items-center justify-center col-span-full opacity-50">
      <div className="w-6 h-6 border-2 border-amber-500 border-t-transparent rounded-full animate-spin mb-2"></div>
      <p className="text-xs font-bold text-amber-600 uppercase tracking-widest animate-pulse">Loading more pieces...</p>
    </div>
  )}
  
  {visibleCount >= filteredClientProducts.length && filteredClientProducts.length > 0 && (
    <div className="w-full py-12 text-center text-sm font-bold text-gray-300 uppercase tracking-widest">
      You've seen everything
    </div>
  )}
      </div>
    </div>
  );

  const renderAboutPage = () => (
    <div className="animate-fade-in">
      <div className="relative w-full h-[70svh] min-h-[500px] overflow-hidden bg-zinc-950 flex flex-col items-center justify-center text-center -mt-[72px] pt-[72px]">
        <img src="https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?auto=format&fit=crop&q=80&w=2000" alt="About Wearix" className="absolute inset-0 w-full h-full object-cover opacity-40 mix-blend-overlay blur-[2px]" />
        <div className="relative z-10 flex flex-col items-center px-4">
          <div className="bg-white/10 backdrop-blur-md border border-white/20 text-white text-xs font-medium px-4 py-1.5 rounded-full mb-8 flex items-center gap-3"><span className="bg-white text-black px-2.5 py-0.5 rounded-full text-[10px] font-bold">About</span> Know about Bella's</div>
          <h2 className="text-5xl sm:text-6xl md:text-7xl font-bold text-white tracking-tight mb-6 leading-[1.05]">Timeless design,<br/>modern wearability</h2>
          <p className="text-gray-300 max-w-lg mb-10 text-sm md:text-base font-light">We focus on creating essential garments that remain relevant, functional, and refined across seasons.</p>
          <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
            <button onClick={scrollToShop} className="bg-white text-black px-8 py-3.5 rounded-full font-bold text-sm hover:scale-105 transition-transform duration-300">Browse collections</button>
            <button onClick={() => navigateTo('contact')} className="bg-white/10 backdrop-blur-md text-white border border-white/20 px-8 py-3.5 rounded-full font-bold text-sm hover:bg-white/20 transition-colors duration-300">About us <span className="ml-1 opacity-50">↗</span></button>
          </div>
        </div>
      </div>

      <div className="border-b border-gray-100 py-10">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-8 opacity-70">
          <div className="flex items-center gap-4">
            <div className="flex -space-x-3">
              <img className="w-10 h-10 rounded-full border-2 border-white object-cover" src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80" alt="User" />
              <img className="w-10 h-10 rounded-full border-2 border-white object-cover" src="https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=100&q=80" alt="User" />
              <img className="w-10 h-10 rounded-full border-2 border-white object-cover" src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=100&q=80" alt="User" />
            </div>
            <div>
              <div className="flex text-black mb-0.5">
                {[...Array(5)].map((_, i) => <Star key={i} size={14} fill="currentColor" />)}
                <span className="text-xs font-bold ml-2">{globalAvgRating.toFixed(1)}/5 rating</span>
              </div>
              <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">Trusted by 1k+ customers</p>
            </div>
          </div>
          <div className="flex gap-8 sm:gap-12 text-2xl font-black tracking-tighter text-gray-400 items-center justify-center flex-wrap">
            <span className="flex items-center gap-1"><RefreshCw size={24}/> logoipsum</span>
            <span className="flex items-center gap-1"><Box size={24}/> logoipsum</span>
            <span className="flex items-center gap-1"><ShieldCheck size={24}/> logoipsum</span>
            <span className="text-3xl">LOOO</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
        <div className="inline-flex items-center justify-center gap-2 border border-gray-200 rounded-full px-4 py-1.5 mb-8 bg-gray-50">
          <span className="w-5 h-5 rounded-full bg-black text-white flex items-center justify-center text-[10px] font-bold">i</span>
          <span className="text-xs font-bold text-gray-800">About Bella's Closet</span>
        </div>
        <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-gray-900 max-w-4xl mx-auto leading-tight mb-16">
          More than fashion, Bella's Closet is a commitment to intentional design. Our curated collections focus on sleek silhouettes, empowering your unique and personal journey with modern ease.
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {dynamicAboutStats.map((stat, idx) => (
            <div key={idx} className="relative h-[22rem] rounded-[2rem] overflow-hidden group">
              <img src={stat.img} alt={stat.sub} className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
              <div className="absolute bottom-0 left-0 w-full p-8 flex flex-col items-center text-white">
                <div className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center mb-4">{stat.icon}</div>
                <h3 className="text-4xl font-bold tracking-tight mb-1">{stat.title}</h3>
                <p className="text-sm font-medium text-gray-300">{stat.sub}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderContactPage = () => (
    <div className="animate-fade-in">
      <div className="relative w-full h-[60svh] min-h-[400px] overflow-hidden bg-zinc-950 flex flex-col items-center justify-center text-center -mt-[72px] pt-[72px]">
        <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=2000" alt="Contact Us" className="absolute inset-0 w-full h-full object-cover opacity-40 mix-blend-overlay blur-sm" />
        <div className="relative z-10 flex flex-col items-center px-4">
          <div className="bg-white/10 backdrop-blur-md border border-white/20 text-white text-xs font-medium px-4 py-1.5 rounded-full mb-8 flex items-center gap-3"><span className="bg-white text-black px-2.5 py-0.5 rounded-full text-[10px] font-bold">Contact</span> Here to help you</div>
          <h2 className="text-5xl sm:text-6xl md:text-7xl font-bold text-white tracking-tight mb-6 leading-[1.05]">Helping you define<br/>your personal style</h2>
          <p className="text-gray-300 max-w-lg mb-10 text-sm md:text-base font-light">Contact us today for refined service designed for our discerning fashion community.</p>
          <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
            <button onClick={scrollToShop} className="bg-white text-black px-8 py-3.5 rounded-full font-bold text-sm hover:scale-105 transition-transform duration-300">Browse collections</button>
            <button onClick={() => navigateTo('about')} className="bg-white/10 backdrop-blur-md text-white border border-white/20 px-8 py-3.5 rounded-full font-bold text-sm hover:bg-white/20 transition-colors duration-300">About us</button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-[#f6f6f6] rounded-[2rem] p-10 flex flex-col items-center text-center hover:-translate-y-1 transition-transform">
            <div className="w-14 h-14 bg-white rounded-2xl shadow-sm flex items-center justify-center mb-6"><Mail size={24} className="text-black" /></div>
            <h4 className="text-xl font-bold text-gray-900 mb-1">hello@bellascloset.co.zw</h4>
            <p className="text-gray-500 font-medium">Email Address</p>
          </div>
          <div className="bg-[#f6f6f6] rounded-[2rem] p-10 flex flex-col items-center text-center hover:-translate-y-1 transition-transform">
            <div className="w-14 h-14 bg-white rounded-2xl shadow-sm flex items-center justify-center mb-6"><Phone size={24} className="text-black" /></div>
            <h4 className="text-xl font-bold text-gray-900 mb-1">+{storeSettings.whatsappNumber}</h4>
            <p className="text-gray-500 font-medium">Phone Number</p>
          </div>
          <div className="bg-[#f6f6f6] rounded-[2rem] p-10 flex flex-col items-center text-center hover:-translate-y-1 transition-transform">
            <div className="w-14 h-14 bg-white rounded-2xl shadow-sm flex items-center justify-center mb-6"><MapPin size={24} className="text-black" /></div>
            <h4 className="text-xl font-bold text-gray-900 mb-1">Harare & Bulawayo, ZW</h4>
            <p className="text-gray-500 font-medium">Location</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-[500px] rounded-[2rem] overflow-hidden">
            <img src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&q=80&w=1000" alt="Model" className="w-full h-full object-cover" />
          </div>
          <div className="bg-[#f6f6f6] rounded-[2rem] p-8 sm:p-12 flex flex-col justify-center">
            <form className="space-y-6" onSubmit={(e) => { e.preventDefault(); toast("Message sent successfully!"); }}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-bold text-gray-900 mb-2">First Name</label>
                  <input type="text" placeholder="John" className="w-full bg-white rounded-xl px-5 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-black border-transparent shadow-sm" required />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-900 mb-2">Last Name</label>
                  <input type="text" placeholder="Doe" className="w-full bg-white rounded-xl px-5 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-black border-transparent shadow-sm" required />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-bold text-gray-900 mb-2">Email</label>
                  <input type="email" placeholder="test@gmail.com" className="w-full bg-white rounded-xl px-5 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-black border-transparent shadow-sm" required />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-900 mb-2">Phone No</label>
                  <input type="tel" placeholder="+263 77 123 4567" className="w-full bg-white rounded-xl px-5 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-black border-transparent shadow-sm" required />
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-900 mb-2">Subject</label>
                <input type="text" placeholder="Enquiry ...." className="w-full bg-white rounded-xl px-5 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-black border-transparent shadow-sm" required />
              </div>
              <button type="submit" className="w-full bg-black text-white px-8 py-4 rounded-xl font-bold text-sm uppercase tracking-wider hover:bg-gray-800 transition shadow-lg mt-4">Send Message</button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );

  const renderProductDetail = () => {
    const currentReviews = (customReviews[selectedProduct.firebaseId || selectedProduct.id] || []).sort((a,b) => b.id - a.id);
    const avgRating = currentReviews.length ? (currentReviews.reduce((sum, r) => sum + r.rating, 0) / currentReviews.length) : 0;

    const relatedProducts = products
      .filter(p => p.category === selectedProduct.category && (p.firebaseId || p.id) !== (selectedProduct.firebaseId || selectedProduct.id))
      .slice(0, 4);

    return (
      <div className="animate-fade-in bg-white absolute top-0 left-0 w-full z-30 min-h-screen">
        {/* DYNAMIC PRODUCT SEO FOR WHATSAPP PREVIEWS */}
        <Helmet>
          <title>{selectedProduct.name} | Bella's Closet</title>
          <meta name="description" content={selectedProduct.description} />
          <meta property="og:title" content={`${selectedProduct.name} - $${selectedProduct.price.toFixed(2)}`} />
          <meta property="og:description" content={selectedProduct.description} />
          <meta property="og:image" content={selectedProduct.gallery[0]} />
          <meta property="og:type" content="product" />
        </Helmet>
        <div className="bg-white px-6 py-4 flex justify-between items-center sticky top-0 z-40 border-b border-gray-100/50 backdrop-blur-md bg-white/90">
          <button onClick={() => setSelectedProduct(null)} className="flex items-center gap-2 text-sm font-bold hover:text-gray-500 transition"><ArrowRight size={16} className="rotate-180" /> Back to Shop</button>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight cursor-pointer" onClick={() => { setSelectedProduct(null); navigateTo('home'); }}>BELLA'S <span className="font-light text-gray-400">CLOSET</span></h1>
          <div className="flex items-center gap-2 sm:gap-4">
            <button className="p-2 text-gray-600 hover:text-black transition-colors" onClick={() => setIsSearchOpen(true)}><Search size={20} /></button>
            <div className="relative">
              <button className="p-2 text-gray-600 hover:text-black transition-colors relative" onClick={() => currentUser ? setIsUserMenuOpen(!isUserMenuOpen) : setIsAuthModalOpen(true)}>
                <User size={20} />
                {currentUser && <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-green-500 rounded-full border border-white"></span>}
              </button>
              {isUserMenuOpen && currentUser && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden z-50 animate-fade-in text-left text-gray-900">
                  <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
                    <p className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1">Signed in as</p>
                    <p className="text-sm font-bold truncate text-black">{currentUser.name}</p>
                  </div>
                  <div className="p-2">
                    {currentUser.email === 'ctafadzwa479@gmail.com' && (
                      <>
                        <button onClick={() => navigateTo('admin')} className="w-full text-left px-3 py-2 text-sm font-bold rounded-xl bg-gray-900 text-white hover:bg-gray-800 transition flex items-center justify-between">Owner Portal <ArrowRight size={14}/></button>
                        <div className="my-1 border-b border-gray-100"></div>
                      </>
                    )}
                    <button onClick={() => { setIsUserMenuOpen(false); navigateTo('profile'); }} className="w-full text-left px-3 py-2 text-sm font-bold rounded-xl hover:bg-gray-100 transition flex items-center justify-between">My Orders <Package size={14} className="text-gray-500"/></button>
                    <button onClick={() => { setIsWishlistOpen(true); setIsUserMenuOpen(false); }} className="w-full text-left px-3 py-2 text-sm font-medium rounded-xl hover:bg-gray-100 transition">My Wishlist</button>
                  </div>
                  <div className="p-2 border-t border-gray-100"><button onClick={handleLogout} className="w-full text-left px-3 py-2 text-sm font-bold text-red-600 rounded-xl hover:bg-red-50 transition">Sign Out</button></div>
                </div>
              )}
            </div>
            <button className="p-2 text-gray-600 hover:text-black transition-colors relative" onClick={() => setIsWishlistOpen(true)}>
              <Heart size={20} />
              {wishlist.length > 0 && <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border border-white"></span>}
            </button>
            <button className="bg-black text-white px-5 py-2.5 rounded-full text-sm font-semibold flex items-center gap-2 hover:bg-gray-800 transition shadow-sm" onClick={() => setIsCartOpen(true)}><ShoppingCart size={16} /> ({cartItemCount})</button>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20">
            <div className="flex flex-col gap-6">
            <div className="w-full h-[500px] sm:h-[600px] lg:h-[700px] bg-pink-50/50 rounded-[2rem] p-2 sm:p-6 relative flex items-center justify-center overflow-hidden group border border-pink-100 shadow-sm">
                
                {/* Badges */}
                <div className="absolute top-8 left-8 bg-white/90 backdrop-blur px-3 py-1.5 rounded-full text-[11px] font-black flex items-center gap-1 shadow-sm z-10 text-amber-700 border border-amber-100">
                  <Sparkles size={12} className="text-amber-500" /> New
                </div>
                
                {/* Helper Hint that appears on hover */}
                <div className="absolute top-8 right-8 bg-white/90 backdrop-blur px-3 py-1.5 rounded-full text-[11px] font-bold flex items-center gap-1.5 shadow-sm z-10 text-gray-500 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity border border-gray-100">
                  <ZoomIn size={14} className="text-amber-500" /> Pinch or scroll to zoom
                </div>

                {/* The Interactive Zoom Wrapper */}
                <TransformWrapper
                  initialScale={1}
                  minScale={1}
                  maxScale={4}
                  wheel={{ step: 0.1 }}
                  doubleClick={{ disabled: false, step: 0.5 }}
                >
                  <TransformComponent wrapperStyle={{ width: "100%", height: "100%" }} contentStyle={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <img 
                      src={selectedProduct.gallery[activeImageIndex]} 
                      alt={selectedProduct.name} 
                      className="w-full h-full object-cover rounded-[1.5rem] mix-blend-multiply cursor-zoom-in active:cursor-grabbing transition-transform" 
                      style={{ maxHeight: "100%", maxWidth: "100%" }}
                    />
                  </TransformComponent>
                </TransformWrapper>
              </div>
              <div className="flex gap-4 justify-center mt-2">
                {selectedProduct.gallery.map((img, idx) => (
                  <button key={idx} onClick={() => setActiveImageIndex(idx)} className={`w-20 h-24 sm:w-24 sm:h-28 rounded-[1.2rem] overflow-hidden bg-[#f6f6f6] flex items-center justify-center transition-all ${activeImageIndex === idx ? 'border-2 border-black ring-4 ring-black/5' : 'border border-transparent hover:border-gray-300'}`}>
                    <img src={img} alt={`Thumbnail ${idx}`} className="w-full h-full object-cover mix-blend-multiply" />
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col py-4">
              <div className="flex items-center gap-3 text-sm text-gray-500 font-medium mb-6">
                <span className="bg-gray-100 text-gray-900 px-4 py-1.5 rounded-full border border-gray-200">Shop</span><span className="text-gray-300">•</span><span>{selectedProduct.category}</span>
              </div>
              <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-gray-900 mb-4">{selectedProduct.name}</h1>
              <div className="flex items-center gap-4 mb-8">
                <span className="text-2xl font-bold text-gray-900">USD ${selectedProduct.price.toFixed(2)}</span>
                <span className="text-xl font-medium text-gray-400 line-through">USD ${selectedProduct.originalPrice.toFixed(2)}</span>
              </div>
              <p className="text-gray-500 text-lg leading-relaxed mb-10 max-w-lg">{selectedProduct.description}</p>
              
              <div className="flex flex-col sm:flex-row gap-8 mb-8">
                <div className="flex-1">
                  <span className="font-bold text-xs uppercase tracking-wider text-gray-900 block mb-3">Select Size</span>
                  <div className="flex flex-wrap gap-2">
                    {selectedProduct.sizes.map(size => (
                      <button key={size} onClick={() => setSelectedSize(size)} className={`min-w-[3rem] px-4 py-2 rounded-full font-semibold text-sm transition-all ${selectedSize === size ? 'bg-black text-white shadow-md' : 'bg-[#f6f6f6] text-gray-700 hover:bg-gray-200'}`}>{size}</button>
                    ))}
                  </div>
                </div>
                <div>
                  <span className="font-bold text-xs uppercase tracking-wider text-gray-900 block mb-3">Color {selectedColor ? `- ${selectedColor.name}` : ''}</span>
                  <div className="flex flex-wrap gap-3">
                    {selectedProduct.colors.map(color => (
                      <button key={color.name} onClick={() => setSelectedColor(color)} className={`w-10 h-10 rounded-full border-2 transition-all ${selectedColor?.name === color.name ? 'border-black scale-110 shadow-md' : 'border-transparent shadow-sm hover:scale-105'}`} style={{ backgroundColor: color.hex }} title={color.name} />
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex gap-4 mb-12">
                <button onClick={handleAddToCart} disabled={!selectedSize || !selectedColor} className="flex-1 bg-black text-white py-5 rounded-full font-bold text-base hover:bg-gray-800 transition-colors flex justify-center items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed shadow-xl">
                  {(!selectedSize || !selectedColor) ? 'Select Size and Color' : 'Order Now'}
                </button>
                <button onClick={(e) => toggleWishlistAction(e, selectedProduct)} className={`w-16 flex items-center justify-center rounded-full border-2 transition-colors ${isInWishlist(selectedProduct.firebaseId || selectedProduct.id) ? 'border-black bg-black text-white' : 'border-gray-200 text-gray-600 hover:border-black hover:text-black'}`} title={isInWishlist(selectedProduct.firebaseId || selectedProduct.id) ? "Remove from Wishlist" : "Add to Wishlist"}>
                  <Heart size={20} fill={isInWishlist(selectedProduct.firebaseId || selectedProduct.id) ? 'currentColor' : 'none'} />
                </button>
              </div>

              <div className="flex flex-col border-t border-gray-200 mt-auto">
                <div className="flex items-center justify-between py-5 border-b border-gray-200">
                  <div className="flex items-center gap-4 text-gray-900 font-bold"><Box size={20} className="text-black" /> Material</div>
                  <div className="text-gray-500 font-medium text-right text-sm">{selectedProduct.details.material}</div>
                </div>
                <div className="flex items-center justify-between py-5 border-b border-gray-200">
                  <div className="flex items-center gap-4 text-gray-900 font-bold"><Droplets size={20} className="text-black" /> Care</div>
                  <div className="text-gray-500 font-medium text-right text-sm">{selectedProduct.details.care}</div>
                </div>
                <div className="flex items-center justify-between py-5 border-b border-gray-200">
                  <div className="flex items-center gap-4 text-gray-900 font-bold"><ShieldCheck size={20} className="text-black" /> Warranty</div>
                  <div className="text-gray-500 font-medium text-right text-sm">{selectedProduct.details.warranty}</div>
                </div>
              </div>
            </div>
          </div>

          {relatedProducts.length > 0 && (
            <div className="mt-24 pt-16 border-t border-gray-100">
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-2xl font-bold tracking-tight text-gray-900">You might also like</h3>
                <button onClick={() => { setSelectedProduct(null); scrollToShop(); }} className="text-sm font-bold text-gray-500 hover:text-black transition">View collection</button>
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                {relatedProducts.map((product) => (
                  <div key={product.firebaseId || product.id} className="bg-[#f6f6f6] rounded-3xl p-4 flex flex-col relative group cursor-pointer hover:bg-[#f0f0f0] transition-colors animate-fade-in" 
                    onClick={() => { 
                      setSelectedProduct(product); 
                      setActiveImageIndex(0); 
                      setSelectedSize(''); 
                      setSelectedColor(null); 
                    }}>
                    <button onClick={(e) => toggleWishlistAction(e, product)} className="absolute top-6 right-6 bg-white/90 backdrop-blur p-2 rounded-full shadow-sm z-20 hover:scale-110 transition-transform">
                      <Heart size={14} fill={isInWishlist(product.firebaseId || product.id) ? 'black' : 'none'} className={isInWishlist(product.firebaseId || product.id) ? 'text-black' : 'text-gray-400'} />
                    </button>
                    <div className="h-48 w-full rounded-2xl overflow-hidden mb-4 bg-[#ebebeb]">
                      <img src={product.image} alt={product.name} className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700 ease-out mix-blend-multiply" />
                    </div>
                    <div className="px-2 pb-1">
                      <h4 className="font-bold text-gray-900 text-sm mb-1 truncate">{product.name}</h4>
                      <p className="text-gray-500 font-medium text-xs">USD ${product.price.toFixed(2)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="mt-24 pt-16 border-t border-gray-100">
            <div className="flex flex-col md:flex-row items-center justify-between mb-12 gap-6">
              <div>
                <h3 className="text-3xl font-bold tracking-tight text-gray-900 mb-2">Customer Reviews</h3>
                <div className="flex items-center gap-3">
                  <div className="flex text-black">
                    {[1, 2, 3, 4, 5].map(star => <Star key={star} size={18} fill={star <= avgRating ? 'currentColor' : 'none'} className={star <= avgRating ? 'text-black' : 'text-gray-300'} />)}
                  </div>
                  <span className="font-bold text-gray-900">{avgRating.toFixed(1)}</span>
                  <span className="text-sm font-medium text-gray-500">({currentReviews.length} reviews)</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20">
              <div className="lg:col-span-7 space-y-8">
                {currentReviews.map(review => (
                  <div key={review.id} className="bg-gray-50/50 rounded-3xl p-6 sm:p-8 border border-gray-100">
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-black text-white flex items-center justify-center font-bold text-lg">{review.author.charAt(0).toUpperCase()}</div>
                        <div>
                          <p className="font-bold text-gray-900 text-base">{review.author}</p>
                          <p className="text-xs font-medium text-gray-500 mt-0.5">{review.date}</p>
                        </div>
                      </div>
                      <div className="flex text-black">
                        {[1, 2, 3, 4, 5].map(star => <Star key={star} size={14} fill={star <= review.rating ? 'currentColor' : 'none'} className={star <= review.rating ? 'text-black' : 'text-gray-300'} />)}
                      </div>
                    </div>
                    <p className="text-gray-600 text-sm leading-relaxed">{review.text}</p>
                  </div>
                ))}
                {currentReviews.length === 0 && (
                  <div className="text-center py-10 bg-gray-50 rounded-3xl border border-gray-100">
                    <p className="text-gray-500 font-medium">No reviews yet. Be the first to share your thoughts!</p>
                  </div>
                )}
              </div>

              <div className="lg:col-span-5">
                {currentUser ? (
                  <div className="bg-[#f6f6f6] rounded-[2rem] p-8 sm:p-10 sticky top-24">
                    <h4 className="text-xl font-bold text-gray-900 mb-6">Write a Review</h4>
                    <form onSubmit={handleReviewSubmit} className="space-y-5">
                      <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Rating</label>
                        <div className="flex gap-1 mb-2">
                          {[1, 2, 3, 4, 5].map(star => (
                            <button key={star} type="button" onClick={() => setReviewForm({...reviewForm, rating: star})} className={`transition-transform hover:scale-110 ${reviewForm.rating >= star ? 'text-black' : 'text-gray-300'}`}>
                              <Star size={28} fill={reviewForm.rating >= star ? 'currentColor' : 'none'} />
                            </button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <textarea required rows="4" placeholder="What did you think about this item?" className="w-full bg-white rounded-xl px-5 py-3.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-black border-transparent shadow-sm resize-none" value={reviewForm.text} onChange={(e) => setReviewForm({...reviewForm, text: e.target.value})}></textarea>
                      </div>
                      <button type="submit" className="w-full bg-black text-white px-8 py-4 rounded-full font-bold text-sm uppercase tracking-wider hover:bg-gray-800 transition shadow-lg mt-2">Submit Review</button>
                    </form>
                  </div>
                ) : (
                  <div className="bg-[#f6f6f6] rounded-[2rem] p-8 sm:p-10 sticky top-24 flex flex-col items-center text-center">
                    <div className="w-20 h-20 bg-white rounded-full shadow-sm flex items-center justify-center mb-6"><User size={32} className="text-gray-400" /></div>
                    <h4 className="text-2xl font-bold text-gray-900 mb-3 tracking-tight">Join the conversation</h4>
                    <p className="text-gray-500 mb-8 font-medium">Please sign in to leave a review and share your thoughts with the community.</p>
                    <button onClick={() => setIsAuthModalOpen(true)} className="w-full bg-black text-white px-8 py-4 rounded-full font-bold text-sm uppercase tracking-wider hover:bg-gray-800 transition shadow-lg">Sign In Now</button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderFooter = () => (
    <footer className="bg-[#0a0a0a] text-white pt-20 pb-0 overflow-hidden relative z-20 mt-auto">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-12 lg:gap-8 mb-20 relative z-10">
        <div className="md:col-span-1">
          <h2 className="text-xl font-bold tracking-tight mb-6 uppercase">Bella's Closet</h2>
          <p className="text-gray-400 text-sm mb-8 leading-relaxed pr-4">A sophisticated e-commerce template designed for modern and minimalist brands.</p>
          <button onClick={() => navigateTo('contact')} className="bg-white text-black px-6 py-3 rounded-full text-sm font-bold hover:bg-gray-200 transition">Contact Bella's</button>
        </div>
        <div>
          <h3 className="text-base font-semibold mb-6">Quick Links</h3>
          <ul className="space-y-4 text-gray-400 text-sm">
            <li><button onClick={() => navigateTo('home')} className="hover:text-white transition">Home</button></li>
            <li><button onClick={() => navigateTo('about')} className="hover:text-white transition">About</button></li>
            <li><button onClick={() => navigateTo('admin')} className="hover:text-white transition">Owner Portal</button></li>
            <li><button onClick={scrollToShop} className="hover:text-white transition">Shop</button></li>
          </ul>
        </div>
        <div>
          <h3 className="text-base font-semibold mb-6">Follow us:</h3>
          <ul className="space-y-4 text-gray-400 text-sm">
            <li><a href="#" className="hover:text-white transition">Instagram</a></li>
            <li><a href="#" className="hover:text-white transition">Facebook</a></li>
            <li><a href="#" className="hover:text-white transition">Twitter</a></li>
          </ul>
        </div>
        <div>
          <h3 className="text-base font-semibold mb-6">Get in touch</h3>
          <ul className="space-y-6 text-gray-400 text-sm">
            <li className="flex items-center gap-4"><div className="w-10 h-10 rounded-full border border-gray-800 flex items-center justify-center shrink-0"><Mail size={16} /></div><span className="hover:text-white transition cursor-pointer">hello@bellascloset.co.zw</span></li>
            <li className="flex items-center gap-4"><div className="w-10 h-10 rounded-full border border-gray-800 flex items-center justify-center shrink-0"><Phone size={16} /></div><span className="hover:text-white transition cursor-pointer">+{storeSettings.whatsappNumber}</span></li>
            <li className="flex items-center gap-4"><div className="w-10 h-10 rounded-full border border-gray-800 flex items-center justify-center shrink-0"><MapPin size={16} /></div><span className="hover:text-white transition cursor-pointer">Harare & Bulawayo</span></li>
          </ul>
        </div>
      </div>
      <div className="w-full overflow-hidden flex justify-center items-end select-none pointer-events-none">
        <h1 className="text-[17vw] font-black tracking-tighter leading-none text-white whitespace-nowrap translate-y-[20%] opacity-100">BELLA'S</h1>
      </div>
    </footer>
  );

  const renderChatbot = () => (
    <div className="fixed bottom-6 right-6 z-[90] flex flex-col items-end">
      {isChatOpen && (
        <div className="bg-white w-[90vw] sm:w-96 rounded-[2rem] shadow-2xl border border-gray-100 mb-4 overflow-hidden flex flex-col h-[450px] animate-fade-in">
          <div className="bg-black text-white p-5 flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center"><MessageCircle size={16} /></div>
              <div>
                <h3 className="font-bold text-sm tracking-tight">Bella's Support</h3>
                <p className="text-[10px] text-gray-300 font-medium tracking-wider uppercase">Typically replies instantly</p>
              </div>
            </div>
            <button onClick={() => setIsChatOpen(false)} className="text-gray-400 hover:text-white transition bg-white/10 p-2 rounded-full"><X size={16} /></button>
          </div>
          <div className="flex-1 p-5 overflow-y-auto bg-[#fcfcfc] flex flex-col gap-4">
            {chatMessages.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] px-5 py-3 text-sm font-medium leading-relaxed ${msg.sender === 'user' ? 'bg-black text-white rounded-[1.5rem] rounded-br-sm shadow-sm' : 'bg-white border border-gray-100 text-gray-800 rounded-[1.5rem] rounded-bl-sm shadow-sm'}`}>
                  {msg.text}
                </div>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>
          <form onSubmit={handleSendMessage} className="p-4 bg-white border-t border-gray-100 flex gap-2">
            <input type="text" placeholder="Ask us anything..." className="flex-1 bg-gray-50 border border-gray-100 rounded-full px-5 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black transition" value={chatInput} onChange={(e) => setChatInput(e.target.value)} />
            <button type="submit" className="bg-black text-white w-12 h-12 rounded-full flex items-center justify-center hover:bg-gray-800 transition shadow-md disabled:opacity-50 disabled:shadow-none" disabled={!chatInput.trim()}><Send size={18} className="ml-1" /></button>
          </form>
        </div>
      )}
      <button onClick={() => setIsChatOpen(!isChatOpen)} className={`bg-black text-white w-14 h-14 rounded-full shadow-2xl hover:scale-105 transition-all duration-300 flex items-center justify-center ${isChatOpen ? 'rotate-90 bg-gray-800' : ''}`}>
        {isChatOpen ? <X size={24} /> : <MessageCircle size={24} />}
      </button>
    </div>
  );

  return (
    <HelmetProvider>
    <div className="min-h-screen bg-white font-sans text-gray-900 selection:bg-black selection:text-white flex flex-col">
      {/* DEFAULT STORE SEO */}
      <Helmet>
          <title>Bella's Closet | Premium Wear for Modern Living</title>
          <meta name="description" content="Discover our new range of soft clothes made for your daily look." />
          <meta property="og:title" content="Bella's Closet" />
          <meta property="og:image" content="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&q=80&w=1200" />
          <meta property="og:type" content="website" />
        </Helmet>
      
      {/* 1. TOP BANNER */}
      {currentPage !== 'admin' && (
        <div className="bg-black text-white text-[11px] sm:text-xs font-semibold py-2.5 overflow-hidden flex whitespace-nowrap uppercase tracking-widest shrink-0 relative z-[60]">
          <div className="animate-marquee inline-block">{marqueeTextDisplay}</div>
          <div className="animate-marquee inline-block" aria-hidden="true">{marqueeTextDisplay}</div>
        </div>
      )}

      {/* 2. TOAST NOTIFICATIONS */}
      <Toaster 
        position="bottom-center"
        toastOptions={{
          style: {
            background: '#000',
            color: '#fff',
            borderRadius: '100px',
            padding: '12px 24px',
            fontSize: '14px',
            fontWeight: 'bold',
          },
          success: { iconTheme: { primary: '#f59e0b', secondary: '#000' } }
        }} 
      />

      {/* 3. MAIN NAVBAR */}
      {renderNavbar()}

      {/* 3. MODALS AND OVERLAYS */}
      {isAuthModalOpen && renderAuthModal()}
      {isSearchOpen && renderSearchOverlay()}
      {isWishlistOpen && renderWishlistOverlay()}
      {isCartOpen && renderCartOverlay()}

      {/* 4. MAIN CONTENT ROUTER */}
      <main className="flex-1 pb-16">
        {currentPage === 'admin' && renderAdminDashboard()}
        {currentPage === 'profile' && currentUser && renderProfilePage()}
        {currentPage === 'home' && checkoutStep === 0 && !selectedProduct && renderHomePage()}
        {currentPage === 'about' && !selectedProduct && renderAboutPage()}
        {currentPage === 'contact' && !selectedProduct && renderContactPage()}
        {selectedProduct && currentPage !== 'admin' && currentPage !== 'profile' && renderProductDetail()}

       {checkoutStep === 2 && (
          <div className="max-w-lg mx-auto mt-20 bg-white p-10 rounded-[2rem] shadow-xl text-center border border-pink-100 animate-fade-in">
            <div className="w-20 h-20 bg-green-50 text-green-500 rounded-full flex items-center justify-center mx-auto mb-8 shadow-sm border border-green-100"><CheckCircle size={40} /></div>
            <h2 className="text-3xl font-black mb-4 tracking-tight text-gray-900">Order Confirmed!</h2>
            
            <p className="text-gray-500 mb-6 leading-relaxed font-medium">
              Thank you for shopping with Bella's Closet. Your order is being processed for {formData.deliveryMethod === 'delivery' ? (
                <>delivery to <strong className="text-black">{formData.suburb}, {formData.city}</strong>.</>
              ) : (
                <>collection at <strong className="text-black">{formData.collectionPoint}</strong> in <strong className="text-black">{formData.city}</strong>.</>
              )}
            </p>

            {/* WhatsApp Fail-Safe Warning */}
            {formData.paymentMethod === 'whatsapp' && (
              <div className="bg-amber-50 border border-amber-100 p-5 rounded-2xl mb-8">
                <h3 className="font-bold text-amber-800 mb-2">Complete your payment</h3>
                <p className="text-sm text-amber-700 mb-4">If WhatsApp didn't open automatically to send your order details, please click the button below to complete your checkout via EcoCash or Cash.</p>
                <a 
                  href={formData.waLink} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-[#25D366] text-white px-6 py-3 rounded-full font-bold text-sm hover:bg-[#128C7E] transition shadow-md"
                >
                  <MessageCircle size={18} /> Open WhatsApp Now
                </a>
              </div>
            )}

            <button onClick={() => { setCheckoutStep(0); navigateTo('home'); }} className="bg-black text-white px-8 py-4 rounded-full font-bold text-sm uppercase tracking-wider hover:bg-amber-500 transition shadow-lg w-full sm:w-auto">Continue Shopping</button>
          </div>
        )}
      </main>

      {currentPage !== 'admin' && renderFooter()}
      {currentPage !== 'admin' && renderChatbot()}

      <style dangerouslySetInnerHTML={{__html: `
        @keyframes slideInRight { from { transform: translateX(100%); } to { transform: translateX(0); } }
        .animate-slide-in-right { animation: slideInRight 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        @keyframes marquee { 0% { transform: translateX(0); } 100% { transform: translateX(-100%); } }
        .animate-marquee { animation: marquee 25s linear infinite; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fade-in { animation: fadeIn 0.4s ease-out forwards; }
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}} />
    </div>
    </HelmetProvider>
  );
}