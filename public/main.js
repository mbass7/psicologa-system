let socket = io();
let consultas = [];

function agendarConsulta() {
    const date = document.getElementById('date').value;
    const time = document.getElementById('time').value;
    if(!date || !time) { alert("Selecione data e horário"); return; }
    const consulta = { date, time };
    consultas.push(consulta);
    atualizarLista();
}

function atualizarLista() {
    const ul = document.getElementById('lista-consultas');
    if(!ul) return;
    ul.innerHTML = '';
    consultas.forEach(c => {
        const li = document.createElement('li');
        li.textContent = `${c.date} - ${c.time}`;
        ul.appendChild(li);
    });
}

// Função básica para iniciar video
async function iniciarVideo() {
    const localVideo = document.getElementById('localVideo');
    const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
    localVideo.srcObject = stream;
}
