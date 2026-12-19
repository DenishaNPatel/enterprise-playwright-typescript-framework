const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 4174;

const ROOT = path.resolve(
    process.cwd(),
    'reports/history/html'
);

const mimeTypes = {
    '.html': 'text/html',
    '.css': 'text/css',
    '.js': 'application/javascript',
    '.json': 'application/json',
    '.png': 'image/png'
};

const server = http.createServer((req, res) => {
    const pathname = decodeURIComponent(
        new URL(req.url, `http://localhost:${PORT}`).pathname
    );

    const filePath = path.resolve(
        ROOT,
        '.' + (pathname === '/' ? '/index.html' : pathname)
    );

    if (!filePath.startsWith(ROOT + path.sep)) {
        res.writeHead(403);
        res.end('Forbidden');
        return;
    }

    fs.readFile(filePath, (error, data) => {
        if (error) {
            res.writeHead(404);
            res.end('File not found');
            return;
        }

        const ext = path.extname(filePath);

        res.writeHead(200, {
            'Content-Type':
                mimeTypes[ext] || 'application/octet-stream'
        });

        res.end(data);
    });
});

server.listen(PORT, '127.0.0.1', () => {
    console.log(
        `Historical Dashboard: http://localhost:${PORT}`
    );
});