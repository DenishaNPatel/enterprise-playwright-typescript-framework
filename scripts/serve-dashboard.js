const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const dashboardDirectory = path.resolve('reports/html');
const port = 4173;

const mimeTypes = {
    '.html': 'text/html',
    '.css': 'text/css',
    '.js': 'application/javascript',
    '.json': 'application/json',
};

const server = http.createServer((req, res) => {
    const requestedPath = decodeURIComponent(new URL(req.url, `http://localhost:${port}`).pathname);

    const relativePath = requestedPath === '/' ? 'index.html' : requestedPath.replace(/^\/+/, '');

    const filePath = path.resolve(dashboardDirectory, relativePath);

    if (
        !filePath.startsWith(dashboardDirectory + path.sep) &&
        filePath !== path.join(dashboardDirectory, 'index.html')
    ) {
        res.writeHead(403);
        res.end('Forbidden');
        return;
    }

    fs.readFile(filePath, (error, content) => {
        if (error) {
            res.writeHead(error.code === 'ENOENT' ? 404 : 500);
            res.end('File not found');
            return;
        }

        const contentType = mimeTypes[path.extname(filePath)] || 'application/octet-stream';

        res.writeHead(200, { 'Content-Type': contentType });
        res.end(content);
    });
});

server.listen(port, () => {
    console.log(`Dashboard server running at http://localhost:${port}`);
});
