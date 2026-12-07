export interface PublishedHotelGalleryImage {
  url: string;
  alt: string;
}

export interface PublishedHotel {
  id: string;
  slug: string;
  name: string;
  propertyType: string;
  shortDescription: string;
  description: string;
  city: string;
  locationLine: string;
  address: string;
  phone: string;
  websiteUrl: string;
  mapsUrl: string;
  ratingLabel: string;
  reviewSummary: string;
  highlights: string[];
  heroImageUrl: string;
  cardImageUrl: string;
  gallery: PublishedHotelGalleryImage[];
  featured: boolean;
  displayOrder: number;
}