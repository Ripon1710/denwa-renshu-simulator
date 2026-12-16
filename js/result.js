// 結果画面の処理

// 返事に含まれていないキーワードを調べる
function findMissingKeywords(answer, keywords) {
    const missing = []; // 足りなかったキーワード
    for (let i = 0; i < keywords.length; i++) {
        if (!answer.includes(keywords[i])) {
            missing.push(keywords[i]);  // 含まれていなければ追加
        }
    }
    return missing;
}

// 点数を計算して表示する
function showResult() {
    document.getElementById("feedback-list").innerHTML = "";  // 前回の振り返りを消す
    document.getElementById("hangup-message").textContent = "";  // 前回の「電話が切れました」を消す
    let total = 0; // キーワードの合計数
    let found = 0; // 言えたキーワードの数
        // 場面の全部のセリフのキーワード数を数える（答えていないセリフも含む）
    for (let i = 0; i < g_scenario.lines.length; i++) {
        total += g_scenario.lines[i].keywords.length;
    }

    for (let i = 0; i < g_answers.length; i++) {
        const line = findLine(g_answers[i].id); // その返事のセリフデータ
        const missing = findMissingKeywords(g_answers[i].answer, line.keywords);
        found += line.keywords.length - missing.length; // 言えた数を足す
        addFeedback(line, g_answers[i].answer, missing);  // 振り返りを表示
    }
    const score = Math.round(found / total * 100); // 100点満点に直す
    document.getElementById("score").textContent = score + "点";
    document.getElementById("retry-count").textContent = "店長に聞き返された回数：" + g_retryCount + "回";  // 聞き返しの回数を表示
}


// 1つのセリフの振り返りを画面に追加する
function addFeedback(line, answer, missing) {
  const box = document.createElement("div");  // 1セリフ分の枠を作る
  const mark = missing.length === 0 ? "⭕" : "❌";  // 全部言えたら⭕

  addText(box, mark + " 店長：" + line.speaker);
  addText(box, "あなた：" + (answer === "" ? "（何も言えませんでした）" : answer)); // 黙っていた時の表示
  if (missing.length > 0) {
    addText(box, "足りない言葉：" + missing.join("、"));
    addText(box, "アドバイス：" + line.feedback);
    addText(box, "お手本：" + line.model);
  }
  document.getElementById("feedback-list").appendChild(box);  // 画面に追加
}

// 枠の中に1行の文を追加する
function addText(box, text) {
  const p = document.createElement("p");  // <p>を作る
  p.textContent = text;  // 文を入れる
  box.appendChild(p);  // 枠に入れる
}

// 「もう一度」：同じ場面を最初から
function onRetryButton() {
  startCall(g_fileName);  // 覚えておいた場面でもう一度通話
}

document.getElementById("retry-button").addEventListener("click", onRetryButton);


// 「タイトルへ」：タイトル画面に戻る
function onBackTitleButton() {
  changeScene(SCENE_TITLE);  // タイトル画面へ
}

document.getElementById("back-title-button").addEventListener("click", onBackTitleButton);