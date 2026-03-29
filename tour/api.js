const http = require('http');
const fs = require('fs');
const path = require('path');

const RATINGS_FILE = path.join(__dirname, 'ratings.json');

if (!fs.existsSync(RATINGS_FILE)) {
    fs.writeFileSync(RATINGS_FILE, '{}');
}

const server = http.createServer((req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Content-Type', 'application/json');

    if (req.method === 'OPTIONS') {
        res.writeHead(200);
        return res.end();
    }

    let ratings = JSON.parse(fs.readFileSync(RATINGS_FILE, 'utf8'));

    if (req.method === 'POST') {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', () => {
            const { spot_id, score, user_id } = JSON.parse(body);
            if (spot_id && score >= 1 && score <= 10 && user_id) {
                if (!ratings[spot_id]) ratings[spot_id] = {};
                ratings[spot_id][user_id] = Number(score);
                fs.writeFileSync(RATINGS_FILE, JSON.stringify(ratings));
            }
            sendAverages(res, ratings);
        });
    } else {
        sendAverages(res, ratings);
    }
});

function sendAverages(res, ratings) {
    const averages = {};
    for (const [id, userRatings] of Object.entries(ratings)) {
        const scores = Object.values(userRatings);
        if (scores.length > 0) {
            averages[id] = {
                average: Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10,
                count: scores.length
            };
        }
    }
    res.writeHead(200);
    res.end(JSON.stringify(averages));
}

server.listen(3001, () => console.log('Ratings API running on :3001'));
