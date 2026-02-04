export const usersSchema = `
  CREATE TABLE IF NOT EXISTS users (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    username TEXT NOT NULL,
    password_hash TEXT NOT NULL
  )
`;

export const conversationSchema = `
CREATE TABLE IF NOT EXISTS conversations (
  id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )
`;

export const messagesSchema = `
    CREATE TABLE IF NOT EXISTS messages (
      id INT PRIMARY KEY,
      conversation_id INT REFERENCES conversations(id) ON DELETE CASCADE NOT NULL,
      sender_id INT REFERENCES users(id) NOT NULL,
      content TEXT NOT NULL,
      status TEXT NOT NULL,
      sent_at TIMESTAMP NOT NULL
    )
  `;
