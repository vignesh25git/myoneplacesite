package com.trackers.tracker_backend.repos;

import org.springframework.data.jpa.repository.JpaRepository;

import com.trackers.tracker_backend.entity.TrackerItem;

public interface TrackerItemRepository extends JpaRepository<TrackerItem, String> {

}
