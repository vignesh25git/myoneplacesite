package com.trackers.tracker_backend.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

@Entity
@Table(name="tracker_items")
public class TrackerItem {

	@Id
	@NotBlank(message = "Id is required")
	private String id;

	@Column(nullable = false)
	@NotBlank(message = "Name is required")
	@Size(max = 100, message = "Name must be at most 100 characters")
	private String name;

	@Size(max = 255, message = "Path must be at most 255 characters")
	private String path;

	@Size(max = 32, message = "Icon is too long")
	private String icon;

	@Size(max = 20, message = "Color is too long")
	private String color;

	//constuctor
	public TrackerItem() {

	}

	// constructor with parameters
	public TrackerItem(String id, String name, String path, String icon, String color, String tabId) {
		super();
		this.id = id;
		this.name = name;
		this.path = path;
		this.icon = icon;
		this.color = color;
		this.tabId = tabId;
	}

	@Column(name = "tab_id")
	private String tabId;

	public String getId() {
		return id;
	}

	public void setId(String id) {
		this.id = id;
	}

	public String getName() {
		return name;
	}

	public void setName(String name) {
		this.name = name;
	}

	public String getPath() {
		return path;
	}

	public void setPath(String path) {
		this.path = path;
	}

	public String getIcon() {
		return icon;
	}

	public void setIcon(String icon) {
		this.icon = icon;
	}

	public String getColor() {
		return color;
	}

	public void setColor(String color) {
		this.color = color;
	}

	public String getTabId() {
		return tabId;
	}

	public void setTabId(String tabId) {
		this.tabId = tabId;
	}

}
