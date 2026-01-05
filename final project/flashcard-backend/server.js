const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const fs = require('fs');
const path = require('path');
const app = express();
const PORT = 5000;
const SECRET_KEY = 'your_secret_key';
const connection = require('./db'); // Import the database connection


const readDataFromFile = () => {
  try {
    const data = fs.readFileSync('data.json');
    return JSON.parse(data);
  } catch (err) {
    return { users: [], flashcards: [], flashcardsCreatedToday: 0 };
  }
};


const writeDataToFile = (data) => {
  fs.writeFileSync('data.json', JSON.stringify(data));
};

let { users, flashcards, flashcardsCreatedToday } = readDataFromFile();


// Middleware
app.use(cors()); // Enable CORS for all routes
app.use(express.json()); // Parse JSON request bodies


app.post(
  '/api/register',
  body('email').isEmail().withMessage('Invalid email'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, email, password } = req.body;

    // Check if user already exists in the database
    connection.query('SELECT * FROM users WHERE email = ?', [email], async (err, results) => {
      if (err) {
        return res.status(500).json({ message: 'Database error', error: err });
      }

      if (results.length > 0) {
        return res.status(400).json({ message: 'User already exists' });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      connection.query(
        'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
        [name, email, hashedPassword],
        (err, results) => {
          if (err) {
            return res.status(500).json({ message: 'Database error', error: err });
          }

          res.status(201).json({ message: 'User registered successfully' });
        }
      );
    });
  }
);


app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;

  connection.query('SELECT * FROM users WHERE email = ?', [email], async (err, results) => {
    if (err) {
      return res.status(500).json({ message: 'Database error', error: err });
    }

    const user = results[0];
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign({ email: user.email, name: user.name }, SECRET_KEY, { expiresIn: '1h' });
    res.json({ token });
  });
});


app.post(
  '/api/reset-password',
  [
    body('email').isEmail().withMessage('Invalid email'),
    body('newPassword')
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters'),
    body('confirmPassword').custom((value, { req }) => {
      if (value !== req.body.newPassword) {
        throw new Error('Passwords do not match');
      }
      return true;
    }),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, newPassword } = req.body;

    // Check if the user exists in the database
    connection.query('SELECT * FROM users WHERE email = ?', [email], async (err, results) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ message: 'Database error', error: err });
      }

      if (results.length === 0) {
        return res.status(404).json({ message: 'User not found' });
      }

      const user = results[0];
      console.log('User found:', user);

      // Hash the new password
      const hashedPassword = await bcrypt.hash(newPassword, 10);

      // Update the password in the database
      connection.query(
        'UPDATE users SET password = ? WHERE email = ?',
        [hashedPassword, email],
        (updateErr) => {
          if (updateErr) {
            console.error('Error updating password:', updateErr);
            return res.status(500).json({ message: 'Database error', error: updateErr });
          }

          res.json({ message: 'Password reset successful. Please log in with your new password.' });
        }
      );
    });
  }
);


const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ message: "Authorization header missing" });
  }
  
  const token = authHeader.split(' ')[1]; // Extract token
  try {
    const decoded = jwt.verify(token, SECRET_KEY);
    req.user = decoded; // Attach user info to the request
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid token" });
  }
};


const updateDailyCounters = () => {
  const today = new Date().toDateString();

  users.forEach(user => {
    if (user.lastResetDate !== today) {
      // Reset the daily counter and update the last reset date for the user
      connection.query(
        'UPDATE users SET createdToday = ?, lastResetDate = ? WHERE email = ?',
        [0, today, user.email], // Reset createdToday and update lastResetDate
        (err, results) => {
          if (err) {
            console.error('Error updating user daily counters:', err);
          } else {
            console.log(`User ${user.email} counters updated.`);
          }
        }
      );
    }
  });
};


//  Protected Route
app.get('/api/protected', authenticate, (req, res) => {
  res.json({ message: `Welcome, ${req.user.email}` });
});


const DAILY_LIMIT = 20;

app.get('/api/flashcards', authenticate, (req, res) => {
  const query = 'SELECT * FROM flashcards'; // Query to get all flashcards
 
  connection.query(query, (err, results) => {
    if (err) {
      console.error('Error fetching flashcards:', err);
      return res.status(500).json({ message: 'Database error', error: err });
    }

    // Filter the flashcards based on the 'hidden' column or any other condition
    const visibleFlashcards = results.filter(card => !card.hidden);

    // Send the visible flashcards as the response
    res.json(visibleFlashcards);
  });
});


