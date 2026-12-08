package com.dictionary.app.service;

import com.dictionary.app.dto.request.SubmitQuizRequest;
import com.dictionary.app.dto.response.QuizProgressResponse;
import com.dictionary.app.dto.response.QuizQuestionResponse;
import com.dictionary.app.entity.Meaning;
import com.dictionary.app.entity.QuizResult;
import com.dictionary.app.entity.User;
import com.dictionary.app.entity.Word;
import com.dictionary.app.exception.BadRequestException;
import com.dictionary.app.repository.FavoriteRepository;
import com.dictionary.app.repository.FlashcardProgressRepository;
import com.dictionary.app.repository.QuizResultRepository;
import com.dictionary.app.repository.WordRepository;
import com.dictionary.app.security.CurrentUserProvider;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class QuizService {

	private final WordRepository wordRepository;
	private final FlashcardProgressRepository flashcardProgressRepository;
	private final FavoriteRepository favoriteRepository;
	private final QuizResultRepository quizResultRepository;
	private final CurrentUserProvider currentUserProvider;

	private static final int OPTIONS_PER_QUESTION = 4;

	public QuizService(WordRepository wordRepository, FlashcardProgressRepository flashcardProgressRepository,
			FavoriteRepository favoriteRepository, QuizResultRepository quizResultRepository,
			CurrentUserProvider currentUserProvider) {
		this.wordRepository = wordRepository;
		this.flashcardProgressRepository = flashcardProgressRepository;
		this.favoriteRepository = favoriteRepository;
		this.quizResultRepository = quizResultRepository;
		this.currentUserProvider = currentUserProvider;
	}

	// 1. Sinh Quiz hàng ngày theo Đối tượng (KIDS, ADULTS, STUDENTS, ADVANCED)
	@Transactional(readOnly = true)
	public List<QuizQuestionResponse> generateDaily(int count, String targetAudience) {
		User user = currentUserProvider.getCurrentUser();

		LinkedHashSet<Word> pool = new LinkedHashSet<>();

		flashcardProgressRepository.findDue(user, LocalDate.now(), PageRequest.of(0, count))
				.forEach(p -> pool.add(p.getWord()));

		if (pool.size() < count) {
			favoriteRepository.findByUserOrderByCreatedAtDesc(user).forEach(f -> pool.add(f.getWord()));
		}

		List<Word> allWords = wordRepository.findAll();
		if (allWords.size() < 2) {
			throw new BadRequestException("Từ điển cần có ít nhất 2 từ để tạo quiz");
		}

		if (pool.size() < count) {
			List<Word> shuffled = new ArrayList<>(allWords);
			Collections.shuffle(shuffled);
			for (Word w : shuffled) {
				if (pool.size() >= count)
					break;
				pool.add(w);
			}
		}

		List<Word> questionWords = new ArrayList<>(pool);
		Collections.shuffle(questionWords);
		questionWords = questionWords.stream().filter(w -> !w.getMeanings().isEmpty()).limit(count)
				.collect(Collectors.toList());

		List<String> allMeaningsPool = allWords.stream().flatMap(w -> w.getMeanings().stream())
				.map(Meaning::getVietnamese).filter(Objects::nonNull).distinct().collect(Collectors.toList());

		Random random = new Random();
		List<QuizQuestionResponse> questions = new ArrayList<>();
		String audience = (targetAudience != null && !targetAudience.isBlank()) ? targetAudience.toUpperCase()
				: "STUDENTS";

		for (Word word : questionWords) {
			Meaning firstMeaning = word.getMeanings().get(0);
			String correctAnswer = firstMeaning.getVietnamese();

			// Lấy từ loại an toàn từ Meaning đầu tiên (nếu có)
			String partOfSpeech = (firstMeaning.getPartOfSpeech() != null) ? firstMeaning.getPartOfSpeech() : "N/A";

			Set<String> options = new LinkedHashSet<>();
			options.add(correctAnswer);

			List<String> distractorCandidates = new ArrayList<>(allMeaningsPool);
			Collections.shuffle(distractorCandidates, random);
			for (String candidate : distractorCandidates) {
				if (options.size() >= OPTIONS_PER_QUESTION)
					break;
				if (!candidate.equalsIgnoreCase(correctAnswer)) {
					options.add(candidate);
				}
			}

			List<String> optionList = new ArrayList<>(options);
			Collections.shuffle(optionList, random);
			int correctIndex = optionList.indexOf(correctAnswer);

			// Gợi ý linh hoạt dựa theo đối tượng người học
			String hint;
			switch (audience) {
			case "KIDS":
				hint = "Từ này đọc là /" + word.getPhonetic() + "/ nè!";
				break;
			case "ADVANCED":
				hint = "Part of speech: " + partOfSpeech;
				break;
			case "ADULTS":
			case "STUDENTS":
			default:
				hint = "Từ loại: " + partOfSpeech + " | Phiên âm: /" + word.getPhonetic() + "/";
				break;
			}

			questions.add(new QuizQuestionResponse(word.getId(), word.getEnglish(), word.getPhonetic(), optionList,
					correctIndex, audience, hint));
		}

		return questions;
	}

	// 2. Lưu kết quả bài Quiz
	@Transactional
	public QuizResult saveQuizResult(SubmitQuizRequest request) {
		User user = currentUserProvider.getCurrentUser();
		QuizResult result = new QuizResult(user, request.getTotalQuestions(), request.getCorrectAnswers(),
				request.getTargetAudience());
		return quizResultRepository.save(result);
	}

	// 3. Lấy lịch sử làm bài để vẽ biểu đồ Dashboard
	@Transactional(readOnly = true)
	public List<QuizProgressResponse> getQuizHistory() {
		User user = currentUserProvider.getCurrentUser();
		List<QuizResult> results = quizResultRepository.findByUserOrderByCompletedAtDesc(user);
		return results.stream()
				.map(r -> new QuizProgressResponse(r.getId(), r.getTotalQuestions(), r.getCorrectAnswers(),
						r.getScorePercentage(), r.getTargetAudience(), r.getCompletedAt()))
				.collect(Collectors.toList());
	}
}