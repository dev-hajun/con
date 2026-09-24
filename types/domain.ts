export type CategoryCode =
  | "WEB_DEVELOPMENT"
  | "APP_DEVELOPMENT"
  | "MINECRAFT_PLUGIN"
  | "MINECRAFT_SCRIPT"
  | "VIDEO_EDITING"
  | "MOTION_GRAPHICS";

export type IdentityVerificationStatus =
  | "UNVERIFIED"
  | "PENDING"
  | "VERIFIED"
  | "FAILED";

export type ServiceLevel = "BASIC" | "STANDARD" | "PREMIUM";

export type OrderStatus =
  | "PAYMENT_PENDING"
  | "ESCROW_HELD"
  | "IN_PROGRESS"
  | "DELIVERED"
  | "REVISION_REQUESTED"
  | "COMPLETED"
  | "SETTLED"
  | "CANCELED";

export interface Category {
  code: CategoryCode;
  label: string;
  shortLabel: string;
  description: string;
  accent: string;
  markBackground: string;
  markForeground: string;
  index: string;
}

export type DiscoveryTarget = "SERVICES" | "FREELANCERS";

export interface PopularSearchTerm {
  id: string;
  label: string;
  keyword: string;
  target: DiscoveryTarget;
  categoryCode?: CategoryCode;
  rank: number;
}

export interface Freelancer {
  id: string;
  name: string;
  handle: string;
  initials: string;
  categoryCode: CategoryCode;
  headline: string;
  introduction: string;
  skills: string[];
  rating: number;
  reviewCount: number;
  completedOrderCount: number;
  startingPrice: number;
  responseTimeMinutes: number;
  careerYears: number;
  verificationStatus: IdentityVerificationStatus;
  available: boolean;
  avatarTone: string;
}

export interface ServicePackage {
  level: ServiceLevel;
  name: string;
  price: number;
  deliveryDays: number;
  revisions: number;
  features: string[];
}

export interface MarketplaceService {
  id: string;
  sellerId: string;
  categoryCode: CategoryCode;
  title: string;
  summary: string;
  rating: number;
  reviewCount: number;
  startingPrice: number;
  deliveryDays: number;
  coverTone: string;
  coverLabel: string;
  packages: ServicePackage[];
}

export interface Order {
  id: string;
  displayId: string;
  serviceId: string;
  clientName: string;
  sellerName: string;
  title: string;
  status: OrderStatus;
  amount: number;
  dueAt: string;
  createdAt: string;
  progress: number;
}

export interface WalletTransaction {
  id: string;
  type: "CHARGE" | "PAYMENT" | "ESCROW" | "REFUND" | "SETTLEMENT" | "WITHDRAWAL";
  title: string;
  amount: number;
  createdAt: string;
  status: "COMPLETED" | "PENDING";
}

export interface Message {
  id: string;
  sender: "ME" | "PARTNER";
  body: string;
  createdAt: string;
}

export interface MessageRoom {
  id: string;
  partnerName: string;
  partnerInitials: string;
  context: string;
  unreadCount: number;
  updatedAt: string;
  messages: Message[];
}
