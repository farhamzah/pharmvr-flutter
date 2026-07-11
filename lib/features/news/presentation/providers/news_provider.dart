import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../../../../core/network/dio_provider.dart';
import '../../data/repositories/news_repository.dart';
import '../../domain/models/news_article.dart';

final newsRepositoryProvider = Provider<NewsRepository>((ref) {
  final dio = ref.watch(dioProvider);
  return NewsRepository(dio);
});

class NewsFilter {
  final String? type;
  final String? topicCategory;
  final String? search;

  const NewsFilter({this.type, this.topicCategory, this.search});

  NewsFilter copyWith({
    String? type,
    String? topicCategory,
    String? search,
    bool clearType = false,
    bool clearTopicCategory = false,
    bool clearSearch = false,
  }) {
    return NewsFilter(
      type: clearType ? null : (type ?? this.type),
      topicCategory: clearTopicCategory
          ? null
          : (topicCategory ?? this.topicCategory),
      search: clearSearch ? null : (search ?? this.search),
    );
  }
}

class NewsFilterNotifier extends Notifier<NewsFilter> {
  @override
  NewsFilter build() => const NewsFilter();

  void updateState(NewsFilter newFilter) {
    state = newFilter;
  }
}

final newsFilterProvider = NotifierProvider<NewsFilterNotifier, NewsFilter>(
  NewsFilterNotifier.new,
);

class NewsNotifier extends AsyncNotifier<List<NewsArticle>> {
  @override
  Future<List<NewsArticle>> build() async {
    final filter = ref.watch(newsFilterProvider);
    final repository = ref.watch(newsRepositoryProvider);
    return repository.getNews(
      type: filter.type,
      topic: filter.topicCategory,
      search: filter.search,
    );
  }

  Future<void> refresh() async {
    state = const AsyncValue.loading();
    state = await AsyncValue.guard(() async {
      final filter = ref.read(newsFilterProvider);
      final repository = ref.read(newsRepositoryProvider);
      return repository.getNews(
        type: filter.type,
        topic: filter.topicCategory,
        search: filter.search,
      );
    });
  }
}

final newsProvider = AsyncNotifierProvider<NewsNotifier, List<NewsArticle>>(() {
  return NewsNotifier();
});

final articleDetailProvider = FutureProvider.family<NewsDetail, String>((
  ref,
  slug,
) async {
  final repository = ref.watch(newsRepositoryProvider);
  return repository.getNewsDetail(slug);
});

class SavedNewsNotifier extends AsyncNotifier<Set<String>> {
  static const _storageKey = 'saved_news_slugs';

  @override
  Future<Set<String>> build() async {
    final prefs = await SharedPreferences.getInstance();
    return (prefs.getStringList(_storageKey) ?? const <String>[]).toSet();
  }

  Future<void> toggle(String slug) async {
    final current = {...(state.value ?? <String>{})};
    if (current.contains(slug)) {
      current.remove(slug);
    } else {
      current.add(slug);
    }

    state = AsyncValue.data(current);
    final prefs = await SharedPreferences.getInstance();
    await prefs.setStringList(_storageKey, current.toList()..sort());
  }
}

final savedNewsProvider = AsyncNotifierProvider<SavedNewsNotifier, Set<String>>(
  SavedNewsNotifier.new,
);
