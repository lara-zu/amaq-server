-- Amaq database schema
-- Run this once against your PostgreSQL database

CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  role TEXT DEFAULT 'student',
  username TEXT DEFAULT '',
  first_name TEXT DEFAULT '',
  last_name TEXT DEFAULT '',
  grade INT DEFAULT NULL,
  stars INT DEFAULT 0,
  avatar_config JSONB DEFAULT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE lessons (
  id SERIAL PRIMARY KEY,
  teacher_id INT REFERENCES users(id),
  title TEXT NOT NULL,
  description TEXT,
  youtube_url TEXT,
  youtube_thumbnail TEXT,
  youtube_title TEXT,
  grade INT DEFAULT 5,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE quizzes (
  id SERIAL PRIMARY KEY,
  lesson_id INT REFERENCES lessons(id),
  teacher_id INT REFERENCES users(id),
  title TEXT NOT NULL,
  stars_reward INT DEFAULT 5,
  grade INT DEFAULT 5,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE questions (
  id SERIAL PRIMARY KEY,
  quiz_id INT REFERENCES quizzes(id) ON DELETE CASCADE,
  question_text TEXT NOT NULL,
  option_a TEXT,
  option_b TEXT,
  option_c TEXT,
  option_d TEXT,
  correct_option TEXT
);

CREATE TABLE quiz_attempts (
  id SERIAL PRIMARY KEY,
  student_id INT REFERENCES users(id),
  quiz_id INT REFERENCES quizzes(id),
  score INT,
  total_questions INT,
  stars_earned INT,
  attempted_at TIMESTAMP DEFAULT NOW()
);
