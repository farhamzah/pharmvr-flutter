/// Identity of the session that dispatched a request. This contains no token.
class SessionRequest {
  const SessionRequest(this.generation, {required this.authenticated});

  final int generation;
  final bool authenticated;
  static const extraKey = 'phvr.sessionRequest';
  static const logoutKey = 'phvr.explicitLogout';
}
