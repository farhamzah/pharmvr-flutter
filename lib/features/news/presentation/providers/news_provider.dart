import '../../../auth/presentation/providers/auth_provider.dart';
import '../../../../core/network/session_task.dart';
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
    final task = SessionTask(ref);
    state = const AsyncValue.loading();
    final result = await AsyncValue.guard(() async {
      final filter = ref.read(newsFilterProvider);
      final repository = ref.read(newsRepositoryProvider);
      return repository.getNews(
        type: filter.type,
        topic: filter.topicCategory,
        search: filter.search,
      );
    });
    if (task.isCurrent) state = result;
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
  String? _storageKey;

  @override
  Future<Set<String>> build() async {
    final userId = ref.watch(authProvider.select((s) => s.user?.id));
    _storageKey = userId == null ? null : 'saved_news_slugs_user_$userId';
    final key = _storageKey;
    if (key == null) return <String>{};
    final prefs = await SharedPreferences.getInstance();
    return (prefs.getStringList(key) ?? const <String>[]).toSet();
  }

  Future<void> toggle(String slug) async {
    final task = SessionTask(ref);
    final key = _storageKey;
    if (key == null) return;
    final current = {...(state.asData?.value ?? <String>{})};
    if (current.contains(slug)) {
      current.remove(slug);
    } else {
      current.add(slug);
    }

    state = AsyncValue.data(current);
    final prefs = await SharedPreferences.getInstance();
    if (task.isCurrent) {
      await prefs.setStringList(key, current.toList()..sort());
    }
  }
}

final savedNewsProvider = AsyncNotifierProvider<SavedNewsNotifier, Set<String>>(
  SavedNewsNotifier.new,
);
