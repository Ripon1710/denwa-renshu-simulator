// 通話画面の処理

//定義
const SCENARIO_PATH = "data/scenario/"; // 会話データのフォルダ

// グローバル変数
let g_scenario = null; // 読み込んだ会話データ
let g_lineId = 1;  // 今のセリフのid

// 会話データ（JSON）を読み込む
async function loadScenario(filename) {
    const response = await fetch(SCENARIO_PATH + filename); // ファイルを取りに行く
    g_scenario = await response.json(); // JSONをJSのデータに変換
    console.log(g_scenario); // 確認用
}
// idが一致するセリフを探す
function findline(id) {
    for(let i = 0; i < g_scenario.lines.length; i++) {
        if(g_scenario.lines[i].id == id) {
            return g_scenario.lines[i]; // 見つかったセリフを返す
        }
    }
    return null; // 見つからなかった
}

// 今のセリフを画面に表示する
function showline() {
    const line = findline(g_lineId); // 今のセリフを取得
    document.getElementById("speaker-text").textContent = line.speaker;  // セリフを表示

}

// 通話を始める
async function startCall(filename) {
    await loadScenario(filename); // 読み込み終わるまで待つ
    g_lineId = 1; // 最初のセリフから
    changeScene(SCENE_CALL); // 通話画面へ
    showline(); // 最初のセリフを表示

}