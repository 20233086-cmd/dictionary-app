package com.dictionary.app.repository;

import com.dictionary.app.entity.Story;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface StoryRepository extends JpaRepository<Story, Long> {
	List<Story> findAllByOrderByIdAsc();
}
