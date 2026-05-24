import { useState, type ChangeEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CreditCard, ShieldCheck, Lock, CheckCircle, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';

export default function Checkout() {
  const [step, setStep] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const { items, total, removeFromCart, clearCart } = useCart();
  const [location, setLocation] = useState('');

  // Example location-based logic for delivery fee
  const deliveryFee = location.toLowerCase().includes('lagos') ? 2500 : 5000;
  const grandTotal = total + (items.length > 0 ? deliveryFee : 0);

  const handlePay = () => {
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      clearCart();
      setStep(3);
    }, 2000);
  };

  if (items.length === 0 && step !== 3) {
    return (
      <div className="pt-32 pb-24 px-6 max-w-5xl mx-auto text-center h-screen flex flex-col justify-center items-center space-y-8">
        <h1 className="text-5xl font-serif italic">Your Bag is Empty</h1>
        <p className="text-white/40 italic">You have not yet selected any masterpieces for acquisition.</p>
        <Link to="/shop/watches" className="px-12 py-5 bg-white text-black text-xs uppercase tracking-widest font-bold">Explore Collection</Link>
      </div>
    );
  }

  return (
    <div className="pt-32 pb-24 px-6 max-w-5xl mx-auto">
      <header className="text-center mb-16 space-y-4">
        <h1 className="text-5xl font-serif">Secure Acquisition</h1>
        <p className="text-white/40 italic">Review your selection and finalize the transaction.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
        {/* Left Col: Order Summary */}
        <div className="space-y-8">
          <div className="bg-stone-900/30 border border-white/5 rounded-2xl p-8 space-y-6">
            <h3 className="text-xs uppercase tracking-[0.2em] font-bold text-white/40">Order Manifest</h3>
            <div className="space-y-6 max-h-96 overflow-y-auto pr-4 custom-scrollbar">
              {items.map(item => (
                <div key={item.id} className="flex items-center space-x-4 group">
                  <div className="w-16 h-20 bg-stone-800 rounded overflow-hidden">
                    <img src={item.imageUrls?.[0]} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-serif italic">{item.name}</p>
                    <p className="text-xs uppercase text-white/30 tracking-widest mt-1">Qty: {item.quantity}</p>
                    <button 
                      onClick={() => removeFromCart(item.id)}
                      className="text-[11px] uppercase tracking-widest text-red-500/50 hover:text-red-500 mt-1 transition-colors"
                    >
                      Remove
                    </button>
                  </div>
                  <p className="text-sm font-mono text-primary-gold">₦{(item.price * item.quantity).toLocaleString()}</p>
                </div>
              ))}
            </div>
            <div className="pt-6 border-t border-white/5 space-y-4 text-xs">
              <div className="flex justify-between text-white/50">
                <span className="uppercase tracking-widest">Subtotal</span>
                <span>₦{total.toLocaleString()}.00</span>
              </div>
              <div className="flex justify-between text-white/50 border-b border-white/5 pb-4">
                <span className="uppercase tracking-widest">Security & Transit</span>
                <span>{location ? `₦${deliveryFee.toLocaleString()}.00` : 'Estimate at step 2'}</span>
              </div>
              <div className="flex justify-between text-lg font-serif italic pt-4">
                <span>Total Commitment</span>
                <span className="text-primary-gold">₦{grandTotal.toLocaleString()}.00</span>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-3 text-xs uppercase tracking-widest text-white/30 px-4">
            <ShieldCheck size={14} className="text-emerald-500" />
            <span>256-bit Encrypted Transaction &bull; Insured Delivery</span>
          </div>
        </div>

        {/* Right Col: Payment Flow */}
        <div className="bg-stone-900 border border-white/5 rounded-2xl p-8 relative overflow-hidden">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div 
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8"
              >
                <div className="space-y-4">
                  <h3 className="text-lg font-serif italic border-b border-white/5 pb-2">Shipping Details</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <CheckoutInput placeholder="First Name" />
                    <CheckoutInput placeholder="Last Name" />
                  </div>
                  <CheckoutInput 
                    placeholder="City / State (e.g. Lagos, Abuja)" 
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                  />
                  <div className="p-3 bg-stone-800/50 rounded-lg">
                    <p className="text-xs uppercase tracking-widest text-white/30 mb-1">Estimated Delivery Fee</p>
                    <p className="font-serif italic text-base text-primary-gold">₦{deliveryFee.toLocaleString()} (Location Based)</p>
                  </div>
                  <CheckoutInput placeholder="Full Address Details" />
                </div>
                <button 
                  onClick={() => setStep(2)}
                  className="w-full py-5 bg-white text-black text-xs uppercase tracking-widest font-bold hover:bg-stone-200 transition-all flex items-center justify-center"
                >
                  Proceed to Escrow
                </button>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div 
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8"
              >
                <div className="space-y-2">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-serif italic">Payment Provider</h3>
                    <div className="flex space-x-2 grayscale opacity-50">
                      <CreditCard size={20} />
                      <Lock size={18} />
                    </div>
                  </div>
                  <CheckoutInput placeholder="Cardholder Name" />
                  <CheckoutInput placeholder="Card Number" />
                  <div className="grid grid-cols-2 gap-4">
                    <CheckoutInput placeholder="MM/YY" />
                    <CheckoutInput placeholder="CVC" />
                  </div>
                </div>
                <div className="p-4 bg-emerald-500/5 border border-emerald-500/20 rounded-lg flex items-center space-x-4">
                  <Lock size={16} className="text-emerald-500" />
                  <p className="text-[11px] text-emerald-500/70 uppercase tracking-widest">Your financial credentials are never stored on our servers.</p>
                </div>
                <button 
                  onClick={handlePay}
                  disabled={isProcessing}
                  className="w-full py-5 bg-primary-gold text-black text-xs uppercase tracking-widest font-bold hover:bg-white transition-all disabled:opacity-50"
                >
                  {isProcessing ? "Authorizing..." : "Finalize Acquisition"}
                </button>
                <button onClick={() => setStep(1)} className="w-full text-xs text-white/30 uppercase tracking-widest hover:text-white">Modify Shipping</button>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div 
                key="step3"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="h-96 flex flex-col items-center justify-center text-center space-y-6"
              >
                <CheckCircle size={64} className="text-emerald-500 mb-4" />
                <h3 className="text-3xl font-serif">Success</h3>
                <p className="text-white/50 italic leading-loose">
                  Your commitment has been recorded. Our logistical team will prepare your items for insured transit immediately.
                </p>
                <p className="text-xs uppercase tracking-widest text-white/20">Transaction ID: AMB-928374-X</p>
                <Link to="/" className="pt-8 text-xs uppercase tracking-widest border-b border-white/20 hover:border-white pb-2">Return to Boutique</Link>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

function CheckoutInput({ placeholder, value, onChange }: { placeholder: string, value?: string, onChange?: (e: ChangeEvent<HTMLInputElement>) => void }) {
  return (
    <input 
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      className="w-full bg-black border border-white/10 rounded-lg p-4 text-base focus:border-primary-gold outline-none italic placeholder:text-white/20"
    />
  );
}
