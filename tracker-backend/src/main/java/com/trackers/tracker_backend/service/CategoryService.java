package com.trackers.tracker_backend.service;

import java.util.List;
import java.util.Optional;

//import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.trackers.tracker_backend.entity.Category;
import com.trackers.tracker_backend.repos.CategoryRepository;

@Service
public class CategoryService {
	
	
	private final CategoryRepository categoryRepository;

	// Constructor injection for CategoryRepository
	CategoryService(CategoryRepository categoryRepository) {
		this.categoryRepository = categoryRepository;
	}
	
	// Method to retrieve a category by its ID
	public Category getCategory(String id) {
		
		//Optional<Category> category = categoryRepository.findById(id);
     	  
		Optional<Category> category = categoryRepository.findById(id);
		
		// Check if the category is present and return it, otherwise return null
		//return category.get();
		
		return category.orElse(null);
		
	}
	
	//Method to save a category
	public Category saveCategory(Category category) {
		return categoryRepository.save(category);
	}
	
	//Method to delete a category by its ID
	public void deleteCategory(String id) {
		categoryRepository.deleteById(id);
	}
	
	//Method to update a category
	public Category updateCategory(String id, Category updatedCategory) {
		
		Optional<Category> existingCategory = categoryRepository.findById(id);
		
		if (existingCategory.isPresent()) {
			Category category = existingCategory.get();
			category.setName(updatedCategory.getName());
			category.setIcon(updatedCategory.getIcon());
			return categoryRepository.save(category);
		} else {
			return null; // or throw an exception if the category doesn't exist
		}
		
		//Method to retrieve all categories
		
		
		
	}

	//Method to retrieve all categories
	public List<Category> getAllCategories() {
		return categoryRepository.findAll();
	}
}
