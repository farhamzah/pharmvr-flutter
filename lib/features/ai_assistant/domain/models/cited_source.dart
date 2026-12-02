import 'package:flutter/foundation.dart';

@immutable
class CitedSource {
  final int? sourceId;
  final int? chunkId;
  final String title;
  final String category;
  final String? topic;
  final String? sourceType;
  final int? pageNumber;
  final String excerpt;
  final String trustLevel; // verified, trusted, internal
  final String? url;

  const CitedSource({
    this.sourceId,
    this.chunkId,
    required this.title,
    required this.category,
    this.topic,
    this.sourceType,
    this.pageNumber,
    required this.excerpt,
    required this.trustLevel,
    this.url,
  });

  factory CitedSource.fromJson(Map<String, dynamic> json) {
    return CitedSource(
      sourceId: _parseInt(json['source_id']),
      chunkId: _parseInt(json['chunk_id']),
      title: (json['title'] ?? json['section_title'] ?? 'Unknown Source')
          .toString(),
      category: json['category'] as String? ?? 'General',
      topic: json['topic'] as String?,
      sourceType: json['source_type'] as String?,
      pageNumber: _parseInt(json['page_number']),
      excerpt: json['excerpt'] as String? ?? '',
      trustLevel: json['trust_level'] as String? ?? 'verified',
      url: json['url'] as String?,
    );
  }

  static int? _parseInt(dynamic value) {
    if (value == null) return null;
    if (value is int) return value;
    return int.tryParse(value.toString());
  }
}
