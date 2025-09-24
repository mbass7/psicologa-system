const express = require('express');
const app = express();
const http = require('http').createServer(app);
const io = require('socket.io')(http);

app.use(express.static('public'));

const PORT = process.env.PORT || 3000;

let pacientes = []; // paciente cadastrado {nome,email,senha,consultas[],pacotes[]}
let psicologa = { senha: '07011998' };
let rooms = {}; // salas de video {roomId:[{id,name}]}

io.on('connection', socket => {
    console.log('Usuário conectado: ' + socket.id);

    // WebRTC
    socket.on('join-room', (roomId, userName) => {
        socket.join(roomId);
        if (!rooms[roomId]) rooms[roomId] = [];
        rooms[roomId].push({id: socket.id, name: userName});
        socket.to(roomId).emit('user-joined', userName);

        socket.on('signal', data => {
            io.to(data.to).emit('signal', data.signal, data.from);
        });

        socket.on('disconnect', () => {
            socket.to(roomId).emit('user-left', userName);
            rooms[roomId] = rooms[roomId].filter(u => u.id !== socket.id);
        });
    });

    // Cadastro paciente
    socket.on('cadastro-paciente', data => {
        pacientes.push({...data, consultas: [], pacotes: []});
        socket.emit('cadastro-sucesso');
    });

    // Agendar consulta
    socket.on('agendar-consulta', data => {
        const paciente = pacientes.find(p => p.email === data.email);
        if(paciente){
            paciente.consultas.push(data.consulta);
            socket.emit('agendamento-sucesso', data.consulta);
        }
    });

    // Cancelamento >=24h
    socket.on('cancelar-consulta', data => {
        const paciente = pacientes.find(p => p.email === data.email);
        if(!paciente) return;
        const index = paciente.consultas.findIndex(c => c.date===data.date && c.time===data.time);
        if(index>=0){
            const diff = new Date(data.date+'T'+data.time) - new Date();
            if(diff >= 24*60*60*1000){
                paciente.consultas.splice(index,1);
                socket.emit('cancelamento-sucesso');
            }else{
                socket.emit('cancelamento-falha');
            }
        }
    });
});

http.listen(PORT, () => console.log(`Servidor rodando na porta ${PORT}`));
