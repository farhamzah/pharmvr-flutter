# PharmVR Flutter Testing

Status: Flutter test lane convention for local validation and staging preparation.

## Purpose

PharmVR has two different Flutter test lanes:

- normal unit/widget tests that must not require a live backend,
- live-backend E2E tests that intentionally call `http://127.0.0.1:8000/api/v1`.

The E2E tests are not removed or hidden. They are tagged so the normal validation lane can run without a local Laravel backend and seeded development database.

## Normal Flutter Validation

Run this lane for ordinary Flutter code validation:

```bash
flutter pub get
flutter test --exclude-tags=e2e
flutter build web
```

This lane excludes tests tagged with `e2e`. It should be used for Flutter unit/widget validation and should not require `127.0.0.1:8000`.

## Analyzer Status

Current analyzer baseline:

```bash
flutter analyze
```

`flutter analyze` currently has a warnings/infos backlog, mostly:

- deprecated `withOpacity` usage,
- unused imports,
- `avoid_print` in test and service code,
- async `BuildContext` warnings.

The 04B repair removed the blocking `ProductionPathReportService` test compile errors, but broad analyzer cleanup is a separate Flutter quality task.

## Live-Backend E2E Validation

Run this lane only when live-backend validation is intended:

```bash
flutter test --tags=e2e
```

Tagged E2E files:

- `test/assessment_e2e_test.dart`
- `test/home_edukasi_news_e2e_test.dart`
- `test/auth_profile_e2e_test.dart`

These tests also carry the `live_backend` tag for clarity.

## Live-Backend E2E Prerequisites

Before running `flutter test --tags=e2e`, confirm:

- Laravel backend is running at `http://127.0.0.1:8000/api/v1`.
- Development database is migrated.
- Required seed/demo accounts are available or registration is expected to work.
- Assessment modules, education modules, news, and auth/profile endpoints are seeded enough for the tests.
- Local Flutter API expectations match the backend's current validation contract.
- Running the tests may create or mutate local development records.

Expected local backend command, if needed:

```bash
cd E:\Flutter\pharmvrpro\backend
php artisan serve --host=127.0.0.1 --port=8000
```

Do not treat E2E failures as unit/widget failures when the backend, seed data, or local mail/password-reset behavior is not prepared.

## Recommended CI Split

Normal Flutter lane:

```bash
flutter test --exclude-tags=e2e
flutter build web
```

Live-backend lane:

```bash
flutter test --tags=e2e
```

The live-backend lane should run only in an environment that explicitly provisions Laravel, migrations, seed data, and known test credentials.
