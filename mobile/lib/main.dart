import 'package:flutter/material.dart';
import 'package:samanvaya_pocket/api.dart';

const _ink = Color(0xFF24123A);
const _sun = Color(0xFFFFE66D);
const _pink = Color(0xFFFF8FAB);

void main() {
  const base = String.fromEnvironment('API_BASE_URL', defaultValue: 'http://10.0.2.2:3000');
  runApp(SamanvayaApp(api: SamanvayaApi(base)));
}

class SamanvayaApp extends StatelessWidget {
  const SamanvayaApp({super.key, required this.api});
  final SamanvayaApi api;

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'SAMANVAYA',
      theme: ThemeData(
        colorScheme: ColorScheme.fromSeed(seedColor: _pink, brightness: Brightness.light),
        scaffoldBackgroundColor: const Color(0xFF7B2CBF),
        textTheme: const TextTheme(headlineMedium: TextStyle(fontSize: 36, fontWeight: FontWeight.w800, color: Colors.white)),
      ),
      home: SplashGate(api: api),
    );
  }
}

class SplashGate extends StatefulWidget {
  const SplashGate({super.key, required this.api});
  final SamanvayaApi api;

  @override
  State<SplashGate> createState() => _SplashGateState();
}

class _SplashGateState extends State<SplashGate> {
  String? _rocket;

  @override
  Widget build(BuildContext context) {
    if (_rocket == null) {
      return _PocketScaffold(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Text('Pick your rocket', style: TextStyle(color: Colors.white, fontSize: 32, fontWeight: FontWeight.w800)),
            const SizedBox(height: 16),
            Wrap(
              spacing: 12,
              children: ['mango', 'grape', 'mint'].map((color) {
                return _PlanetButton(
                  color: color == 'grape' ? const Color(0xFFB388FF) : color == 'mint' ? const Color(0xFF80ED99) : _sun,
                  label: color,
                  onTap: () => setState(() => _rocket = color),
                );
              }).toList(),
            ),
          ],
        ),
      );
    }
    return LoginScreen(api: widget.api);
  }
}

class LoginScreen extends StatefulWidget {
  const LoginScreen({super.key, required this.api});
  final SamanvayaApi api;

  @override
  State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen> {
  final email = TextEditingController();
  final password = TextEditingController();
  String roleHint = 'LEARNER';
  String? error;
  bool busy = false;

  Future<void> submit() async {
    setState(() { busy = true; error = null; });
    try {
      final body = await widget.api.login(email.text.trim(), password.text);
      if (!mounted) return;
      final role = body['role'] as String;
      Navigator.of(context).pushReplacement(MaterialPageRoute(
        builder: (_) => role == 'LEARNER' ? LearnerOrbit(api: widget.api) : StaffHome(api: widget.api, role: role),
      ));
    } catch (err) {
      setState(() => error = err.toString());
    } finally {
      if (mounted) setState(() => busy = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return _PocketScaffold(
      child: ListView(
        children: [
          const Text('SAMANVAYA', style: TextStyle(color: Colors.white, fontSize: 40, fontWeight: FontWeight.w800)),
          const SizedBox(height: 8),
          Wrap(
            spacing: 8,
            children: ['LEARNER', 'TEACHER', 'PARENT'].map((role) => ChoiceChip(
              label: Text(role),
              selected: roleHint == role,
              onSelected: (_) => setState(() => roleHint = role),
            )).toList(),
          ),
          const SizedBox(height: 12),
          TextField(controller: email, decoration: const InputDecoration(filled: true, fillColor: Colors.white, labelText: 'Email')),
          const SizedBox(height: 8),
          TextField(controller: password, obscureText: true, decoration: const InputDecoration(filled: true, fillColor: Colors.white, labelText: 'Password')),
          if (error != null) Padding(padding: const EdgeInsets.only(top: 8), child: Text(error!, style: const TextStyle(color: Colors.white))),
          const SizedBox(height: 12),
          FilledButton(onPressed: busy ? null : submit, child: Text(busy ? '...' : 'Sign in as $roleHint')),
          const SizedBox(height: 12),
          const Text('Native screens: splash, rocket pick, login, learner planets, one activity, teacher/parent counts. Other flows open through the same API as they are added. This build does not embed a WebView.', style: TextStyle(color: Colors.white)),
        ],
      ),
    );
  }
}

class LearnerOrbit extends StatefulWidget {
  const LearnerOrbit({super.key, required this.api});
  final SamanvayaApi api;

  @override
  State<LearnerOrbit> createState() => _LearnerOrbitState();
}

class _LearnerOrbitState extends State<LearnerOrbit> {
  List<dynamic> worlds = [];
  String? error;

  @override
  void initState() {
    super.initState();
    widget.api.getJson('/api/catalog?locale=en').then((body) {
      setState(() => worlds = (body['worlds'] as List?) ?? []);
    }).catchError((err) => setState(() => error = err.toString()));
  }

  @override
  Widget build(BuildContext context) {
    return _PocketScaffold(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text('Your planets', style: TextStyle(color: Colors.white, fontSize: 32, fontWeight: FontWeight.w800)),
          if (error != null) Text(error!, style: const TextStyle(color: Colors.white)),
          Expanded(
            child: ListView(
              scrollDirection: Axis.horizontal,
              children: worlds.map((world) {
                final map = world as Map<String, dynamic>;
                return Padding(
                  padding: const EdgeInsets.all(8),
                  child: _PlanetButton(
                    color: _sun,
                    label: '${map['title']}',
                    onTap: () => Navigator.of(context).push(MaterialPageRoute(
                      builder: (_) => ActivityPlay(api: widget.api, activityKey: ((map['activityKeys'] as List).first as String)),
                    )),
                  ),
                );
              }).toList(),
            ),
          ),
        ],
      ),
    );
  }
}

class ActivityPlay extends StatefulWidget {
  const ActivityPlay({super.key, required this.api, required this.activityKey});
  final SamanvayaApi api;
  final String activityKey;

