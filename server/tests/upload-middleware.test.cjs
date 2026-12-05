const { test } = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const express = require('express');
const upload = require('../src/middleware/multer').default;

test('image uploads retain their bytes and unsupported file types are rejected before storage', async () => {
    const app = express();
    app.post('/image', upload.single('image'), (req, res) => res.send(req.file.buffer));
    app.use((error, _req, res, _next) => res.status(error.statusCode || 500).end());
    const http = app.listen(0, '127.0.0.1');
    await once(http, 'listening');
    try {
        const url = 'http://127.0.0.1:' + http.address().port + '/image';
        const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=', 'base64');
        const valid = new FormData();
        valid.set('image', new Blob([png], { type: 'image/png' }), 'pixel.png');
        const result = await fetch(url, { method: 'POST', body: valid });
        assert.equal(result.status, 200);
        assert.deepEqual(Buffer.from(await result.arrayBuffer()), png);
        const invalid = new FormData();
        invalid.set('image', new Blob(['fixture'], { type: 'text/plain' }), 'note.txt');
        assert.equal((await fetch(url, { method: 'POST', body: invalid })).status, 400);
    } finally {
        await new Promise(resolve => http.close(resolve));
    }
});
