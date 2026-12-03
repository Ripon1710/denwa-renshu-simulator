// 場面選択画面の処理

// 「バイト先に欠勤の連絡」ボタンが押された時
function onScene1Button() {
    startCall("scene1.json");  // 場面1の通話を開始
}

document.getElementById("scene1-button").addEventListener("click", onScene1Button);  // ボタンに処理を登録