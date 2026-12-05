package com.trackers.tracker_backend.repos;

import org.springframework.data.jpa.repository.JpaRepository;

import com.trackers.tracker_backend.entity.Category;

public interface CategoryRepository extends JpaRepository<Category, String> {

}
