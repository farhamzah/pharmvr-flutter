bool isValidYouTubeVideoId(String? videoId) {
  final value = videoId?.trim();
  if (value == null || value.isEmpty) return false;
  return RegExp(r'^[A-Za-z0-9_-]{11}$').hasMatch(value);
}

Uri youtubeWatchUri(String videoId) {
  return Uri.https('www.youtube.com', '/watch', {'v': videoId});
}