app.post('/api/flashcards', authenticate, (req, res) => {
  const { question, answer } = req.body;
  const userEmail = req.user.email; // Extracted from the token by `authenticate`

  if (!question || !answer) {
    return res.status(400).json({ error: 'Question and answer are required.' });
  }

  // Fetch the user from the database
  connection.query('SELECT * FROM users WHERE email = ?', [userEmail], (userErr, userResults) => {
    if (userErr) {
      console.error('Error fetching user:', userErr);
      return res.status(500).json({ message: 'Database error', error: userErr });
    }

    if (userResults.length === 0) {
      return res.status(401).json({ error: 'User not found.' });
    }

    const user = userResults[0];

    // Update daily counters for the user
    const currentDate = new Date().toISOString().split('T')[0]; // Format as YYYY-MM-DD
    const lastResetDate = new Date(user.lastResetDate).toISOString().split('T')[0];

    // Parse lastResetDate as a Date object
    const nextDay = new Date(user.lastResetDate);
    nextDay.setDate(nextDay.getDate() + 1); // Add one day

    // Convert nextDay to YYYY-MM-DD format
    const nextDayFormatted = nextDay.toISOString().split('T')[0];

    if (nextDayFormatted !== currentDate) {
      // Reset the daily count if it's a new day
      user.createdToday = 0;
    }


    console.log( currentDate);
    console.log('Next day:', nextDayFormatted);

    // Check if the daily limit has been reached
    if (user.createdToday >= DAILY_LIMIT) {
      return res.status(400).json({ error: `Daily limit of ${DAILY_LIMIT} flashcards reached.` });
    }

    // Insert the flashcard into the database
    connection.query(
      'INSERT INTO flashcards (question, answer, createdBy) VALUES (?, ?, ?)',
      [question, answer, userEmail],
      (insertErr, insertResults) => {
        if (insertErr) {
          console.error('Error creating flashcard:', insertErr);
          return res.status(500).json({ message: 'Database error', error: insertErr });
        }

        // Update user's createdToday count and lastCreatedDate in the database
        connection.query(
          'UPDATE users SET createdToday = ?, lastResetDate = ? WHERE email = ?',
          [user.createdToday + 1, currentDate, userEmail],
          (updateErr) => {
            if (updateErr) {
              console.error('Error updating user counters:', updateErr);
              return res.status(500).json({ message: 'Database error', error: updateErr });
            }

            const newCard = {
              id: insertResults.insertId,
              question,
              answer,
              hidden: false,
              createdBy: userEmail,
            };

            res.status(201).json(newCard);
          }
        );
      }
    );
  });
});


// Mark a flashcard as hidden
app.put('/api/flashcards/:id', (req, res) => {
  const { id } = req.params;
  const card = flashcards.find(c => c.id === parseInt(id));

  if (!card) {
    return res.status(404).json({ error: 'Flashcard not found.' });
  }

  card.hidden = true;
  writeDataToFile({ users, flashcards, flashcardsCreatedToday });

  res.json(card);
});


// Admin: Change the daily flashcard creation limit
let dailyLimit = DAILY_LIMIT; // Set to 20 by default

app.get('/api/admin/limit', (req, res) => {
  res.json({ dailyLimit });
});


app.put('/api/admin/limit', (req, res) => {
  const { limit } = req.body;

  if (!limit || typeof limit !== 'number') {
    return res.status(400).json({ error: 'Limit must be a valid number.' });
  }

  dailyLimit = limit;
  res.json({ dailyLimit });
});


// 5. Reset the daily limit counter at midnight
setInterval(() => {
  const now = new Date();
  
  if (now.getHours() === 0 && now.getMinutes() === 0 && now.getSeconds() === 0) {
    // Reset flashcardsCreatedToday to 0 in the database
    connection.query(
      'UPDATE users SET createdToday = 0, lastResetDate = ?',
      [now.toDateString()], // Set lastResetDate to today's date
      (err, results) => {
        if (err) {
          console.error('Error resetting daily counters for all users:', err);
        } else {
          console.log('Daily counters for all users reset successfully.');
        }
      }
    );

    // Call updateDailyCounters to ensure user-specific data is up-to-date
    updateDailyCounters();
  }
}, 1000); // Check every second to reset at midnight


// Start the server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
