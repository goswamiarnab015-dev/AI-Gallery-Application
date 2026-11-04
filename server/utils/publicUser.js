const { baseUrl } = require('./serializePhoto');

// The only place that decides which user fields leave the server,
// so password and reset-token data never leak.
const toPublicUser = (user, req) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  avatar: user.avatar ? `${baseUrl(req)}/uploads/avatars/${user.avatar}` : '',
  createdAt: user.createdAt
});

module.exports = toPublicUser;