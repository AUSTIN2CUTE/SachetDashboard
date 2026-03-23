// Password hashing using Web Crypto API
export const hashPassword = async (password) => {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
};

// Generate unique user ID
export const generateUserId = () => {
  return 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
};

// Save user to localStorage
export const saveUser = (user) => {
  const users = JSON.parse(localStorage.getItem('sachet_users') || '[]');
  const existingIndex = users.findIndex(u => u.email === user.email);
  
  if (existingIndex >= 0) {
    users[existingIndex] = { ...users[existingIndex], ...user };
  } else {
    users.push(user);
  }
  
  localStorage.setItem('sachet_users', JSON.stringify(users));
  return user;
};

// Get user by email
export const getUserByEmail = (email) => {
  const users = JSON.parse(localStorage.getItem('sachet_users') || '[]');
  return users.find(u => u.email === email);
};

// Validate login
export const validateLogin = async (email, password) => {
  const user = getUserByEmail(email);
  if (!user) return { success: false, message: 'User not found' };
  
  const hashedPassword = await hashPassword(password);
  if (user.password !== hashedPassword) {
    return { success: false, message: 'Invalid password' };
  }
  
  const { password: _, ...userWithoutPassword } = user;
  return { success: true, user: userWithoutPassword };
};

// Register new user
export const registerUser = async (name, email, password) => {
  const existingUser = getUserByEmail(email);
  if (existingUser) {
    return { success: false, message: 'Email already registered' };
  }
  
  const hashedPassword = await hashPassword(password);
  const newUser = {
    id: generateUserId(),
    name: name.trim(),
    email: email.toLowerCase().trim(),
    password: hashedPassword,
    createdAt: new Date().toISOString(),
    role: 'user',
    lastLogin: null
  };
  
  saveUser(newUser);
  const { password: _, ...userWithoutPassword } = newUser;
  return { success: true, user: userWithoutPassword };
};

// Start session
export const startSession = (user) => {
  const session = {
    userId: user.id,
    email: user.email,
    token: 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 16),
    loginTime: new Date().toISOString()
  };
  
  localStorage.setItem('sachet_session', JSON.stringify(session));
  localStorage.setItem('sachet_current_user', JSON.stringify(user));
  return session;
};

// Get current session
export const getCurrentSession = () => {
  const session = localStorage.getItem('sachet_session');
  const user = localStorage.getItem('sachet_current_user');
  if (!session || !user) return null;
  return {
    session: JSON.parse(session),
    user: JSON.parse(user)
  };
};

// End session (logout)
export const endSession = () => {
  localStorage.removeItem('sachet_session');
  localStorage.removeItem('sachet_current_user');
};

// Check authentication
export const isAuthenticated = () => {
  return getCurrentSession() !== null;
};

// Update last login
export const updateLastLogin = (userId) => {
  const users = JSON.parse(localStorage.getItem('sachet_users') || '[]');
  const userIndex = users.findIndex(u => u.id === userId);
  if (userIndex >= 0) {
    users[userIndex].lastLogin = new Date().toISOString();
    localStorage.setItem('sachet_users', JSON.stringify(users));
  }
};