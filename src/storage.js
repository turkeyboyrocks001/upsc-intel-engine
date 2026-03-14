// Simple localStorage-based persistence
export const storage = {
  get: (key) => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } },
  set: (key, val) => { try { localStorage.setItem(key, JSON.stringify(val)); } catch {} },
  remove: (key) => { try { localStorage.removeItem(key); } catch {} }
};

export const getUser = () => storage.get('upsc_user');
export const setUser = (user) => storage.set('upsc_user', user);
export const logout = () => storage.remove('upsc_user');

export const getTopics = (userId) => storage.get(`topics_${userId}`) || [];
export const saveTopic = (userId, topic) => {
  const topics = getTopics(userId);
  const idx = topics.findIndex(t => t.id === topic.id);
  if (idx >= 0) topics[idx] = topic;
  else topics.unshift(topic);
  storage.set(`topics_${userId}`, topics);
  return topics;
};

export const getUsers = () => storage.get('upsc_users') || [];
export const registerUser = (name, email, password) => {
  const users = getUsers();
  if (users.find(u => u.email === email)) return null;
  const user = { id: Date.now().toString(), name, email, password, createdAt: new Date().toISOString() };
  users.push(user);
  storage.set('upsc_users', users);
  return user;
};
export const loginUser = (email, password) => {
  const users = getUsers();
  return users.find(u => u.email === email && u.password === password) || null;
};
