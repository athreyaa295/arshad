import { FiStar } from 'react-icons/fi';

export default function StarRating({ rating = 0, numReviews, size = 'md', interactive = false, onRate }) {
  const sizes = {
    sm: { star: 12, gap: 0.5 },
    md: { star: 16, gap: 1 },
    lg: { star: 22, gap: 1.5 },
  };
  const { star, gap } = sizes[size] || sizes.md;

  return (
    <div className="flex items-center" style={{ gap: `${gap * 4}px` }}>
      {[1, 2, 3, 4, 5].map(star_val => {
        const filled = star_val <= Math.round(rating);
        return (
          <button
            key={star_val}
            type="button"
            disabled={!interactive}
            onClick={() => interactive && onRate && onRate(star_val)}
            className={`${interactive ? 'cursor-pointer hover:scale-125' : 'cursor-default'} transition-transform`}
          >
            <svg
              width={star}
              height={star}
              viewBox="0 0 24 24"
              fill={filled ? '#f59e0b' : 'none'}
              stroke={filled ? '#f59e0b' : '#475569'}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
            </svg>
          </button>
        );
      })}
      {numReviews !== undefined && (
        <span className={`text-dark-400 ${size === 'sm' ? 'text-xs' : 'text-sm'} ml-1`}>
          ({numReviews})
        </span>
      )}
    </div>
  );
}
