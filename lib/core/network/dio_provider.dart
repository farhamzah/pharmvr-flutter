import 'package:flutter/foundation.dart';
import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../services/secure_storage_service.dart';
import '../config/network_constants.dart';
import 'api_exception.dart';
import 'session_request.dart';
import '../../features/auth/presentation/providers/auth_provider.dart';

final secureStorageProvider = Provider<SecureStorageService>((ref) {
  return SecureStorageService();
});

final dioProvider = Provider<Dio>((ref) {
  final dio = Dio(
    BaseOptions(
      baseUrl: NetworkConstants.baseUrl,
      connectTimeout: NetworkConstants.connectionTimeout,
      receiveTimeout: NetworkConstants.receiveTimeout,
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
    ),
  );

  dio.interceptors.add(
    InterceptorsWrapper(
      onRequest: (options, handler) {
        final auth = ref.read(authProvider);
        final explicitLogout =
            options.path == '/auth/logout' &&
            options.extra[SessionRequest.logoutKey] == true;
        if (!explicitLogout) {
          options.extra[SessionRequest.extraKey] = SessionRequest(
            auth.sessionGeneration,
            authenticated: auth.token != null,
          );
          // Secure storage is hydrated only by checkAuth. Falling back here
          // could resurrect a token while logout cleanup is still pending.
          options.headers.remove('Authorization');
          if (auth.token != null) {
            options.headers['Authorization'] = 'Bearer ${auth.token}';
          }
        }

        if (kDebugMode) {
          debugPrint('HTTP Request: [${options.method}] ${options.path}');
          if (options.data != null) {
            debugPrint('Data: ${_redactSensitiveLogData(options.data)}');
          }
        }

        return handler.next(options);
      },
      onResponse: (response, handler) {
        if (_isStale(response.requestOptions, ref)) {
          return handler.reject(_staleResponse(response.requestOptions));
        }
        if (response.statusCode == 401) {
          final error = DioException(
            requestOptions: response.requestOptions,
            response: response,
            type: DioExceptionType.badResponse,
          );
          return handler.reject(
            DioException(
              requestOptions: response.requestOptions,
              response: response,
              type: DioExceptionType.badResponse,
              error: _handleDioError(error, ref),
            ),
          );
        }
        if (kDebugMode) {
          debugPrint(
            'HTTP Response: [${response.statusCode}] ${response.requestOptions.path}',
          );
        }
        return handler.next(response);
      },
      onError: (e, handler) {
        if (_isStale(e.requestOptions, ref)) {
          return handler.next(_staleResponse(e.requestOptions));
        }
        if (kDebugMode) {
          debugPrint(
            'HTTP Error: [${e.response?.statusCode}] ${e.requestOptions.path}',
          );
          debugPrint('Message: ${e.message}');
          if (e.response?.data != null) {
            debugPrint('Data: ${_redactSensitiveLogData(e.response?.data)}');
          }
        }

        final exception = _handleDioError(e, ref);
        return handler.next(
          DioException(
            requestOptions: e.requestOptions,
            response: e.response,
            type: e.type,
            error: exception,
          ),
        );
      },
    ),
  );

  return dio;
});

bool _isStale(RequestOptions options, Ref ref) {
  if (options.path == '/auth/logout' &&
      options.extra[SessionRequest.logoutKey] == true) {
    return false;
  }
  final request = options.extra[SessionRequest.extraKey];
  return request is SessionRequest &&
      request.generation != ref.read(authProvider).sessionGeneration;
}

DioException _staleResponse(RequestOptions options) => DioException(
  requestOptions: options,
  type: DioExceptionType.cancel,
  message: 'Request belongs to a closed session.',
);

Object? _redactSensitiveLogData(Object? value) {
  const sensitiveKeys = {
    'access_token',
    'api_token',
    'authorization',
    'handoff_token',
    'id_token',
    'password',
    'refresh_token',
    'token',
  };

  if (value is Map) {
    return value.map((key, dynamic child) {
      final keyText = key.toString().toLowerCase();
      final isSensitive = sensitiveKeys.any(keyText.contains);
      return MapEntry(
        key,
        isSensitive ? 'REDACTED' : _redactSensitiveLogData(child),
      );
    });
  }

  if (value is Iterable && value is! String) {
    return value.map(_redactSensitiveLogData).toList();
  }

  if (value is String) {
    return value.replaceAllMapped(
      RegExp(r'(handoff_token=)[^&#\s]+', caseSensitive: false),
      (match) => '${match.group(1)}REDACTED',
    );
  }

  return value;
}

ApiException _handleDioError(DioException e, Ref ref) {
  if (e.type == DioExceptionType.connectionTimeout ||
      e.type == DioExceptionType.sendTimeout ||
      e.type == DioExceptionType.receiveTimeout) {
    if (NetworkConstants.isLocalApiUrl(e.requestOptions.uri.toString())) {
      return NetworkException(
        message:
            'Backend lokal tidak dapat dijangkau. Pastikan Laravel berjalan di port 8000.',
        originalError: e,
      );
    }

    return NetworkException(
      message: 'Connection timed out. Please check your internet.',
      originalError: e,
    );
  }

  if (e.type == DioExceptionType.connectionError) {
    if (NetworkConstants.isLocalApiUrl(e.requestOptions.uri.toString())) {
      return NetworkException(
        message:
            'Backend lokal tidak dapat dijangkau. Pastikan Laravel berjalan di port 8000.',
        originalError: e,
      );
    }

    return NetworkException(originalError: e);
  }

  final response = e.response;
  if (response != null) {
    final statusCode = response.statusCode;
    final data = response.data;

    if (statusCode == 401 && response.requestOptions.path == '/auth/login') {
      final message = data is Map && data['message'] != null
          ? data['message'].toString()
          : 'Email atau password tidak sesuai.';
      return ApiException(
        message: message,
        statusCode: statusCode,
        originalError: e,
      );
    }

    if (statusCode == 401) {
      final request = e.requestOptions.extra[SessionRequest.extraKey];
      if (request is SessionRequest &&
          request.authenticated &&
          e.requestOptions.extra[SessionRequest.logoutKey] != true) {
        ref
            .read(authProvider.notifier)
            .expireSession(generation: request.generation);
      }
      return UnauthorizedException(originalError: e);
    }

    if (statusCode == 422 && data is Map) {
      final errors = data['errors'] as Map<String, dynamic>? ?? {};
      String message = data['message'] ?? 'Validation failed';

      // Extract first validation error if available
      if (errors.isNotEmpty) {
        final firstError = errors.values.first;
        if (firstError is List && firstError.isNotEmpty) {
          message = firstError.first.toString();
        }
      }

      return ValidationException(
        message: message,
        errors: errors,
        originalError: e,
      );
    }

    if (statusCode != null && statusCode >= 500) {
      return ServerException(originalError: e, statusCode: statusCode);
    }

    if (data is Map && data.containsKey('message')) {
      return ApiException(
        message: data['message'].toString(),
        statusCode: statusCode,
        originalError: e,
      );
    }
  }

  return ApiException(
    message: 'An unexpected error occurred.',
    originalError: e,
  );
}
