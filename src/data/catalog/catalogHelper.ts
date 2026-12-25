import { CategorySlug, Product, ProductReview } from '../../types/store';

export interface ProductSeed {
  id: string;
  name: string;
  brand: string;
  category: Exclude<CategorySlug, 'all'>;
  categoryLabel: string;
  subCategory: string;
  pricePkr: number;
  originalPricePkr?: number;
  rating: number;
  reviewCount: number;
  stock: number;
  image: string;
  galleryImages: string[];
  description: string;
  colors?: string[];
  sizes?: string[];
  variants?: string[];
  tags: string[];
  specs: { label: string; value: string }[];
  badge?: string;
  badgeTone?: 'tertiary' | 'secondary';
  featured?: boolean;
  isBestSeller?: boolean;
  isTrending?: boolean;
  isNewArrival?: boolean;
  isFlashSale?: boolean;
  studentDiscountExtra?: number;
  reviewAuthor?: string;
  reviewUni?: string;
  reviewComment?: string;
  reviews?: ProductReview[];
}

export function buildProduct(seed: ProductSeed, index: number): Product {
  const discountPct =
    seed.originalPricePkr && seed.originalPricePkr > seed.pricePkr
      ? Math.round(((seed.originalPricePkr - seed.pricePkr) / seed.originalPricePkr) * 100)
      : 0;

  const badge =
    seed.badge ??
    (seed.isFlashSale && discountPct > 0
      ? `-${discountPct}% Flash`
      : discountPct >= 15
      ? `-${discountPct}%`
      : seed.isBestSeller
      ? 'Best Seller'
      : seed.isNewArrival
      ? 'New Arrival'
      : undefined);

  const badgeTone =
    seed.badgeTone ??
    (badge && (badge.includes('%') || badge.includes('Flash') || badge.includes('Drop'))
      ? 'tertiary'
      : 'secondary');

  const variants =
    seed.variants && seed.variants.length > 0
      ? seed.variants
      : seed.colors && seed.colors.length > 0
      ? seed.colors
      : seed.sizes && seed.sizes.length > 0
      ? seed.sizes
      : ['Standard'];

  const slug = seed.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  const reviews: ProductReview[] =
    seed.reviews && seed.reviews.length > 0
      ? seed.reviews
      : [
          {
            id: `rev-${seed.id}-1`,
            author: seed.reviewAuthor || 'Hamza Tariq',
            university: seed.reviewUni || 'NUST Islamabad',
            rating: Math.min(5, Math.max(4, Math.round(seed.rating))),
            date: '24 Nov 2026',
            comment:
              seed.reviewComment ||
              `Genuine ${seed.brand} quality delivered via TCS COD right on time. Great value in PKR.`,
          },
        ];

  return {
    id: seed.id,
    slug,
    name: seed.name,
    brand: seed.brand,
    category: seed.category,
    categoryLabel: seed.categoryLabel,
    subCategory: seed.subCategory,
    tags: Array.from(
      new Set([
        seed.category,
        seed.categoryLabel.toLowerCase(),
        seed.subCategory.toLowerCase(),
        seed.brand.toLowerCase(),
        ...seed.tags.map((t) => t.toLowerCase()),
      ])
    ),
    pricePkr: seed.pricePkr,
    originalPricePkr: seed.originalPricePkr,
    badge,
    badgeTone,
    rating: seed.rating,
    reviewCount: seed.reviewCount,
    stock: seed.stock,
    image: seed.image,
    galleryImages: seed.galleryImages.length > 0 ? seed.galleryImages : [seed.image],
    description: seed.description,
    colors: seed.colors,
    sizes: seed.sizes,
    variants,
    specs: seed.specs,
    featured: seed.featured,
    isBestSeller: seed.isBestSeller,
    isTrending: seed.isTrending,
    isNewArrival: seed.isNewArrival,
    isFlashSale: seed.isFlashSale,
    studentDiscountExtra: seed.studentDiscountExtra,
    createdAtIndex: index,
    reviews,
  };
}
