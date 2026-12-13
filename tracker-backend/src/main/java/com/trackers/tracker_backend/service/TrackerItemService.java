package com.trackers.tracker_backend.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.trackers.tracker_backend.entity.Category;
import com.trackers.tracker_backend.entity.TrackerItem;
import com.trackers.tracker_backend.exception.ResourceNotFoundException;
import com.trackers.tracker_backend.repos.CategoryRepository;
import com.trackers.tracker_backend.repos.TrackerItemRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Service
public class TrackerItemService {

	private final TrackerItemRepository trackerItemRepository;
	private final CategoryRepository categoryRepository;
	
	private static final Logger log = LoggerFactory.getLogger(TrackerItemService.class);

	public TrackerItemService(TrackerItemRepository trackerItemRepository, CategoryRepository categoryRepository) {
		this.trackerItemRepository = trackerItemRepository;
		this.categoryRepository = categoryRepository;
	}

	// Looks up the category named by item.tabId and links the tracker to it.
	// Throws 404 if that category does not exist.
	private void attachCategory(TrackerItem item) {
		String categoryId = item.getTabId();
		Category category = categoryRepository.findById(categoryId)
				.orElseThrow(() -> new ResourceNotFoundException("Category not found: " + categoryId));
		item.setCategory(category);
	}

	// Method to get all tracker items
	public List<TrackerItem> getAllTrackerItems() {
		log.debug("Fetching all tracker items");
		return trackerItemRepository.findAll();
	}

	// Method to get one single tracker item by id
	public TrackerItem getTrackerItemById(String id) {
		log.debug("Fetching tracker item with id={}", id);
		return trackerItemRepository.findById(id).orElse(null);
	}

	// Method to create a new tracker item
	public TrackerItem createTrackerItem(TrackerItem trackerItem) {
		log.debug("Creating tracker item with id={}", trackerItem.getId());
		attachCategory(trackerItem);
		return trackerItemRepository.save(trackerItem);
	}

	// Method to update an existing tracker item
	public TrackerItem updateTrackerItem(String id, TrackerItem trackerItem) {
		log.debug("Updating tracker item with id={}", id);
		TrackerItem existingTrackerItem = trackerItemRepository.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Tracker item not found: " + id));
		existingTrackerItem.setName(trackerItem.getName());
		existingTrackerItem.setPath(trackerItem.getPath());
		existingTrackerItem.setIcon(trackerItem.getIcon());
		existingTrackerItem.setColor(trackerItem.getColor());
		existingTrackerItem.setTabId(trackerItem.getTabId());
		attachCategory(existingTrackerItem);
		return trackerItemRepository.save(existingTrackerItem);
	}

	// Method to delete a tracker item by id
	public boolean deleteTrackerItem(String id) {
		log.debug("Deleting tracker item with id={}", id);
		if (trackerItemRepository.existsById(id)) {
			trackerItemRepository.deleteById(id);
			return true;
		}
		else {
			throw new ResourceNotFoundException("Tracker item not found: " + id);
		}
	}
}