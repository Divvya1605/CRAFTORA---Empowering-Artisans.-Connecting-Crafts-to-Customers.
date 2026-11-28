import { Route, Routes, useNavigate } from 'react-router-dom';
import { CartProvider } from './features/cart/CartContext.jsx';
import MainLayout from './layouts/MainLayout.jsx';

import Home from './pages/Home.jsx';
import Explore from './pages/Explore.jsx';
import ProductDetails from './pages/ProductDetails.jsx';
import Artisans from './pages/Artisans.jsx';
import ArtisanProfile from './pages/ArtisanProfile.jsx';
import CraftFinder from './pages/CraftFinder.jsx';
import NotFound from './pages/NotFound.jsx';

import Cart from './pages/Cart.jsx';
import Checkout from './pages/Checkout.jsx';
import OrderSuccess from './pages/OrderSuccess.jsx';

import ArtisanDashboard from './pages/ArtisanDashboard.jsx';

function CartRoute() {
  const navigate = useNavigate();
  return (
    <Cart
      onContinueShopping={() => navigate('/explore')}
      onCheckout={() => navigate('/checkout')}
    />
  );
}

function CheckoutRoute() {
  const navigate = useNavigate();
  return (
    <Checkout
      onBackToCart={() => navigate('/cart')}
      onContinueShopping={() => navigate('/explore')}
      onOrderSuccess={(order) =>
        navigate(`/order-success?orderId=${encodeURIComponent(order.orderId)}`, {
          state: { order },
        })
      }
    />
  );
}

function OrderSuccessRoute() {
  const navigate = useNavigate();
  return (
    <OrderSuccess
      onContinueShopping={() => navigate('/explore')}
      onGoHome={() => navigate('/')}
    />
  );
}

export default function App() {
  return (
    <CartProvider>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/marketplace" element={<Explore />} />
          <Route path="/product/:id" element={<ProductDetails />} />
          <Route path="/artisans" element={<Artisans />} />
          <Route path="/artisan/:id" element={<ArtisanProfile />} />
          <Route path="/craft-finder" element={<CraftFinder />} />
          <Route path="/cart" element={<CartRoute />} />
          <Route path="/checkout" element={<CheckoutRoute />} />
          <Route path="/order-success" element={<OrderSuccessRoute />} />
          <Route path="*" element={<NotFound />} />
        </Route>

        <Route path="/artisan-dashboard" element={<ArtisanDashboard />} />
        <Route path="/artisan-dashboard/*" element={<ArtisanDashboard />} />
        <Route path="/dashboard" element={<ArtisanDashboard />} />
      </Routes>
    </CartProvider>
  );
}
