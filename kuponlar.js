const couponsContainer = document.getElementById('coupons-container');

function renderCoupons(){
    couponsContainer.innerHTML = '';
    const coupons = JSON.parse(localStorage.getItem('coupons') || '[]');

    coupons.forEach((c, index)=>{
        const div = document.createElement('div');
        div.classList.add('coupon-card');
        div.style.backgroundColor='#e6f0ff';
        div.style.padding='10px';
        div.style.marginBottom='15px';
        div.style.borderRadius='8px';

        let betsHTML = '';
        c.bets.forEach(b=>{
            betsHTML += `<div>${b.matchName} - ${b.betType} - ${b.option} (${b.odds})</div>`;
        });

        div.innerHTML = `
            <h4>Kupon ${index+1}</h4>
            <div>Tutar: ${c.amount.toFixed(2)}₺</div>
            <div>Toplam Kazanç: ${(c.bets.reduce((acc,b)=>acc*b.odds,1)*c.amount).toFixed(2)}₺</div>
            <div class="coupon-bets">${betsHTML}</div>
            <button class="delete-coupon" data-index="${index}">Kuponu Sil</button>
        `;

        couponsContainer.appendChild(div);
    });

    document.querySelectorAll('.delete-coupon').forEach(btn=>{
        btn.addEventListener('click', ()=>{
            const idx = btn.dataset.index;
            let coupons = JSON.parse(localStorage.getItem('coupons') || '[]');
            coupons.splice(idx,1);
            localStorage.setItem('coupons', JSON.stringify(coupons));
            renderCoupons();
        });
    });
}

renderCoupons();
