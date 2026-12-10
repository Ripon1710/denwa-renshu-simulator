// 共通の処理（音声など）

// 文字を日本語で読み上げる
function speak(text, onEnd) {
    speechSynthesis.cancel(); // 前の読み上げが残っていたら止める
    const utterance = new SpeechSynthesisUtterance(text); // 読み上げる内容を作る
    utterance.lang = "ja-JP"; // 日本語で読む
    utterance.rate = 1.0; // 速さ（1.0が普通）
    if (onEnd) {
        utterance.onend = onEnd; // 読み終わったらonEndを実行する
    }
    speechSynthesis.speak(utterance); // 読み上げ開始
}