package com.dictionary.app.config;

import com.dictionary.app.entity.*;
import com.dictionary.app.repository.StoryRepository;
import com.dictionary.app.repository.UserRepository;
import com.dictionary.app.repository.WordRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

	private final UserRepository userRepository;
	private final WordRepository wordRepository;
	private final StoryRepository storyRepository;
	private final PasswordEncoder passwordEncoder;

	public DataSeeder(UserRepository userRepository, WordRepository wordRepository, StoryRepository storyRepository,
			PasswordEncoder passwordEncoder) {
		this.userRepository = userRepository;
		this.wordRepository = wordRepository;
		this.storyRepository = storyRepository;
		this.passwordEncoder = passwordEncoder;
	}

	@Override
	public void run(String... args) {
		seedAdmin();
		seedWords();
		backfillTopics();
		seedStories();
	}

	private void seedAdmin() {
		if (!userRepository.existsByUsername("admin")) {
			User admin = new User();
			admin.setFullName("Quản trị viên");
			admin.setUsername("admin");
			admin.setEmail("admin@dictionary.local");
			admin.setPassword(passwordEncoder.encode("admin123"));
			admin.setRole(Role.ADMIN);
			admin.setEnabled(true);
			userRepository.save(admin);
			System.out.println(">>> Đã tạo tài khoản admin mặc định: admin / admin123");
		}
	}

	private void seedWords() {
		if (wordRepository.count() > 0)
			return;

		List<Word> sampleWords = List.of(
				buildWord("hello", "/həˈloʊ/", "A1", "Daily English",
						List.of(m("exclamation", "xin chào", "Hello, how are you?", "Xin chào, bạn khỏe không?",
								"hi, greetings", 1))),
				buildWord("dictionary", "/ˈdɪkʃəneri/", "A2", "Education",
						List.of(m("noun", "từ điển", "I looked up the word in a dictionary.",
								"Tôi đã tra từ này trong từ điển.", "lexicon", 1))),
				buildWord("beautiful", "/ˈbjuːtɪfl/", "A2", "Daily English",
						List.of(m("adjective", "xinh đẹp, tuyệt đẹp", "She has a beautiful smile.",
								"Cô ấy có nụ cười tuyệt đẹp.", "pretty, gorgeous, lovely", 1))),
				buildWord("achieve", "/əˈtʃiːv/", "B1", "Work & Career",
						List.of(m("verb", "đạt được, hoàn thành", "He achieved his goal after years of hard work.",
								"Anh ấy đã đạt được mục tiêu sau nhiều năm nỗ lực.", "accomplish, attain", 1))),
				buildWord("environment", "/ɪnˈvaɪrənmənt/", "B1", "Environment",
						List.of(m("noun", "môi trường", "We must protect the environment.",
								"Chúng ta phải bảo vệ môi trường.", "surroundings, ecosystem", 1))),
				buildWord("challenge", "/ˈtʃælɪndʒ/", "B1", "Personal Development",
						List.of(m("noun", "thử thách, thách thức", "Learning a new language is a big challenge.",
								"Học một ngôn ngữ mới là một thử thách lớn.", "difficulty, obstacle", 1),
								m("verb", "thách thức", "She challenged him to a race.",
										"Cô ấy thách anh ấy một cuộc đua.", "dare, defy", 2))),
				buildWord("resilient", "/rɪˈzɪliənt/", "C1", "Personal Development",
						List.of(m("adjective", "kiên cường, có khả năng phục hồi",
								"Children are often remarkably resilient.",
								"Trẻ em thường có khả năng phục hồi đáng kinh ngạc.", "tough, adaptable", 1))),
				buildWord("ambitious", "/æmˈbɪʃəs/", "B2", "Work & Career",
						List.of(m("adjective", "đầy tham vọng", "She is an ambitious young entrepreneur.",
								"Cô ấy là một doanh nhân trẻ đầy tham vọng.", "aspiring, driven", 1))),
				buildWord("appreciate", "/əˈpriːʃieɪt/", "B2", "Communication",
						List.of(m("verb", "trân trọng, đánh giá cao", "I really appreciate your help.",
								"Tôi thực sự trân trọng sự giúp đỡ của bạn.", "value, treasure", 1))),
				buildWord("opportunity", "/ˌɒpərˈtjuːnəti/", "B1", "Work & Career",
						List.of(m("noun", "cơ hội", "This job is a great opportunity for you.",
								"Công việc này là một cơ hội tuyệt vời cho bạn.", "chance, opening", 1))));

		wordRepository.saveAll(sampleWords);
		System.out.println(">>> Đã seed " + sampleWords.size() + " từ vựng mẫu.");
	}

	private void backfillTopics() {
		var topicMap = java.util.Map.ofEntries(java.util.Map.entry("hello", "Daily English"),
				java.util.Map.entry("dictionary", "Education"), java.util.Map.entry("beautiful", "Daily English"),
				java.util.Map.entry("achieve", "Work & Career"), java.util.Map.entry("environment", "Environment"),
				java.util.Map.entry("challenge", "Personal Development"),
				java.util.Map.entry("resilient", "Personal Development"),
				java.util.Map.entry("ambitious", "Work & Career"), java.util.Map.entry("appreciate", "Communication"),
				java.util.Map.entry("opportunity", "Work & Career"));
		topicMap.forEach((english, topic) -> wordRepository.findByEnglishIgnoreCase(english).ifPresent(word -> {
			if (word.getTopic() == null || word.getTopic().isBlank()) {
				word.setTopic(topic);
				wordRepository.save(word);
			}
		}));
	}

	private Word buildWord(String english, String phonetic, String level, String topic, List<Meaning> meanings) {
		Word word = new Word();
		word.setEnglish(english);
		word.setPhonetic(phonetic);
		word.setLevel(level);
		word.setTopic(topic);
		word.setViewCount(0L);
		meanings.forEach(mn -> mn.setWord(word));
		word.setMeanings(new java.util.ArrayList<>(meanings));
		return word;
	}

	private Meaning m(String pos, String vi, String exEn, String exVi, String synonyms, int order) {
		Meaning meaning = new Meaning();
		meaning.setPartOfSpeech(pos);
		meaning.setVietnamese(vi);
		meaning.setExampleEn(exEn);
		meaning.setExampleVi(exVi);
		meaning.setSynonyms(synonyms);
		meaning.setOrderIndex(order);
		return meaning;
	}

	private void seedStories() {
		if (storyRepository.count() > 0)
			return;

		List<Story> stories = List.of(buildStory("The Little Coffee Shop", "A2", "Daily English", "market",
				"Một câu chuyện nhẹ nhàng về ngày đầu đi làm ở quán cà phê nhỏ.",
				"Mia woke up early on her first day at the coffee shop. She put on her green apron and walked to work. "
						+ "The shop was small but cozy, with the smell of fresh bread in the air.\n\n"
						+ "\"Good morning, Mia!\" said Mr. Tran, the owner. \"Today, you will learn how to make coffee.\"\n\n"
						+ "Mia smiled. She was nervous, but excited too. Her first customer was an old man who came every day. "
						+ "\"One black coffee, please,\" he said kindly.\n\n"
						+ "Mia made the coffee slowly and carefully. When she gave it to him, he took a sip and smiled. "
						+ "\"Perfect,\" he said. Mia felt proud. It was a good start to a new job.",
				"Mia thức dậy sớm vào ngày làm việc đầu tiên tại quán cà phê. Cô mặc chiếc tạp dề màu xanh lá và đi bộ đến chỗ làm..."),
				buildStory("A Trip to the Mountains", "B1", "Travel", "forest",
						"Hai người bạn cùng khám phá một chuyến leo núi đáng nhớ.",
						"Last summer, Linh and her friend Nam decided to go hiking in the mountains. They packed water, snacks, "
								+ "and a small tent. The road to the top was steep and rocky.\n\n"
								+ "\"Are you tired?\" Nam asked after two hours of walking.\n"
								+ "\"A little,\" Linh laughed, \"but the view will be worth it.\"\n\n"
								+ "When they finally reached the top, they saw clouds floating below them like a white sea. "
								+ "The wind was cool, and the sky was orange from the sunset.\n\n"
								+ "\"This is amazing,\" Linh whispered. They sat together, eating sandwiches and watching the sky "
								+ "change colors. It was a trip they would never forget.",
						"Mùa hè năm ngoái, Linh và người bạn Nam quyết định đi leo núi. Họ mang theo nước, đồ ăn nhẹ và một chiếc lều nhỏ..."),
				buildStory("The Robot Who Wanted a Name", "B1", "Technology", "space",
						"Một robot nhỏ trong nhà máy tương lai đi tìm ý nghĩa của một cái tên.",
						"In a big factory, there was a small robot called Unit-7. Every day, it helped build other machines, "
								+ "but it had no real name — only a number.\n\n"
								+ "One day, a young engineer named Anna noticed Unit-7 watching the birds outside the window.\n"
								+ "\"Do you want a name?\" she asked.\n"
								+ "The robot's lights blinked. \"Yes. A number is not a name. A name means someone cares.\"\n\n"
								+ "Anna thought for a moment. \"I will call you Sunny, because you always work near the window "
								+ "in the morning light.\"\n\n"
								+ "From that day, Sunny worked with a new kind of energy. It was not just a machine anymore — "
								+ "it was Sunny, a robot with a name and a friend.",
						"Trong một nhà máy lớn, có một robot nhỏ tên là Unit-7. Mỗi ngày, nó giúp lắp ráp các cỗ máy khác..."),
				buildStory("Saving the Old Oak Tree", "B2", "Environment", "forest",
						"Dân làng cùng nhau hành động để cứu một cây sồi cổ thụ khỏi bị chặt bỏ.",
						"The old oak tree had stood in the village square for over two hundred years. It gave shade in summer "
								+ "and shelter for birds in winter. But one day, workers arrived with machines, planning to cut it "
								+ "down to build a parking lot.\n\n"
								+ "Ha, a ten-year-old girl, could not believe it. \"That tree is older than the whole village!\" "
								+ "she said to her grandmother.\n\n"
								+ "Together, they wrote letters, talked to neighbors, and collected signatures. Slowly, more and "
								+ "more people joined them, standing beneath the tree with signs that read \"Save Our Oak.\"\n\n"
								+ "In the end, the town council changed its plan. The parking lot was built somewhere else, and "
								+ "the old oak tree still stands today — a symbol of what a community can do together.",
						"Cây sồi cổ thụ đã đứng ở quảng trường làng hơn hai trăm năm. Nó toả bóng mát vào mùa hè..."),
				buildStory("First Day at a New School", "A2", "Education", "school",
						"Cảm xúc hồi hộp và ấm áp trong ngày đầu tiên chuyển đến trường mới.",
						"Duc felt nervous as he walked through the gate of his new school. He knew no one, and everything "
								+ "looked strange and new.\n\n"
								+ "In the classroom, a boy named Kevin waved at him. \"Hi! You can sit next to me if you want.\" "
								+ "Duc smiled and sat down, feeling a little less alone.\n\n"
								+ "During lunch, Kevin introduced Duc to his other friends. They talked about football, video "
								+ "games, and their favorite movies. By the end of the day, Duc was laughing with his new friends "
								+ "as if he had known them for years.\n\n"
								+ "Walking home, Duc thought, \"Maybe starting over isn't so scary after all.\"",
						"Đức cảm thấy hồi hộp khi bước qua cổng ngôi trường mới. Cậu không quen ai cả, mọi thứ đều lạ lẫm..."),
				buildStory("The Interview That Changed Everything", "B2", "Work & Career", "city",
						"Một buổi phỏng vấn xin việc căng thẳng trở thành bước ngoặt trong sự nghiệp.",
						"Trang had prepared for weeks for this interview. She practiced her answers, ironed her best shirt, "
								+ "and arrived twenty minutes early, her hands slightly shaking.\n\n"
								+ "The interviewer, a calm woman named Ms. Hoa, asked, \"Tell me about a time you failed, and "
								+ "what you learned from it.\"\n\n"
								+ "Trang paused, then spoke honestly about a project that had gone wrong the year before, and "
								+ "how she had rebuilt her team's trust afterward. Ms. Hoa nodded slowly, taking notes.\n\n"
								+ "A week later, Trang received a call: she had gotten the job. She realized that her honesty, "
								+ "not perfection, was what had impressed them the most.",
						"Trang đã chuẩn bị suốt nhiều tuần cho buổi phỏng vấn này. Cô luyện tập các câu trả lời, ủi thẳng chiếc áo đẹp nhất..."));

		storyRepository.saveAll(stories);
		System.out.println(">>> Đã seed " + stories.size() + " truyện đọc mẫu.");
	}

	private Story buildStory(String title, String level, String topic, String coverTheme, String summary,
			String content, String contentVi) {
		Story story = new Story();
		story.setTitle(title);
		story.setLevel(level);
		story.setTopic(topic);
		story.setCoverTheme(coverTheme);
		story.setSummary(summary);
		story.setContent(content);
		story.setContentVi(contentVi);
		return story;
	}
}
