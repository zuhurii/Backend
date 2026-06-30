const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

// In-memory storage (resets on restart — perfect for demos)
let capturedData = [];

app.post('/capture', (req, res) => {
    const { username, password, timestamp, userAgent } = req.body;
    
    const entry = {
        id: capturedData.length + 1,
        username,
        password,
        timestamp,
        userAgent: userAgent ? userAgent.substring(0, 50) : 'unknown',
        ip: req.headers['x-forwarded-for'] || req.socket.remoteAddress
    };
    
    capturedData.push(entry);
    console.log('Captured:', entry);
    
    res.json({ 
        success: true, 
        message: 'Credentials captured for educational demo',
        totalCaptured: capturedData.length
    });
});

// Admin dashboard to view captured data
app.get('/admin', (req, res) => {
    res.send(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Phishing Demo - Admin Panel</title>
            <style>
                body { font-family: sans-serif; padding: 40px; background: #1a1a2e; color: #eee; }
                .banner { background: #e94560; padding: 15px; border-radius: 8px; margin-bottom: 30px; text-align: center; }
                table { width: 100%; border-collapse: collapse; margin-top: 20px; }
                th, td { padding: 12px; text-align: left; border-bottom: 1px solid #333; }
                th { background: #16213e; }
                tr:hover { background: #0f3460; }
                .count { font-size: 24px; color: #e94560; }
                code { background: rgba(0,0,0,0.3); padding: 2px 6px; border-radius: 3px; }
            </style>
        </head>
        <body>
            <div class="banner">
                <h2>⚠️ CYBERSECURITY EDUCATIONAL DEMO — ATTACKER DASHBOARD</h2>
                <p>This panel simulates what a real phishing attacker would see</p>
            </div>
            <h3>Captured Credentials: <span class="count">${capturedData.length}</span></h3>
            <table>
                <tr>
                    <th>ID</th>
                    <th>Username</th>
                    <th>Password</th>
                    <th>Timestamp</th>
                    <th>Source Info</th>
                </tr>
                ${capturedData.map(d => `
                    <tr>
                        <td>${d.id}</td>
                        <td>${d.username}</td>
                        <td><code>${'*'.repeat(d.password ? d.password.length : 0)}</code></td>
                        <td>${d.timestamp}</td>
                        <td>${d.userAgent} | ${d.ip}</td>
                    </tr>
                `).join('')}
            </table>
        </body>
        </html>
    `);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Demo server running on port ${PORT}`));
