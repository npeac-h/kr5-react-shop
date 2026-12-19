import { useEffect, useState } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { getProducts } from "./api/productsApi";
import Header from "./components/Header";
import Footer from "./components/Footer";
import AccountDrawer, { saveOrderToHistory } from "./components/AccountDrawer";
import BundleBuilder from "./components/BundleBuilder";
import OrderTrackerModal from "./components/OrderTrackerModal";
import ChatWidget from "./components/ChatWidget";
import CompareBar from "./components/CompareBar";
import QuickViewModal from "./components/QuickViewModal";
import HomePage from "./pages/HomePage";
import CatalogPage from "./pages/CatalogPage";
import ProductPage from "./pages/ProductPage";
import AboutPage from "./pages/AboutPage";
import OrderPage from "./pages/OrderPage";
import CartPage from "./pages/CartPage";
import ContactsPage from "./pages/ContactsPage";
import FaqPage from "./pages/FaqPage";
import NotFoundPage from "./pages/NotFoundPage";

const CART_STORAGE_KEY = "kr5_shop_cart_v1";
const FAVORITES_STORAGE_KEY = "kr5_shop_favorites_v1";

function loadArray(key) {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [cartItems, setCartItems] = useState(() => loadArray(CART_STORAGE_KEY));
  const [favorites, setFavorites] = useState(() => loadArray(FAVORITES_STORAGE_KEY));
  const [catalogProducts, setCatalogProducts] = useState([]);
  const [compareItems, setCompareItems] = useState([]);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [accountOpen, setAccountOpen] = useState(false);
  const [bundleOpen, setBundleOpen] = useState(false);
  const [trackerOpen, setTrackerOpen] = useState(false);

  useEffect(() => {
    let active = true;
    getProducts()
      .then((items) => {
        if (active && Array.isArray(items)) setCatalogProducts(items);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {}
  }, [cartItems]);

  useEffect(() => {
    try {
      localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
    } catch {}
  }, [favorites]);

  const handleAddToCart = (product) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [
        ...prev,
        {
          id: product.id,
          title: product.title,
          category: product.category,
          price: product.price,
          quantity: 1,
        },
      ];
    });
  };

  const handleAddBundleToCart = (bundleItems) => {
    if (!Array.isArray(bundleItems) || !bundleItems.length) return;
    setCartItems((prev) => {
      const next = [...prev];
      for (const product of bundleItems) {
        const idx = next.findIndex((item) => item.id === product.id);
        if (idx >= 0) {
          next[idx] = { ...next[idx], quantity: next[idx].quantity + 1 };
        } else {
          next.push({
            id: product.id,
            title: product.title,
            category: product.category,
            price: product.price,
            quantity: 1,
          });
        }
      }
      return next;
    });
  };

  const handleUpdateQuantity = (productId, nextQuantity) => {
    if (nextQuantity <= 0) {
      setCartItems((prev) => prev.filter((item) => item.id !== productId));
      return;
    }
    setCartItems((prev) =>
      prev.map((item) => (item.id === productId ? { ...item, quantity: nextQuantity } : item))
    );
  };

  const handleRemoveItem = (productId) => {
    setCartItems((prev) => prev.filter((item) => item.id !== productId));
  };

  const handleClearCart = () => setCartItems([]);

  const handleToggleFavorite = (product) => {
    setFavorites((prev) => {
      const exists = prev.some((item) => item.id === product.id);
      return exists ? prev.filter((item) => item.id !== product.id) : [...prev, product];
    });
  };

  const handleToggleCompare = (product) => {
    setCompareItems((prev) => {
      if (prev.some((item) => String(item.id) === String(product.id))) {
        return prev.filter((item) => String(item.id) !== String(product.id));
      }
      if (prev.length >= 3) return [...prev.slice(1), product];
      return [...prev, product];
    });
  };

  const cartCount = cartItems.reduce((sum, item) => sum + (item.quantity || 1), 0);
  const cartSubtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <BrowserRouter basename="/kr5-react-shop">
      <div className="app-shell">
        <Header
          onOpenAccount={() => setAccountOpen(true)}
          onOpenBundles={() => setBundleOpen(true)}
          onOpenTracker={() => setTrackerOpen(true)}
          favoritesCount={favorites.length}
          cartCount={cartCount}
        />

        <main className="container main-content">
          <Routes>
            <Route
              path="/"
              element={
                <HomePage
                  onAddToCart={handleAddToCart}
                  onQuickView={setQuickViewProduct}
                  onToggleCompare={handleToggleCompare}
                  onToggleFavorite={handleToggleFavorite}
                  onOpenBundles={() => setBundleOpen(true)}
                  favorites={favorites}
                  compareItems={compareItems}
                />
              }
            />
            <Route
              path="/catalog"
              element={
                <CatalogPage
                  onAddToCart={handleAddToCart}
                  onQuickView={setQuickViewProduct}
                  onToggleCompare={handleToggleCompare}
                  onToggleFavorite={handleToggleFavorite}
                  favorites={favorites}
                  compareItems={compareItems}
                />
              }
            />
            <Route path="/catalog/:productId" element={<ProductPage onAddToCart={handleAddToCart} />} />
            <Route path="/about" element={<AboutPage />} />
            <Route
              path="/order"
              element={
                <OrderPage
                  cartItems={cartItems}
                  onClearCart={handleClearCart}
                  onOrderCreated={saveOrderToHistory}
                />
              }
            />
            <Route
              path="/cart"
              element={
                <CartPage
                  items={cartItems}
                  onUpdateQuantity={handleUpdateQuantity}
                  onRemoveItem={handleRemoveItem}
                  onClearCart={handleClearCart}
                />
              }
            />
            <Route path="/contacts" element={<ContactsPage />} />
            <Route path="/faq" element={<FaqPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>

        <Footer
          onOpenAccount={() => setAccountOpen(true)}
          onOpenBundles={() => setBundleOpen(true)}
          onOpenTracker={() => setTrackerOpen(true)}
        />

        <AccountDrawer
          isOpen={accountOpen}
          onClose={() => setAccountOpen(false)}
          favorites={favorites}
          onToggleFavorite={handleToggleFavorite}
          onAddToCart={handleAddToCart}
        />

        <BundleBuilder
          isOpen={bundleOpen}
          onClose={() => setBundleOpen(false)}
          products={catalogProducts}
          onAddBundleToCart={handleAddBundleToCart}
        />

        <OrderTrackerModal
          isOpen={trackerOpen}
          onClose={() => setTrackerOpen(false)}
          cartSubtotal={cartSubtotal}
        />

        <QuickViewModal
          product={quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
          onAddToCart={handleAddToCart}
        />

        {compareItems.length > 0 && (
          <CompareBar
            items={compareItems}
            onRemove={(id) =>
              setCompareItems((prev) => prev.filter((item) => String(item.id) !== String(id)))
            }
            onClear={() => setCompareItems([])}
          />
        )}

        <ChatWidget />
      </div>
    </BrowserRouter>
  );
}