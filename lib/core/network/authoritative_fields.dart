/// A response cannot be used as an authoritative record until its required
/// facts are present and well typed. No learner values are included in errors.
class ContractDataException implements Exception {
  const ContractDataException(this.field);
  final String field;

  @override
  String toString() => 'Learning status is unavailable. Please refresh.';
}

T requiredFact<T>(Map<String, dynamic> json, String field) {
  final value = json[field];
  if (value is! T) throw ContractDataException(field);
  return value;
}

int requiredCount(Map<String, dynamic> json, String field) {
  final value = json[field];
  if (value is! num || !value.isFinite || value < 0 || value != value.round()) {
    throw ContractDataException(field);
  }
  return value.toInt();
}

/// Canonical facts win; an explicitly present canonical null never falls back
/// to a legacy alias. Contradictory aliases invalidate the response.
bool? optionalBoolFact(
  Map<String, dynamic> json,
  String canonical, [
  List<String> aliases = const [],
]) {
  bool? result;
  var present = false;
  for (final key in [canonical, ...aliases]) {
    if (!json.containsKey(key)) continue;
    final value = json[key];
    if (value != null && value is! bool) throw ContractDataException(key);
    if (present && value != result) throw ContractDataException(canonical);
    result = value as bool?;
    present = true;
  }
  return result;
}
