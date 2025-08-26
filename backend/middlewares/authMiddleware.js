//backend/middlewares/authMiddleware.js

const jwt = require('jsonwebtoken');

// Middleware autentikasi
const authMiddleware = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  console.log('[AUTH] Incoming request to:', req.path);
  console.log('[AUTH] Token received:', token ? '*****' + token.slice(-5) : 'none');

  if (!token) {
    return res.status(401).json({
      success: false,
      error: 'missing_token',
      message: 'Authorization token required'
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Konsisten menggunakan req.user.id
    req.user = {
      id: decoded.userId,
      role: decoded.role,
      name: decoded.name,
      email: decoded.email
    };
    
    // Juga set req.userId untuk kompatibilitas
    req.userId = decoded.userId;

    console.log(`[AUTH] Authenticated user - ID: ${req.user.id}, Role: ${req.user.role}`);
    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      error: err.name === 'TokenExpiredError' ? 'token_expired' : 'invalid_token',
      message: 'Invalid or expired token'
    });
  }
};

// Middleware otorisasi role
const roleMiddleware = (requiredRole) => (req, res, next) => {
  const userRole = req.user?.role;
  const allowedRoles = Array.isArray(requiredRole) ? requiredRole : [requiredRole];

  console.log('[ROLE] Checking authorization:', { path: req.path, requiredRole: allowedRoles, userRole });

  if (!userRole || !allowedRoles.includes(userRole)) {
    console.log('[ROLE] Role mismatch:', { required: allowedRoles, actual: userRole });
    return res.status(403).json({
      success: false,
      error: 'role_mismatch',
      message: `Access denied. Requires role: ${allowedRoles.join(' or ')}`,
      yourRole: userRole,
      requiredRole: allowedRoles
    });
  }

  console.log('[ROLE] Authorization granted');
  next();
};

module.exports = {
  authMiddleware,
  roleMiddleware
};