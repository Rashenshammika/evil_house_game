(function(){
  const gridEl = document.getElementById('grid');
  const safeCountEl = document.getElementById('safeCount');
  const leftCountEl = document.getElementById('leftCount');
  const messageEl = document.getElementById('message');
  const resultBox = document.getElementById('resultBox');
  const resultText = document.getElementById('resultText');
  const resultEmoji = document.getElementById('resultEmoji');
  const resultSub = document.getElementById('resultSub');
  const restartBtn = document.getElementById('restartBtn');
  const playAgain = document.getElementById('playAgain');
  const revealAllBtn = document.getElementById('revealAll');
  const hintBtn = document.getElementById('hintBtn');

  let houses = []; // {id, isEvil, revealed}
  let evilIndex = -1;
  let safeOpened = 0;
  let gameOver = false;

  function randInt(n){ return Math.floor(Math.random()*n); }

  function init(){
    gridEl.innerHTML = '';
    houses = [];
    safeOpened = 0;
    gameOver = false;
    evilIndex = randInt(10);
    safeCountEl.textContent = '0';
    leftCountEl.textContent = '10';
    messageEl.textContent = 'Good luck!';
    resultBox.className = 'result';
    // create 10 house cards
    for(let i=0;i<10;i++){
      const card = document.createElement('button');
      card.className = 'house';
      card.setAttribute('data-id', i);
      card.setAttribute('aria-pressed', 'false');
      card.setAttribute('aria-label', `House ${i+1}, closed`);
      card.innerHTML = `
        <div class="roof">🏠</div>
        <div class="label">House ${i+1}</div>
      `;
      gridEl.appendChild(card);

      houses.push({id:i, isEvil: i===evilIndex, revealed:false, el:card});

      card.addEventListener('click', onHouseClick);
    }
  }

  function onHouseClick(e){
    if(gameOver) return;
    const id = Number(this.getAttribute('data-id'));
    const h = houses[id];
    if(h.revealed) return;
    revealHouse(h);
  }

  function revealHouse(h){
    h.revealed = true;
    h.el.classList.add('revealed');
    h.el.classList.add(h.isEvil ? 'evil' : 'safe');
    h.el.classList.add('disabled');
    h.el.setAttribute('aria-pressed','true');
    // show face
    const face = document.createElement('div');
    face.className = 'face';
    face.textContent = h.isEvil ? '👹 Evil Girl' : '🙂 Safe';
    h.el.appendChild(face);
    h.el.setAttribute('aria-label', `House ${h.id+1}, ${h.isEvil ? 'evil' : 'safe'}`);

    if(h.isEvil){
      // lose
      gameOver = true;
      showResult(false, `You opened the evil house (House ${h.id+1}). Try again!`);
      revealAll(false);
    } else {
      safeOpened++;
      safeCountEl.textContent = String(safeOpened);
      leftCountEl.textContent = String(10 - houses.filter(x=>x.revealed).length);
      messageEl.textContent = 'Nice! Keep going.';
      // check win condition (need to open 9 safe houses)
      if(safeOpened >= 9){
        gameOver = true;
        showResult(true, 'You opened 9 safe houses — you win!');
        revealAll(true);
      }
    }
  }

 function revealAll(win) {
  // reveal all remaining houses
  houses.forEach(h => {
    if (!h.revealed) {
      h.revealed = true;
      h.el.classList.add('revealed');
      h.el.classList.add(h.isEvil ? 'evil' : 'safe');
      h.el.classList.add('disabled');
      h.el.setAttribute('aria-pressed', 'true');

      const face = document.createElement('div');
      face.className = 'face';

      if (h.isEvil) {
        const img = document.createElement('img');
        img.src = 'evil.png'; // 🔁 Replace with your actual image path
        img.alt = 'Evil Girl';
        img.style.width = '60px';
        img.style.borderRadius = '8px';
        img.style.boxShadow = '0 0 10px rgba(220,38,38,0.6)';
        face.appendChild(img);
      } else {
        face.textContent = '🙂 Safe';
      }

      h.el.appendChild(face);
      h.el.setAttribute('aria-label', `House ${h.id + 1}, ${h.isEvil ? 'evil' : 'safe'}`);
    }
  });
  leftCountEl.textContent = '0';
}


  function showResult(win, subtext){
    resultBox.classList.add('show');
    resultBox.classList.toggle('win', !!win);
    resultBox.classList.toggle('lose', !win);
    resultEmoji.textContent = win ? '🎉' : '💀';
    resultText.textContent = win ? 'You win!' : 'You lose';
    resultSub.textContent = subtext || '';
    messageEl.textContent = win ? 'Victory!' : 'Game over!';
  }

  restartBtn.addEventListener('click', ()=>{
    init();
  });
  playAgain.addEventListener('click', ()=> init());
  revealAllBtn.addEventListener('click', ()=>{
    revealAll(false);
    gameOver = true;
    showResult(false, 'All houses revealed.');
  });

  // Hint button: reveal one safe house automatically (counts as an opened safe)
  hintBtn.addEventListener('click', ()=>{
    if(gameOver) return;
    // find unrevealed safe houses
    const pool = houses.filter(h => !h.revealed && !h.isEvil);
    if(pool.length === 0){
      messageEl.textContent = 'No safe houses left to reveal.';
      return;
    }
    const pick = pool[randInt(pool.length)];
    revealHouse(pick);
    // small note
    messageEl.textContent = 'Hint used: a safe house was revealed.';
  });

  // init first game
  init();
})();
