-- Optional seed data for demonstration
-- Insert a demo user (password: password123, argon2 hash)
INSERT INTO users (email, hashed_password, full_name, role, is_admin, theme)
VALUES (
  'demo@orbit.test',
  '$argon2id$v=19$m=65536,t=3,p=4$...',
  'Demo User',
  'user',
  FALSE,
  'dark'
) ON CONFLICT (email) DO NOTHING;

-- Insert sample tasks
INSERT INTO tasks (user_id, title, description, status, priority, due_date)
SELECT id, 'Review project proposal', 'Read and provide feedback on the Q3 proposal.', 'todo', 'high', NOW() + INTERVAL '1 day'
FROM users WHERE email = 'demo@orbit.test';

INSERT INTO tasks (user_id, title, description, status, priority, due_date)
SELECT id, 'Team standup', 'Weekly sync with the product team.', 'in_progress', 'medium', NOW() + INTERVAL '2 days'
FROM users WHERE email = 'demo@orbit.test';

-- Insert sample habits
INSERT INTO habits (user_id, name, description, frequency, target_count, is_active)
SELECT id, 'Morning exercise', '30 minutes of physical activity.', 'daily', 1, TRUE
FROM users WHERE email = 'demo@orbit.test';

INSERT INTO habits (user_id, name, description, frequency, target_count, is_active)
SELECT id, 'Read 20 pages', 'Reading before bed.', 'daily', 1, TRUE
FROM users WHERE email = 'demo@orbit.test';

-- Insert sample goals
INSERT INTO goals (user_id, title, description, category, progress, status, target_date)
SELECT id, 'Launch personal website', 'Build and deploy a portfolio site.', 'career', 40, 'active', NOW() + INTERVAL '30 days'
FROM users WHERE email = 'demo@orbit.test';

-- Insert sample events
INSERT INTO events (user_id, title, description, start_at, end_at, event_type, color)
SELECT id, 'Product demo', 'Demo the new features to stakeholders.', NOW() + INTERVAL '1 day', NOW() + INTERVAL '1 day' + INTERVAL '1 hour', 'meeting', '#4338CA'
FROM users WHERE email = 'demo@orbit.test';