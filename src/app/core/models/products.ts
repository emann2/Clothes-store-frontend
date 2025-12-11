// models/products.ts
export interface ICategory {
  _id: string;
  name: string;
  slug?: string;
}

export interface IProduct {
  _id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  slug: string;
  imgURL?: string;
  category?: ICategory;      // بقت object مش string
  subcategory?: ICategory;   // بقت object مش string
  isDeleted?: boolean;
}


export interface IProductsResponse {
  message: string;
  data: IProduct[];
}

export interface IProductResponse {
  message: string;
  data: IProduct;
}
