import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:url_launcher/url_launcher.dart';
import 'package:youtube_player_iframe/youtube_player_iframe.dart';
import '../../../../core/theme/pharm_colors.dart';
import '../../../../core/theme/pharm_text_styles.dart';
import '../utils/youtube_video_utils.dart';

class VideoPlayerScreen extends StatefulWidget {
  final String videoId;
  final String title;

  const VideoPlayerScreen({
    super.key,
    required this.videoId,
    required this.title,
  });

  @override
  State<VideoPlayerScreen> createState() => _VideoPlayerScreenState();
}

class _VideoPlayerScreenState extends State<VideoPlayerScreen> {
  YoutubePlayerController? _controller;
  late final String _videoId;
  late final bool _hasValidVideoId;

  @override
  void initState() {
    super.initState();
    _videoId = widget.videoId.trim();
    _hasValidVideoId = isValidYouTubeVideoId(_videoId);

    if (_hasValidVideoId) {
      _controller = YoutubePlayerController.fromVideoId(
        videoId: _videoId,
        autoPlay: true,
        params: const YoutubePlayerParams(
          showControls: true,
          showFullscreenButton: true,
          mute: false,
          loop: false,
          enableCaption: true,
          showVideoAnnotations: false,
          origin: 'https://www.youtube-nocookie.com',
          strictRelatedVideos: true,
        ),
      );

      _controller?.setVolume(100);
    }
  }

  @override
  void dispose() {
    // Reset orientation when leaving
    SystemChrome.setPreferredOrientations([DeviceOrientation.portraitUp]);
    _controller?.close();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final controller = _controller;

    if (!_hasValidVideoId || controller == null) {
      return Scaffold(
        backgroundColor: PharmColors.background,
        appBar: _buildAppBar(context),
        body: _buildUnavailableState(context),
      );
    }

    return YoutubePlayerScaffold(
      controller: controller,
      aspectRatio: 16 / 9,
      builder: (context, player) => Scaffold(
        backgroundColor: PharmColors.background,
        appBar: _buildAppBar(context),
        body: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // The Player
            player,

            Padding(
              padding: const EdgeInsets.all(16.0),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    widget.title,
                    style: PharmTextStyles.h3.copyWith(color: Colors.white),
                  ),
                  const SizedBox(height: 8),
                  const Text(
                    'Materi ini diambil langsung dari YouTube untuk mendukung pembelajaran Anda di PharmVR.',
                    style: TextStyle(color: Colors.white60, fontSize: 13),
                  ),
                  const SizedBox(height: 16),

                  Wrap(
                    spacing: 10,
                    runSpacing: 10,
                    crossAxisAlignment: WrapCrossAlignment.center,
                    children: [
                      _buildSourceBadge(),
                      OutlinedButton.icon(
                        onPressed: _openInYouTube,
                        icon: const Icon(Icons.open_in_new_rounded, size: 16),
                        label: const Text('Buka di YouTube'),
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  PreferredSizeWidget _buildAppBar(BuildContext context) {
    return AppBar(
      backgroundColor: Colors.transparent,
      elevation: 0,
      leading: IconButton(
        icon: const Icon(
          Icons.arrow_back_ios_new_rounded,
          color: Colors.white,
          size: 20,
        ),
        onPressed: () => Navigator.pop(context),
      ),
      title: Text(
        'Video Edukasi',
        style: PharmTextStyles.h4.copyWith(color: Colors.white),
      ),
      centerTitle: true,
      actions: [
        if (_hasValidVideoId)
          IconButton(
            onPressed: _openInYouTube,
            icon: const Icon(Icons.open_in_new_rounded),
            tooltip: 'Buka di YouTube',
          ),
      ],
    );
  }

  Widget _buildUnavailableState(BuildContext context) {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(
              Icons.play_disabled_rounded,
              color: PharmColors.primary.withValues(alpha: 0.7),
              size: 56,
            ),
            const SizedBox(height: 16),
            Text(
              'Video belum tersedia',
              style: PharmTextStyles.h3.copyWith(color: Colors.white),
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: 8),
            const Text(
              'ID YouTube untuk materi ini belum valid. Silakan coba materi lain atau hubungi admin.',
              style: TextStyle(color: Colors.white60, fontSize: 13),
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: 24),
            OutlinedButton.icon(
              onPressed: () => Navigator.pop(context),
              icon: const Icon(Icons.arrow_back_rounded),
              label: const Text('Kembali'),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildSourceBadge() {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
      decoration: BoxDecoration(
        color: PharmColors.primary.withValues(alpha: 0.1),
        borderRadius: BorderRadius.circular(4),
        border: Border.all(color: PharmColors.primary.withValues(alpha: 0.3)),
      ),
      child: Text(
        'YOUTUBE SOURCE',
        style: PharmTextStyles.caption.copyWith(
          color: PharmColors.primary,
          fontWeight: FontWeight.bold,
        ),
      ),
    );
  }

  Future<void> _openInYouTube() async {
    if (!_hasValidVideoId) return;
    await launchUrl(
      youtubeWatchUri(_videoId),
      mode: LaunchMode.externalApplication,
    );
  }
}
