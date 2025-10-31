const adminPassInput = document.getElementById('admin-pass');
const loginBtn = document.getElementById('login-btn');
const loginSection = document.getElementById('login-section');
const adminSection = document.getElementById('admin-section');

const matchesAdminDiv = document.getElementById('matches-admin');
const addMatchBtn = document.getElementById('add-match');
const matchNameInput = document.getElementById('new-match-name');
const matchSportSelect = document.getElementById('new-match-sport');
const matchDateInput = document.getElementById('new-match-date');
const matchTimeInput = document.getElementById('new-match-time');

const ADMIN_PASSWORD = '5123'; // Şifreyi istediğin gibi değiştir

// Admin giriş
loginBtn.addEventListener('click', ()=>{
    if(adminPassInput.value === ADMIN_PASSWORD){
        loginSection.style.display = 'none';
        adminSection.style.display = 'block';
        renderMatchesAdmin();
    } else {
        alert('Şifre yanlış!');
    }
});

// LocalStorage'dan maçları al
function getMatches(){
    return JSON.parse(localStorage.getItem('matches') || '[]');
}

// LocalStorage'a kaydet
function saveMatches(matches){
    localStorage.setItem('matches', JSON.stringify(matches));
}

// Mevcut maçları admin panelinde göster
function renderMatchesAdmin(){
    matchesAdminDiv.innerHTML = '';
    const matches = getMatches();

    matches.forEach((match, index)=>{
        const div = document.createElement('div');
        div.classList.add('match-admin-card');
        div.style.border = '1px solid #ccc';
        div.style.padding = '10px';
        div.style.marginBottom = '10px';
        div.style.borderRadius = '8px';
        div.style.background = '#f0f4ff';

        let betsHTML = '';
        for(const betType in match.bets){
            betsHTML += `<div>
                <strong>${betType}</strong>:
                ${Object.entries(match.bets[betType]).map(([opt,odd])=>{
                    return `${opt}(${odd}) `;
                }).join('')}
            </div>`;
        }

        div.innerHTML = `
            <h4>${match.name} - ${match.sport} (${match.date} ${match.time})</h4>
            <div>${betsHTML}</div>
            <button class="add-bet" data-index="${index}">Bahis Ekle</button>
            <button class="delete-match" data-index="${index}">Maçı Sil</button>
        `;

        matchesAdminDiv.appendChild(div);
    });

    // Maçı sil
    document.querySelectorAll('.delete-match').forEach(btn=>{
        btn.addEventListener('click', ()=>{
            const idx = btn.dataset.index;
            let matches = getMatches();
            matches.splice(idx,1);
            saveMatches(matches);
            renderMatchesAdmin();
        });
    });

    // Bahis ekle
    document.querySelectorAll('.add-bet').forEach(btn=>{
        btn.addEventListener('click', ()=>{
            const idx = btn.dataset.index;
            let matches = getMatches();
            const betType = prompt('Bahis Türü Adı Girin:');
            if(!betType) return;

            if(!matches[idx].bets) matches[idx].bets = {};
            if(!matches[idx].bets[betType]) matches[idx].bets[betType] = {};

            let adding = true;
            while(adding){
                const optionName = prompt('Bahis seçeneği adı girin (iptal için boş bırakın)');
                if(!optionName) break;
                const odd = parseFloat(prompt('Oran girin (örn: 2.5)'));
                if(isNaN(odd)) continue;
                matches[idx].bets[betType][optionName] = odd;
            }

            saveMatches(matches);
            renderMatchesAdmin();
        });
    });
}

// Yeni maç ekleme
addMatchBtn.addEventListener('click', ()=>{
    const name = matchNameInput.value.trim();
    const sport = matchSportSelect.value;
    const date = matchDateInput.value;
    const time = matchTimeInput.value;

    if(!name || !date || !time){
        alert('Lütfen tüm alanları doldurun!');
        return;
    }

    const matches = getMatches();
    matches.push({
        name,
        sport,
        date,
        time,
        bets: {}
    });

    saveMatches(matches);
    matchNameInput.value='';
    matchDateInput.value='';
    matchTimeInput.value='';
    renderMatchesAdmin();
});
