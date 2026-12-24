package com.example.kdp.service;

import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.RequestParam;

import com.example.kdp.dto.ProductDto;
import com.example.kdp.dto.ProductRequestDto;
import com.example.kdp.dto.ProductResponseDto;
import com.example.kdp.entity.Product;
import com.example.kdp.exception.ProductNotFoundException;
import com.example.kdp.repository.ProductRepo;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.domain.Page;

import java.util.*;

@Service
public class ProductService {

        private ProductRepo productrepo;

        public ProductService(ProductRepo productrepo) {
              this.productrepo = productrepo;
        }

        private Product findProductOrThrow(int productId) {
              return productrepo.findById(productId)
                     .orElseThrow(() ->
                       new ProductNotFoundException(
                            "Product with id " + productId + " not found"
                       )
                    );
        }

     //    public List<ProductResponseDto> getProducts(@RequestParam int pageNo , @RequestParam int pageSize) {
     //        // List<Product> products = productrepo.findAll();

     //           List<Product> products = productrepo.findAll(PageRequest.of(pageNo, pageSize)).getContent();

     //         List<ProductResponseDto> productDtos = new ArrayList<>();

     //         for(Product product : products) {
     //                ProductResponseDto dto = new ProductResponseDto(
     //                        product.getProductId(),
     //                        product.getProductName(),
     //                        product.getSellingPrice(),
     //                        product.getCompanyName()
     //                );

     //                productDtos.add(dto);
     //         }

     //        return productDtos;
     //    }


     //    public Page<ProductResponseDto> getProducts(int pageNo, int pageSize) {
     //           if (pageNo < 0 || pageSize < 1) {
     //                throw new IllegalArgumentException("pageNo must be >= 0 and pageSize must be >= 1");
     //           }
     //           Pageable pageable = PageRequest.of(pageNo, pageSize, Sort.by("productId"));

              

               
     //           return productrepo.findAll(pageable)
     //                     .map(p -> new ProductResponseDto(p.getProductId(), p.getProductName(),
     //                               p.getSellingPrice(), p.getCompanyName()));

     //         }


     // implemented pagination with sorting 

     public Page<ProductResponseDto> getProducts(int pageNo, int pageSize, List<String> sortBy , String keyword, List<String> directions) {
               // validate the pagination
               
               if(pageNo < 0 || pageSize < 1) {
                    throw new IllegalArgumentException("pageNo must be >= 0 and pageSize must be >= 1");
               }

               String normalizedKeyword = keyword == null ? "" : keyword.trim();

               // creating sorting instructions based on the provided sortBy and directions lists

               Sort sort;

               if(sortBy == null || sortBy.isEmpty()) {
                       sort = Sort.unsorted();
               } else {

                     if(directions == null || directions.size() != sortBy.size()) {
                          throw new IllegalArgumentException("directions list must have the same size as sortBy list"); 
                     }

                     List<Sort.Order> orders = new ArrayList<>();

                     for(int i=0;i<sortBy.size();i++) {
                            String field = sortBy.get(i);
                            String direction = directions.get(i);

                            Sort.Direction sortDirection = 
                                         Sort.Direction.fromString(direction.toUpperCase());

                            orders.add(new Sort.Order(sortDirection, field));
                     }

                     sort = Sort.by(orders);
                     
               }

               // creating pagination with sorting

               Pageable pageable = PageRequest.of(pageNo, pageSize, sort);

               // search all products 

               Page<Product> products;

               if(normalizedKeyword.isEmpty()) {
                    products = productrepo.findAll(pageable);
               } else {
                    products = 
                        productrepo.findByProductNameContainingIgnoreCaseOrCompanyNameContainingIgnoreCase(
                                normalizedKeyword,
                                normalizedKeyword,
                                pageable
                        );
               }

               // fetching the products with pagination and sorting

               return products.map(p -> new ProductResponseDto(
                       p.getProductId(),
                       p.getProductName(),
                       p.getSellingPrice(),
                       p.getCompanyName()
               ));
               
            }

     

        public void addProduct(ProductRequestDto dto) {

            Product product = new Product();

            product.setProductName(dto.getProductName());
            product.setSellingPrice(dto.getSellingPrice());
            product.setOriginalPrice(dto.getOriginalPrice());
            product.setPostedDate(new Date());
            product.setCompanyName(dto.getCompanyName());

            try {
                productrepo.save(product);
                System.out.println("Saved");
            } catch (Exception e) {
                e.printStackTrace();
            }
        }

        public ProductDto getProduct(int productId) {

                Product product = findProductOrThrow(productId);

                ProductDto productDto = new ProductDto();

                productDto.setProductId(product.getProductId());
                productDto.setProductName(product.getProductName());
                productDto.setSellingPrice(product.getSellingPrice());
                productDto.setOriginalPrice(product.getOriginalPrice());
                productDto.setCompanyName(product.getCompanyName());
                productDto.setPostedDate(product.getPostedDate());

                return productDto;
        }

        public String deleteProduct(int productId) {
              Product product = findProductOrThrow(productId);

              productrepo.delete(product);

              return "Product with id " + productId + " deleted successfully";
        }

        public String updateProduct(int productId, ProductRequestDto dto) {

             Product product = findProductOrThrow(productId);

             product.setProductName(dto.getProductName());
             product.setSellingPrice(dto.getSellingPrice());
             product.setOriginalPrice(dto.getOriginalPrice());
             product.setCompanyName(dto.getCompanyName());
             product.setPostedDate(new Date());

             productrepo.save(product);

             return "Product has been updated sucessfully";
        }

        public String patchProduct(int productId, ProductRequestDto dto) {

           Product product = findProductOrThrow(productId);

           if(dto.getProductName() != null) {
                product.setProductName(dto.getProductName());
           }

           if(dto.getOriginalPrice() > 0) {
                product.setOriginalPrice(dto.getOriginalPrice());
           }

           if(dto.getSellingPrice() > 0) {
                product.setSellingPrice(dto.getSellingPrice());
           }

           if(dto.getCompanyName() != null) {
                product.setCompanyName(dto.getCompanyName());
           }

           product.setPostedDate(new Date());

           productrepo.save(product);

           return "Product has been updated successfully";
        }
}