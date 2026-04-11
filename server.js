const express = require('express');
const app = express();
const http = require('http').Server(app);
const io = require('socket.io')(http, { cors: { origin: "*" } });
const axios = require('axios');
const FormData = require('form-data');

app.use(express.static('.')); 

io.on('connection', (socket) => {
    console.log('User/Hardware Connected: ' + socket.id);

    // 1. Receive data from ESP8266 and broadcast to Website
    socket.on('sensor_input', (data) => {
        // Expected data: { pressure: 40, temp: 37, moisture: 60 }
        io.emit('update_dashboard', data); 
    });

    // 2. Receive image from Website and send to Flask AI
    socket.on('predict_image', async (imageBuffer) => {
        try {
            const form = new FormData();
            // We convert the buffer/base64 back to a file stream for Flask
            form.append('image', imageBuffer, { filename: 'upload.jpg' });

            const response = await axios.post('http://127.0.0.1:5000/predict', form, {
                headers: form.getHeaders()
            });

            // Send AI result (DFU, cuts, or normal) back to user
            socket.emit('prediction_result', response.data.result);
        } catch (error) {
            console.error("AI Server Error:", error.message);
            socket.emit('prediction_result', "Error: Flask server is down");
        }
    });

    socket.on('doctor_msg', (msg) => {
        io.emit('patient_alert', msg);
    });

    socket.on('disconnect', () => {
        console.log('User Disconnected');
    });
});

const PORT = 3000;
http.listen(PORT, () => {
    console.log(`Bridge Server running at http://localhost:${PORT}`);
    console.log(`Ensure Flask is running on http://127.0.0.1:5000`);
});
