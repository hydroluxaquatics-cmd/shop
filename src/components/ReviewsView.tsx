import { FormEvent, useState } from 'react';
import { MessageSquarePlus, Star } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { PRODUCTS } from '../data/catalog';
import { useStore } from '../context/StoreContext';

export function ReviewsView() {
  const { reviews, addReview, openFocusedInfo } = useStore();
  const [ratingFilter, setRatingFilter] = useState<'all' | 5 | 4>('all');
  const [isFormOpen, setIsFormOpen] = useState(false);

  const [author, setAuthor] = useState('');
  const [location, setLocation] = useState('');
  const [productName, setProductName] = useState(PRODUCTS[0].name);
  const [variantSummary, setVariantSummary] = useState('75L (20 Gal) · Deep Navy');
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const hasReviews = reviews.length > 0;
  const averageRating = hasReviews
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : null;

  const visibleReviews =
    ratingFilter === 'all' ? reviews : reviews.filter((r) => r.rating === ratingFilter);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!author.trim() || !title.trim() || !comment.trim()) {
      setFormError('Please fill in your name, review headline, and feedback.');
      return;
    }
    const saved = await addReview({
      author: author.trim(),
      location: location.trim() || 'Philippines',
      productName,
      variantSummary: variantSummary.trim() || 'Standard Configuration',
      rating,
      title: title.trim(),
      comment: comment.trim(),
    });
    if (!saved) {
      setFormError('Please sign in with Google when prompted to publish a verified review.');
      return;
    }
    setAuthor('');
    setLocation('');
    setTitle('');
    setComment('');
    setRating(5);
    setIsFormOpen(false);
  };

  return (
    <main className="py-7 sm:py-12 lg:py-16 bg-[#F6FAFC]/60 min-h-[75vh]">
      <div className="max-w-[1100px] mx-auto px-4 sm:px-6 space-y-5 sm:space-y-8">
        {/* Top Rating Summary Card */}
        <div className="bg-white/95 border border-[#DCE7EE] rounded-2xl p-4 sm:p-6 lg:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-6">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-black">
              Customer Reviews
            </div>
            <div className="mt-1.5 flex flex-wrap items-baseline gap-3 sm:gap-4">
              {averageRating ? (
                <span className="text-4xl font-bold text-black tabular-nums">
                  {averageRating}
                </span>
              ) : (
                <span className="font-display text-2xl font-bold text-black">Not yet rated</span>
              )}
              <div
                className={`flex items-center gap-1 ${hasReviews ? 'text-black' : 'text-black/20'}`}
                aria-label={averageRating ? `${averageRating} out of 5 stars` : 'No ratings yet'}
              >
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className={`w-4 h-4 ${hasReviews ? 'fill-current' : ''}`} />
                ))}
              </div>
              <span className="text-sm text-black/70 font-mono tabular-nums">
                {reviews.length} {reviews.length === 1 ? 'Review' : 'Reviews'}
              </span>
            </div>
            <p className="mt-2 text-sm text-black/75">
              {hasReviews
                ? 'Real feedback from aquarists running HydroLux All-in-One systems, LED bars, oxygen pumps, and heaters.'
                : 'No ratings have been submitted yet. Be the first HydroLux customer to review your tank or hardware.'}
            </p>
          </div>

          <motion.button
            type="button"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setIsFormOpen((prev) => !prev)}
            className="glossy-clickable-dark self-start md:self-auto px-5 py-2.5 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white text-sm font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {isFormOpen ? 'Cancel Review' : 'Write a Review'}
          </motion.button>
        </div>

        {/* Interactive Review Submission Form */}
        <AnimatePresence>
          {isFormOpen && (
            <motion.form
              key="review-form"
              initial={{ opacity: 0, y: -6, scale: 0.99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.99 }}
              transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
              onSubmit={handleSubmit}
              className="bg-white border border-[#0D9488]/50 rounded-2xl p-6 lg:p-8 space-y-5"
            >
              <h2 className="font-display text-lg font-bold text-black">
                Share Your Aquarium Experience
              </h2>

              {formError && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-black">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-black mb-1">Your Name</label>
                  <input
                    type="text"
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    placeholder="Sofia Reyes"
                    className="w-full px-3.5 py-2.5 text-sm text-black rounded-lg border border-[#DCE7EE] focus:outline-none focus:border-[#0D9488]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-black mb-1">
                    City / Province
                  </label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Quezon City, Metro Manila"
                    className="w-full px-3.5 py-2.5 text-sm text-black rounded-lg border border-[#DCE7EE] focus:outline-none focus:border-[#0D9488]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-black mb-1">Product</label>
                  <select
                    value={productName}
                    onChange={(e) => setProductName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm text-black rounded-lg border border-[#DCE7EE] bg-white focus:outline-none focus:border-[#0D9488]"
                  >
                    {PRODUCTS.map((p) => (
                      <option key={p.id} value={p.name}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-black mb-1">
                    Size &amp; Finish
                  </label>
                  <input
                    type="text"
                    value={variantSummary}
                    onChange={(e) => setVariantSummary(e.target.value)}
                    placeholder="75L (20 Gal) · Aquatic Teal"
                    className="w-full px-3.5 py-2.5 text-sm text-black rounded-lg border border-[#DCE7EE] focus:outline-none focus:border-[#0D9488]"
                  />
                </div>
              </div>

              <div>
                <span className="block text-xs font-medium text-black mb-1.5">Star Rating</span>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((num) => (
                    <motion.button
                      key={num}
                      type="button"
                      whileTap={{ scale: 0.85 }}
                      onClick={() => setRating(num)}
                      aria-label={`Rate ${num} stars`}
                      className="p-1 cursor-pointer"
                    >
                      <Star
                        className={`w-6 h-6 transition-colors ${
                          num <= rating
                            ? 'text-black fill-current'
                            : 'text-black/20 hover:text-black/50'
                        }`}
                      />
                    </motion.button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-black mb-1">
                  Review Headline
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Clean setup and whisper-quiet aeration"
                  className="w-full px-3.5 py-2.5 text-sm text-black rounded-lg border border-[#DCE7EE] focus:outline-none focus:border-[#0D9488]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-black mb-1">Your Review</label>
                <textarea
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Tell fellow aquarists about water clarity, fish health, and build quality..."
                  className="w-full px-3.5 py-2.5 text-sm text-black rounded-lg border border-[#DCE7EE] focus:outline-none focus:border-[#0D9488]"
                />
              </div>

              <motion.button
                type="submit"
                whileTap={{ scale: 0.97 }}
                className="glossy-clickable-dark px-6 py-2.5 rounded-lg bg-[#0A2342] hover:bg-[#0D9488] text-white text-sm font-bold transition-colors cursor-pointer"
              >
                Publish Review
              </motion.button>
            </motion.form>
          )}
        </AnimatePresence>

        {/* Empty State vs Filter & Review Grid */}
        {!hasReviews ? (
          <div className="p-10 sm:p-14 rounded-2xl bg-white border border-[#DCE7EE] text-center space-y-4">
            <div className="w-12 h-12 rounded-xl bg-[#0D9488] flex items-center justify-center mx-auto text-white">
              <MessageSquarePlus className="w-6 h-6" />
            </div>
            <h2 className="font-display text-xl font-bold text-black">No customer reviews yet</h2>
            <p className="text-sm text-black/75 max-w-md mx-auto leading-relaxed">
              This collection has not been rated yet. Once you set up your HydroLux aquarium or
              hardware, come back to share your experience.
            </p>
            {!isFormOpen && (
              <motion.button
                type="button"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setIsFormOpen(true)}
                className="glossy-clickable-dark inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0A2342] hover:bg-[#0D9488] text-white text-sm font-bold transition-colors cursor-pointer"
              >
                Write the First Review
              </motion.button>
            )}
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-1 p-1 bg-white border border-[#DCE7EE] rounded-lg">
                {[
                  { id: 'all' as const, label: 'All Ratings' },
                  { id: 5 as const, label: '5 Stars' },
                  { id: 4 as const, label: '4 Stars' },
                ].map((tab) => (
                  <motion.button
                    key={tab.id}
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={() => setRatingFilter(tab.id)}
                    className={`px-3.5 py-1.5 text-xs font-bold rounded-md transition-colors cursor-pointer ${
                      ratingFilter === tab.id
                        ? 'glossy-clickable-dark bg-[#0A2342] text-white'
                        : 'glossy-clickable bg-white text-black'
                    }`}
                  >
                    {tab.label}
                  </motion.button>
                ))}
              </div>
              <span className="text-xs text-black/70 font-mono tabular-nums">
                Showing {visibleReviews.length} {visibleReviews.length === 1 ? 'review' : 'reviews'}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {visibleReviews.map((review) => (
                <motion.button
                  key={review.id}
                  type="button"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                  onClick={() =>
                    openFocusedInfo({
                      kicker: `${review.productName} · ${review.variantSummary}`,
                      title: review.title,
                      body: review.comment,
                      detail: `${review.rating}/5 stars · ${review.author} (${review.location}) · ${review.createdAt}`,
                    })
                  }
                  className="info-glow-card p-6 rounded-2xl bg-white border border-[#DCE7EE] flex flex-col justify-between gap-4 text-left cursor-pointer"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-1 text-black">
                        {Array.from({ length: review.rating }).map((_, idx) => (
                          <Star key={idx} className="w-4 h-4 fill-current" />
                        ))}
                      </div>
                      <span className="text-xs text-black/65 font-mono tabular-nums">
                        {review.createdAt}
                      </span>
                    </div>

                    <h3 className="mt-3 font-display text-base font-bold text-black">
                      {review.title}
                    </h3>
                    <p className="mt-2 text-sm text-black/75 leading-relaxed">{review.comment}</p>
                  </div>

                  <div className="pt-3 border-t border-[#EDF4F7] text-xs text-black/70 space-y-0.5 w-full">
                    <div className="flex items-center justify-between gap-2 font-bold text-black">
                      <span>
                        {review.author} · {review.location}
                      </span>
                      <span className="text-[11px] font-medium text-[#0D9488]">Click to zoom</span>
                    </div>
                    <div>
                      {review.productName} · {review.variantSummary}
                    </div>
                  </div>
                </motion.button>
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
