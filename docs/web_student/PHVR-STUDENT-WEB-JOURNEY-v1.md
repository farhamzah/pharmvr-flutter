# Student Web journey — PHVR-WEB-001

The canonical read-only sequence from PHVR-LD-001 is:

Hygiene → Gowning → Airlock → Production Corridor → Raw Material Warehouse → Weighing → Granulation → Final Mixing → Tabletting → Coating → Blistering → Secondary Packing → Finished Goods Warehouse (`warehouse`).

Student Web takes scene titles and slugs from the existing Flutter `productionScenes` list, which matches that sequence. It never derives access from the ordinal position. The `LearnerScene` backend readiness fields drive unlocked state, pre-test completion, VR status, post-test pass, and next action. A completed pre-test is displayed separately from a passed post-test. A pre-test completion never unlocks the following scene in Student Web.

The scene workspace shows the supported parts of Objective → Learn → Pretest → Briefing → Simulation → Reflection → Posttest → Result / Remediation. Today it renders **Learn** only when backend education material is linked to that scene; **Pre-test**, **Simulation**, and **Post-test** from readiness; **Result** after the backend records a passed post-test; and **Remediation** when the backend recommends a retake. It does not render Objective, Briefing, or Reflection as completed stages because approved content/completion contracts were not verified. VR reflection count appears only as recorded activity in Progress.

Simulation launch requires the backend's `canLaunchVr`, `eligibleToLaunch`, and connected Quest 3 state. The existing `SecureWebXrLauncher` creates a short-lived backend handoff and opens the existing WebXR scene. The frontend does not host or copy WebXR and does not calculate passing eligibility from `passingScore`.
