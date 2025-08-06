const CACHE_KEYS = {
  // Cache key for the list of all users
  ALL_USERS: 'all_users',
  USER_EMAIL: (email: string) => `user_email_${email}`,
  USER_ID: (id: string) => `user_id_${id}`,
}

export default CACHE_KEYS;
