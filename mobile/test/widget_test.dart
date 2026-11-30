import 'package:flutter_test/flutter_test.dart';
import 'package:samanvaya_pocket/main.dart';
import 'package:samanvaya_pocket/api.dart';

void main() {
  testWidgets('rocket pick is the first native screen', (tester) async {
    await tester.pumpWidget(SamanvayaApp(api: SamanvayaApi('http://127.0.0.1:3000')));
    expect(find.text('Pick your rocket'), findsOneWidget);
    expect(find.text('mango'), findsOneWidget);
  });
}
