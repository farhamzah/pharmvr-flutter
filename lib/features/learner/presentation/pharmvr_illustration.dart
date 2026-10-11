part of 'learner_screens.dart';

/// Original, decorative PharmVR artwork: a headset and capsule motifs.
/// No training room, procedure, progress or authorization is represented.
class _PharmVrIllustration extends CustomPainter {
  const _PharmVrIllustration();

  @override
  void paint(Canvas canvas, Size size) {
    canvas.save();
    canvas.translate(size.width / 2, size.height / 2);
    final scale = (size.width / 300).clamp(.5, 1.0);
    canvas.scale(scale);
    final line = Paint()
      ..color = LearnerTheme.pharmArtLine
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1;
    final cyan = Paint()
      ..color = LearnerTheme.atlasCyan
      ..style = PaintingStyle.stroke
      ..strokeWidth = 2.5
      ..strokeCap = StrokeCap.round;
    canvas.drawOval(const Rect.fromLTWH(-132, -34, 264, 68), line);
    canvas.drawOval(const Rect.fromLTWH(-105, -46, 210, 92), line);
    // Headset strap and visor: a conceptual brand mark, not a device model.
    canvas.drawRRect(
      RRect.fromRectAndRadius(
        const Rect.fromLTWH(-47, -36, 94, 66),
        const Radius.circular(24),
      ),
      line..strokeWidth = 2,
    );
    final visor = Path()
      ..moveTo(-46, -24)
      ..lineTo(46, -24)
      ..quadraticBezierTo(60, -24, 60, -10)
      ..lineTo(56, 18)
      ..quadraticBezierTo(54, 30, 39, 30)
      ..lineTo(17, 30)
      ..quadraticBezierTo(8, 30, 0, 20)
      ..quadraticBezierTo(-8, 30, -17, 30)
      ..lineTo(-39, 30)
      ..quadraticBezierTo(-54, 30, -56, 18)
      ..lineTo(-60, -10)
      ..quadraticBezierTo(-60, -24, -46, -24)
      ..close();
    canvas.drawPath(visor, Paint()..color = LearnerTheme.atlasNavy);
    canvas.drawPath(visor, cyan);
    canvas.drawLine(const Offset(-27, -7), const Offset(-12, -7), cyan);
    canvas.drawLine(const Offset(12, -7), const Offset(27, -7), cyan);
    for (final offset in [const Offset(-112, -21), const Offset(105, 22)]) {
      canvas.save();
      canvas.translate(offset.dx, offset.dy);
      canvas.rotate(-.55);
      canvas.drawRRect(
        RRect.fromRectAndRadius(
          const Rect.fromLTWH(-18, -8, 36, 16),
          const Radius.circular(8),
        ),
        Paint()..color = LearnerTheme.pharmHeroDepth,
      );
      canvas.drawRRect(
        RRect.fromRectAndRadius(
          const Rect.fromLTWH(-18, -8, 36, 16),
          const Radius.circular(8),
        ),
        cyan,
      );
      canvas.drawLine(const Offset(0, -8), const Offset(0, 8), cyan);
      canvas.restore();
    }
    canvas.drawCircle(
      const Offset(88, -29),
      3,
      Paint()..color = LearnerTheme.atlasCyan,
    );
    canvas.drawCircle(
      const Offset(-78, 34),
      3,
      Paint()..color = LearnerTheme.atlasCyan,
    );
    canvas.restore();
  }

  @override
  bool shouldRepaint(_PharmVrIllustration oldDelegate) => false;
}
