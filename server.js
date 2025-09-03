import express from 'express';
import { pool, testConnection } from './config/dbconnection.js';


const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// test database connection
// testConnection();

// let songs = [
//     { id: 1, title: ['Steal My Girl', 'Night Changes'], artist: 'One Direction' },
//     { id: 2, title: ['Love Yourself','Let Me Love You'], artist: 'Justin Bieber' },
//     { id: 3, title: ['Shape of You', 'Perfect'], artist: 'Ed Sheeran' }
// ];

// Home Route
app.get('/', (req, res) => {
    res.send("Welcome to the Songs API! Ask your favorite songs.");
});

// Create a new song
app.post('/songs', async (req, res) => {
    try {
        const { title, artist } = req.body;

        if (!title || !artist) {
            return res.status(400).send('Title and artist are required');
        }

        const [result] = await pool.execute(
            'INSERT INTO songs (title, artist) VALUES (?, ?)',
            [Array.isArray(title) ? JSON.stringify(title) : title, artist]
        );

        const [newSongRows] = await pool.execute('SELECT * FROM songs WHERE id = ?', [result.insertId]);

        const newSong = newSongRows[0];
        songs.push(newSong);
        res.status(201).json(newSong);

    }

    catch (err) {
        console.error('Error creating song:', err.message);
        res.status(500).send('Server error');
    }
});

// Get all songs
app.get('/songs', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM songs');
        res.json(rows);
    }
    catch (err) {
        console.error('Error fetching songs:', err.message);
        res.status(500).send('Server error');
    }
});

// Get a specific song by ID
app.get('/songs/:id', async (req, res) => {
    try {
        const [songRows] = await pool.execute(
            'SELECT * FROM songs WHERE id = ?',
            [req.params.id]
        );

        if (songRows.length === 0) {
            return res.status(404).send('Song not found');
        }
        res.json(songRows[0]);

    }

    catch (err) {
        console.error('Error fetching song:', err.message);
        res.status(500).send('Server error');
    }
    // const song = songs.find(s => s.id === parseInt(req.params.id));
    // if (!song) return res.status(404).send('Song not found');
    // res.json(song);
});

// Update a song by ID
app.put('/songs/:id', async (req, res) => {

    try {

        const { title, artist } = req.body;
        const [result] = await pool.execute(
            'UPDATE songs SET title = ?, artist = ? WHERE id = ?',
            [JSON.stringify(title), artist, req.params.id]);

        if (result.affectedRows === 0) {
            return res.status(404).send('Song not found');
        }

        const [updatedSongRows] = await pool.execute(
            'SELECT * FROM songs WHERE id = ?', [req.params.id]
        );
        res.json(updatedSongRows[0]);
    }

    catch (err) {
        console.error('Error updating song:', err.message);
        res.status(500).send('Server error');
    }
});

// Delete a song by ID
app.delete('/songs/:id', async (req, res) => {

    try {
        const [result] = await pool.execute('DELETE FROM songs WHERE id = ?', [req.params.id]);
        if (result.affectedRows === 0) {
            return res.status(404).send('Song not found');
        }
        res.send('Song deleted successfully');
    }
    catch (err) {
        console.error('Error deleting song:', err.message);
        res.status(500).send('Server error');
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`Server is starting at ${PORT}`);
});


