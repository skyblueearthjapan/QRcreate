// グローバル変数
let cardCount = 0;
const MAX_CARDS = 8; // A4に印刷できる最大枚数

// DOM要素
const cardsInputArea = document.getElementById('cardsInputArea');
const addCardBtn = document.getElementById('addCardBtn');
const generateBtn = document.getElementById('generateBtn');
const printBtn = document.getElementById('printBtn');
const previewArea = document.getElementById('previewArea');

// 初期化: 最初のカードを追加
document.addEventListener('DOMContentLoaded', () => {
    addCard();
});

// カード追加ボタンのイベントリスナー
addCardBtn.addEventListener('click', () => {
    if (cardCount < MAX_CARDS) {
        addCard();
    } else {
        alert(`最大${MAX_CARDS}枚までカードを追加できます（A4用紙1枚に印刷可能な枚数）`);
    }
});

// プレビュー生成ボタンのイベントリスナー
generateBtn.addEventListener('click', generatePreview);

// 印刷ボタンのイベントリスナー
printBtn.addEventListener('click', () => {
    window.print();
});

// カードを追加する関数
function addCard() {
    cardCount++;

    const cardDiv = document.createElement('div');
    cardDiv.className = 'card-input';
    cardDiv.dataset.cardId = cardCount;

    cardDiv.innerHTML = `
        <div class="card-input-header">
            <span class="card-input-title">カード ${cardCount}</span>
            <button class="remove-card-btn" onclick="removeCard(${cardCount})">🗑️ 削除</button>
        </div>
        <div class="input-group">
            <label>QRコード内容（URL・テキスト）*</label>
            <input type="text" id="qrText${cardCount}" placeholder="例: https://example.com" required>
        </div>
        <div class="input-group">
            <label>タイトル（名前）*</label>
            <input type="text" id="title${cardCount}" placeholder="例: 山田 太郎" required>
        </div>
        <div class="input-group">
            <label>サブタイトル（会社名・役職）</label>
            <input type="text" id="subtitle${cardCount}" placeholder="例: 株式会社サンプル / 代表取締役">
        </div>
        <div class="input-group">
            <label>補足情報（電話・メールなど）</label>
            <textarea id="description${cardCount}" placeholder="例: &#10;📞 090-1234-5678&#10;📧 yamada@example.com"></textarea>
        </div>
    `;

    cardsInputArea.appendChild(cardDiv);

    // ボタンの表示制御
    if (cardCount >= MAX_CARDS) {
        addCardBtn.disabled = true;
        addCardBtn.style.opacity = '0.5';
        addCardBtn.style.cursor = 'not-allowed';
    }
}

// カードを削除する関数
function removeCard(cardId) {
    const cardDiv = document.querySelector(`[data-card-id="${cardId}"]`);
    if (cardDiv) {
        cardDiv.remove();
        cardCount--;

        // 残りのカードの番号を振り直す
        renumberCards();

        // ボタンの有効化
        if (cardCount < MAX_CARDS) {
            addCardBtn.disabled = false;
            addCardBtn.style.opacity = '1';
            addCardBtn.style.cursor = 'pointer';
        }
    }
}

// カード番号を振り直す関数
function renumberCards() {
    const cards = cardsInputArea.querySelectorAll('.card-input');
    cardCount = 0;

    cards.forEach((card, index) => {
        cardCount++;
        const newId = cardCount;
        card.dataset.cardId = newId;
        card.querySelector('.card-input-title').textContent = `カード ${newId}`;

        // 入力フィールドのIDを更新
        const qrTextInput = card.querySelector('input[id^="qrText"]');
        const titleInput = card.querySelector('input[id^="title"]');
        const subtitleInput = card.querySelector('input[id^="subtitle"]');
        const descriptionInput = card.querySelector('textarea[id^="description"]');

        const oldQrText = qrTextInput.value;
        const oldTitle = titleInput.value;
        const oldSubtitle = subtitleInput.value;
        const oldDescription = descriptionInput.value;

        qrTextInput.id = `qrText${newId}`;
        titleInput.id = `title${newId}`;
        subtitleInput.id = `subtitle${newId}`;
        descriptionInput.id = `description${newId}`;

        qrTextInput.value = oldQrText;
        titleInput.value = oldTitle;
        subtitleInput.value = oldSubtitle;
        descriptionInput.value = oldDescription;

        // 削除ボタンのonclick更新
        const removeBtn = card.querySelector('.remove-card-btn');
        removeBtn.setAttribute('onclick', `removeCard(${newId})`);
    });
}

// プレビューを生成する関数
function generatePreview() {
    // プレビューエリアをクリア
    previewArea.innerHTML = '';

    const cards = cardsInputArea.querySelectorAll('.card-input');

    if (cards.length === 0) {
        previewArea.innerHTML = '<p style="text-align: center; color: #999; padding: 40px;">カードを追加してください</p>';
        return;
    }

    let hasError = false;

    cards.forEach((card) => {
        const cardId = card.dataset.cardId;
        const qrText = document.getElementById(`qrText${cardId}`).value.trim();
        const title = document.getElementById(`title${cardId}`).value.trim();
        const subtitle = document.getElementById(`subtitle${cardId}`).value.trim();
        const description = document.getElementById(`description${cardId}`).value.trim();

        // バリデーション
        if (!qrText || !title) {
            alert(`カード ${cardId}: QRコード内容とタイトルは必須項目です`);
            hasError = true;
            return;
        }

        // カード要素を作成
        const businessCard = document.createElement('div');
        businessCard.className = 'business-card';

        // 左側（テキスト情報）
        const cardLeft = document.createElement('div');
        cardLeft.className = 'card-left';

        const cardTitle = document.createElement('div');
        cardTitle.className = 'card-title';
        cardTitle.textContent = title;

        const cardSubtitle = document.createElement('div');
        cardSubtitle.className = 'card-subtitle';
        cardSubtitle.textContent = subtitle;

        const cardDescription = document.createElement('div');
        cardDescription.className = 'card-description';
        cardDescription.textContent = description;

        cardLeft.appendChild(cardTitle);
        if (subtitle) cardLeft.appendChild(cardSubtitle);
        if (description) cardLeft.appendChild(cardDescription);

        // 右側（QRコード）
        const cardRight = document.createElement('div');
        cardRight.className = 'card-right';

        const qrContainer = document.createElement('div');
        qrContainer.className = 'qr-code-container';
        qrContainer.id = `qr-${cardId}`;

        cardRight.appendChild(qrContainer);

        // カードに追加
        businessCard.appendChild(cardLeft);
        businessCard.appendChild(cardRight);
        previewArea.appendChild(businessCard);

        // QRコードを生成
        try {
            new QRCode(qrContainer, {
                text: qrText,
                width: 120,
                height: 120,
                colorDark: "#000000",
                colorLight: "#ffffff",
                correctLevel: QRCode.CorrectLevel.M
            });
        } catch (error) {
            console.error('QRコード生成エラー:', error);
            qrContainer.innerHTML = '<p style="font-size: 8pt; color: red;">QRコード生成失敗</p>';
        }
    });

    if (!hasError && cards.length > 0) {
        // プレビューエリアまでスクロール
        previewArea.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}
