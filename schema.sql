CREATE TABLE IF NOT EXISTS quiz_attempts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_name VARCHAR(120) NOT NULL,
  level_id VARCHAR(40) NOT NULL,
  level_title VARCHAR(120) NOT NULL,
  score INT NOT NULL,
  total INT NOT NULL,
  answers_json JSON NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_quiz_attempts_student ON quiz_attempts(student_name);
CREATE INDEX idx_quiz_attempts_created_at ON quiz_attempts(created_at);
