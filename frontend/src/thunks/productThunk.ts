import { createAsyncThunk } from "@reduxjs/toolkit";

import type {
    Product,
    Products,
    CreateProduct,
    UpdateProduct,
    PageResponse,
    ProductSortDirection,
    ProductSortField
} from "../types/Product";

import {
    getProductById,
    getProducts,
    createProduct as createProductApi,
    updateProduct as updateProductApi,
    deleteProductApi
} from "../api/productApi";

// fetch paginated products (defaults to page 0, size 10 in productApi)

export const fetchProducts = createAsyncThunk<
     PageResponse<Products>,
     {
         pageNo?: number;
         pageSize?: number;
         sortBy?: ProductSortField;
         direction?: ProductSortDirection;
         keyword?: string;
     } | undefined
>(
    "product/fetchProducts",
    async (args = {}, { signal }) => {
        return await getProducts(
            args.pageNo,
            args.pageSize,
            args.sortBy,
            args.direction,
            args.keyword,
            signal
        );
    }
);

export const fetchProductById = createAsyncThunk<
    Product,
    number
>(
    "product/fetchProductById",
    async (productId: number) => {

        return await getProductById(productId);

    }
);


export const createProduct = createAsyncThunk<
    Product,
    CreateProduct
>(
    "product/createProduct",
    async (productData: CreateProduct) => {

        return await createProductApi(productData);

    }
);


export const updateProduct = createAsyncThunk<
    Product,
    {
        productId: number;
        productData: UpdateProduct;
    }
>(
    "product/updateProduct",
    async ({ productId, productData }) => {

        return await updateProductApi(
            productId,
            productData
        );

    }
);

export const deleteProduct = createAsyncThunk<
          number,
          number
>(
    "product/deleteProduct",
    async (productId: number) => {
        return await deleteProductApi(productId);
    }
);

