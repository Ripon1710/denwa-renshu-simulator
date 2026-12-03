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