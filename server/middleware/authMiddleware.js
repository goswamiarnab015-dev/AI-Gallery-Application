const checkUser = (req, res, next) => {
  // Look for the ID in the custom header 'x-user-id'
  const userId = req.headers['x-user-id']; 
  
  if (!userId) {
    return res.status(401).json({ message: "Unauthorized: No User ID provided in headers" });
  }

  // Attach it to the request object
  req.user = { id: userId }; 
  next(); // Pass control to the controller
};

// Export the function directly so authRoutes can use it as 'authMiddleware'
module.exports = checkUser;