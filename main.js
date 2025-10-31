const matchesContainer = document.getElementById('matches-container');
const sportButtons = document.querySelectorAll('.sport-btn');
const selectedBetsEl = document.getElementById('selected-bets');
const totalWinEl = document.getElementById('total-win');
const saveCouponBtn = document.getElementById('save-coupon');
const betAmountInput = document.getElementById('bet-amount');

let selectedSport = 'futbol';
let selectedBets = [];

// Spor sekmesi değişimi
sportButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        sportButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        selectedSport = btn.dataset.sport;
        renderMatches();
    });
});

// LocalStorage'dan maçları al
function getMatches() {
    return JSON.parse(localStorage.getItem('matches') || '[]');
}

// Maçları render et
function renderMatches() {
    matchesContainer.innerHTML = '';
    const matches = getMatches().filter(m => m.sport === selectedSport);

    matches.forEach((match, matchIndex) => {
        const div = document.createElement('div');
        div.classList.add('match-card');

        // Sade başlık: sadece maç adı, tarih & saat sağ üst
        div.innerHTML = `
            <div style="display:flex; justify-content: space-between; align-items: center;">
                <h4>${match.name}</h4>
                <span style="font-size:0.9em; color:#555">${match.date || ''} ${match.time || ''}</span>
            </div>
        `;

        const now = new Date();
        const matchDateTime = new Date(match.date + 'T' + match.time);
        const diffMin = (matchDateTime - now) / 60000;

        for (const betType in match.bets) {
            const betDiv = document.createElement('div');
            betDiv.innerHTML = `<strong>${betType}</strong><br>`;
            for (const option in match.bets[betType]) {
                const btn = document.createElement('button');
                btn.classList.add('odds-btn');
                btn.textContent = `${option} - ${match.bets[betType][option]}`;
                btn.dataset.matchIndex = matchIndex;
                btn.dataset.betType = betType;
                btn.dataset.option = option;
                btn.dataset.odds = match.bets[betType][option];

                // Bahis kapalı kontrolü (maç başlamadan 10 dk)
                if (diffMin <= 10) {
                    btn.disabled = true;
                    btn.textContent = 'Kapalı';
                }

                // Tek tıkla bahis değiştirme
                btn.addEventListener('click', () => {
                    // Aynı spor + aynı maç kontrolü
                    const existingIndex = selectedBets.findIndex(b =>
                        b.matchName === match.name && b.sport === match.sport
                    );

                    if (existingIndex !== -1) {
                        selectedBets.splice(existingIndex, 1);
                        document.querySelectorAll('.odds-btn').forEach(b => {
                            if (b.dataset.matchIndex == matchIndex) b.classList.remove('active');
                        });
                    }

                    // Yeni seçimi ekle
                    selectedBets.push({
                        matchIndex,
                        sport: match.sport,
                        matchName: match.name,
                        betType,
                        option,
                        odds: parseFloat(btn.dataset.odds)
                    });
                    btn.classList.add('active');
                    updateCouponPanel();
                });

                betDiv.appendChild(btn);
            }
            div.appendChild(betDiv);
        }

        matchesContainer.appendChild(div);
    });
}

// Kupon paneli güncelle
function updateCouponPanel() {
    selectedBetsEl.innerHTML = '';

    selectedBets.forEach(b => {
        const betBox = document.createElement('div');
        betBox.classList.add('coupon-bet-box');
        betBox.innerHTML = `
            <strong>${b.matchName}</strong><br>
            ${b.betType} - ${b.option} (${b.odds})
        `;
        selectedBetsEl.appendChild(betBox);
    });

    const amount = parseFloat(betAmountInput.value) || 0;
    let total = selectedBets.reduce((acc, b) => acc * b.odds, 1) * amount;
    totalWinEl.textContent = total.toFixed(2);
}

// Kuponu kaydet
saveCouponBtn.addEventListener('click', () => {
    const amount = parseFloat(betAmountInput.value);
    if (!amount || selectedBets.length === 0) {
        alert('Lütfen tutar girin ve bahis seçin!');
        return;
    }
    const coupons = JSON.parse(localStorage.getItem('coupons') || '[]');
    coupons.push({
        amount,
        bets: selectedBets
    });
    localStorage.setItem('coupons', JSON.stringify(coupons));
    alert('Kupon kaydedildi!');
    selectedBets = [];
    betAmountInput.value = '';
    updateCouponPanel();
    renderMatches();
});

// İlk render
renderMatches();

// Bahis tutarı değiştiğinde toplam kazancı anında güncelle
betAmountInput.addEventListener('input', updateCouponPanel);
