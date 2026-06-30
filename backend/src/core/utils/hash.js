import bcrypt from 'bcrypt';

/**
 * Hash a plain text password using bcrypt.
 * @param {string} password 
 * @returns {Promise<string>}
 */
export const hashPassword = async (password) => {
  const saltRounds = 10;
  return await bcrypt.hash(password, saltRounds);
};

/**
 * Compare a plain text password with a hashed password.
 * @param {string} password 
 * @param {string} hashed 
 * @returns {Promise<boolean>}
 */
export const comparePassword = async (password, hashed) => {
  return await bcrypt.compare(password, hashed);
};
