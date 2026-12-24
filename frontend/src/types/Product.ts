
// "productId": 1,
//     "productName": "Oppo Find X8",
//     "companyName": "Oppo",
//     "sellingPrice": 61999
export interface Products {

        productId : number;
        productName : string;
        companyName : string;
        sellingPrice : number;
}

export interface Product {
      
      productId : number;
      productName : string;
      companyName : string;
      sellingPrice : number;
      originalPrice : number;
      postedDate : string;
}

export interface ProductState {

       products : Products[];
       page : PageResponse<Products> | null;
       singleProduct : Product | null;
       loading : boolean;
       error : string  | null;
       currentFetchRequestId: string | null;

}

export interface CreateProduct {
    productName: string;
    companyName: string;
    sellingPrice: number;
    originalPrice: number;
}

export interface UpdateProduct { 

      productName: string; 
      companyName: string; 
      sellingPrice: number; 
      originalPrice: number;
      
 }

export interface PageResponse<T> {
       content: T[];
       totalElements: number;
       totalPages: number;
       number: number;
       size: number;
       first: boolean;
       last: boolean;
}

export type ProductSortField = "productId" | "productName" | "sellingPrice";
export type ProductSortDirection = "asc" | "desc";
