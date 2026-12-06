package com.trackers.tracker_backend.controller;

import java.util.List;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.trackers.tracker_backend.entity.Category;
import com.trackers.tracker_backend.service.CategoryService;

@RestController
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000"}) 
@RequestMapping("/api")
public class CategoryController {
	
	private final CategoryService categoryService;
	
	// Constructor injection for CategoryService
	public CategoryController(CategoryService categoryService) {
		this.categoryService = categoryService;
	}
	
	@GetMapping("/categories")
	public List<Category> getAllCategories() {
		return categoryService.getAllCategories();
	}
	
	@GetMapping("/categories/{id}")
	public Category getCategoryById(@PathVariable String id) {
		return categoryService.getCategory(id);
	}	
	
	@DeleteMapping("/categories/{id}")
	public void deleteCategoryById(@PathVariable String id) {
		categoryService.deleteCategory(id);
	}
	
	@PostMapping("/categories/save")
	public Category createCategory(@RequestBody Category category) {
		return categoryService.saveCategory(category);
	}
	
	@PostMapping("/categories/{id}/update")
	public Category updateCategory(@PathVariable String id, @RequestBody Category updatedCategory) {
		return categoryService.updateCategory(id, updatedCategory);
		
	}
	
}
