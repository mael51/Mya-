const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const cors = require('cors');

const app = express();
const port = 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Initialisation de la base de données
const db = new sqlite3.Database('./mya.db', (err) => {
    if (err) {
        console.error(err.message);
    }
    console.log('Connected to the mya.db SQLite database.');
});

// Création de la table des utilisateurs si elle n'existe pas
db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE,
    password TEXT
)`);

// Routes
app.get('/', (req, res) => {
    res.send('Hello from Mya Backend with Express!');
});

// Route d'inscription (Register)
app.post('/api/register', (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required' });
    }

    const salt = bcrypt.genSaltSync(10);
    const hashedPassword = bcrypt.hashSync(password, salt);

    const sql = 'INSERT INTO users (email, password) VALUES (?, ?)';
    db.run(sql, [email, hashedPassword], function(err) {
        if (err) {
            // Gérer le cas où l'email existe déjà (erreur d'unicité)
            if (err.code === 'SQLITE_CONSTRAINT') {
                 return res.status(409).json({ error: 'Email already exists' });
            }
            return res.status(500).json({ error: err.message });
        }
        res.status(201).json({ id: this.lastID });
    });
});

// Route de connexion (Login)
app.post('/api/login', (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required' });
    }

    const sql = 'SELECT * FROM users WHERE email = ?';
    db.get(sql, [email], (err, user) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        const isPasswordCorrect = bcrypt.compareSync(password, user.password);
        if (!isPasswordCorrect) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        // Pour l'instant, on renvoie un simple message de succès.
        // Plus tard, on implémentera un système de token (JWT).
        res.status(200).json({ message: 'Login successful', userId: user.id });
    });
});


app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
});