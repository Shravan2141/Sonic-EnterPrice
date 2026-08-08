'use client';

import React, { useState } from 'react';
import { Star, Send, CheckCircle2 } from 'lucide-react';
import { motion } from 'framer-motion';

interface ReviewFormProps {
  productId: string;
  onReviewSubmitted?: () => void;
}

export function ReviewForm({ productId, onReviewSubmitted }: ReviewFormProps) {
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [userName, setUserName] = useState('');
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userName.trim() || !comment.trim()) return;

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId,
          userName: userName.trim(),
          rating,
          comment: comment.trim(),
        }),
      });

      if (res.ok) {
        setSubmitted(true);
        setUserName('');
        setComment('');
        if (onReviewSubmitted) onReviewSubmitted();
      }
    } catch (err) {
      console.error('Failed to submit review:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="glass-card p-6 border border-zinc-200 dark:border-white/10 space-y-4">
      <h3 className="font-bold text-sm text-zinc-900 dark:text-foreground uppercase tracking-wider flex items-center gap-2">
        <Star className="w-4 h-4 text-red-500 fill-red-500" />
        Write a Verified Customer Review
      </h3>

      {submitted ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="p-4 rounded-xl bg-emerald-500/10 dark:bg-emerald-950/40 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs space-y-1 text-center"
        >
          <CheckCircle2 className="w-6 h-6 mx-auto text-emerald-500 dark:text-emerald-400 mb-1" />
          <p className="font-bold text-sm">Thank You for Your Feedback!</p>
          <p className="text-zinc-600 dark:text-zinc-400">Your review has been verified and posted to the database.</p>
          <button
            onClick={() => setSubmitted(false)}
            className="mt-2 text-xs font-semibold underline hover:text-emerald-600 dark:hover:text-emerald-300 cursor-pointer"
          >
            Submit another review
          </button>
        </motion.div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="text-zinc-700 dark:text-zinc-300 font-semibold block mb-1.5">Rating Score</label>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  className="p-1 text-zinc-400 dark:text-zinc-600 hover:scale-125 transition-transform cursor-pointer"
                >
                  <Star
                    className={`w-5 h-5 ${
                      (hoverRating || rating) >= star
                        ? 'text-red-500 fill-red-500'
                        : 'text-zinc-300 dark:text-zinc-600'
                    }`}
                  />
                </button>
              ))}
              <span className="ml-2 text-xs font-bold text-red-600 dark:text-red-400 font-mono">
                {rating} / 5 Stars
              </span>
            </div>
          </div>

          <div>
            <label className="text-zinc-700 dark:text-zinc-300 font-semibold block mb-1">Your Full Name</label>
            <input
              type="text"
              required
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              placeholder="e.g. Vikram Malhotra"
              className="w-full glass-input px-3.5 py-2.5 rounded-xl"
            />
          </div>

          <div>
            <label className="text-zinc-700 dark:text-zinc-300 font-semibold block mb-1">Your Honest Review</label>
            <textarea
              rows={3}
              required
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Detail build quality, camera clarity, weighing accuracy..."
              className="w-full glass-input px-3.5 py-2.5 rounded-xl"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 rounded-xl glass-button text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
          >
            {isSubmitting ? (
              'Publishing Review...'
            ) : (
              <>
                Publish Review <Send className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </form>
      )}
    </div>
  );
}
