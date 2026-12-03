/* ============================================================
   ファイル名：main.js
   作成日　　：2026/12/02
   作成者　　：0G01033 ミアエムディリポン
   内容　　　：画面（シーン）の切り替えを管理する
   ============================================================ */
  
   /* 読み込み----------------------- */
   //なし (index.htmlのsectionを使う)

   /* 定数定義----------------------- */
   const SCENE_TITLE ="title-screen"; //タイトル画面のid
   const SCENE_CALL = "call-screen"; // 通話画面のid
   const SCENE_RESULT = "result-screen"; // 結果画面のid
   const SCENE_SELECT = "select-screen";

   /* グローバル変数----------------- */
   let g_scene = SCENE_TITLE; //今表示している画面
   /* 関数--------------------------- */

/* ============================================================
   関数名：changeScene
   機能　：指定した画面だけを表示し、他の画面を隠す
   戻り値：なし
   引数　：nextScene（表示したい画面のid）
   ============================================================ */
function changeScene(nextScene) {
    const screens = document.querySelectorAll("section"); // section要素を全部取得

    // いったん全部の画面を隠す
    for(let i = 0; i < screens.length; i++) {
        screens[i].style.display = "none"; // 非表示
    }

    document.getElementById(nextScene).style.display = "block"; // 指定した画面だけ表示
    g_scene = nextScene; // 今の画面を記録

}

/* 起動時の処理------------------- */
changeScene(SCENE_TITLE); // 最初はタイトル画面