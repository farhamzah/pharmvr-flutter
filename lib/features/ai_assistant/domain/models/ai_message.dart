import 'cited_source.dart';

enum AiSender { user, assistant, system }

class AiMessage {
  final String id;
  final String text;
  final AiSender sender;
  final DateTime? timestamp;
  final List<CitedSource>? citations;
  final bool isTyping;
  final List<String>? suggestedFollowUps;
  final bool isRestricted; // For out-of-domain answers
  final String? responseMode; // grounded, restricted, neutral
  final double? confidenceScore;
  final String? retrievalMethod;
  final String? noSourceReason;

  const AiMessage({
    required this.id,
    required this.text,
    required this.sender,
    this.timestamp,
    this.citations,
    this.isTyping = false,
    this.suggestedFollowUps,
    this.isRestricted = false,
    this.responseMode,
    this.confidenceScore,
    this.retrievalMethod,
    this.noSourceReason,
  });

  factory AiMessage.fromJson(Map<String, dynamic> json) {
    double? parseDouble(dynamic value) {
      if (value == null) return null;
      if (value is num) return value.toDouble();
      return double.tryParse(value.toString());
    }

    return AiMessage(
      id: json['id'].toString(),
      text: json['message_text'] as String? ?? '',
      sender: _parseSender(json['sender']?.toString().toLowerCase()),
      timestamp: json['created_at'] != null
          ? DateTime.tryParse(json['created_at'].toString())
          : null,
      citations: (json['cited_sources_json'] as List?)
          ?.map((c) => CitedSource.fromJson(c))
          .toList(),
      suggestedFollowUps: (json['suggested_followups'] as List?)
          ?.map((q) => q.toString())
          .toList(),
      isRestricted: json['response_mode'] == 'restricted',
      responseMode: json['response_mode'] as String?,
      confidenceScore: parseDouble(json['confidence_score']),
      retrievalMethod: json['retrieval_method'] as String?,
      noSourceReason: json['no_source_reason'] as String?,
    );
  }

  static AiSender _parseSender(String? role) {
    if (role == 'user') return AiSender.user;
    if (role == 'system') return AiSender.system;
    return AiSender.assistant;
  }
}
