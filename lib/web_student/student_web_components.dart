import 'package:flutter/material.dart';

import 'student_web_theme.dart';

/// Facts and controls retain their full text at narrow widths and large scale.
class StudentItemLayout extends StatelessWidget {
  const StudentItemLayout({
    required this.leading,
    required this.body,
    required this.trailing,
    super.key,
  });
  final Widget leading;
  final Widget body;
  final Widget trailing;

  @override
  Widget build(BuildContext context) => LayoutBuilder(
    builder: (context, box) {
      if (box.maxWidth < 520 ||
          MediaQuery.textScalerOf(context).scale(1) >= 1.6) {
        return Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            leading,
            const SizedBox(height: 10),
            body,
            const SizedBox(height: 12),
            trailing,
          ],
        );
      }
      return Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          leading,
          const SizedBox(width: 18),
          Expanded(child: body),
          const SizedBox(width: 16),
          trailing,
        ],
      );
    },
  );
}

/// Layout only. These components never derive progress or grant an action.
class StudentColumns extends StatelessWidget {
  const StudentColumns({
    required this.primary,
    required this.secondary,
    this.secondaryFirstOnCompact = false,
    super.key,
  });
  final Widget primary;
  final Widget secondary;
  final bool secondaryFirstOnCompact;

  @override
  Widget build(BuildContext context) => LayoutBuilder(
    builder: (context, box) {
      if (box.maxWidth < 780 ||
          MediaQuery.textScalerOf(context).scale(1) >= 1.6) {
        return Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: secondaryFirstOnCompact
              ? [secondary, const SizedBox(height: 20), primary]
              : [primary, const SizedBox(height: 20), secondary],
        );
      }
      return Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Expanded(flex: 3, child: primary),
          const SizedBox(width: 20),
          Expanded(flex: 2, child: secondary),
        ],
      );
    },
  );
}

/// Compact task surface. The caller supplies an existing navigation action;
/// this component never decides readiness or starts a learning session.
class StudentTaskPanel extends StatelessWidget {
  const StudentTaskPanel({
    required this.eyebrow,
    required this.title,
    required this.status,
    required this.action,
    this.secondary,
    super.key,
  });
  final String eyebrow;
  final String title;
  final String status;
  final Widget action;
  final Widget? secondary;

  @override
  Widget build(BuildContext context) => Container(
    padding: EdgeInsets.all(MediaQuery.sizeOf(context).width < 500 ? 22 : 28),
    decoration: BoxDecoration(
      color: StudentWebTheme.navy,
      borderRadius: BorderRadius.circular(12),
      border: const Border(
        top: BorderSide(color: StudentWebTheme.cyan, width: 3),
      ),
    ),
    child: Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        StudentEyebrow(eyebrow, dark: true),
        const SizedBox(height: 14),
        Text(
          title,
          style: Theme.of(
            context,
          ).textTheme.headlineMedium?.copyWith(color: Colors.white),
        ),
        const SizedBox(height: 10),
        Text(status, style: const TextStyle(color: Colors.white, height: 1.6)),
        const SizedBox(height: 20),
        Theme(
          data: Theme.of(context).copyWith(
            filledButtonTheme: FilledButtonThemeData(
              style: Theme.of(context).filledButtonTheme.style?.copyWith(
                backgroundColor: const WidgetStatePropertyAll(
                  StudentWebTheme.cyan,
                ),
                foregroundColor: const WidgetStatePropertyAll(
                  StudentWebTheme.navy,
                ),
                side: WidgetStateProperty.resolveWith(
                  (states) => states.contains(WidgetState.focused)
                      ? const BorderSide(color: Colors.white, width: 3)
                      : BorderSide.none,
                ),
              ),
            ),
          ),
          child: action,
        ),
        if (secondary != null) ...[const SizedBox(height: 12), secondary!],
      ],
    ),
  );
}

class StudentEyebrow extends StatelessWidget {
  const StudentEyebrow(this.text, {this.dark = false, super.key});
  final String text;
  final bool dark;
  @override
  Widget build(BuildContext context) => Text(
    text,
    style: TextStyle(
      fontSize: 11,
      height: 1.6,
      letterSpacing: 1.5,
      fontWeight: FontWeight.w700,
      color: dark ? StudentWebTheme.cyan : StudentWebTheme.teal,
    ),
  );
}

class StudentStatusPill extends StatelessWidget {
  const StudentStatusPill(
    this.text, {
    this.icon = Icons.info_outline,
    this.complete = false,
    super.key,
  });
  final String text;
  final IconData icon;
  final bool complete;
  @override
  Widget build(BuildContext context) => Container(
    padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
    decoration: BoxDecoration(
      color: complete
          ? StudentWebTheme.infoBackground
          : StudentWebTheme.unknownSurface,
      borderRadius: BorderRadius.circular(6),
    ),
    child: Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        Icon(icon, size: 16, color: StudentWebTheme.ink),
        const SizedBox(width: 8),
        Flexible(
          child: Text(
            text,
            style: const TextStyle(
              fontSize: 12,
              height: 1.5,
              fontWeight: FontWeight.w600,
              color: StudentWebTheme.ink,
            ),
          ),
        ),
      ],
    ),
  );
}

