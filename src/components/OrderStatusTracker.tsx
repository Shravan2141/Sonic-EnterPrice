'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Clock, Truck, PackageCheck, AlertCircle } from 'lucide-react';
import { LiveOrderStatus } from '@/types';

async function fetchOrderStatusFromApi(orderId: string): Promise<LiveOrderStatus> {
  const res = await fetch(`/api/orders/${encodeURIComponent(orderId)}/status`);
  if (!res.ok) throw new Error('Failed to fetch order status');
  return res.json();
}

interface OrderStatusTrackerProps {
  orderId?: string;
  orderStatus?: LiveOrderStatus;
}

export function OrderStatusTracker({ orderId, orderStatus: initialStatus }: OrderStatusTrackerProps) {
  const [orderStatus, setOrderStatus] = useState<LiveOrderStatus | null>(initialStatus || null);
  const [loading, setLoading] = useState(!initialStatus);

  useEffect(() => {
    if (initialStatus) {
      setOrderStatus(initialStatus);
      setLoading(false);
    } else if (orderId) {
      setLoading(true);
      fetchOrderStatusFromApi(orderId).then((status) => {
        setOrderStatus(status);
        setLoading(false);
      });
    }
  }, [orderId, initialStatus]);

  if (loading || !orderStatus) {
    return (
      <div className="glass-card p-6 text-center text-xs text-zinc-500 dark:text-zinc-400">
        Loading real-time order delivery status...
      </div>
    );
  }

  const steps = [
    { title: 'Payment Verified', icon: CheckCircle2 },
    { title: 'Processing & Packing', icon: Clock },
    { title: 'Dispatched Courier', icon: Truck },
    { title: 'Delivered', icon: PackageCheck },
  ];

  return (
    <div className="glass-card p-6 border border-red-500/20 space-y-6">
      {/* Order Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 pb-4 border-b border-zinc-200 dark:border-zinc-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase rounded-full bg-red-500/10 dark:bg-red-950/80 text-red-600 dark:text-red-400 border border-red-500/30">
              Firestore Live Listener
            </span>
            <span className="text-xs text-zinc-500 dark:text-zinc-400 font-mono">ID: {orderStatus.orderId}</span>
          </div>
          <h2 className="text-xl font-extrabold text-zinc-900 dark:text-foreground mt-1">Delivery Tracking</h2>
        </div>

        <div className="text-left sm:text-right">
          <span className="text-xs text-zinc-500 dark:text-zinc-400 block">Estimated Handoff</span>
          <span className="text-sm font-bold text-red-600 dark:text-red-400">
            {orderStatus.estimatedDelivery || 'Tomorrow by 5:00 PM'}
          </span>
        </div>
      </div>

      {/* Progress Timeline Stepper */}
      <div className="relative py-4">
        {/* Connecting Line */}
        <div className="absolute top-1/2 left-6 right-6 h-1 bg-zinc-200 dark:bg-zinc-800 -translate-y-1/2 z-0 hidden sm:block" />
        <div
          className="absolute top-1/2 left-6 h-1 bg-gradient-to-r from-red-600 to-emerald-500 -translate-y-1/2 z-0 hidden sm:block transition-all duration-500"
          style={{ width: `${((orderStatus.currentStep - 1) / 3) * 100}%` }}
        />

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 relative z-10">
          {steps.map((step, idx) => {
            const stepNum = idx + 1;
            const isCompleted = stepNum <= orderStatus.currentStep;
            const isCurrent = stepNum === orderStatus.currentStep;
            const Icon = step.icon;

            return (
              <div key={step.title} className="flex sm:flex-col items-center gap-3 sm:text-center">
                <motion.div
                  initial={{ scale: 0.8 }}
                  animate={{ scale: isCurrent ? 1.15 : 1 }}
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center border transition-all ${
                    isCompleted
                      ? 'bg-red-600 border-red-400 text-white shadow-lg shadow-red-600/40'
                      : 'bg-zinc-100 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-400 dark:text-zinc-500'
                  }`}
                >
                  <Icon className="w-6 h-6" />
                </motion.div>

                <div>
                  <h4
                    className={`text-xs font-bold ${
                      isCompleted ? 'text-zinc-900 dark:text-foreground' : 'text-zinc-400 dark:text-zinc-500'
                    }`}
                  >
                    {step.title}
                  </h4>
                  <span className="text-[10px] text-zinc-500 dark:text-zinc-400 block mt-0.5">
                    {isCompleted ? 'Completed' : 'Pending'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Timeline Event Log */}
      <div className="space-y-3 pt-4 border-t border-zinc-200 dark:border-zinc-800">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          Real-time Event Timeline
        </h4>
        <div className="space-y-2">
          {orderStatus.timeline.map((event, idx) => (
            <div
              key={idx}
              className={`p-3 rounded-xl border flex items-start gap-3 text-xs ${
                event.completed
                  ? 'bg-zinc-100 dark:bg-zinc-900/60 border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200'
                  : 'bg-zinc-50 dark:bg-zinc-950/40 border-zinc-200 dark:border-zinc-900 text-zinc-500'
              }`}
            >
              {event.completed ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 mt-0.5 flex-shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-zinc-400 dark:text-zinc-600 mt-0.5 flex-shrink-0" />
              )}
              <div className="flex-1">
                <div className="flex justify-between items-center">
                  <span className="font-bold">{event.title}</span>
                  <span className="text-[10px] font-mono text-zinc-500 dark:text-zinc-400">{event.timestamp}</span>
                </div>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">{event.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
