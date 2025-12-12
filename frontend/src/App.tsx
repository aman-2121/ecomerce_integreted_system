import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Products from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import Orders from './pages/Orders';
import PaymentSuccess from './pages/PaymentSuccess';
import Admin from './pages/Admin';
import { useAuth } from './context/AuthContext';
import './index.css';

function App() {
  const { user } = useAuth();

  return (

    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">

      <Navbar />
      <main className="container mx-auto px-4 py-8">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Products />} />
          <Route path="/products/:id" element={<ProductDetail />} />
          <Route path="/cart" element={<Cart />} />
          <Route
            path="/checkout"
            element={user ? <Checkout /> : <Navigate to="/login" />}
          />
          <Route
            path="/login"
            element={!user ? <Login /> : user.role === 'admin' ? <Navigate to="/admin" /> : <Navigate to="/" />}
          />
          <Route
            path="/register"
            element={!user ? <Register /> : user.role === 'admin' ? <Navigate to="/admin" /> : <Navigate to="/" />}
          />
          <Route
            path="/profile"
            element={user ? <Profile /> : <Navigate to="/login" />}
          />
          <Route
            path="/orders"
            element={user ? <Orders /> : <Navigate to="/login" />}
          />
          <Route
            path="/admin"
            element={user && user.role === 'admin' ? <Admin /> : <Navigate to="/login" />}
          />
          <Route path="/payment/success" element={<PaymentSuccess />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
