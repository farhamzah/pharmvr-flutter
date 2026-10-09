import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:pharmvrpro/core/widgets/states/pharm_error_state.dart';

void main() {
  final request = RequestOptions(path: '/private/endpoint');

  testWidgets('expired session offers sign in without backend details', (
    tester,
  ) async {
    final error = DioException(
      requestOptions: request,
      response: Response(requestOptions: request, statusCode: 401),
    );
    await tester.pumpWidget(
      MaterialApp(
        home: Scaffold(
          body: PharmErrorState.fromFailure(error, onSignIn: () {}),
        ),
      ),
    );
    expect(find.text('Session expired'), findsOneWidget);
    expect(find.text('Sign in'), findsOneWidget);
    expect(find.textContaining('/private/endpoint'), findsNothing);
  });

  testWidgets('maintenance and offline failures have distinct safe copy', (
    tester,
  ) async {
    final maintenance = DioException(
      requestOptions: request,
      response: Response(requestOptions: request, statusCode: 503),
    );
    await tester.pumpWidget(
      MaterialApp(
        home: Scaffold(body: PharmErrorState.fromFailure(maintenance)),
      ),
    );
    expect(find.text('Service temporarily unavailable'), findsOneWidget);

    final offline = DioException(
      requestOptions: request,
      type: DioExceptionType.connectionError,
    );
    await tester.pumpWidget(
      MaterialApp(home: Scaffold(body: PharmErrorState.fromFailure(offline))),
    );
    expect(find.text('You are Offline'), findsOneWidget);
    expect(find.textContaining('/private/endpoint'), findsNothing);
  });

  testWidgets('generic error never renders raw exception text', (tester) async {
    await tester.pumpWidget(
      MaterialApp(
        home: Scaffold(
          body: PharmErrorState.generic(message: 'secret stack trace'),
        ),
      ),
    );
    expect(find.text('Something Went Wrong'), findsOneWidget);
    expect(find.textContaining('secret stack trace'), findsNothing);
  });
}
