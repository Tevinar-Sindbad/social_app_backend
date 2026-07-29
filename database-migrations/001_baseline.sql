CREATE TABLE users(
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE profiles(
  user_id uuid PRIMARY KEY,
  name text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE posts(
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id uuid NOT NULL,
  title text NOT NULL,
  topics text[] NOT NULL DEFAULT '{}',
  image_key text NOT NULL,
  content text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT posts_author_id_fkey FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE chats(
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  last_message_id uuid,
  last_message_at timestamptz
);

CREATE TABLE chat_members(
  chat_id uuid NOT NULL,
  member_id uuid NOT NULL,
  joined_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT chat_members_pkey PRIMARY KEY (chat_id, member_id),
  CONSTRAINT chat_members_chat_id_fkey FOREIGN KEY (chat_id) REFERENCES chats(id) ON DELETE CASCADE,
  CONSTRAINT chat_members_member_id_fkey FOREIGN KEY (member_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE chat_messages(
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  chat_id uuid NOT NULL,
  author_id uuid,
  content text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT chat_messages_id_chat_id_key UNIQUE (id, chat_id),
  CONSTRAINT chat_messages_chat_id_fkey FOREIGN KEY (chat_id) REFERENCES chats(id) ON DELETE CASCADE,
  CONSTRAINT chat_messages_author_id_fkey FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE SET NULL
);

ALTER TABLE chats
  ADD CONSTRAINT chats_last_message_id_id_fkey FOREIGN KEY (last_message_id, id) REFERENCES chat_messages(id, chat_id) ON DELETE SET NULL (last_message_id);

CREATE TABLE outbox_events(
  id uuid PRIMARY KEY,
  aggregate_type text NOT NULL,
  aggregate_id text NOT NULL,
  event_type text NOT NULL,
  topic text NOT NULL,
  ordering_key text NOT NULL,
  payload text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  next_attempt_at timestamptz NOT NULL DEFAULT now(),
  published_at timestamptz,
  attempts integer NOT NULL DEFAULT 0,
  last_error text
);

CREATE TABLE auth_identities(
  subject text NOT NULL,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  last_authenticated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (subject)
);

CREATE INDEX posts_author_id_idx ON posts(author_id);

CREATE INDEX posts_created_at_id_desc_idx ON posts(created_at DESC, id DESC);

CREATE INDEX chat_members_member_id_chat_id_idx ON chat_members(member_id, chat_id);

CREATE INDEX chat_messages_chat_id_idx ON chat_messages(chat_id);

CREATE INDEX chat_messages_chat_id_created_at_id_desc_idx ON chat_messages(chat_id, created_at DESC, id DESC);

CREATE INDEX chats_last_message_id_idx ON chats(last_message_id);

CREATE INDEX chats_last_message_at_id_desc_idx ON chats(last_message_at DESC, id DESC);

CREATE INDEX profiles_lower_name_user_id_idx ON profiles(lower(name), user_id);

CREATE INDEX outbox_events_due_idx ON outbox_events(next_attempt_at ASC, created_at ASC, id ASC)
WHERE
  published_at IS NULL;

CREATE INDEX auth_identities_user_id_idx ON auth_identities(user_id);

CREATE OR REPLACE FUNCTION set_updated_at()
  RETURNS TRIGGER
  AS $$
BEGIN
  NEW.updated_at = now();
  RETURN new;
END;
$$
LANGUAGE plpgsql;

CREATE TRIGGER users_set_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER profiles_set_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER posts_set_updated_at
  BEFORE UPDATE ON posts
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER chat_messages_set_updated_at
  BEFORE UPDATE ON chat_messages
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();

