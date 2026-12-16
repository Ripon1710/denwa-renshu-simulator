// 通話画面の処理

//定義
const SCENARIO_PATH = "data/scenario/"; // 会話データのフォルダ
const TIME_LIMIT = 10;   // 1つの返事の制限時間（秒）
const HANGUP_TEXT = "…すみません、お電話が遠いようなので、切りますね。"; // 電話を切るときのセリフ
const SILENCE_TEXT = "もしもし？聞こえますか？"; // 黙っていたときのセリフ
const HANGUP_WAIT = 4000; // 電話が切れてから結果画面へ行くまでの時間（ミリ秒）
const SPEAKING_TEXT = "🔊 店長が話しています…"; // 店長が話している間に表示する

// グローバル変数
let g_scenario = null; // 読み込んだ会話データ
let g_lineId = 1;  // 今のセリフのid
let g_answers = [];  // ユーザーの返事の記録
let g_fileName = "";    // 今練習している場面のファイル名
let g_retried = false;  // 今のセリフで聞き返したかどうか
let g_timerId  = null;   // setIntervalのID（止めるときに使う）
let g_timeLeft = 0;      // 残り時間（秒）
let g_retryCount = 0;  // 店長に聞き返された回数

// 会話データ（JSON）を読み込む
async function loadScenario(filename) {
    const response = await fetch(SCENARIO_PATH + filename); // ファイルを取りに行く
    g_scenario = await response.json(); // JSONをJSのデータに変換
    console.log(g_scenario); // 確認用
}
// idが一致するセリフを探す
function findLine(id) {
    for(let i = 0; i < g_scenario.lines.length; i++) {
        if(g_scenario.lines[i].id === id) {
            return g_scenario.lines[i]; // 見つかったセリフを返す
        }
    }
    return null; // 見つからなかった
}

// 今のセリフを画面に表示する
function showLine() {
    const line = findLine(g_lineId); // 今のセリフを取得
    document.getElementById("speaker-text").textContent = line.speaker;  // セリフを表示
    stopTimer();                      // 店長が話している間はタイマーを止める
    document.getElementById("timer").textContent = SPEAKING_TEXT; // 話している間の表示
    speak(line.speaker, startTimer);  // 読み終わったら返事の制限時間をスタート
}

// 聞き返しのセリフを表示して読み上げる
function showRetry(text) {
    document.getElementById("speaker-text").textContent = text; // 聞き返しを表示
    stopTimer();              // 店長が話している間はタイマーを止める
    document.getElementById("timer").textContent = SPEAKING_TEXT; // 話している間の表示
    speak(text, startTimer);  // 読み終わったら時間をリセットしてスタート
}

// 通話を始める
async function startCall(fileName) {
    await loadScenario(fileName); // 読み込み終わるまで待つ
    g_lineId = 1; // 最初のセリフから
    g_fileName = fileName;  // 場面を覚えておく（もう一度用）
    g_retried = false; // 聞き返しの状態もリセット
    g_answers = []; // 前回の記録を消す
    g_retryCount = 0; // 聞き返しの回数もリセット
    document.getElementById("answer-input").disabled = false; // 入力できるように戻す
    document.getElementById("send-button").disabled = false;  // 送信できるように戻す
    changeScene(SCENE_CALL); // 通話画面へ
    showLine(); // 最初のセリフを表示

}

// 「送信」ボタンが押された時
function onSendButton() {
    const input = document.getElementById("answer-input");
    const answer = input.value; // 入力された文字
    if (answer === "" && g_timeLeft > 0) {
        return; // 時間が残っているのに空なら何もしない（時間切れなら空でも進む）
    }

    const line = findLine(g_lineId); // 今のセリフ
        // キーワードが足りなくて、まだ聞き返していなければ聞き返す
    const missing = findMissingKeywords(answer, line.keywords);
    if (missing.length > 0 && g_retried === false && line.retry) {
        g_retried = true;  // 聞き返し済みにする
        g_retryCount++;   // 聞き返された回数を1増やす
        input.value = "";  // 入力欄を空にする
        showRetry(answer === "" ? SILENCE_TEXT : line.retry); // 黙っていたら「もしもし」、足りなければ聞き返す
        return;            // 次のセリフには進まない
    }
    g_retried = false; // 次のセリフのためにリセット
    g_answers.push({id: g_lineId, answer: answer}); // 返事を記録
    input.value = ""; // 入力欄を空にする
    
    if (answer === "") {              // 聞き返されても黙っていたら
        hangUp();                     // 店長が電話を切る
        return;
    }

    if (line.next === 0) {
        console.log("通話終了", g_answers); // 確認用（後で結果画面へ）
        stopTimer();   // 通話が終わったのでタイマーを止める
        stopSpeaking(); // 店長の読み上げも止める（後でタイマーが動かないように）
        showResult();  // 点数を計算して表示
        changeScene(SCENE_RESULT); // 結果画面へ
       return;
    }

    g_lineId = line.next; // 次のセリフへ
    showLine(); // 表示
}

document.getElementById("send-button").addEventListener("click", onSendButton); // ボタンに処理を登録

// Enterキーでも送信できるようにする
document.getElementById("answer-input").addEventListener("keydown", function(event) {
    if (event.key === "Enter" && !event.isComposing) {
        onSendButton(); // 送信ボタンと同じ処理
    }
})

// 「🎤 話す」ボタン：声を聞いて入力欄に入れる
function onMicButton() {
    const input = document.getElementById("answer-input");
    input.placeholder = "🎤 聞いています…";  // 聞いている間の表示
    listen(function (text) {
        input.value = text;  // 聞き取った文字を入力欄に入れる
        input.placeholder = "返事を入力してください。";  // 表示を元に戻す
    }); 
}

document.getElementById("mic-button").addEventListener("click", onMicButton); // ボタンに処理を登録

/* タイマーを始める（1秒ごとに残り時間を減らす） */
function startTimer() {
    stopTimer();                       // 前のタイマーが動いていたら止める
    g_timeLeft = TIME_LIMIT;
    showTimer();
    g_timerId = setInterval(function () {
        g_timeLeft--;                  // 1秒減らす
        showTimer();
        if (g_timeLeft <= 0) {
            stopTimer();               // 0秒で止める
            onSendButton();            // 時間切れ＝何も言えなかったとして送信する
        }
    }, 1000);
}

/* タイマーを止める */
function stopTimer() {
    if (g_timerId !== null) {
        clearInterval(g_timerId);      // タイマーを止める
        g_timerId = null;
    }
}

/* 残り時間を画面に表示する */
function showTimer() {
    document.getElementById("timer").textContent = "残り " + g_timeLeft + " 秒";
}

// 黙ったままなので店長が電話を切る
function hangUp() {
    stopTimer();                                                   // タイマーを止める
    document.getElementById("speaker-text").textContent = HANGUP_TEXT; // 店長の最後のセリフ
    document.getElementById("timer").textContent = "📵 通話が切れました"; // タイマーの場所に表示
    document.getElementById("answer-input").disabled = true;      // もう入力できないようにする
    document.getElementById("send-button").disabled = true;       // 送信もできないようにする
    speak(HANGUP_TEXT);                                            // 読み上げる
    setTimeout(function () {                                       // 少し待ってから結果画面へ
        showResult();                                              // ここまでの点数を計算
        document.getElementById("hangup-message").textContent = "📵 電話を切られてしまいました";
        changeScene(SCENE_RESULT);                                 // 結果画面へ
    }, HANGUP_WAIT);
}