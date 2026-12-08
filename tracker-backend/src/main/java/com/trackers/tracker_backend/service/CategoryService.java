package com.trackers.tracker_backend.service;

import java.util.List;

//import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.trackers.tracker_backend.entity.Category;
import com.trackers.tracker_backend.exception.ResourceNotFoundException;
import com.trackers.tracker_backend.repos.CategoryRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Service
public class CategoryService {

	private final CategoryRepository categoryRepository;
	
	private static final Logger log = LoggerFactory.getLogger(CategoryService.class);
	
	

	// Constructor injection for CategoryRepository
	CategoryService(CategoryRepository categoryRepository) {
		this.categoryRepository = categoryRepository;
	}

	// Method to retrieve a category by its ID
	public Category getCategory(String id) {
		log.debug("Fetching category with id={}", id);

		// Optional<Category> category = categoryRepository.findById(id);

		Category category = categoryRepository.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Category not found: " + id));

		// Check if the category is present and return it, otherwise return null
		// return category.get();

		return category;

	}

	// Method to save a category
	public Category saveCategory(Category category) {
		log.debug("Saving category with id={}", category.getId());
		return categoryRepository.save(category);
	}

	// Method to delete a category by its ID
	public void deleteCategory(String id) {
		log.debug("Deleting category with id={}", id);
		if (!categoryRepository.existsById(id)) {
			throw new ResourceNotFoundException("Category not found: " + id);
		}
		categoryRepository.deleteById(id);
	}

	// Method to update a category
	public Category updateCategory(String id, Category updatedCategory) {
		log.debug("Updating category with id={}", id);

		Category category = categoryRepository.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Category not found: " + id));

		category.setName(updatedCategory.getName());
		category.setIcon(updatedCategory.getIcon());
		return categoryRepository.save(category);

	}

	// Method to retrieve all categories
	public List<Category> getAllCategories() {
		log.debug("Fetching all categories");
		return categoryRepository.findAll();
	}
}
