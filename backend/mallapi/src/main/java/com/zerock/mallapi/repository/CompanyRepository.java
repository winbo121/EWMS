package com.zerock.mallapi.repository;

import com.zerock.mallapi.domain.Company;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CompanyRepository extends JpaRepository<Company, Long> {
}
