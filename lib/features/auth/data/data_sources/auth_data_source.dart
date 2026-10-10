import 'package:dio/dio.dart';
import '../../../../core/network/session_request.dart';

class AuthDataSource {
  final Dio _dio;

  AuthDataSource(this._dio);

  Future<Map<String, dynamic>> login(String email, String password) async {
    final response = await _dio.post(
      '/auth/login',
      data: {'email': email, 'password': password},
    );
    return response.data;
  }

  Future<Map<String, dynamic>> googleLogin(String idToken) async {
    final response = await _dio.post(
      '/auth/google',
      data: {'id_token': idToken},
    );
    return response.data;
  }

  Future<Map<String, dynamic>> register({
    required String name,
    required String email,
    required String password,
    required String passwordConfirmation,
  }) async {
    final response = await _dio.post(
      '/auth/register',
      data: {
        'full_name': name,
        'email': email,
        'password': password,
        'password_confirmation': passwordConfirmation,
      },
    );
    return response.data;
  }

  Future<void> logout({String? token, int? sessionGeneration}) async {
    await _dio.post(
      '/auth/logout',
      options: token == null
          ? null
          : Options(
              headers: {'Authorization': 'Bearer $token'},
              extra: {
                SessionRequest.logoutKey: true,
                SessionRequest.extraKey: SessionRequest(
                  sessionGeneration!,
                  authenticated: true,
                ),
              },
            ),
    );
  }

  Future<void> forgotPassword(String email) async {
    await _dio.post('/auth/forgot-password', data: {'email': email});
  }

  Future<Map<String, dynamic>> getMe() async {
    final response = await _dio.get('/auth/me');
    return response.data;
  }
}
