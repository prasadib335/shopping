package com.example.kdp.repository;

import com.example.kdp.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

@Repository
public interface ProductRepo extends JpaRepository<Product, Integer> {
         public Page<Product> findByProductNameContainingIgnoreCaseOrCompanyNameContainingIgnoreCase(String productName, String companyName, Pageable pageable);
}