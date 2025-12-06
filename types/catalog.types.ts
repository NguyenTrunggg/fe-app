/**
 * Catalog Types - Đồng bộ với Backend DTO
 */

export interface Category {
  id: string;
  name: string;
  description: string | null;
  image: string | null;
  slug: string;
  order: number;
}

export interface Ingredient {
  id: string;
  name: string;
  defaultUnit: string;
  categoryId: string | null;
  image: string | null;
  category?: {
    id: string;
    name: string;
  } | null;
}

export interface GetIngredientsParams {
  search?: string;
  categoryId?: string;
}


