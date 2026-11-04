// For routes like /something/:userId — you may only touch your own data
module.exports = (req, res, next) => {
  if (req.params.userId !== req.user.id) {
    return res.status(403).json({ message: 'You can only access your own data.' });
  }
  next();
};