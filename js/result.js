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
    let total = 0; // キーワードの合計数
    let found = 0; // 言えたキーワードの数

      for (let i = 0; i < g_answers.length; i++) {
        const line = findLine(g_answers[i].id); // その返事のセリフデータ
        const missing = findMissingKeywords(g_answers[i].answer, line.keywords);
        total += line.keywords.length // 全部のキーワード数を足す
        found += line.keywords.length - missing.length; // 言えた数を足す
    }
    const score = Math.round(found / total * 100); // 100点満点に直す
    document.getElementById("score").textContent = score + "点";
}