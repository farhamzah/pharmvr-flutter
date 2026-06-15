import 'package:flutter_test/flutter_test.dart';
import 'package:pharmvrpro/core/config/network_constants.dart';

void main() {
  group('NetworkConstants.isLocalApiUrl', () {
    test('detects local development API hosts', () {
      expect(
        NetworkConstants.isLocalApiUrl('http://localhost:8000/api/v1'),
        isTrue,
      );
      expect(
        NetworkConstants.isLocalApiUrl('http://127.0.0.1:8000/api/v1'),
        isTrue,
      );
      expect(
        NetworkConstants.isLocalApiUrl('http://10.0.2.2:8000/api/v1'),
        isTrue,
      );
    });

    test('keeps production API classified as remote', () {
      expect(
        NetworkConstants.isLocalApiUrl('https://admin.pharmvr.cloud/api/v1'),
        isFalse,
      );
    });
  });
}
