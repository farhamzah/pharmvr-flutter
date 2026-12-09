@Tags(['e2e', 'live_backend'])
library;

import 'package:flutter_test/flutter_test.dart';
import 'package:dio/dio.dart';
import 'package:pharmvrpro/features/auth/data/data_sources/auth_data_source.dart';
import 'package:pharmvrpro/features/profile/data/data_sources/profile_data_source.dart';

import 'support/live_backend_guard.dart';

Future<void> main({LiveBackendGuard? guard}) async {
  // Must precede credentials, client construction and all fixture/setup work.
  final permit = await (guard ?? LiveBackendGuard()).authorize('auth_profile');
  if (permit == null) {
    test(
      'auth_profile live suite is guarded',
      () {},
      skip: liveBackendDisabledReason,
    );
    return;
  }
  final credentials = await permit.readCredentials();
  final dio = permit.createDio();

  final authDataSource = AuthDataSource(dio);
  final profileDataSource = ProfileDataSource(dio);

  final testEmail = credentials['email']!;
  final testPassword = credentials['password']!;
  final testName = 'E2E Tester';
  String? token;

  group('Auth & Profile E2E Integration', () {
    test('1. Register new user', () async {
      try {
        final response = await authDataSource.register(
          name: testName,
          email: testEmail,
          password: testPassword,
          passwordConfirmation: testPassword,
        );
        expect(response['data'], isNotNull);
        token = response['data']['token'];
        dio.options.headers['Authorization'] = 'Bearer $token';
      } catch (e) {
        rethrow;
      }
    });

    test('2. Login with valid credentials', () async {
      try {
        final response = await authDataSource.login(testEmail, testPassword);
        expect(response['data']['token'], isNotNull);
      } catch (e) {
        rethrow;
      }
    });

    test('3. Login with invalid credentials', () async {
      try {
        await authDataSource.login(
          testEmail,
          credentials['replacement_password']!,
        );
        fail('Should have failed');
      } on DioException catch (e) {
        expect(e.response?.statusCode, 422);
      }
    });

    test('4. Forgot password request', () async {
      try {
        await authDataSource.forgotPassword(testEmail);
      } catch (e) {
        rethrow;
      }
    });

    test('5. Session restore via auth/me', () async {
      try {
        final response = await authDataSource.getMe();
        expect(response['data']['email'], testEmail);
      } catch (e) {
        rethrow;
      }
    });

    test('6. View profile', () async {
      try {
        final response = await profileDataSource.getProfile();
        expect(response['data']['email'], testEmail);
      } catch (e) {
        rethrow;
      }
    });

    test('7. Update profile', () async {
      try {
        final updatedName = 'Updated Tester';
        final response = await profileDataSource.updateProfile({
          'full_name': updatedName,
          'email': testEmail,
        });
        expect(response['data']['name'], updatedName);
      } on DioException {
        rethrow;
      }
    });

    test('8. Change password', () async {
      try {
        await profileDataSource.changePassword(
          currentPassword: testPassword,
          newPassword: credentials['replacement_password']!,
          newPasswordConfirmation: credentials['replacement_password']!,
        );
        // Verify login with new password
        final response = await authDataSource.login(
          testEmail,
          credentials['replacement_password']!,
        );
        expect(response['data']['token'], isNotNull);
      } on DioException {
        rethrow;
      }
    });

    test('9. Logout', () async {
      try {
        await authDataSource.logout();
        try {
          await authDataSource.getMe();
          fail('Should have been unauthorized');
        } on DioException catch (e) {
          expect(e.response?.statusCode, 401);
        }
      } catch (e) {
        rethrow;
      }
    });
  });
}
