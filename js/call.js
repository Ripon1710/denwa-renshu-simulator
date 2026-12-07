// 通話画面の処理

//定義
const SCENARIO_PATH = "data/scenario/"; // 会話データのフォルダ

// グローバル変数
let g_scenario = null; // 読み込んだ会話データ
let g_lineId = 1;  // 今のセリフのid
let g_answers = [];  // ユーザーの返事の記録
let g_fileName = "";    // 今練習している場面のファイル名
let g_retried = false;  // 今のセリフで聞き返したかどうか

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
    speak(line.speaker);  // セリフを読み上げる
}

// 聞き返しのセリフを表示して読み上げる
function showRetry(line) {
    document.getElementById("speaker-text").textContent = line.retry; // 聞き返しを表示
    speak(line.retry); // 読み上げる
}

// 通話を始める
async function startCall(fileName) {
    await loadScenario(fileName); // 読み込み終わるまで待つ
    g_lineId = 1; // 最初のセリフから
    g_fileName = fileName;  // 場面を覚えておく（もう一度用）
    g_retried = false; // 聞き返しの状態もリセット
    g_answers = []; // 前回の記録を消す
    changeScene(SCENE_CALL); // 通話画面へ
    showLine(); // 最初のセリフを表示

}

// 「送信」ボタンが押された時
function onSendButton() {
    const input = document.getElementById("answer-input");
    const answer = input.value; // 入力された文字
    if (answer== "") {
        return; // 空なら何もしない
    }

    const line = findLine(g_lineId); // 今のセリフ
        // キーワードが足りなくて、まだ聞き返していなければ聞き返す
    const missing = findMissingKeywords(answer, line.keywords);
    if (missing.length > 0 && g_retried === false && line.retry) {
        g_retried = true;  // 聞き返し済みにする
        input.value = "";  // 入力欄を空にする
        showRetry(line);   // 店長が聞き返す
        return;            // 次のセリフには進まない
    }
    g_retried = false; // 次のセリフのためにリセット
    g_answers.push({id: g_lineId, answer: answer}); // 返事を記録
    input.value = ""; // 入力欄を空にする

    if (line.next === 0) {
        console.log("通話終了", g_answers); // 確認用（後で結果画面へ）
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