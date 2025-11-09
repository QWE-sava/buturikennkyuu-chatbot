// 【重要】ここにGASでデプロイしたウェブアプリの完全なURLを貼り付けます
const GAS_WEB_APP_URL = 'https://script.google.com/macros/s/AKfycbxm-Ek4QyF1LyoA64_HnIqn3BMxznFm4sjGmUinP1wGsAl8usVDPYy3B0kAV-lgw6edtQ/exec';

document.getElementById('recommendation-form').addEventListener('submit', async function(event) {
    event.preventDefault(); // フォームの通常の送信を停止

    const form = event.target;
    const interest = form.interest.value;
    const ambition = form.ambition.value;

    const loadingElement = document.getElementById('loading');
    const resultElement = document.getElementById('result');
    const submitButton = document.getElementById('submit-button');

    // 処理開始: UIの更新
    loadingElement.style.display = 'block';
    resultElement.textContent = '';
    submitButton.disabled = true; // 二重送信防止

    // GASに送信するデータ構造
    const userInput = {
        interest: interest,
        ambition: ambition,
    };

    try {
        // GASのエンドポイントへPOSTリクエストを送信
        const response = await fetch(GAS_WEB_APP_URL, {
            method: 'POST',
            // GAS側で解析できるようにJSON形式で送信
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ userInput: userInput })
        });

        // レスポンスが成功したかチェック
        // GASの特性上、HTTP Status 200が返るが、内部エラーはJSONで通知されることが多い
        if (!response.ok) {
            // ネットワークレベルのエラー
            throw new Error(`HTTP error! Status: ${response.status}`);
        }

        const data = await response.json();

        // 推薦結果の表示
        if (data.recommendation) {
            // AIからの推薦文をHTMLとして表示
            resultElement.innerHTML = '<h2>✨ AIからの熱いメッセージ ✨</h2>' + data.recommendation;
        } else if (data.error) {
            // GAS側で捕捉された内部エラー
            resultElement.innerHTML = `<h2 style="color:red;">⚠️ エラー</h2><p>AIからの応答中にエラーが発生しました。時間をおいて再度お試しください。<br>詳細: ${data.error}</p>`;
        } else {
            resultElement.textContent = 'AIからの有効な応答が得られませんでした。';
        }

    } catch (error) {
        console.error('Fetch Error:', error);
        resultElement.innerHTML = `<h2 style="color:red;">⚠️ 通信エラー</h2><p>サーバーとの通信に失敗しました。URLやネットワーク接続を確認してください。</p>`;
    } finally {
        // 処理終了: UIの復元
        loadingElement.style.display = 'none';
        submitButton.disabled = false;
    }
});