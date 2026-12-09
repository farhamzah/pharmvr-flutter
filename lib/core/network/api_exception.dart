class ApiException implements Exception {
  final String message;
  final int? statusCode;
  final dynamic originalError;

  ApiException({required this.message, this.statusCode, this.originalError});

  @override
  String toString() => message;
}

class UnauthorizedException extends ApiException {
  UnauthorizedException({String? message, super.originalError})
    : super(
        message: message ?? 'Session expired. Please login again.',
        statusCode: 401,
      );
}

class ValidationException extends ApiException {
  final Map<String, dynamic> errors;

  ValidationException({
    required super.message,
    required this.errors,
    super.originalError,
  }) : super(statusCode: 422);
}

class ServerException extends ApiException {
  ServerException({String? message, int? statusCode, super.originalError})
    : super(
        message: message ?? 'Internal server error occurred.',
        statusCode: statusCode ?? 500,
      );
}

class NetworkException extends ApiException {
  NetworkException({String? message, super.originalError})
    : super(message: message ?? 'No internet connection.');
}
