import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Checkout = () => {
  const [email, setEmail] = useState('client@example.com');
  const [password, setPassword] = useState('password');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [cart, setCart] = useState<any[]>([]);

  useEffect(() => {
    setCart(JSON.parse(localStorage.getItem('cart') || '[]'));
  }, []);

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) {
      setMessage('Cart is empty.');
      return;
    }
    setLoading(true);
    try {
      let token = '';
      try {
        const loginRes = await axios.post('/api/auth/login', { email, password });
        token = loginRes.data.token;
      } catch (_err) {
        await axios.post('/api/auth/register', { email, password, name: 'Client User' });
        const loginRes = await axios.post('/api/auth/login', { email, password });
        token = loginRes.data.token;
      }
      localStorage.setItem('token', token);

      const items = cart.map((item: any) => ({
        productId: item.productId,
        quantity: item.quantity,
      }));

      await axios.post('/api/orders', { items }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      localStorage.removeItem('cart');
      setCart([]);
      setMessage('Order placed successfully! Live chat is now available.');
      window.dispatchEvent(new Event('orderPlaced'));
    } catch (_error: any) {
      setMessage('Error: ' + (_error.response?.data?._error || _error.message));
    } finally {
      setLoading(false);
    }
  };

  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="max-w-md mx-auto">
        <h1 className="text-3xl font-extrabold text-gray-900 mb-8">Checkout</h1>

        <div className="mb-8 border p-4 bg-gray-50">
          <h2 className="text-xl font-bold mb-4">Cart Summary</h2>
          {cart.length === 0 ? (
            <p>Your cart is empty.</p>
          ) : (
            <ul>
              {cart.map((item, idx) => (
                <li key={idx} className="flex justify-between border-b py-2">
                  <span>{item.name} x {item.quantity}</span>
                  <span>${(item.price * item.quantity).toFixed(2)}</span>
                </li>
              ))}
              <li className="flex justify-between font-bold pt-4">
                <span>Total:</span>
                <span>${total.toFixed(2)}</span>
              </li>
            </ul>
          )}
        </div>

        <form onSubmit={handleCheckout} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700">Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full border p-2" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full border p-2" required />
          </div>
          {message && <div className="p-4 bg-gray-100">{message}</div>}
          <button type="submit" disabled={loading || cart.length === 0} className="w-full bg-black text-white p-2 uppercase tracking-widest disabled:opacity-50">Place Order</button>
        </form>
      </div>
    </div>
  );
};

export default Checkout;
