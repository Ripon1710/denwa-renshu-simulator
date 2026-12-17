// Cloudflare Worker：AIモード用（APIキーはここに書かない）

export default {
  // リクエストが来たときに動く関数
  async fetch(request, env) {
    // APIキーが設定されているか確認（キー自体は返さない）
    const hasKey = env.ANTHROPIC_API_KEY ? "あり" : "なし";

    return new Response("APIキー：" + hasKey, {
      headers: { "Content-Type": "text/plain; charset=utf-8" } // 日本語の文字化け防止
    });
  }
};