  @override
  State<ActivityPlay> createState() => _ActivityPlayState();
}

class _ActivityPlayState extends State<ActivityPlay> {
  Map<String, dynamic>? activity;
  int index = 0;
  bool done = false;
  String? saveNote;

  @override
  void initState() {
    super.initState();
    widget.api.getJson('/api/catalog').then((body) {
      final list = (body['activities'] as List).cast<Map<String, dynamic>>();
      setState(() => activity = list.firstWhere((item) => item['key'] == widget.activityKey));
    });
  }

  @override
  Widget build(BuildContext context) {
    final items = (activity?['items'] as List?) ?? [];
    return _PocketScaffold(
        child: done
          ? Text(saveNote ?? 'You did it.', style: const TextStyle(color: Colors.white, fontSize: 22))
          : Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Text('${activity?['title'] ?? '...'}', style: const TextStyle(color: Colors.white, fontSize: 32, fontWeight: FontWeight.w800)),
                const SizedBox(height: 12),
                if (items.isEmpty) const Text('This planet is ready on the website. Open it there for drawing, rhythm and drag.', style: TextStyle(color: Colors.white))
                else ...((items[index] as Map<String, dynamic>)['options'] as List).map((option) => Padding(
                  padding: const EdgeInsets.only(bottom: 8),
                  child: FilledButton(
                    style: FilledButton.styleFrom(backgroundColor: Colors.white, foregroundColor: _ink, minimumSize: const Size(64, 64)),
                    onPressed: () async {
                      if (index + 1 >= items.length) {
                        try {
                          final created = await widget.api.postJson('/api/learner/sessions', {
                            'activityKey': widget.activityKey,
                            'category': activity?['category'] ?? 'Practice',
                            'totalItems': items.length,
                            'objective': activity?['objective'] ?? 'Practice',
                          });
                          await widget.api.sendJson('/api/learner/sessions/${created['id']}', {
                            'completed': true,
                            'correctItems': items.length,
                            'attempts': items.length,
                            'assistanceLevel': 1,
                            'starsEarned': 2,
                            'metadata': {'source': 'flutter', 'assistanceCategory': 'independent'},
                          }, method: 'PUT');
                          setState(() { done = true; saveNote = 'Saved for your teacher to review.'; });
                        } catch (err) {
                          setState(() { done = true; saveNote = 'Finished here. The try was not saved: $err'; });
                        }
                      } else {
                        setState(() => index += 1);
                      }
                    },
                    child: Text('$option'),
                  ),
                )),
              ],
            ),
    );
  }
}

class StaffHome extends StatefulWidget {
  const StaffHome({super.key, required this.api, required this.role});
  final SamanvayaApi api;
  final String role;

  @override
  State<StaffHome> createState() => _StaffHomeState();
}

class _StaffHomeState extends State<StaffHome> {
  String summary = 'Loading records...';

  @override
  void initState() {
    super.initState();
    final path = widget.role == 'TEACHER' ? '/api/teacher/dashboard' : '/api/parent/dashboard';
    widget.api.getJson(path).then((body) {
      if (widget.role == 'TEACHER') {
        final count = (body['summary'] as Map?)?['learnerCount'];
        setState(() => summary = '$count linked learners');
      } else {
        final summaries = (body['summaries'] as List?) ?? [];
        setState(() => summary = '${summaries.length} linked children');
      }
    }).catchError((err) => setState(() => summary = err.toString()));
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFF1A120C),
      appBar: AppBar(title: Text(widget.role == 'TEACHER' ? 'Observatory' : 'Family desk')),
      body: Padding(
        padding: const EdgeInsets.all(24),
        child: Text(summary, style: const TextStyle(color: Colors.white, fontSize: 28)),
      ),
    );
  }
}

class _PocketScaffold extends StatelessWidget {
  const _PocketScaffold({required this.child});
  final Widget child;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Container(
        decoration: const BoxDecoration(
          gradient: RadialGradient(center: Alignment(0, 0.8), radius: 1.2, colors: [_sun, _pink, Color(0xFF7B2CBF), Color(0xFF240046)]),
        ),
        child: SafeArea(child: Padding(padding: const EdgeInsets.all(16), child: child)),
      ),
    );
  }
}

class _PlanetButton extends StatelessWidget {
  const _PlanetButton({required this.color, required this.label, required this.onTap});
  final Color color;
  final String label;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Material(
          color: color,
          shape: const CircleBorder(side: BorderSide(color: _ink, width: 4)),
          child: InkWell(customBorder: const CircleBorder(), onTap: onTap, child: const SizedBox(width: 96, height: 96)),
        ),
        const SizedBox(height: 6),
        Text(label, style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w700)),
      ],
    );
  }
}
