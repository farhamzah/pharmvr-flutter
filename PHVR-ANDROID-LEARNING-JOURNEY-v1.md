# PHVR-ANDROID-001 learning journey v1

Canonical sequence from PHVR-LD-001:

1. Hygiene
2. Gowning
3. Airlock
4. Production Corridor
5. Raw Material Warehouse
6. Weighing
7. Granulation
8. Final Mixing
9. Tabletting
10. Coating
11. Blistering
12. Secondary Packing
13. Finished Goods Warehouse (`warehouse` backend slug)

Each scene shows its backend readiness status. A missing `scene_unlocked` field stays locked. After the first scene without a passed post-test, later scenes are presented conservatively as locked and are never offered as launch targets. Pre-test completion is shown separately from post-test pass. Direct action buttons follow only recognized backend `next_action` codes; unknown codes remain view-only. VR access passes through the existing launch readiness and session gate. Scientific storyboard draft text is not copied into the learner experience.

Status words are **Not Started**, **In Progress**, **Completed**, **Locked**, and **Available**. “Completed” means the backend reports the scene post-test passed. It is not presented as mastery.
