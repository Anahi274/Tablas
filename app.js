// Neon Multiplica — lógica del juego
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

const state = {
  deck: [],    // [{a,b,resultado}]
  i: 0,
  aciertos: 0,
  racha: 0,
  mejorRacha: Number(localStorage.getItem('mejorRacha') || 0),
  modo: 'practica',
};

function fisherYatesShuffle(arr){
  for(let i=arr.length-1;i>0;i--){
    const j = Math.floor(Math.random() * (i+1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function buildDeck(){
  const rango = $('#rango').value;
  const deck = [];
  if(rango === 'todas'){
    for(let a=1; a<=10; a++){
      for(let b=1; b<=10; b++){
        deck.push({a,b,resultado:a*b});
      }
    }
  }else{
    const t = Number($('#tablaSelect').value);
    for(let b=1; b<=10; b++){
      deck.push({a:t,b,resultado:t*b});
    }
  }
  state.deck = fisherYatesShuffle(deck);
  state.i = 0;
  state.aciertos = 0;
  state.racha = 0;
  renderStats();
  renderCard();
}

function renderStats(){
  $('#indice').textContent = Math.min(state.i+1, state.deck.length);
  $('#total').textContent = state.deck.length;
  $('#aciertos').textContent = state.aciertos;
  $('#racha').textContent = state.racha;
  $('#mejorRacha').textContent = state.mejorRacha;
}

function renderCard(){
  const card = $('#card');
  card.classList.remove('good','bad');
  card.classList.remove('flipped');
  const item = state.deck[state.i];
  if(!item){
    // fin del mazo
    $('.question').textContent = '¡Completado! 🎉';
    $('#answerInputWrap').style.display = 'none';
    $('#hint').textContent = 'Pulsa Reiniciar o Mezclar para volver a jugar';
    $('#resultado').textContent = '✔';
    card.classList.add('flipped');
    return;
  }

  $('#a').textContent = item.a;
  $('#b').textContent = item.b;
  $('#resultado').textContent = item.resultado;
  $('#hint').textContent = '';
  const modo = $('#modo').value;
  state.modo = modo;

  if(modo === 'practica'){
    $('#answerInputWrap').style.display = '';
    $('#backFace').setAttribute('aria-hidden','true');
    $('#respuesta').value = '';
    $('#respuesta').focus();
  }else{
    $('#answerInputWrap').style.display = 'none';
    $('#backFace').setAttribute('aria-hidden','false');
  }
}

function nextCard(){
  if(state.i < state.deck.length-1){
    state.i++;
    renderStats();
    renderCard();
  }else{
    renderCard(); // mostrará completado
  }
}

function checkAnswer(){
  if(state.modo !== 'practica') return;
  const val = Number($('#respuesta').value);
  const {resultado} = state.deck[state.i];
  const card = $('#card');
  if(val === resultado){
    state.aciertos++;
    state.racha++;
    if(state.racha > state.mejorRacha){
      state.mejorRacha = state.racha;
      localStorage.setItem('mejorRacha', String(state.mejorRacha));
    }
    renderStats();
    card.classList.remove('bad'); card.classList.add('good');
    $('#hint').textContent = '¡Bien! ✔';
    setTimeout(nextCard, 450);
  }else{
    state.racha = 0;
    renderStats();
    card.classList.remove('good'); card.classList.add('bad');
    $('#hint').textContent = 'Intenta de nuevo…';
  }
}

function flipCard(){
  if(state.modo !== 'estudio') return;
  $('#card').classList.toggle('flipped');
}

function reshuffle(){
  state.deck = fisherYatesShuffle(state.deck);
  state.i = 0;
  state.aciertos = 0;
  state.racha = 0;
  renderStats();
  renderCard();
}

function reiniciar(){
  buildDeck();
}

// listeners
$('#modo').addEventListener('change', () => {
  // Oculta/mostrar input según modo
  renderCard();
});

$('#rango').addEventListener('change', (e) => {
  const isFila = e.target.value === 'fila';
  $('#control-tabla').hidden = !isFila;
  buildDeck();
});

$('#tablaSelect').addEventListener('change', buildDeck);
$('#comprobar').addEventListener('click', checkAnswer);
$('#mezclar').addEventListener('click', reshuffle);
$('#siguiente').addEventListener('click', nextCard);
$('#reiniciar').addEventListener('click', reiniciar);

$('#respuesta').addEventListener('keydown', (e) => {
  if(e.key === 'Enter') checkAnswer();
});

$('#card').addEventListener('click', flipCard);
window.addEventListener('keydown', (e) => {
  if(e.code === 'Space'){
    if(state.modo === 'estudio'){ e.preventDefault(); flipCard(); }
  }
});

// bootstrap
buildDeck();
renderStats();
