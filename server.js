import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import fetch from 'node-fetch';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = 3000;
const POLLINATIONS_KEY = 'pk_w1pYDdtecbESIqSC';

// Middleware
app.use(express.json());

// Create images directory if it doesn't exist
const imagesDir = path.join(__dirname, 'saved-images');
if (!fs.existsSync(imagesDir)) {
    fs.mkdirSync(imagesDir);
}

app.get('/', (req, res) => {
    res.sendFile('index.html', { root: '.' });
});

// API Routes (must come before static middleware)
// POST endpoint to generate and save image
app.post('/generate-image', async (req, res) => {
    try {
        const { prompt } = req.body;
        
        if (!prompt) {
            return res.status(400).json({ error: 'Prompt is required' });
        }
        
        // Generate image from Pollinations API
        const imageUrl = `https://gen.pollinations.ai/image/${encodeURIComponent(prompt)}?key=${POLLINATIONS_KEY}&model=flux`;
        const response = await fetch(imageUrl);
        
        if (!response.ok) {
            return res.status(500).json({ error: 'Failed to generate image' });
        }
        
        const buffer = await response.arrayBuffer();
        const filename = `${Date.now()}-${prompt.replace(/\s+/g, '-')}.jpg`;
        const filepath = path.join(imagesDir, filename);
        
        fs.writeFileSync(filepath, Buffer.from(buffer));
        
        console.log(`Image saved as ${filename}`);
        res.json({ 
            success: true, 
            filename: filename,
            imageUrl: imageUrl,
            message: `Image saved as ${filename}`
        });
    } catch (error) {
        console.error('Error generating image:', error);
        res.status(500).json({ error: 'Failed to generate image' });
    }
});

// GET endpoint to list saved images
app.get('/list-images', (req, res) => {
    try {
        const files = fs.readdirSync(imagesDir);
        const images = files.filter(file => 
            file.match(/\.(jpg|jpeg|png|gif)$/i)
        ).map(file => ({
            filename: file,
            url: `/saved-images/${file}`
        }));
        
        res.json({ images });
    } catch (error) {
        console.error('Error listing images:', error);
        res.status(500).json({ error: 'Failed to list images' });
    }
});

// Serve static files (after API routes)
app.use(express.static('.'));

// Serve saved images
app.use('/saved-images', express.static('saved-images'));

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});