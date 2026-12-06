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

import com.trackers.tracker_backend.entity.TrackerItem;
import com.trackers.tracker_backend.service.TrackerItemService;

@RestController
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000"}) 
@RequestMapping("/api")
public class TrackerItemController {
	
	private final TrackerItemService trackerItemService;

	public TrackerItemController(TrackerItemService trackerItemService) {
		this.trackerItemService = trackerItemService;
	}	
	
	@GetMapping("/tracker-items")
	public List<TrackerItem> getAllTrackerItems() {
		return trackerItemService.getAllTrackerItems();
	}
	
	@GetMapping("/tracker-items/{id}")
	public TrackerItem getTrackerItemById(@PathVariable String id) {
		return trackerItemService.getTrackerItemById(id);
	}
	
	@PostMapping("/tracker-items/save")
	public TrackerItem createTrackerItem(@RequestBody TrackerItem trackerItem) {
		return trackerItemService.createTrackerItem(trackerItem);
	}
	
	@PostMapping("/tracker-items/{id}")
	public TrackerItem updateTrackerItem(@PathVariable String id,@RequestBody TrackerItem trackerItem) {
		return trackerItemService.updateTrackerItem(id,trackerItem);}

	@DeleteMapping("/tracker-items/{id}")
	public void deleteTrackerItem(@PathVariable String id) {
	    trackerItemService.deleteTrackerItem(id);
	}
	
	
}

