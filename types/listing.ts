export interface ListingPhoto {
  url: string;
  caption?: string;
}

export interface Amenity {
  title: string;
  icon?: string;
}

export interface AmenityGroup {
  title: string;
  amenities: Amenity[];
}

export interface Host {
  name: string;
  avatar?: string;
  isSuperhost: boolean;
  joinedYear?: number;
  about?: string;
}

export interface HouseRule {
  title: string;
  subtitle?: string;
}

export interface ListingData {
  id: string;
  name: string;
  description: string;
  propertyType: string;
  roomType: string;
  city: string;
  country: string;
  lat?: number;
  lng?: number;
  guestCount: number;
  bedroomCount: number;
  bedCount: number;
  bathroomCount: number;
  photos: ListingPhoto[];
  amenityGroups: AmenityGroup[];
  host: Host;
  rating?: number;
  reviewCount?: number;
  houseRules: HouseRule[];
  checkInTime?: string;
  checkOutTime?: string;
  icalUrl?: string;
}
