const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;

function getContentType(filePath) {
    const extname = path.extname(filePath);

    switch (extname) {
        case '.html':
            return 'text/html';
        case '.css':
            return 'text/css';
        case '.js':
            return 'text/javascript';
        case '.json':
            return 'application/json';
        case '.png':
            return 'image/png';
        case '.jpg':
        case '.jpeg':
            return 'image/jpeg';
        case '.gif':
            return 'image/gif';
        case '.svg':
            return 'image/svg+xml';
        case '.ico':
            return 'image/x-icon';
        case '.txt':
            return 'text/plain';
        default:
            return 'application/octet-stream';
    }
}

const routes = {
    '/': 'index.html',
    '/index': 'index.html',
    '/moscow': 'moscow.html',
    '/saint-petersburg': 'spb.html',
    '/baikal': 'baikal.html',
    '/kamchatka': 'kamchatka.html',
};

const server = http.createServer((req, res) => {
    console.log(`Запрос: ${req.url}`);

    let filePath = '';

    if (routes[req.url]) {
        filePath = path.join(__dirname, 'public', routes[req.url]);
    } else if (req.url === '/favicon.ico') {
        filePath = path.join(__dirname, 'public', 'favicon.ico');
    } else if (req.url.startsWith('/css/') || req.url.startsWith('/images/')) {
        filePath = path.join(__dirname, 'public', req.url);
    } else {
        filePath = path.join(__dirname, 'public', '404.html');
    }

    const contentType = getContentType(filePath);

    fs.readFile(filePath, (err, content) => {
        if (err) {
            if (err.code === 'ENOENT') {
                const notFoundPath = path.join(__dirname, 'public', '404.html');
                fs.readFile(notFoundPath, (err404, content404) => {
                    if (err404) {
                        res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
                        res.end('<h1>404 Страница не найдена</h1><p><a href="/">Вернуться на главную</a></p>', 'utf8');
                    } else {
                        res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
                        res.end(content404, 'utf8');
                    }
                });
            } else {
                res.writeHead(500, { 'Content-Type': 'text/html; charset=utf-8' });
                res.end(`<h1>Ошибка сервера: ${err.code}</h1>`, 'utf8');
            }
        } else {
            res.writeHead(200, {
                'Content-Type': `${contentType}; charset=utf-8`,
                'Cache-Control': 'no-cache'
            });
            res.end(content, 'utf8');
        }
    });
});

server.listen(PORT, () => {
    console.log(`Сервер запущен на http://localhost:${PORT}`);
    console.log('Доступные страницы:');
    console.log('  / - Главная страница');
    console.log('  /moscow - Москва');
    console.log('  /saint-petersburg - Санкт-Петербург');
    console.log('  /baikal - Озеро Байкал');
    console.log('  /kamchatka - Камчатка');
});