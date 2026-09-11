INSERT INTO role (role_name) SELECT 'ADHERENT' WHERE NOT EXISTS (SELECT 1 FROM role WHERE role_name = 'ADHERENT');
INSERT INTO role (role_name) SELECT 'BIBLIOTHECAIRE' WHERE NOT EXISTS (SELECT 1 FROM role WHERE role_name = 'BIBLIOTHECAIRE');
INSERT INTO role (role_name) SELECT 'Admin' WHERE NOT EXISTS (SELECT 1 FROM role WHERE role_name = 'Admin');

CREATE SEQUENCE IF NOT EXISTS users_user_id_seq;
SELECT setval('users_user_id_seq', (SELECT COALESCE(MAX(user_id), 0) + 1 FROM users), false);
ALTER TABLE users ALTER COLUMN user_id SET DEFAULT nextval('users_user_id_seq');

INSERT INTO users (username, name, password)
SELECT 'bibliothecaire', 'Bibliothecaire', '$2b$10$Jp/46Msff403U3TRcsLz.ydF3XiPl.750J3Jjx22//M0hyqLFFRa'
WHERE NOT EXISTS (SELECT 1 FROM users WHERE username = 'bibliothecaire');

INSERT INTO user_role (user_id, role_id)
SELECT u.user_id, r.role_id
FROM users u, role r
WHERE u.username = 'bibliothecaire'
  AND r.role_name = 'BIBLIOTHECAIRE'
  AND NOT EXISTS (
      SELECT 1
      FROM user_role ur
      WHERE ur.user_id = u.user_id
        AND ur.role_id = r.role_id
  );
