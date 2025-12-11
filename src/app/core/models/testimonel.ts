// src/app/core/models/testimonial.model.ts

export interface ITestimonial {
  _id: string;
  userId: {
    _id: string;
    username: string;
    email: string;
  } | string;
  fullName: string;
  email: string;
  position?: string;
  customerSince?: string;
  rating: number;
  review: string;
  avatar?: string;
  isApproved: boolean;
  isDeleted: boolean;
  isFeatured: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ITestimonialResponse {
  success: boolean;
  message?: string;
  data: ITestimonial | ITestimonial[];
  count?: number;
  total?: number;
  totalPages?: number;
  currentPage?: number;
}

export interface ITestimonialCreate {
  fullName: string;
  email: string;
  position?: string;
  customerSince?: string;
  rating: number;
  review: string;
  avatar?: string;
}

export interface ITestimonialStats {
  success: boolean;
  data: {
    overview: {
      totalTestimonials: number;
      approvedTestimonials: number;
      pendingTestimonials: number;
      averageRating: number;
      featuredCount: number;
    };
    ratingDistribution: Array<{
      _id: number;
      count: number;
    }>;
  };
}