class StudentFact extends StatelessWidget {
  const StudentFact({
    required this.label,
    required this.value,
    this.icon,
    super.key,
  });
  final String label;
  final String value;
  final IconData? icon;
  @override
  Widget build(BuildContext context) => Padding(
    padding: const EdgeInsets.symmetric(vertical: 12),
    child: Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        if (icon != null) ...[
          Icon(icon, size: 21, color: StudentWebTheme.teal),
          const SizedBox(width: 14),
        ],
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(label, style: Theme.of(context).textTheme.bodySmall),
              const SizedBox(height: 4),
              Text(value, style: Theme.of(context).textTheme.titleMedium),
            ],
          ),
        ),
      ],
    ),
  );
}

/// Original project illustration. It is not a photograph of the chosen scene.
class StudentBrandHero extends StatelessWidget {
  const StudentBrandHero({
    required this.eyebrow,
    required this.title,
    required this.description,
    required this.action,
    super.key,
  });
  final String eyebrow;
  final String title;
  final String description;
  final Widget action;
  @override
  Widget build(BuildContext context) => ClipRRect(
    borderRadius: BorderRadius.circular(12),
    child: DecoratedBox(
      decoration: const BoxDecoration(
        color: StudentWebTheme.navy,
        border: Border(top: BorderSide(color: StudentWebTheme.cyan, width: 3)),
      ),
      child: LayoutBuilder(
        builder: (context, box) {
          final wide =
              box.maxWidth >= 740 &&
              MediaQuery.textScalerOf(context).scale(1) < 1.6;
          final content = Padding(
            padding: EdgeInsets.all(box.maxWidth < 500 ? 24 : 32),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                StudentEyebrow(eyebrow, dark: true),
                const SizedBox(height: 16),
                Text(
                  title,
                  style: Theme.of(
                    context,
                  ).textTheme.headlineLarge?.copyWith(color: Colors.white),
                ),
                const SizedBox(height: 12),
                Text(
                  description,
                  style: const TextStyle(color: Color(0xFFDBECEA), height: 1.6),
                ),
                const SizedBox(height: 24),
                Theme(
                  data: Theme.of(context).copyWith(
                    filledButtonTheme: FilledButtonThemeData(
                      style: Theme.of(context).filledButtonTheme.style
                          ?.copyWith(
                            backgroundColor: const WidgetStatePropertyAll(
                              StudentWebTheme.cyan,
                            ),
                            foregroundColor: const WidgetStatePropertyAll(
                              StudentWebTheme.navy,
                            ),
                          ),
                    ),
                  ),
                  child: action,
                ),
              ],
            ),
          );
          final art = Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              AspectRatio(
                aspectRatio: wide ? 1.6 : 2.5,
                child: Image.asset(
                  'assets/images/web_landing_hero.png',
                  fit: BoxFit.cover,
                  semanticLabel:
                      'Ilustrasi konseptual PharmVR tentang pembelajaran farmasi imersif',
                ),
              ),
              const Padding(
                padding: EdgeInsets.fromLTRB(16, 10, 16, 14),
                child: Text(
                  'ILUSTRASI PHARMVR · PEMBELAJARAN IMERSIF',
                  style: TextStyle(
                    fontSize: 10,
                    height: 1.6,
                    letterSpacing: 1,
                    color: Color(0xFFDBECEA),
                  ),
                ),
              ),
            ],
          );
          if (!wide) {
            return Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [content, art],
            );
          }
          return Row(
            children: [
              Expanded(flex: 3, child: content),
              Expanded(flex: 2, child: art),
            ],
          );
        },
      ),
    ),
  );
}

class StudentLearningLens extends StatefulWidget {
  const StudentLearningLens({super.key});
  @override
  State<StudentLearningLens> createState() => _StudentLearningLensState();
}

class _StudentLearningLensState extends State<StudentLearningLens> {
  int selected = 0;
  static const labels = ['Belajar', 'Simulasi', 'Refleksi', 'Asesmen'];
  static const descriptions = [
    'Kenali tujuan dan materi yang tersedia untuk aktivitas Anda.',
    'Periksa perangkat dan kesiapan sesi sebelum membuka simulasi.',
    'Tinjau pengalaman dan pertanyaan Anda. Tidak ada penyelesaian yang dicatat di sini.',
    'Tinjau ketersediaan asesmen dan hasil Anda yang tersimpan.',
  ];
  @override
  Widget build(BuildContext context) => Column(
    crossAxisAlignment: CrossAxisAlignment.stretch,
    children: [
      LayoutBuilder(
        builder: (context, box) {
          final columns =
              box.maxWidth >= 640 &&
                  MediaQuery.textScalerOf(context).scale(1) < 1.6
              ? 4
              : 2;
          return Wrap(
            children: [
              for (var i = 0; i < labels.length; i++)
                SizedBox(
                  width: box.maxWidth / columns,
                  child: Semantics(
                    selected: i == selected,
                    child: OutlinedButton(
                      onPressed: () => setState(() => selected = i),
                      style: OutlinedButton.styleFrom(
                        backgroundColor: selected == i
                            ? StudentWebTheme.paleTeal
                            : Colors.white,
                        padding: const EdgeInsets.symmetric(
                          horizontal: 12,
                          vertical: 18,
                        ),
                        shape: const RoundedRectangleBorder(),
                      ),
                      child: Row(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            '0${i + 1}',
                            style: const TextStyle(fontSize: 11),
                          ),
                          const SizedBox(width: 10),
                          Expanded(child: Text(labels[i])),
                        ],
                      ),
                    ),
                  ),
                ),
            ],
          );
        },
      ),
      Container(
        color: StudentWebTheme.paleTeal,
        padding: const EdgeInsets.all(16),
        child: Semantics(liveRegion: true, child: Text(descriptions[selected])),
      ),
    ],
  );
}
