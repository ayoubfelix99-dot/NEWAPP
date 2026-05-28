import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Home from './pages/Home';
import Products from './pages/Products';
import Checkout from './pages/Checkout';
import Admin from './pages/Admin';
import Reagents from './pages/Reagents';
import Chat from './components/Chat';
import { ShoppingCartIcon, UserIcon } from '@heroicons/react/24/outline';

const App = () => {
  return (
    <Router>
      <div className="min-h-screen flex flex-col">
        <header className="border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex-shrink-0 flex items-center">
                <Link to="/" className="text-2xl font-bold tracking-widest uppercase">Project Orochi</Link>
              </div>
              <nav className="hidden md:flex space-x-8">
                <Link to="/products" className="text-gray-900 hover:text-gray-600 px-3 py-2 text-sm font-medium tracking-widest uppercase">Shop</Link>
                <Link to="/reagents" className="text-gray-900 hover:text-gray-600 px-3 py-2 text-sm font-medium tracking-widest uppercase">Lab Tracker</Link>
              </nav>
              <div className="flex items-center space-x-4">
                <Link to="/admin" className="text-gray-400 hover:text-gray-500">
                  <UserIcon className="h-6 w-6" aria-hidden="true" />
                </Link>
                <Link to="/checkout" className="text-gray-400 hover:text-gray-500">
                  <ShoppingCartIcon className="h-6 w-6" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/products" element={<Products />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="/reagents" element={<Reagents />} />
          </Routes>
        </main>

        <Chat />
      </div>
    </Router>
  );
};

export default App;
