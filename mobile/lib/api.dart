import 'dart:convert';

import 'package:http/http.dart' as http;
import 'package:shared_preferences.dart';

class SamanvayaApi {
  SamanvayaApi(this.baseUrl);

  final String baseUrl;
  static const _tokenKey = 'sessionToken';
  static const _roleKey = 'role';

  Future<String?> token() async => (await SharedPreferences.getInstance()).getString(_tokenKey);

  Future<Map<String, dynamic>> login(String email, String password) async {
    final response = await http.post(
      Uri.parse('$baseUrl/api/auth/login'),
      headers: const {'Content-Type': 'application/json', 'X-Samanvaya-Client': 'flutter'},
      body: jsonEncode({'email': email, 'password': password}),
    );
    final body = jsonDecode(response.body);
    if (body is! Map<String, dynamic>) {
      throw Exception('Login response was not understood.');
    }
    if (response.statusCode >= 400) {
      throw Exception(body['error'] ?? 'Sign-in failed.');
    }
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_tokenKey, body['sessionToken'] as String);
    await prefs.setString(_roleKey, body['role'] as String);
    return body;
  }

  Future<void> logout() async {
    final saved = await token();
    if (saved != null) {
      await http.post(Uri.parse('$baseUrl/api/auth/logout'), headers: {'Authorization': 'Bearer $saved'});
    }
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove(_tokenKey);
    await prefs.remove(_roleKey);
  }

  Future<Map<String, dynamic>> sendJson(String path, Map<String, dynamic> payload, {String method = 'POST'}) async {
    final saved = await token();
    final response = await http.Request(method, Uri.parse('$baseUrl$path'))
      ..headers.addAll({'Content-Type': 'application/json', if (saved != null) 'Authorization': 'Bearer $saved'})
      ..body = jsonEncode(payload);
    final streamed = await response.send();
    final responseBody = await streamed.stream.bytesToString();
    final body = jsonDecode(responseBody);
    if (body is! Map<String, dynamic>) throw Exception('Unexpected response.');
    if (streamed.statusCode >= 400) throw Exception(body['error'] ?? 'Request failed.');
    return body;
  }

  Future<Map<String, dynamic>> postJson(String path, Map<String, dynamic> payload) async {
    final saved = await token();
    final response = await http.post(
      Uri.parse('$baseUrl$path'),
      headers: {'Content-Type': 'application/json', if (saved != null) 'Authorization': 'Bearer $saved'},
      body: jsonEncode(payload),
    );
    final body = jsonDecode(response.body);
    if (body is! Map<String, dynamic>) throw Exception('Unexpected response.');
    if (response.statusCode >= 400) throw Exception(body['error'] ?? 'Request failed.');
    return body;
  }

  Future<Map<String, dynamic>> getJson(String path) async {
    final saved = await token();
    final response = await http.get(Uri.parse('$baseUrl$path'), headers: {
      if (saved != null) 'Authorization': 'Bearer $saved',
    });
    final body = jsonDecode(response.body);
    if (body is! Map<String, dynamic>) throw Exception('Unexpected response.');
    if (response.statusCode >= 400) throw Exception(body['error'] ?? 'Request failed.');
    return body;
  }
}
