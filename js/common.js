// 共通の処理（音声など）

// グローバル変数
let g_utterance = null; // 今読み上げている内容（止めるときに使う）

// 文字を日本語で読み上げる
function speak(text, onEnd) {
    stopSpeaking(); // 前の読み上げが残っていたら止める
    const utterance = new SpeechSynthesisUtterance(text); // 読み上げる内容を作る
    utterance.lang = "ja-JP"; // 日本語で読む
    utterance.rate = 1.0; // 速さ（1.0が普通）
    if (onEnd) {
        utterance.onend = onEnd; // 読み終わったらonEndを実行する
    }
    speechSynthesis.speak(utterance); // 読み上げ開始
    g_utterance = utterance;  // 今の読み上げを覚えておく
}

// 読み上げを止める（読み終わった後の処理も取り消す）
function stopSpeaking() {
    if(g_utterance !== null) {
        g_utterance.onend = null;  // 止めた読み上げのonendが後で動かないようにする
    }
    speechSynthesis.cancel(); // 読み上げを止める
}