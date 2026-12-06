'use client';

import React, { useEffect, useState } from 'react';
import { Minus, Plus, Trash2, X } from 'lucide-react';
import {
  PRODUCTS,
  calculateCartTotals,
  getProductById,
  type CartItem,
  type ProductId,
} from '@/lib/products';
import CartonCardArt from './CartonCardArt';

interface BagDrawerProps {
  open: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (productId: ProductId, delta: number) => void;
  onRemoveItem: (productId: ProductId) => void;
  onClearBag: () => void;
  onQuickAddFirst: () => void;
}

export default function BagDrawer({
  open,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearBag,
  onQuickAddFirst,
}: BagDrawerProps) {
  const [checkoutDone, setCheckoutDone] = useState(false);
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const totals = calculateCartTotals(items);

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !trimmed.includes('@')) {
      setEmailError('Enter a valid email address for your Lisbon batch receipt.');
      return;
    }
    setEmailError('');
    setCheckoutDone(true);
    onClearBag();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/35"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
      onClick={onClose}
    >
      <aside
        data-testid="bag-drawer"
        className="w-full max-w-md bg-white text-[#141418] h-full flex flex-col justify-between shadow-2xl border-l border-[#141418]/10"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#141418]/10 flex items-center justify-between">
          <h2 className="text-base font-semibold tracking-tight text-[#141418] tabular-nums">
            Bag ({totals.totalUnits})
          </h2>
          <button
            type="button"
            onClick={() => {
              setCheckoutDone(false);
              onClose();
            }}
            aria-label="Close bag"
            className="p-2 -mr-2 text-[#141418]/65 hover:text-[#141418] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {checkoutDone ? (
            <div
              data-testid="checkout-confirmed"
              className="py-12 space-y-4"
            >
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#141418]/50">
                Order confirmed
              </p>
              <h3 className="text-2xl font-semibold text-[#141418]">
                Batch #402 reserved in Lisbon.
              </h3>
              <p className="text-sm text-[#141418]/70 leading-relaxed">
                A dispatch confirmation has been prepared for{' '}
                <span className="font-medium text-[#141418]">{email}</span>.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCheckoutDone(false);
                  setEmail('');
                  onClose();
                }}
                className="mt-4 px-5 py-2.5 bg-[#141418] text-white text-xs font-medium tracking-[0.12em] uppercase"
              >
                Continue browsing
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="py-16 text-center space-y-4">
              <p className="text-sm text-[#141418]/60">
                Your bag is currently empty.
              </p>
              <button
                type="button"
                onClick={onQuickAddFirst}
                className="px-4 py-2 bg-[#141418] text-white text-xs font-medium tracking-[0.12em] uppercase"
              >
                Add {PRODUCTS[0].name}
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[#141418]/10">
              {items.map((item) => {
                const product = getProductById(item.productId);
                return (
                  <li
                    key={item.productId}
                    className="py-5 first:pt-0 flex items-start gap-4"
                  >
                    <CartonCardArt
                      product={product}
                      size="sm"
                      className="w-16 h-22 shrink-0 border border-[#141418]/10"
                    />

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="text-sm font-semibold text-[#141418]">
                            {product.name}
                          </h3>
                          <p className="text-xs text-[#141418]/60 mt-0.5">
                            {product.formatLine}
                          </p>
                        </div>
                        <span className="text-sm font-semibold text-[#141418] tabular-nums">
                          ${product.price * item.quantity}
                        </span>
                      </div>

                      <div className="mt-4 flex items-center justify-between">
                        <div className="inline-flex items-center border border-[#141418]/20">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.productId, -1)}
                            aria-label={`Decrease quantity of ${product.name}`}
                            className="w-8 h-8 flex items-center justify-center hover:bg-[#141418]/5 transition-colors"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-8 text-center text-xs font-mono tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.productId, 1)}
                            aria-label={`Increase quantity of ${product.name}`}
                            className="w-8 h-8 flex items-center justify-center hover:bg-[#141418]/5 transition-colors"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.productId)}
                          aria-label={`Remove ${product.name}`}
                          className="p-1.5 text-[#141418]/45 hover:text-[#141418] transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer Totals & Checkout */}
        {!checkoutDone && items.length > 0 && (
          <form
            onSubmit={handleCheckout}
            className="px-6 py-5 border-t border-[#141418]/10 bg-[#faf9fc] space-y-4"
          >
            <div className="space-y-1.5 text-sm">
              <div className="flex items-center justify-between text-[#141418]/70">
                <span>Subtotal</span>
                <span className="tabular-nums">${totals.subtotal.toFixed(2)}</span>
              </div>
              {totals.discountApplied ? (
                <div className="flex items-center justify-between text-emerald-700 font-medium">
                  <span>3+ item routine discount (15%)</span>
                  <span className="tabular-nums">
                    -${totals.discountAmount.toFixed(2)}
                  </span>
                </div>
              ) : (
                <p className="text-xs text-[#141418]/55">
                  Add {3 - totals.totalUnits} more item
                  {3 - totals.totalUnits === 1 ? '' : 's'} for 15% off.
                </p>
              )}
              <div className="pt-2 border-t border-[#141418]/10 flex items-center justify-between text-base font-semibold text-[#141418]">
                <span>Total</span>
                <span className="tabular-nums">${totals.total.toFixed(2)}</span>
              </div>
            </div>

            <div>
              <label htmlFor="bag-checkout-email" className="sr-only">
                Email for order confirmation
              </label>
              <input
                id="bag-checkout-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (emailError) setEmailError('');
                }}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#141418]/20 text-[#141418] placeholder:text-[#141418]/40 focus:outline-2 focus:outline-[#141418]"
              />
              {emailError && (
                <p className="mt-1 text-xs text-red-600">{emailError}</p>
              )}
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-[#141418] hover:bg-[#2a2a32] text-white text-xs font-medium tracking-[0.12em] uppercase transition-colors"
            >
              Complete order — ${totals.total.toFixed(2)}
            </button>
          </form>
        )}
      </aside>
    </div>
  );
}
