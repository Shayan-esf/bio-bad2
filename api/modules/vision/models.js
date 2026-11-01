/* Vision model files served from the model directory.
   Moved out of server.js unchanged; the dependency bag is assembled by the entry point. */

export function visionModelRoutes({
  DATA, fs, json, path
}) {
  return {
    'GET /api/vision/models/{file}': async (req, res) => {
      const filename = path.basename(req.modelFile || '');
      if (!filename || filename === '.' || filename === '..') {
        return json(res, 400, { error: 'نام فایل نامعتبر است' });
      }
      const candidates = [
        path.join(DATA, 'models', filename),
        path.resolve(process.cwd(), 'data', 'models', filename),
        path.resolve(process.cwd(), '..', 'frontend', 'public', 'models', filename),
        path.resolve(process.cwd(), 'frontend', 'public', 'models', filename),
      ];
      const filePath = candidates.find(f => fs.existsSync(f));
      if (!filePath) {
        return json(res, 404, { error: 'فایل مدل یافت نشد' });
      }
      const stat = fs.statSync(filePath);
      const totalSize = stat.size;
      const ext = path.extname(filename).toLowerCase();
      const mimeMap = {
        '.wasm': 'application/wasm',
        '.task': 'application/octet-stream',
        '.tflite': 'application/octet-stream',
        '.js': 'application/javascript',
        '.json': 'application/json',
      };
      const mime = mimeMap[ext] || 'application/octet-stream';
      res.writeHead(200, {
        'Content-Length': totalSize,
        'Content-Type': mime,
        'Cache-Control': 'public, max-age=31536000, immutable',
        'Access-Control-Allow-Origin': '*',
      });
      fs.createReadStream(filePath).pipe(res);
    },

  };
}
