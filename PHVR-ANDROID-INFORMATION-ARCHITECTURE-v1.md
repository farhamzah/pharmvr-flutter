# PHVR-ANDROID-001 information architecture v1

Primary navigation has five destinations: **Home**, **Learn**, **VR**, **Progress**, **Profile**. VIRA is a contextual action on Home and in the shell. News and AI deep links are retained for compatibility but are not primary tab labels.

- Home: position, next authorized activity, assessment state, VR session status, progress summary and notice.
- Learn: 13 scene Production Path followed by backend learning materials and existing module detail.
- VR: supported device, pairing, current scene readiness, launch gate and post-session path.
- Progress: scene completion, reported assessment score, VR activity, remediation and detailed report.
- Profile: identity, security, appearance, language, notification, help and about.

Existing auth, assessment, VR session, module detail and settings routes remain. The backend readiness response supplies `scene_unlocked`, `pre_test_completed`, `vr_status`, `post_test_passed` and `next_action`. Action buttons route only recognized backend codes: `take_pretest`, `launch_vr`, `continue_vr`, `take_posttest`, `retake_posttest`. Unknown codes offer no direct route. The existing launch/assessment flows make the final access decision. No local passing threshold is used for access.
