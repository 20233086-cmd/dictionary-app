package com.dictionary.app.repository;

import com.dictionary.app.entity.QuizResult;
import com.dictionary.app.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface QuizResultRepository extends JpaRepository<QuizResult, Long> {

	// Lấy danh sách kết quả quiz của user sắp xếp theo thời gian mới nhất
	List<QuizResult> findByUserOrderByCompletedAtDesc(User user);
}