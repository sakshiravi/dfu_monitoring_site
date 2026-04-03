const express = require('express');
const app = express();
const http = require('http').Server(app);
const io = require('socket.io')(http, { cors: { origin: "*" } });
const path = require('path');

app.use(express.static('.')); 

// This listens for your friend's hardware data
io.on('connection', (socket) => {
    console.log('Hardware/Website Connected');

    socket.on('sensor_input', (data) => {
        // Data structure: { pressure: 40, temp: 37, moisture: 60 }
        io.emit('update_dashboard', data); 
    });

    socket.on('doctor_msg', (msg) => {
        io.emit('patient_alert', msg);
    });
});

http.listen(3000, () => {
    console.log('Server running at http://localhost:3000');
});